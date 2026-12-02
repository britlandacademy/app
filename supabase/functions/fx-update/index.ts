// fx-update: atualiza diariamente a cotacao (unidades por 1 EUR) usada no credito do Ambassador.
// Fonte: Frankfurter (taxas do Banco Central Europeu), gratuita e sem chave. Deploy com verify_jwt = false (chamada pelo pg_cron).
import { createClient } from "npm:@supabase/supabase-js@2";
const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
Deno.serve(async () => {
  try {
    const r = await fetch("https://api.frankfurter.dev/v1/latest?base=EUR&symbols=BRL,GBP,USD");
    const j = await r.json();
    const rows = Object.entries(j.rates || {}).filter(([, v]) => Number(v) > 0).map(([cur, v]) => ({ cur, per_eur: Number(v) }));
    if (!rows.length) return new Response(JSON.stringify({ error: "sem taxas" }), { status: 502 });
    const { error } = await admin.from("ambassador_fx").upsert(rows, { onConflict: "cur" });
    if (error) throw error;
    return new Response(JSON.stringify({ ok: true, date: j.date, rows }), { headers: { "content-type": "application/json" } });
  } catch (e) {
    console.error("fx-update", e);
    return new Response(JSON.stringify({ error: "interno" }), { status: 500 });
  }
});
