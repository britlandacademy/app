import { createClient } from "npm:@supabase/supabase-js@2";
// tts-sample: grava amostras de voz (sotaques) no bucket publico 'tts-samples'. So aceita o segredo do cron ou a service role.
const H = { "content-type": "application/json" };
function wav(pcm: Uint8Array, rate = 24000) {
  const h = new ArrayBuffer(44), v = new DataView(h), s = (o: number, t: string) => { for (let i = 0; i < t.length; i++) v.setUint8(o + i, t.charCodeAt(i)); };
  s(0, "RIFF"); v.setUint32(4, 36 + pcm.length, true); s(8, "WAVE"); s(12, "fmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); s(36, "data"); v.setUint32(40, pcm.length, true);
  const o = new Uint8Array(44 + pcm.length); o.set(new Uint8Array(h), 0); o.set(pcm, 44); return o;
}
Deno.serve(async (req) => {
  const srv = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, cs = req.headers.get("x-cron-secret");
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, srv, { auth: { persistSession: false } });
  const allowed = req.headers.get("authorization") === "Bearer " + srv || (!!cs && (await sb.rpc("cron_ok", { p: cs })).data === true);
  if (!allowed) return new Response(JSON.stringify({ error: "forbidden" }), { status: 403, headers: H });
  const key = Deno.env.get("GEMINI_API_KEY");
  if (!key) return new Response(JSON.stringify({ error: "no-key" }), { headers: H });
  const b = await req.json().catch(() => ({}));
  const out: any[] = [];
  for (const it of (b.items || []).slice(0, 4)) {
    if (!/^[a-z0-9-]{1,40}$/.test(it.name || "")) { out.push({ name: it.name, err: "nome" }); continue; }
    try {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${b.model}:generateContent`, {
        method: "POST", headers: { "content-type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({ contents: [{ parts: [{ text: it.prompt }] }], generationConfig: { responseModalities: ["AUDIO"], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: it.voice } } } } }) });
      if (!r.ok) { out.push({ name: it.name, err: r.status + " " + (await r.text()).replace(/\s+/g, " ").slice(0, 500) }); if (r.status === 429) break; continue; }
      const j = await r.json(), p = (j?.candidates?.[0]?.content?.parts || []).find((x: any) => x.inlineData);
      if (!p) { out.push({ name: it.name, err: "sem audio " + JSON.stringify(j).slice(0, 300) }); continue; }
      let a = Uint8Array.from(atob(p.inlineData.data), (c) => c.charCodeAt(0));
      if (!(a[0] === 82 && a[1] === 73 && a[2] === 70)) a = wav(a);
      const up = await sb.storage.from("tts-samples").upload(it.name + ".wav", a, { contentType: "audio/wav", upsert: true });
      out.push({ name: it.name, secs: +((a.length - 44) / 48000).toFixed(1), err: up.error?.message });
    } catch (e) { out.push({ name: it.name, err: String((e as Error).message || e).slice(0, 200) }); }
  }
  return new Response(JSON.stringify({ out }), { headers: H });
});
