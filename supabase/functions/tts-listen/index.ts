import { createClient } from "npm:@supabase/supabase-js@2";
// tts-listen: gera o audio das frases dos exercicios de Listening (Stages 1 e 2) do Exercises. Pega ate 2 linhas pendentes de listen_audio por chamada,
// chama o Gemini TTS e grava o WAV no bucket 'audio'. Sem entrada do chamador. Usa GEMINI_API_KEY_LISTEN (chave propria) e, se nao existir, GEMINI_API_KEY.
const MODEL = Deno.env.get("GEMINI_TTS_MODEL") || "gemini-2.5-flash-preview-tts";
const H = { "content-type": "application/json" };
const RATE = 24000;
function wav(pcm: Uint8Array, rate = RATE) {
  const h = new ArrayBuffer(44), v = new DataView(h), s = (o: number, t: string) => { for (let i = 0; i < t.length; i++) v.setUint8(o + i, t.charCodeAt(i)); };
  s(0, "RIFF"); v.setUint32(4, 36 + pcm.length, true); s(8, "WAVE"); s(12, "fmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); s(36, "data"); v.setUint32(40, pcm.length, true);
  const o = new Uint8Array(44 + pcm.length); o.set(new Uint8Array(h), 0); o.set(pcm, 44); return o;
}
Deno.serve(async (req) => {
  const key = Deno.env.get("GEMINI_API_KEY_LISTEN") || Deno.env.get("GEMINI_API_KEY");
  if (!key) return new Response(JSON.stringify({ error: "no-key" }), { headers: H });
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  // so o agendador (segredo do cron) ou o servico podem chamar
  const srv = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, cs = req.headers.get("x-cron-secret");
  if (req.headers.get("authorization") !== "Bearer " + srv && !(cs && (await sb.rpc("cron_ok", { p: cs })).data === true)) return new Response(JSON.stringify({ error: "forbidden" }), { status: 403, headers: { "content-type": "application/json" } });
  const log = (m: any) => sb.from("listen_log").insert({ msg: m });
  const { data: rows } = await sb.from("listen_audio").select("path,txt,voice,accent").in("status", ["pending", "error"]).order("status", { ascending: false }).order("prio").order("path").limit(2);
  if (!rows || !rows.length) return new Response(JSON.stringify({ left: 0 }), { headers: H });
  const out: any[] = [];
  for (const j of rows) {
    let err = "", quota = false;
    try {
      const style = `in a ${j.accent} accent, clearly, at a calm and slightly slow pace, like a teacher reading one short sentence for beginners of English`;
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
        method: "POST", headers: { "content-type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({ contents: [{ parts: [{ text: `Read this aloud ${style}: ` + j.txt }] }],
          generationConfig: { responseModalities: ["AUDIO"], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: j.voice } } } } }) });
      if (!r.ok) { const t = await r.text(); quota = r.status === 429; err = r.status + " " + t.replace(/\s+/g, " ").slice(0, 600); }
      else {
        const jj = await r.json();
        const d = jj?.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        if (!d) err = "sem audio " + JSON.stringify(jj).slice(0, 200);
        else {
          const pcm = Uint8Array.from(atob(d), (ch) => ch.charCodeAt(0));
          const up = await sb.storage.from("audio").upload(j.path, wav(pcm), { contentType: "audio/wav", upsert: true });
          if (up.error) err = up.error.message;
          else {
            await sb.from("listen_audio").update({ status: "done", err: null, updated_at: new Date().toISOString() }).eq("path", j.path);
            await log({ ok: 1, path: j.path, secs: +(pcm.length / 2 / RATE).toFixed(1) });
            out.push({ p: j.path, ok: 1 });
            continue;
          }
        }
      }
    } catch (e) { err = String((e as Error).message || e).slice(0, 300); }
    await sb.from("listen_audio").update({ status: quota ? "pending" : "error", err, updated_at: new Date().toISOString() }).eq("path", j.path);
    await log({ err, quota, path: j.path });
    out.push({ p: j.path, err, quota });
    if (quota) break;
  }
  return new Response(JSON.stringify(out), { headers: H });
});
