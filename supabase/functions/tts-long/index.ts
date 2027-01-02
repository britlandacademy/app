import { createClient } from "npm:@supabase/supabase-js@2";
// tts-long: poucas frases de um simulado por pedido Gemini (jobs pendentes de um grupo), corta o audio nos maiores silencios e grava 1 WAV por frase.
// Entrada: {prefix:'2nd/stage01-2nd-A/', kind:'y'|'o'|'dp'|'ds', size:1..10}. size 1 = uma frase por pedido (sem corte). Resultado em tts_log.
// {cleanup:true} apaga as copias de teste antigas da pasta debug/.
const MODEL = Deno.env.get("GEMINI_TTS_MODEL") || "gemini-2.5-flash-preview-tts";
const RATE = 24000, MAX = 10;
function wav(pcm: Uint8Array) {
  const h = new ArrayBuffer(44), v = new DataView(h), s = (o: number, t: string) => { for (let i = 0; i < t.length; i++) v.setUint8(o + i, t.charCodeAt(i)); };
  s(0, "RIFF"); v.setUint32(4, 36 + pcm.length, true); s(8, "WAVE"); s(12, "fmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, RATE, true); v.setUint32(28, RATE * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); s(36, "data"); v.setUint32(40, pcm.length, true);
  const o = new Uint8Array(44 + pcm.length); o.set(new Uint8Array(h), 0); o.set(pcm, 44); return o;
}
function frames(pcm: Uint8Array) {
  const dv = new DataView(pcm.buffer, pcm.byteOffset, pcm.byteLength), n = Math.floor(pcm.length / 2), F = RATE / 50, out: number[] = [];
  for (let i = 0; i + F <= n; i += F) { let a = 0; for (let j = 0; j < F; j++) { const x = dv.getInt16((i + j) * 2, true); a += x * x; } out.push(Math.sqrt(a / F)); }
  return out;
}
function cut(pcm: Uint8Array, n: number) {
  const fr = frames(pcm); let mx = 0; for (const x of fr) if (x > mx) mx = x;
  const thr = Math.max(60, mx * 0.025), sil = fr.map((x) => x < thr);
  const gaps: { s: number; e: number; len: number }[] = [];
  const first = sil.indexOf(false), last = sil.lastIndexOf(false);
  if (first < 0) return { segs: [] as Uint8Array[], durs: [] as number[], minChosen: 0, nextBest: 0, top: [] as number[], total: +(fr.length / 50).toFixed(1) };
  let i = first;
  while (i <= last) { if (sil[i]) { let j = i; while (j <= last && sil[j]) j++; gaps.push({ s: i, e: j, len: j - i }); i = j; } else i++; }
  const sorted = gaps.slice().sort((a, b) => b.len - a.len);
  const chosen = sorted.slice(0, n - 1).sort((a, b) => a.s - b.s);
  const minChosen = chosen.length ? Math.min(...chosen.map((g) => g.len)) : 0, nextBest = sorted[n - 1]?.len ?? 0;
  const pad = 6, FB = (RATE / 50) * 2;
  const segs: Uint8Array[] = [], durs: number[] = [];
  let a = first;
  for (let k = 0; k <= chosen.length; k++) {
    const b = k < chosen.length ? chosen[k].s : last + 1;
    const s0 = Math.max(0, a - pad), e0 = Math.min(fr.length, b + pad);
    segs.push(pcm.slice(s0 * FB, e0 * FB)); durs.push(+((e0 - s0) / 50).toFixed(2));
    if (k < chosen.length) a = chosen[k].e;
  }
  return { segs, durs, minChosen: minChosen / 50, nextBest: nextBest / 50, top: sorted.slice(0, n + 2).map((g) => +(g.len / 50).toFixed(2)), total: +(fr.length / 50).toFixed(1) };
}
const natural = (a: string, b: string) => a.localeCompare(b, "en", { numeric: true });
const client = () => createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
async function work(body: any) {
  const key = Deno.env.get("GEMINI_API_KEY")!;
  const sb = client();
  const log = (m: any) => sb.from("tts_log").insert({ msg: { ...m, v: "2", prefix: body.prefix, kind: body.kind } });
  if (!["y", "o", "dp", "ds"].includes(body.kind) || !/^[0-9A-Za-z\-\/]+$/.test(String(body.prefix))) { await log({ err: "entrada invalida" }); return; }
  const size = Math.min(MAX, Math.max(1, Number(body.size) || MAX));
  const { data } = await sb.from("tts_jobs").select("path,txt,voice,status").like("path", body.prefix + "%").neq("status", "done");
  const rx = new RegExp("^" + body.prefix.replace(/\//g, "\\/") + (body.kind === "y" ? "y\\d" : body.kind === "o" ? "o\\d" : body.kind === "dp" ? "d\\d+p\\.wav$" : "d\\d+s\\.wav$"));
  const jobs = (data || []).filter((j) => rx.test(j.path)).sort((a, b) => natural(a.path, b.path)).slice(0, size);
  if (!jobs.length) { await log({ err: "sem jobs" }); return; }
  const voices = [...new Set(jobs.map((j) => j.voice))];
  if (voices.length !== 1) { await log({ err: "vozes diferentes", voices }); return; }
  const lines = jobs.map((j) => j.txt.replace(/\s+/g, " ").trim());
  const prompt = lines.length === 1
    ? "Say clearly, like an English examiner reading a test, with a British accent, at a calm pace: " + lines[0]
    : "Read each of the following lines aloud, one after the other, like an English examiner reading a test, with a British accent, at a calm pace. After EVERY line leave a long silence of about four seconds before the next line. Read only the words of each line, nothing else: no numbers, no labels, no comments.\n\n" + lines.join("\n\n");
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
    method: "POST", headers: { "content-type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseModalities: ["AUDIO"], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voices[0] } } } } }),
  });
  if (!r.ok) { await log({ err: r.status + " " + (await r.text()).replace(/\s+/g, " ").slice(0, 500) }); return; }
  const j = await r.json(), d = j?.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  if (!d) { await log({ err: "sem audio", resp: JSON.stringify(j).slice(0, 300) }); return; }
  const pcm = Uint8Array.from(atob(d), (c) => c.charCodeAt(0));
  const c = cut(pcm, jobs.length);
  const wps = c.segs.map((s, i) => +((lines[i] || "").split(/\s+/).length / (s.length / 2 / RATE)).toFixed(2));
  const speed = wps.every((w) => w <= 6);
  const ok = c.segs.length === jobs.length && speed && (jobs.length === 1 ? c.durs[0] >= 0.4 && c.durs[0] <= 30 : c.minChosen >= 0.7 && c.minChosen >= c.nextBest * 1.8);
  const info = { n: jobs.length, ok, minChosen: c.minChosen, nextBest: c.nextBest, top: c.top, total: c.total, durs: c.durs, wps };
  if (!ok || body.dry) { await log({ ...info, uploaded: false }); return; }
  let saved = 0;
  for (let i = 0; i < jobs.length; i++) {
    const up = await sb.storage.from("simulado-voice").upload(jobs[i].path, wav(c.segs[i]), { contentType: "audio/wav", upsert: true });
    if (!up.error) { saved++; await sb.from("tts_jobs").update({ status: "done", err: null, updated_at: new Date().toISOString() }).eq("path", jobs[i].path); }
  }
  await log(saved === jobs.length ? { ...info, uploaded: true } : { ...info, uploaded: false, err: "falha ao gravar" });
}
async function cleanup() {
  const sb = client();
  const { data, error } = await sb.storage.from("simulado-voice").list("debug", { limit: 1000 });
  let removed = 0, err = error?.message || "";
  if (data && data.length) { const r = await sb.storage.from("simulado-voice").remove(data.map((f) => "debug/" + f.name)); if (r.error) err = r.error.message; else removed = r.data?.length || 0; }
  await sb.from("tts_log").insert({ msg: { cleanup: "debug", removed, err } });
}
Deno.serve(async (req) => {
  // so o agendador (segredo do cron) ou o servico podem chamar
  const srv = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, cs = req.headers.get("x-cron-secret");
  if (req.headers.get("authorization") !== "Bearer " + srv && !(cs && (await client().rpc("cron_ok", { p: cs })).data === true)) return new Response(JSON.stringify({ error: "forbidden" }), { status: 403, headers: { "content-type": "application/json" } });
  const body = await req.json().catch(() => ({}));
  const job = body.cleanup ? cleanup() : work(body);
  // @ts-ignore
  EdgeRuntime.waitUntil(job.catch(async (e) => { await client().from("tts_log").insert({ msg: { v: "2", err: String(e?.message || e).slice(0, 300), prefix: body.prefix, kind: body.kind } }); }));
  return new Response(JSON.stringify({ started: true }), { headers: { "content-type": "application/json" } });
});
