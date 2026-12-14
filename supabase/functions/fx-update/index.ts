// fx-update: atualiza diariamente a cotacao (unidades por 1 EUR): credito do Ambassador e precos internacionais.
// Fonte principal: open.er-api.com (todas as moedas); reserva: Frankfurter (BCE). Deploy com verify_jwt = false (chamada pelo pg_cron com x-cron-secret).
import { createClient } from "npm:@supabase/supabase-js@2";
const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const WANT = ["BRL","GBP","USD","CAD","ARS","CLP","COP","PEN","UYU","MXN","BOB","PYG","CRC","GTQ","HNL","NIO","DOP","VES"];
async function cronOk(req: Request): Promise<boolean> {
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
  if (key && req.headers.get("authorization") === "Bearer " + key) return true;
  const s = req.headers.get("x-cron-secret") || "";
  if (!s) return false;
  const { data } = await admin.rpc("cron_ok", { p: s });
  return data === true;
}
async function get(): Promise<Record<string, number>> {
  try {
    const r = await fetch("https://open.er-api.com/v6/latest/EUR");
    const j = await r.json();
    if (j && j.rates && j.rates.USD) return j.rates;
  } catch (_) { /* tenta a reserva */ }
  const r = await fetch("https://api.frankfurter.dev/v1/latest?base=EUR&symbols=BRL,GBP,USD,CAD,MXN");
  const j = await r.json();
  return j.rates || {};
}
Deno.serve(async (req) => {
  if (!(await cronOk(req))) return new Response(JSON.stringify({ error: "forbidden" }), { status: 403, headers: { "content-type": "application/json" } });
  try {
    const rates = await get();
    const rows = WANT.filter((c) => Number(rates[c]) > 0).map((cur) => ({ cur, per_eur: Number(rates[cur]) }));
    if (!rows.length) return new Response(JSON.stringify({ error: "sem taxas" }), { status: 502, headers: { "content-type": "application/json" } });
    const { error } = await admin.from("ambassador_fx").upsert(rows, { onConflict: "cur" });
    if (error) throw error;
    return new Response(JSON.stringify({ ok: true, n: rows.length }), { headers: { "content-type": "application/json" } });
  } catch (e) {
    console.error("fx-update", e);
    return new Response(JSON.stringify({ error: "interno" }), { status: 500, headers: { "content-type": "application/json" } });
  }
});
