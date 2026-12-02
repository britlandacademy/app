// track: recebe a visita anonima (js/track.js), descobre o pais pelo cabecalho da rede (sem guardar o IP) e chama public.track_visit.
// Deploy com "Verify JWT" DESLIGADO (o site publico nao tem login).
import { createClient } from "npm:@supabase/supabase-js@2";
const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const H = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "POST,OPTIONS" };
const names = new Intl.DisplayNames(["pt-BR"], { type: "region" });
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: H });
  try {
    const ua = req.headers.get("user-agent") || "";
    if (/bot|crawl|spider|headless|lighthouse|preview/i.test(ua)) return new Response("ok", { headers: H });
    const p = JSON.parse(await req.text());
    const cc = (req.headers.get("cf-ipcountry") || "").toUpperCase();
    if (/^[A-Z]{2}$/.test(cc) && cc !== "XX" && cc !== "T1") { p.cc = cc; try { p.country = names.of(cc); } catch (_) { /* usa o fuso */ } }
    const city = req.headers.get("cf-ipcity");
    if (city) { try { p.city = decodeURIComponent(city); } catch (_) { p.city = city; } }
    await db.rpc("track_visit", { p });
  } catch (_) { /* nunca quebra a pagina */ }
  return new Response("ok", { headers: H });
});
