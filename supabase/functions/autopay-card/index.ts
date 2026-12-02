// autopay-card: o aluno troca o cartao do debito automatico (Stripe EUR: SetupIntent sem cobranca; Asaas BRL: tokenizacao).
// Depois de salvar o cartao novo, zera as tentativas das parcelas em aberto e vencidas (ate 5 dias) e cobra agora com o cartao novo.
// Acoes: { action: "setup" } (Stripe, devolve clientSecret) | { action: "confirm", setup_intent } (Stripe) | { action: "setup", card, holder } (Asaas, ja salva).
// Deploy com verify_jwt = true.
import { createClient } from "npm:@supabase/supabase-js@2";

const URL_ = Deno.env.get("SUPABASE_URL")!;
const SRK = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const sb = createClient(URL_, SRK, { auth: { persistSession: false } });
const CORS = {
  "access-control-allow-origin": "*",
  "access-control-allow-headers": "authorization, x-client-info, apikey, content-type",
  "access-control-allow-methods": "POST, OPTIONS",
};
const out = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...CORS, "content-type": "application/json" } });
const ASAAS_KEY = Deno.env.get("ASAAS_API_KEY") || "";
const ASAAS_URL = (Deno.env.get("ASAAS_ENV") || "production") === "sandbox" ? "https://api-sandbox.asaas.com/v3" : "https://api.asaas.com/v3";
const STRIPE_KEY = Deno.env.get("STRIPE_SECRET_KEY") || "";
const STRIPE_PK = Deno.env.get("STRIPE_PUBLISHABLE_KEY") || "";
const onlyDigits = (s: unknown) => String(s ?? "").replace(/\D/g, "");
const isoBR = () => new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10);
const addDays = (iso: string, n: number) => { const d = new Date(iso + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

function form(o: Record<string, unknown>) {
  return Object.entries(o).filter(([, v]) => v !== undefined && v !== null).map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`).join("&");
}
async function stripe(path: string, body?: Record<string, unknown>) {
  const r = await fetch("https://api.stripe.com/v1" + path, {
    method: body ? "POST" : "GET",
    headers: { authorization: `Bearer ${STRIPE_KEY}`, "content-type": "application/x-www-form-urlencoded", "stripe-version": "2024-06-20" },
    body: body ? form(body) : undefined,
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(j?.error?.message || `stripe ${r.status}`), { user: true });
  return j;
}
async function asaas(path: string, body: unknown) {
  const r = await fetch(ASAAS_URL + path, { method: "POST", headers: { access_token: ASAAS_KEY, "content-type": "application/json", "user-agent": "BritlandAcademy" }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error((j?.errors?.[0]?.description as string) || `asaas ${r.status}`), { user: true });
  return j;
}

/* cartao novo vale ja para o debito em aberto: zera as tentativas das parcelas vencidas ate 5 dias e cobra agora */
async function chargeNow(uid: string) {
  const today = isoBR();
  const { data: subs } = await sb.from("subs").select("id").eq("user_id", uid);
  const ids = (subs || []).map((s: any) => s.id);
  if (ids.length) {
    await sb.from("charges").update({ auto_tries: 0, auto_last: null, auto_err: null })
      .in("sub_id", ids).is("paid_on", null).lte("due_date", today).gte("due_date", addDays(today, -5)).gt("auto_tries", 0);
  }
  try {
    const r = await fetch(`${URL_}/functions/v1/autopay-run`, {
      method: "POST", headers: { authorization: `Bearer ${SRK}`, "content-type": "application/json" }, body: JSON.stringify({ force: true, user_id: uid }),
    });
    return await r.json().catch(() => ({}));
  } catch (_e) { return {}; }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return out({ error: "method" }, 405);
  const auth = req.headers.get("authorization") || "";
  const { data: u } = await sb.auth.getUser(auth.replace(/^Bearer\s+/i, ""));
  const user = u?.user;
  if (!user) return out({ error: "login" }, 401);
  let b: any = {};
  try { b = await req.json(); } catch { return out({ error: "json" }, 400); }

  const gateway = b.gateway === "asaas" ? "asaas" : "stripe";
  const { data: ap } = await sb.from("autopay").select("*").eq("user_id", user.id).eq("gateway", gateway).eq("active", true).maybeSingle();
  if (!ap) return out({ error: "sem-debito" }, 404);

  try {
    if (gateway === "stripe") {
      if (!(STRIPE_KEY && STRIPE_PK)) return out({ error: "stripe-off" }, 503);
      if (b.action === "setup") {
        const si = await stripe("/setup_intents", { customer: ap.customer_id, usage: "off_session", "payment_method_types[]": "card", "metadata[student_id]": user.id, "metadata[kind]": "autopay_swap" });
        return out({ kind: "stripe", clientSecret: si.client_secret, pk: STRIPE_PK, id: si.id });
      }
      if (b.action === "confirm") {
        const si = await stripe(`/setup_intents/${encodeURIComponent(String(b.setup_intent || ""))}`);
        if (si.status !== "succeeded" || si.customer !== ap.customer_id || si.metadata?.student_id !== user.id || !si.payment_method) return out({ error: "setup" }, 400);
        const pm = await stripe(`/payment_methods/${si.payment_method}`);
        await sb.from("autopay").update({ method_ref: si.payment_method, brand: pm?.card?.brand ?? null, last4: pm?.card?.last4 ?? null, active: true, canceled_at: null }).eq("id", ap.id);
        const r = await chargeNow(user.id);
        return out({ ok: true, brand: pm?.card?.brand ?? null, last4: pm?.card?.last4 ?? null, charge: r });
      }
      return out({ error: "action" }, 400);
    }
    /* Asaas: tokeniza o cartao novo (sem cobrar) e guarda o token */
    if (!ASAAS_KEY) return out({ error: "asaas-off" }, 503);
    if (b.action !== "setup") return out({ error: "action" }, 400);
    const cc = b.card || {}, h = b.holder || {};
    const [mm, yy] = String(cc.exp || "").split("/").map((x: string) => x.trim());
    const { data: prof } = await sb.from("profiles").select("name,email").eq("id", user.id).maybeSingle();
    const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || undefined;
    const t = await asaas("/creditCard/tokenizeCreditCard", {
      customer: ap.customer_id,
      creditCard: { holderName: String(cc.name || prof?.name || "").slice(0, 100), number: onlyDigits(cc.number), expiryMonth: mm, expiryYear: yy && yy.length === 2 ? "20" + yy : yy, ccv: onlyDigits(cc.cvc) },
      creditCardHolderInfo: { name: String(cc.name || prof?.name || "").slice(0, 100), email: String(prof?.email || user.email || ""), cpfCnpj: onlyDigits(h.cpf), postalCode: onlyDigits(h.cep), addressNumber: String(h.number || "").slice(0, 10), phone: onlyDigits(h.phone), mobilePhone: onlyDigits(h.phone) },
      remoteIp: ip,
    });
    if (!t?.creditCardToken) return out({ error: "gateway", message: "Cartão não aceito. Confira os dados." }, 402);
    await sb.from("autopay").update({ method_ref: String(t.creditCardToken), brand: t.creditCardBrand ? String(t.creditCardBrand).slice(0, 30) : null, last4: onlyDigits(t.creditCardNumber).slice(-4) || null, remote_ip: ip || ap.remote_ip, active: true, canceled_at: null }).eq("id", ap.id);
    const r = await chargeNow(user.id);
    return out({ ok: true, brand: t.creditCardBrand ?? null, last4: onlyDigits(t.creditCardNumber).slice(-4) || null, charge: r });
  } catch (e) {
    const usr = (e as any)?.user;
    console.error("autopay-card", usr ? (e as Error).message : e); // nunca registra dados de cartao
    return out({ error: usr ? "gateway" : "interno", message: usr ? String((e as Error).message).slice(0, 300) : null }, usr ? 402 : 500);
  }
});
