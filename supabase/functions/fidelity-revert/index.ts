// fidelity-revert: ao fim da fidelidade (cartao6 = 6 meses, cartao12 = 12 meses) a assinatura volta sozinha ao preco de tabela.
// Roda 1x/dia pelo pg_cron (x-cron-secret do Vault). Por seguranca comeca em DRY-RUN: so registra e responde o que faria.
// Para valer de verdade: secret FIDELITY_DRY_RUN=0. Corpo opcional: {"dry":true|false} so pode FORCAR dry (nunca desliga o dry do secret).
// Segredos: ASAAS_API_KEY, ASAAS_ENV, STRIPE_SECRET_KEY (ou STRIPE_KEY).
import { createClient } from "npm:@supabase/supabase-js@2";
const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const J = { "content-type": "application/json" };
const out = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: J });
const ASAAS_KEY = Deno.env.get("ASAAS_API_KEY") || "";
const ASAAS_URL = (Deno.env.get("ASAAS_ENV") || "production") === "sandbox" ? "https://api-sandbox.asaas.com/v3" : "https://api.asaas.com/v3";
const STRIPE_KEY = Deno.env.get("STRIPE_SECRET_KEY") || Deno.env.get("STRIPE_KEY") || "";

async function cronOk(req: Request) {
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (key && req.headers.get("authorization") === "Bearer " + key) return true;
  const s = req.headers.get("x-cron-secret");
  if (!s) return false;
  const { data } = await sb.rpc("cron_ok", { p: s });
  return data === true;
}
async function asaas(path: string, method = "GET", body?: unknown) {
  const r = await fetch(ASAAS_URL + path, { method, headers: { access_token: ASAAS_KEY, "content-type": "application/json", "user-agent": "BritlandAcademy" }, body: body ? JSON.stringify(body) : undefined });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j?.errors?.[0]?.description || `asaas ${r.status}`);
  return j;
}
function form(o: Record<string, unknown>, pre = "", acc: string[] = []) {
  for (const [k, v] of Object.entries(o)) {
    if (v === undefined || v === null) continue;
    const key = pre ? `${pre}[${k}]` : k;
    if (typeof v === "object") form(v as Record<string, unknown>, key, acc); else acc.push(`${encodeURIComponent(key)}=${encodeURIComponent(String(v))}`);
  }
  return acc.join("&");
}
async function stripe(path: string, body?: Record<string, unknown>) {
  const r = await fetch("https://api.stripe.com/v1" + path, { method: body ? "POST" : "GET", headers: { authorization: `Bearer ${STRIPE_KEY}`, "content-type": "application/x-www-form-urlencoded", "stripe-version": "2024-06-20" }, body: body ? form(body) : undefined });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j?.error?.message || `stripe ${r.status}`);
  return j;
}
const addMonths = (d: Date, n: number) => { const x = new Date(d); x.setUTCMonth(x.getUTCMonth() + n); return x; };

Deno.serve(async (req) => {
  if (!(await cronOk(req))) return out({ error: "forbidden" }, 403);
  let body: any = {}; try { body = await req.json(); } catch { /* sem corpo */ }
  const dry = Deno.env.get("FIDELITY_DRY_RUN") !== "0" || body?.dry === true;
  try {
    const { data: pr } = await sb.from("pricing").select("data").eq("id", 1).single();
    const plans = (pr?.data?.plans || {}) as Record<string, { nome?: string; BRL: number; EUR: number }>;
    const { data: rows, error } = await sb.from("checkouts")
      .select("id,user_id,plano,periodo,moeda,gateway,gateway_ref,paid_at,desconto")
      .in("periodo", ["cartao6", "cartao12"]).eq("status", "paid").is("fid_reverted_at", null).not("paid_at", "is", null).not("gateway_ref", "is", null);
    if (error) throw error;
    const now = new Date(), res: unknown[] = [];
    for (const c of rows || []) {
      const end = addMonths(new Date(c.paid_at), c.periodo === "cartao12" ? 12 : 6);
      if (end > now) continue;
      const p = Object.values(plans).find((x) => x?.nome === c.plano);
      if (!p) { res.push({ id: c.id, skip: "plano sem tabela" }); continue; }
      if (c.desconto === "dupla") { res.push({ id: c.id, skip: "dupla: revisar manualmente" }); continue; }
      const cents = Math.round(Number(c.moeda === "BRL" ? p.BRL : p.EUR) * 100);
      const item: Record<string, unknown> = { id: c.id, gateway: c.gateway, plano: c.plano, novo_valor_centavos: cents, fim_fidelidade: end.toISOString().slice(0, 10), dry };
      if (!dry) {
        try {
          if (c.gateway === "asaas") await asaas(`/subscriptions/${c.gateway_ref}`, "PUT", { value: cents / 100, updatePendingPayments: true });
          else {
            const sub = await stripe(`/subscriptions/${c.gateway_ref}`);
            const itemId = sub?.items?.data?.[0]?.id;
            if (!itemId) throw new Error("assinatura Stripe sem item");
            const price = await stripe("/prices", { currency: "eur", unit_amount: cents, recurring: { interval: "month" }, product_data: { name: c.plano } });
            await stripe(`/subscriptions/${c.gateway_ref}`, { items: [{ id: itemId, price: price.id }], proration_behavior: "none" });
          }
          await sb.from("checkouts").update({ fid_reverted_at: new Date().toISOString() }).eq("id", c.id);
          item.ok = true;
        } catch (e) { item.erro = String((e as Error).message); console.error("fidelity-revert", c.id, e); }
      }
      res.push(item);
    }
    console.log("fidelity-revert", JSON.stringify({ dry, n: res.length }));
    return out({ ok: true, dry, processados: res });
  } catch (e) {
    console.error("fidelity-revert", e);
    return out({ error: "interno" }, 500);
  }
});
