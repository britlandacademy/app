import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { gemini, parseJson } from "./gem.ts";
const ALLOWED_ORIGINS = new Set(["https://www.britlandacademy.co.uk", "https://britlandacademy.co.uk", "http://127.0.0.1:8080", "http://localhost:8080"]);
function corsHeaders(req: Request) {
  const origin = req.headers.get("origin") || "";
  const h: Record<string, string> = {
    "content-type": "application/json",
    "access-control-allow-headers": "authorization, x-client-info, apikey, content-type",
    "access-control-allow-methods": "POST, OPTIONS",
    vary: "Origin",
  };
  if (ALLOWED_ORIGINS.has(origin)) h["access-control-allow-origin"] = origin;
  return h;
}
async function ipHash(req: Request): Promise<string> {
  const rawIp = (req.headers.get("cf-connecting-ip") || req.headers.get("x-forwarded-for") || "").split(",")[0].trim();
  if (!rawIp) return "";
  const salt = (Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "").slice(0, 16);
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(salt + ":" + rawIp));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 32);
}
const DAILY = 60;
const OK = ["A1", "A2", "B1", "B2", "C1", "C2"];

Deno.serve(async (req) => {
  const H = corsHeaders(req);
  const out = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: H });
  if (req.method === "OPTIONS") return new Response("ok", { headers: H });
  const origin = req.headers.get("origin") || "";
  if (origin && !ALLOWED_ORIGINS.has(origin)) return out({ skip: "origin" }, 403);
  if (req.method !== "POST") return out({ skip: "method" }, 405);
  const b = await req.json().catch(() => ({}));
  const contact = String(b.contact || "").trim().toLowerCase().slice(0, 200);
  const audio = String(b.audio || "");
  const lang = b.lang === "es" ? "Spanish" : "English";
  const prompt = String(b.prompt || "").slice(0, 300);
  // so audio WAV curto (ate ~40 s a 16 kHz)
  if (!contact || !audio || audio.length < 1000 || audio.length > 2_600_000 || !audio.startsWith("UklGR")) return out({ skip: "bad" });
  if (!Deno.env.get("GEMINI_API_KEY")) return out({ skip: "no-key" });
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const d7 = new Date(Date.now() - 7 * 864e5).toISOString(), d1 = new Date(Date.now() - 864e5).toISOString();
  const a = await sb.from("placement_speech_log").select("id", { count: "exact", head: true }).eq("contact", contact).gte("created_at", d7);
  if ((a.count || 0) >= 1) return out({ skip: "limit" });
  const iph = await ipHash(req);
  if (iph) {
    const ipRes = await sb.from("placement_speech_log").select("id", { count: "exact", head: true }).eq("ip_hash", iph).gte("created_at", d1);
    if ((ipRes.count || 0) >= 2) return out({ skip: "limit" });
  }
  const c = await sb.from("placement_speech_log").select("id", { count: "exact", head: true }).gte("created_at", d1);
  if ((c.count || 0) >= DAILY) return out({ skip: "daily" });
  const ins = await sb.from("placement_speech_log").insert({ contact, ip_hash: iph || null }).select("id").single();
  try {
    const sys = "You are a CEFR examiner for a language school. Listen to a short spoken answer by an adult learner of " + lang + ". Estimate the CEFR level shown ONLY by this recording (A1, A2, B1, B2, C1 or C2). Judge range and accuracy of grammar, vocabulary, fluency and coherence. Be fair and conservative: do not give a higher level than the speech clearly shows. Ignore accent, microphone quality and background noise unless they make the speech impossible to understand. The learner was asked: \"" + prompt + "\". If the recording is silent, unintelligible or not in " + lang + ", answer \"unclear\". Reply ONLY with JSON: {\"cefr\":\"A1|A2|B1|B2|C1|C2|unclear\",\"grammar\":0-5,\"vocabulary\":0-5,\"fluency\":0-5,\"on_topic\":true|false,\"note\":\"one short sentence in Brazilian Portuguese for the teacher\"}";
    let t = "";
    try {
      t = await gemini({
        systemInstruction: { parts: [{ text: sys }] },
        contents: [{ role: "user", parts: [{ inlineData: { mimeType: "audio/wav", data: audio } }, { text: "Evaluate this recording." }] }],
        generationConfig: { temperature: 0.2, maxOutputTokens: 1500, responseMimeType: "application/json" },
      }, { fn: "placement-speech", fast: true, timeoutMs: 25000 });
    } catch (_e) {
      // a IA falhou: libera o aluno para tentar de novo
      if (ins.data?.id) await sb.from("placement_speech_log").delete().eq("id", ins.data.id);
      return out({ skip: "ai-failed" });
    }
    let o: any = {};
    try { o = parseJson(t); } catch { return out({ skip: "parse" }); }
    const cefr = OK.includes(String(o.cefr)) ? String(o.cefr) : "unclear";
    const n = (x: unknown) => Math.max(0, Math.min(5, Math.round(Number(x) || 0)));
    if (ins.data?.id) await sb.from("placement_speech_log").update({ cefr }).eq("id", ins.data.id);
    return out({ cefr, g: n(o.grammar), v: n(o.vocabulary), f: n(o.fluency), on: o.on_topic !== false, note: String(o.note || "").slice(0, 220) });
  } catch (e) {
    console.error("placement-speech failed:", String((e as Error).message || e).slice(0, 300));
    return out({ skip: "error" });
  }
});
