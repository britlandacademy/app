import { createClient } from "npm:@supabase/supabase-js@2";
import { Mp3Encoder } from "npm:@breezystack/lamejs@1.2.7";
// tts-accent: grava as frases dos exercicios com sotaque cockney (en-ck, en-ck-m) e texano (en-tx, en-tx-m).
// Pega ate 10 frases da mesma voz (accent_next), 1 pedido ao Gemini, corta nos silencios, converte em MP3 e grava no R2 (Worker /sync) em s/<voz>/<hash>.mp3.
// Auth: x-cron-secret. x-sync-token: token do Worker. Corpo: {size, model, dry}. Resultado em accent_log.
const W = "https://britland-audio.pscenesp.workers.dev", RATE = 24000;
const CK = "Read aloud in a strong, authentic Cockney accent from the East End of London (dropped h, glottal stops, th-fronting), natural and friendly, at a clear, unhurried pace.";
const TX = "Read aloud in an authentic Texas accent (warm Southern drawl, long relaxed vowels), natural and friendly, at a clear, unhurried pace.";
const V: Record<string, [string, string]> = { "en-ck": ["Kore", CK], "en-ck-m": ["Orus", CK], "en-tx": ["Zephyr", TX], "en-tx-m": ["Charon", TX] };
function frames(pcm: Int16Array) { const F = RATE / 50, out: number[] = []; for (let i = 0; i + F <= pcm.length; i += F) { let a = 0; for (let j = 0; j < F; j++) { const x = pcm[i + j]; a += x * x; } out.push(Math.sqrt(a / F)); } return out; }
function cut(pcm: Int16Array, n: number) {
  const fr = frames(pcm); let mx = 0; for (const x of fr) if (x > mx) mx = x;
  const sil = fr.map((x) => x < Math.max(60, mx * 0.025)), first = sil.indexOf(false), last = sil.lastIndexOf(false);
  if (first < 0) return { segs: [] as Int16Array[], durs: [] as number[], min: 0, next: 0 };
  const gaps: { s: number; e: number; len: number }[] = []; let i = first;
  while (i <= last) { if (sil[i]) { let j = i; while (j <= last && sil[j]) j++; gaps.push({ s: i, e: j, len: j - i }); i = j; } else i++; }
  const so = gaps.slice().sort((a, b) => b.len - a.len), ch = so.slice(0, n - 1).sort((a, b) => a.s - b.s);
  const FB = RATE / 50, pad = 5, segs: Int16Array[] = [], durs: number[] = []; let a = first;
  for (let k = 0; k <= ch.length; k++) { const b = k < ch.length ? ch[k].s : last + 1, s0 = Math.max(0, a - pad), e0 = Math.min(fr.length, b + pad); segs.push(pcm.slice(s0 * FB, e0 * FB)); durs.push(+((e0 - s0) / 50).toFixed(2)); if (k < ch.length) a = ch[k].e; }
  return { segs, durs, min: ch.length ? Math.min(...ch.map((g) => g.len)) / 50 : 0, next: (so[n - 1]?.len ?? 0) / 50 };
}
function mp3(pcm: Int16Array) { const e = new Mp3Encoder(1, RATE, 48), parts: Uint8Array[] = []; for (let i = 0; i < pcm.length; i += 576) { const b = e.encodeBuffer(pcm.subarray(i, i + 576)); if (b.length) parts.push(new Uint8Array(b)); } const f = e.flush(); if (f.length) parts.push(new Uint8Array(f)); const o = new Uint8Array(parts.reduce((s, p) => s + p.length, 0)); let p = 0; for (const x of parts) { o.set(x, p); p += x.length; } return o; }
Deno.serve(async (req) => {
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  const cs = req.headers.get("x-cron-secret"), tok = req.headers.get("x-sync-token") || "";
  if (!cs || (await sb.rpc("cron_ok", { p: cs })).data !== true) return new Response("forbidden", { status: 403 });
  const body = await req.json().catch(() => ({})), model = body.model || "gemini-3.1-flash-tts-preview";
  const log = (m: any) => sb.from("accent_log").insert({ msg: { model, ...m } });
  const work = async () => {
    const { data: jobs, error } = await sb.rpc("accent_next", { p_max: Math.min(10, Math.max(1, Number(body.size) || 10)) });
    if (error || !jobs?.length) { await log({ err: error?.message || "sem frases" }); return; }
    const voice = jobs[0].voice as string, [name, style] = V[voice], hs = jobs.map((j: any) => j.hash), lines = jobs.map((j: any) => j.txt.replace(/[“”"]/g, "").replace(/\s+/g, " ").trim());
    const fail = async (m: any) => { for (const h of hs) { const { data: r } = await sb.from("accent_jobs").select("tries").eq("hash", h).eq("voice", voice).single(); const t = (r?.tries || 0) + 1; await sb.from("accent_jobs").update({ tries: t, status: t >= 8 ? "error" : "pending" }).eq("hash", h).eq("voice", voice); } await log({ voice, n: hs.length, ok: false, ...m }); };
    const prompt = lines.length === 1 ? style + " Read only this sentence, nothing else: " + lines[0]
      : style + " Read each of the following lines, one after the other, keeping the same accent all the way. After EVERY line leave a long silence of about four seconds before the next line. Read only the words of each line, nothing else: no numbers, no labels, no comments.\n\n" + lines.join("\n\n");
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, { method: "POST", headers: { "content-type": "application/json", "x-goog-api-key": Deno.env.get("GEMINI_API_KEY")! }, body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseModalities: ["AUDIO"], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: name } } } } }) });
    if (!r.ok) { const t = (await r.text()).replace(/\s+/g, " "); await log({ voice, quota: r.status === 429, err: r.status + " " + t.slice(0, 200), lim: (t.match(/"quotaId": "[^"]+"|"quotaValue": "[^"]+"/g) || []).join(" ") }); return; }
    const j = await r.json(), d = (j?.candidates?.[0]?.content?.parts || []).find((x: any) => x.inlineData)?.inlineData?.data;
    if (!d) { await fail({ err: "sem audio " + JSON.stringify(j).slice(0, 200) }); return; }
    let raw = Uint8Array.from(atob(d), (c) => c.charCodeAt(0)); if (raw[0] === 82 && raw[1] === 73 && raw[2] === 70) raw = raw.slice(44);
    const pcm = new Int16Array(raw.buffer, raw.byteOffset, raw.length >> 1), c = cut(pcm, lines.length), n = lines.length;
    const wps = c.segs.map((s, i) => +(lines[i].split(/\s+/).length / (s.length / RATE)).toFixed(2));
    const ok = c.segs.length === n && wps.every((w) => w <= 6 && w >= 0.5) && (n === 1 ? c.durs[0] >= 0.4 && c.durs[0] <= 30 : c.min >= 0.7 && c.min >= c.next * 1.8);
    const info = { min: c.min, next: c.next, durs: c.durs, wps };
    if (!ok) { await fail(info); return; }
    if (body.dry) { await log({ voice, n, dry: true, ok, ...info }); return; }
    let saved = 0, bytes = 0, err = "";
    for (let i = 0; i < n; i++) {
      const m = mp3(c.segs[i]), p = await fetch(`${W}/sync/s/${voice}/${hs[i]}.mp3`, { method: "PUT", headers: { "x-sync-token": tok }, body: m });
      if (p.ok) { saved++; bytes += m.length; await sb.from("accent_jobs").update({ status: "done", secs: c.durs[i], updated_at: new Date().toISOString() }).eq("hash", hs[i]).eq("voice", voice); } else err = "R2 " + p.status;
    }
    await log({ voice, n, ok: saved === n, saved, bytes, err, hs, ...info });
  };
  // @ts-ignore
  EdgeRuntime.waitUntil(work().catch((e) => log({ err: String(e?.message || e).slice(0, 300) })));
  return new Response(JSON.stringify({ started: true }), { headers: { "content-type": "application/json" } });
});
