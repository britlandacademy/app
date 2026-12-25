import { createClient } from "npm:@supabase/supabase-js@2";
// tts-eleven: records Leo's phrases with ElevenLabs. Takes pending rows of leo_tts (at most 6 per call), voice "Leo Britland", and stores the MP3 (base64) in the row.
// Only the cron secret or the service role may call it. Needs the secret ELEVENLABS_API_KEY (permissions: Text to Speech and read Voices); ELEVENLABS_VOICE_ID is optional.
const API = "https://api.elevenlabs.io";
const H = { "content-type": "application/json" };
const VOICE = "Leo Britland";
const out = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: H });
Deno.serve(async (req) => {
  const srv = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, cs = req.headers.get("x-cron-secret");
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, srv, { auth: { persistSession: false } });
  const allowed = req.headers.get("authorization") === "Bearer " + srv || (!!cs && (await sb.rpc("cron_ok", { p: cs })).data === true);
  if (!allowed) return out({ error: "forbidden" }, 403);
  const key = (Deno.env.get("ELEVENLABS_API_KEY") || "").trim();
  if (!key) return out({ error: "no-key" });
  const { data: jobs, error } = await sb.from("leo_tts").select("lang,name,txt,tries").eq("status", "pending").lt("tries", 3).order("lang").order("name").limit(6);
  if (error) return out({ error: error.message }, 500);
  if (!jobs?.length) return out({ left: 0 });
  const mark = (j: any, v: Record<string, unknown>) => sb.from("leo_tts").update({ ...v, updated_at: new Date().toISOString() }).eq("lang", j.lang).eq("name", j.name);
  let voice = Deno.env.get("ELEVENLABS_VOICE_ID") || "";
  if (!voice) {
    const r = await fetch(`${API}/v2/voices?search=${encodeURIComponent(VOICE)}&page_size=20`, { headers: { "xi-api-key": key } });
    const t = await r.text();
    if (!r.ok) { const err = "voices " + r.status + " " + t.slice(0, 300); await mark(jobs[0], { err }); return out({ error: err }); }
    voice = (JSON.parse(t).voices || []).find((v: any) => String(v.name || "").startsWith(VOICE))?.voice_id || "";
    if (!voice) { await mark(jobs[0], { err: "voice not found" }); return out({ error: "voice not found" }); }
  }
  let done = 0;
  for (const j of jobs) {
    try {
      const r = await fetch(`${API}/v1/text-to-speech/${voice}?output_format=mp3_44100_128`, {
        method: "POST", headers: { ...H, "xi-api-key": key },
        body: JSON.stringify({ text: j.txt, model_id: "eleven_v4", voice_settings: { stability: 0.5, similarity_boost: 0.75 } }) });
      if (!r.ok) {
        const err = r.status + " " + (await r.text()).replace(/\s+/g, " ").slice(0, 400);
        const stop = r.status === 401 || r.status === 402 || r.status === 403 || r.status === 429; // key, credits or limit: keep the queue as it is
        await mark(j, stop ? { err } : { err, tries: j.tries + 1 });
        if (stop) return out({ done, error: err });
        continue;
      }
      const a = new Uint8Array(await r.arrayBuffer());
      let s = ""; for (let i = 0; i < a.length; i += 8192) s += String.fromCharCode(...a.subarray(i, i + 8192));
      const u = await mark(j, { audio: btoa(s), status: "done", err: null });
      if (!u.error) done++;
    } catch (e) { await mark(j, { err: String((e as Error).message || e).slice(0, 300), tries: j.tries + 1 }); }
  }
  return out({ done });
});
