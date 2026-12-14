import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { gemini, parseJson, MODELS } from "./gem.ts";
const ALLOWED_ORIGINS = new Set([
  "https://www.britlandacademy.co.uk",
  "https://britlandacademy.co.uk",
  "http://127.0.0.1:8080",
  "http://localhost:8080",
]);
function corsHeaders(req: Request): Record<string, string> {
  const origin = req.headers.get("origin") || "";
  const h: Record<string, string> = {
    "content-type": "application/json",
    "access-control-allow-headers": "authorization, x-client-info, apikey, content-type, x-cron-secret, x-secret",
    "access-control-allow-methods": "POST, OPTIONS",
    "vary": "Origin",
  };
  if (ALLOWED_ORIGINS.has(origin)) h["access-control-allow-origin"] = origin;
  return h;
}

Deno.serve(async (req) => {
  const H = corsHeaders(req);
  const out = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: H });
  if (req.method === "OPTIONS") return new Response("ok", { headers: H });
  const b = await req.json().catch(() => ({}));
  // ping: so diz se a chave existe (nao chama o Gemini)
  if (b.action === "ping") return out({ ok: true, hasKey: !!Deno.env.get("GEMINI_API_KEY"), model: MODELS[0], fallback: MODELS[1] || null });

  // selftest: testa cada modelo com um pedido minimo. Exige um codigo de uso unico gravado em ai_selftest (vale 10 min).
  if (b.action === "selftest") {
    const s0 = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const tk = String(b.token || "");
    const { data: row } = await s0.from("ai_selftest").delete().eq("token", tk).gte("created_at", new Date(Date.now() - 600e3).toISOString()).select("token");
    if (!tk || !row?.length) return out({ error: "forbidden" }, 403);
    const res: any[] = [];
    const ping = { contents: [{ role: "user", parts: [{ text: "Responda SOMENTE o JSON {\"ok\":true,\"palavra\":\"leão\"}" }] }], generationConfig: { maxOutputTokens: 300, responseMimeType: "application/json" } };
    for (const m of MODELS) {
      const t0 = Date.now();
      try { const t = await gemini(ping, { fn: "selftest", models: [m], tries: 1, timeoutMs: 25000 }); res.push({ model: m, ok: true, ms: Date.now() - t0, text: t.slice(0, 120) }); }
      catch (e) { res.push({ model: m, ok: false, ms: Date.now() - t0, err: String((e as Error).message).slice(0, 300) }); }
    }
    return out({ results: res });
  }

  const url = Deno.env.get("SUPABASE_URL")!;
  const uc = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: req.headers.get("Authorization") || "" } } });
  const { data: u } = await uc.auth.getUser();
  if (!u?.user) return out({ error: "auth" }, 401);
  const sb = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data: me } = await sb.from("profiles").select("is_admin").eq("id", u.user.id).maybeSingle();
  if (!me?.is_admin) return out({ error: "forbidden" }, 403);

  try {
    if (b.action === "caption") {
      const lang = b.lang === "es" ? "espanhol" : "inglês";
      const sys = "Você escreve legendas curtas para as redes sociais (Instagram e WhatsApp) da Britland Academy, escola de " + lang + " do professor Paulo. Escreva em português do Brasil, com os termos em " + lang + " quando fizer sentido. Tom caloroso e direto, sem exageros, no máximo 3 emojis. NUNCA mencione o método Callan. Não invente fatos. Responda SOMENTE um JSON: {\"versoes\":[\"curta\",\"media\",\"longa\"]} com 3 versões (até 120, 250 e 450 caracteres).";
      const usr = "Ocasião: " + String(b.occasion || "").slice(0, 120) + "\nTexto-base: " + String(b.text || "").slice(0, 800) + "\nObservação: " + String(b.note || "").slice(0, 300);
      const t = await gemini({
        systemInstruction: { parts: [{ text: sys }] },
        contents: [{ role: "user", parts: [{ text: usr }] }],
        generationConfig: { temperature: 0.8, maxOutputTokens: 3000, responseMimeType: "application/json" },
      }, { fn: "ai-text", timeoutMs: 30000 });
      let v: string[] = [];
      try { v = parseJson(t).versoes || []; } catch { v = [t]; }
      return out({ versions: v.map(String).slice(0, 3) });
    }
    return out({ error: "bad-request" }, 400);
  } catch (e) {
    const m = String((e as Error).message || e);
    return out({ error: m === "no-key" ? "no-key" : "ai-failed", detail: m.slice(0, 300) }, m === "no-key" ? 503 : 502);
  }
});
