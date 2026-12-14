// track: recebe a visita anonima (js/track.js), descobre o pais pelo cabecalho da rede (sem guardar o IP) e chama public.track_visit.
// Deploy com "Verify JWT" DESLIGADO (o site publico nao tem login).
import { createClient } from "npm:@supabase/supabase-js@2";
const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const ALLOWED_ORIGINS = new Set([
  "https://www.britlandacademy.co.uk",
  "https://britlandacademy.co.uk",
  "http://127.0.0.1:8080",
  "http://localhost:8080",
]);
function corsHeaders(req: Request): Record<string, string> {
  const origin = req.headers.get("origin") || "";
  const h: Record<string, string> = {
    "access-control-allow-headers": "authorization, x-client-info, apikey, content-type",
    "access-control-allow-methods": "POST, OPTIONS",
    "vary": "Origin",
  };
  if (ALLOWED_ORIGINS.has(origin)) h["access-control-allow-origin"] = origin;
  return h;
}
const names = new Intl.DisplayNames(["pt-BR"], { type: "region" });
Deno.serve(async (req) => {
  const H = corsHeaders(req);
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: H });
  if (req.method !== "POST") return new Response("method", { status: 405, headers: H });
  const origin = req.headers.get("origin") || "";
  if (origin && !ALLOWED_ORIGINS.has(origin)) return new Response("forbidden", { status: 403, headers: H });
  try {
    const ua = req.headers.get("user-agent") || "";
    if (/bot|crawl|spider|headless|lighthouse|preview/i.test(ua)) return new Response("ok", { headers: H });
    const raw = await req.text();
    if (raw.length > 4096) return new Response("too-large", { status: 413, headers: H });
    const p = JSON.parse(raw);
    if (!p || typeof p !== "object" || Array.isArray(p)) return new Response("bad", { status: 400, headers: H });
    const cc = (req.headers.get("cf-ipcountry") || "").toUpperCase();
    if (/^[A-Z]{2}$/.test(cc) && cc !== "XX" && cc !== "T1") { p.cc = cc; try { p.country = names.of(cc); } catch (_) { /* usa o fuso */ } }
    const city = req.headers.get("cf-ipcity");
    if (city) { try { p.city = decodeURIComponent(city); } catch (_) { p.city = city; } }
    await db.rpc("track_visit", { p });
  } catch (_) { /* nunca quebra a pagina */ }
  return new Response("ok", { headers: H });
});
