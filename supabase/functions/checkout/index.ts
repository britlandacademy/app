// checkout: pagamento dentro do app.
//   Pix (BRL, Asaas): cobranca avulsa (a vista) ou assinatura mensal por Pix; devolve QR Code e copia-e-cola.
//   Cartao (BRL, Asaas): assinatura mensal no cartao (mensal ou fidelidade de 6 meses), dados enviados uma vez e tokenizados pelo Asaas.
//   Cartao (EUR, Stripe): assinatura (mensal/fidelidade) ou PaymentIntent (a vista); devolve client_secret para o Payment Element.
// O preco e sempre recalculado aqui (o navegador nao decide valor). Dados de cartao nunca sao gravados nem registrados em log.
// Segredos: ASAAS_API_KEY, ASAAS_ENV (sandbox|production), STRIPE_SECRET_KEY, STRIPE_PUBLISHABLE_KEY.
//   Mensalidade (charge_id): Pix ou cartao (BRL) e cartao (EUR) numa cobranca unica; o webhook marca a parcela como paga.
// Deploy com verify_jwt = true.
import { createClient } from "npm:@supabase/supabase-js@2";

const URL_ = Deno.env.get("SUPABASE_URL")!;
const admin = createClient(URL_, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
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

/* ---------- regras de preco: lidas da tabela public.pricing (aba Precos do painel); espelho de js/planpick.js ---------- */
const fam = (slug: string) => slug.replace(/-(brl|eur)$/, "");
type Pricing = { dupla?: { BRL: number; EUR: number; xfer: number }; plans: Record<string, { BRL: number; EUR: number; xfer: number }>; disc: Record<string, number>; promo: { until?: string; cartao6_BRL?: number; avista6?: number } };
let PRICING: Pricing = { plans: {}, disc: { cartao6_BRL: 6, cartao6_EUR: 6, cartao12_BRL: 10, cartao12_EUR: 10, avista3: 5, avista6: 10, avista12: 15 }, promo: {}, dupla: { BRL: 441, EUR: 105, xfer: 5.1 } };
async function loadPricing() {
  const { data } = await admin.from("pricing").select("data").eq("id", 1).maybeSingle();
  if (data?.data) PRICING = data.data as Pricing;
}
const promo = () => !!PRICING.promo?.until && Date.now() < Date.parse(PRICING.promo.until);
function periodOf(k: string, cur: string) {
  const d = PRICING.disc, p = PRICING.promo;
  switch (k) {
    case "mensal": return { off: 0, months: 1 };
    case "cartao6": return { off: cur === "BRL" ? (promo() ? p.cartao6_BRL ?? d.cartao6_BRL : d.cartao6_BRL) : d.cartao6_EUR, months: 1 };
    case "cartao12": return { off: cur === "BRL" ? d.cartao12_BRL : d.cartao12_EUR, months: 1 };
    case "avista3": return { off: d.avista3, months: 3 };
    case "avista6": return { off: promo() ? p.avista6 ?? d.avista6 : d.avista6, months: 6 };
    case "avista12": return { off: d.avista12, months: 12 };
  }
  return null;
}
/* formas aceitas por moeda e periodo: cartao so no mes a mes e no plano 6 meses no cartao */
function allowed(cur: string, per: string, metodo: string) {
  if (metodo === "card") return per === "mensal" || per === "cartao6" || per === "cartao12";
  if (cur === "BRL" && metodo === "pix") return per === "mensal" || per === "avista6" || per === "avista12";
  return false;
}
/* EUR: billing_plans guarda o preco por transferencia; o cartao usa o preco cheio da tabela pricing */
function cardCents(slug: string, xferCents: number) {
  const q = PRICING.plans[fam(slug)];
  if (q && Math.round((q.EUR - q.xfer) * 100) === xferCents) return Math.round(q.EUR * 100);
  return Math.ceil((xferCents / 100 + 0.25) / 0.9485) * 100;
}

/* ---------- utilidades ---------- */
const onlyDigits = (s: unknown) => String(s ?? "").replace(/\D/g, "");
function cpfOk(c: string) {
  if (c.length !== 11 || /^(\d)\1+$/.test(c)) return false;
  const dv = (n: number) => { let s = 0; for (let i = 0; i < n; i++) s += +c[i] * (n + 1 - i); const r = (s * 10) % 11; return r === 10 ? 0 : r; };
  return dv(9) === +c[9] && dv(10) === +c[10];
}
const todayBR = () => new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10);

/* debito automatico: guarda o cartao (Stripe: payment method; Asaas: creditCardToken) com a autorizacao do aluno */
async function saveAutopay(gateway: string, uid: string, customer: string, ref: string, brand: unknown, last4: unknown, ip: string | undefined, ckId: number) {
  const { error } = await admin.from("autopay").upsert({
    user_id: uid, gateway, customer_id: customer, method_ref: ref, brand: brand ? String(brand).slice(0, 30) : null,
    last4: last4 ? String(last4).replace(/\D/g, "").slice(-4) : null, remote_ip: ip || null, active: true,
    consent_at: new Date().toISOString(), from_checkout: ckId, canceled_at: null,
  }, { onConflict: "user_id,gateway" });
  if (error) console.error("autopay", gateway, error.message);
}

async function asaas(path: string, init: { method?: string; body?: unknown } = {}) {
  const r = await fetch(ASAAS_URL + path, {
    method: init.method || "GET",
    headers: { "access_token": ASAAS_KEY, "content-type": "application/json", "user-agent": "BritlandAcademy" },
    body: init.body ? JSON.stringify(init.body) : undefined,
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) {
    const msg = (j?.errors?.[0]?.description as string) || `asaas ${r.status}`;
    throw Object.assign(new Error(msg), { user: true });
  }
  return j;
}

function form(o: Record<string, unknown>, pre = "", acc: string[] = []) {
  for (const [k, v] of Object.entries(o)) {
    if (v === undefined || v === null) continue;
    const key = pre ? `${pre}[${k}]` : k;
    if (typeof v === "object" && !Array.isArray(v)) form(v as Record<string, unknown>, key, acc);
    else if (Array.isArray(v)) v.forEach((x, i) => typeof x === "object" ? form(x as Record<string, unknown>, `${key}[${i}]`, acc) : acc.push(`${encodeURIComponent(`${key}[]`)}=${encodeURIComponent(String(x))}`));
    else acc.push(`${encodeURIComponent(key)}=${encodeURIComponent(String(v))}`);
  }
  return acc.join("&");
}
async function stripe(path: string, body?: Record<string, unknown>) {
  const r = await fetch("https://api.stripe.com/v1" + path, {
    method: body ? "POST" : "GET",
    headers: { "authorization": `Bearer ${STRIPE_KEY}`, "content-type": "application/x-www-form-urlencoded", "stripe-version": "2024-06-20" },
    body: body ? form(body) : undefined,
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(j?.error?.message || `stripe ${r.status}`), { user: true });
  return j;
}

/* ---------- handler ---------- */
Deno.serve(async (req) => {
  try { await loadPricing(); } catch (_) { /* fica com o padrao */ }
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return out({ error: "method" }, 405);

  const auth = req.headers.get("authorization") || "";
  const { data: u } = await admin.auth.getUser(auth.replace(/^Bearer\s+/i, ""));
  const user = u?.user;
  if (!user) return out({ error: "login" }, 401);

  let b: any = {};
  try { b = await req.json(); } catch { return out({ error: "json" }, 400); }

  /* o app pergunta o que esta ligado para mostrar ou apagar cada forma de pagamento */
  if (b.action === "config") return out({ asaas: !!ASAAS_KEY, stripe: !!(STRIPE_KEY && STRIPE_PK), stripePk: STRIPE_PK || null });

  if (b.action !== "start") return out({ error: "action" }, 400);

  const metodo = String(b.metodo || "");
  /* "autopay": o aluno deixou marcada a caixa de debito automatico; so vale para mensalidade paga no cartao */
  const wantAuto = b.autopay === true && !!b.charge_id && metodo === "card";
  /* "job": o que vai ser cobrado. Ou um plano novo (slug + periodo), ou uma mensalidade ja lancada (charge_id). */
  let slug: string, per: string, cur: string, months: number, mensal: number, total: number, ref: string, desc: string,
    plano: string, via: string | null = null, chargeId: number | null = null, once = false,
    refCents = 0, refCode: string | null = null, refAmb: string | null = null;
  if (b.charge_id) {
    /* mensalidade: o valor vem da parcela (charges), nunca do navegador */
    const cid = Number(b.charge_id);
    const { data: chg } = await admin.from("charges").select("id,sub_id,amount,currency,paid_on,title,due_date").eq("id", cid).maybeSingle();
    if (!chg) return out({ error: "cobranca" }, 404);
    const { data: sub } = chg.sub_id ? await admin.from("subs").select("user_id,plan").eq("id", chg.sub_id).maybeSingle() : { data: null };
    if (!sub || sub.user_id !== user.id) return out({ error: "cobranca" }, 403);
    if (chg.paid_on) return out({ error: "pago" }, 409);
    cur = chg.currency === "EUR" ? "EUR" : "BRL";
    if (!(cur === "BRL" ? (metodo === "pix" || metodo === "card") : metodo === "card")) return out({ error: "forma" }, 400);
    chargeId = chg.id; once = true; slug = "mensalidade"; per = "mensalidade"; months = 1;
    /* multa, juros (atraso > 5 dias) e cashback (>= 7 dias antes) vem do banco (charge_quote), nunca do navegador */
    const { data: qt } = await admin.rpc("charge_quote", { p_charge: chg.id });
    mensal = Math.round(Number(chg.amount) * 100);
    total = Math.round(Number(qt && qt.total != null ? qt.total : chg.amount) * 100);
    if (!(total > 0)) return out({ error: "valor" }, 400);
    plano = String(sub.plan || "Mensalidade");
    const ttl = chg.title || String(chg.due_date || "").split("-").reverse().join("/");
    ref = `${user.id}|charge|${chg.id}`;
    desc = `Britland Academy · Mensalidade ${plano} · ${ttl}`;
  } else {
    slug = String(b.slug || ""); per = String(b.periodo || "");
    const { data: plan } = await admin.from("billing_plans").select("id,slug,nome,moeda,valor_centavos").eq("slug", slug).maybeSingle();
    if (!plan) return out({ error: "plano" }, 400);
    cur = plan.moeda as string;
    const P = periodOf(per, cur);
    if (!P) return out({ error: "periodo" }, 400);
    if (!allowed(cur, per, metodo)) return out({ error: "forma" }, 400);
    /* dupla: preco fixo por aluno (tabela pricing, campo dupla), so no Fluency Club; descontos nao acumulam, vale o menor preco */
    let dupla = false;
    if (b.dupla && fam(slug) === "fluency-club") { // so com o vinculo ativo que o professor criou em Pagamentos
      const { data: dl } = await admin.from("promo_links").select("id").eq("kind", "dupla").eq("active", true).or(`owner_id.eq.${user.id},partner_id.eq.${user.id}`).limit(1);
      if (dl?.length) dupla = true;
    }
    const cardBasis = per === "mensal" || per === "cartao6" || per === "cartao12";
    const baseCents = cur === "EUR" && cardBasis ? cardCents(slug, plan.valor_centavos) : plan.valor_centavos;
    const dd = PRICING.dupla;
    const duplaCents = !dupla || !dd ? 0 : cur === "BRL" ? Math.round(Number(dd.BRL) * 100) : Math.round((Number(dd.EUR) - (cardBasis ? 0 : Number(dd.xfer || 0))) * 100);
    const periodCents = Math.round(baseCents * (1 - P.off / 100));
    const useDupla = duplaCents > 0 && duplaCents < periodCents;
    const off = useDupla ? Math.round((1 - duplaCents / baseCents) * 1000) / 10 : P.off;
    via = useDupla ? "dupla" : (P.off ? `${per}-${P.off}` : null);
    months = P.months; plano = plan.nome;
    mensal = useDupla ? duplaCents : periodCents;
    total = mensal * months;
    /* convite (Ambassador): 10% na 1a mensalidade de quem e novo (sem pagamento nem matricula) e nao e o proprio indicador.
       Nao acumula: se o desconto do periodo ja for igual ou maior, o convite nao se aplica. */
    const rcode = String(b.codigo || "").trim().toUpperCase().slice(0, 20);
    if (rcode) {
      try {
        const { data: amb } = await admin.from("ambassadors").select("id,user_id").eq("code", rcode).eq("active", true).maybeSingle();
        const { data: rp } = await admin.from("pricing").select("data").eq("id", 1).maybeSingle();
        const rdisc = Number(rp?.data?.ref?.disc ?? 10);
        if (amb && amb.user_id !== user.id && rdisc > off) {
          const [pc, sc] = await Promise.all([
            admin.from("checkouts").select("id", { count: "exact", head: true }).eq("user_id", user.id).eq("status", "paid"),
            admin.from("subs").select("id", { count: "exact", head: true }).eq("user_id", user.id)]);
          if (!pc.count && !sc.count) {
            refCents = Math.round(baseCents * (rdisc - off) / 100);
            if (refCents > 0 && refCents < mensal) { refCode = rcode; refAmb = amb.id; via = (via ? via + "+" : "") + "ref-" + rdisc; total -= refCents; } else refCents = 0;
          }
        }
      } catch (_) { refCents = 0; refCode = null; refAmb = null; }
    }
    ref = `${user.id}|${slug}|${per}`;
    desc = `Britland Academy · ${plan.nome}` + (months > 1 ? ` · ${months} meses` : "");
    once = per === "avista6" || per === "avista12";
  }
  if (cur === "BRL" && !ASAAS_KEY) return out({ error: "asaas-off" }, 503);
  if (cur === "EUR" && !(STRIPE_KEY && STRIPE_PK)) return out({ error: "stripe-off" }, 503);

  /* mensalidade por Pix: se ja existe um QR valido para esta parcela (do app ou do e-mail), devolve o mesmo para nao gerar duas cobrancas */
  if (chargeId && metodo === "pix") {
    const { data: op } = await admin.from("checkouts").select("id,pix_payload,pix_image,pix_expires_at,total_centavos").eq("charge_id", chargeId).eq("user_id", user.id).eq("metodo", "pix").eq("status", "pending").not("pix_payload", "is", null).order("created_at", { ascending: false }).limit(1).maybeSingle();
    if (op && op.total_centavos === total && (!op.pix_expires_at || new Date(op.pix_expires_at).getTime() > Date.now() + 36e5))
      return out({ id: op.id, kind: "pix", payload: op.pix_payload, image: op.pix_image, expires: op.pix_expires_at, total });
  }
  if (cur === "BRL" && !cpfOk(onlyDigits(b.cpf || b.holder?.cpf))) return out({ error: "cpf" }, 400);

  const { data: prof } = await admin.from("profiles").select("name,email").eq("id", user.id).maybeSingle();
  const name = String(b.holder?.name || prof?.name || user.email || "Aluno").slice(0, 100);
  const email = String(prof?.email || user.email || "");

  const { data: ck, error: e0 } = await admin.from("checkouts").insert({
    user_id: user.id, slug, plano, periodo: per, moeda: cur, meses: months, charge_id: chargeId,
    valor_centavos: mensal, total_centavos: total, desconto: via, codigo: b.codigo ? String(b.codigo).slice(0, 40) : null,
    metodo, gateway: cur === "BRL" ? "asaas" : "stripe", autopay: wantAuto,
  }).select("id").single();
  if (e0) return out({ error: "db" }, 500);
  const upd = (o: Record<string, unknown>) => admin.from("checkouts").update(o).eq("id", ck.id);
  /* uma indicacao por aluno e codigo: novas tentativas de checkout nao repetem o registro */
  const { count: refBefore } = refCode
    ? await admin.from("checkouts").select("id", { count: "exact", head: true }).eq("user_id", user.id).like("desconto", "%ref-%").ilike("codigo", refCode).lt("id", ck.id)
    : { count: 0 };
  if (refCode && refAmb && !refBefore) await admin.from("referrals").insert({ ambassador_id: refAmb, referred_name: name, source: "code", status: "pending", note: `código ${refCode} · checkout #${ck.id}` });
  /* assinatura Asaas criada com o valor da 1a cobranca (com desconto do convite); volta ao valor cheio so para as proximas */
  const restoreSub = async (id: string) => {
    if (!refCents) return;
    try { await asaas(`/subscriptions/${id}`, { method: "PUT", body: { value: mensal / 100, updatePendingPayments: false } }); }
    catch (e) { console.error("ref-restore", ck.id, e); await upd({ erro: `ATENCAO: devolver a assinatura ${id} ao valor cheio` }); }
  };

  try {
    /* ================= Asaas (BRL) ================= */
    if (cur === "BRL") {
      const cpf = onlyDigits(b.cpf || b.holder?.cpf);
      // cliente: reaproveita o do aluno se ja existir
      const { data: prev } = await admin.from("checkouts").select("gateway_customer_id").eq("user_id", user.id).eq("gateway", "asaas").not("gateway_customer_id", "is", null).order("created_at", { ascending: false }).limit(1).maybeSingle();
      let customer = prev?.gateway_customer_id as string | undefined;
      if (!customer) {
        const c = await asaas("/customers", { method: "POST", body: { name, cpfCnpj: cpf, email: email || undefined, externalReference: user.id, notificationDisabled: true } });
        customer = c.id;
      } else {
        await asaas(`/customers/${customer}`, { method: "PUT", body: { cpfCnpj: cpf } }).catch(() => null);
      }
      await upd({ gateway_customer_id: customer });

      if (metodo === "pix") {
        let payId: string;
        if (!once && per === "mensal") {
          const s = await asaas("/subscriptions", { method: "POST", body: { customer, billingType: "PIX", value: (mensal - refCents) / 100, nextDueDate: todayBR(), cycle: "MONTHLY", description: desc, externalReference: ref } });
          await upd({ gateway_ref: s.id });
          const ps = await asaas(`/subscriptions/${s.id}/payments`);
          payId = ps?.data?.[0]?.id;
          await restoreSub(s.id);
          if (!payId) throw Object.assign(new Error("Cobrança ainda não gerada. Tente de novo em instantes."), { user: true });
        } else {
          const p = await asaas("/payments", { method: "POST", body: { customer, billingType: "PIX", value: total / 100, dueDate: todayBR(), description: desc, externalReference: ref } });
          payId = p.id;
          await upd({ gateway_ref: payId });
        }
        const q = await asaas(`/payments/${payId}/pixQrCode`);
        await upd({ pix_payload: q.payload, pix_image: q.encodedImage, pix_expires_at: q.expirationDate ? new Date(String(q.expirationDate).replace(" ", "T") + "-03:00").toISOString() : null });
        return out({ id: ck.id, kind: "pix", payload: q.payload, image: q.encodedImage, expires: q.expirationDate || null, total });
      }

      // cartao: assinatura mensal (plano mensal ou fidelidade de 6 meses) ou cobranca unica (mensalidade ja lancada)
      const cc = b.card || {}, h = b.holder || {};
      const [mm, yy] = String(cc.exp || "").split("/").map((x: string) => x.trim());
      const cardInfo = {
        creditCard: { holderName: String(cc.name || name), number: onlyDigits(cc.number), expiryMonth: mm, expiryYear: yy && yy.length === 2 ? "20" + yy : yy, ccv: onlyDigits(cc.cvc) },
        creditCardHolderInfo: { name: String(cc.name || name), email, cpfCnpj: cpf, postalCode: onlyDigits(h.cep), addressNumber: String(h.number || "").slice(0, 10), phone: onlyDigits(h.phone), mobilePhone: onlyDigits(h.phone) },
        remoteIp: (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || undefined,
      };
      let st: string | undefined;
      if (once) {
        const p = await asaas("/payments", { method: "POST", body: { customer, billingType: "CREDIT_CARD", value: total / 100, dueDate: todayBR(), description: desc, externalReference: ref, ...cardInfo } });
        await upd({ gateway_ref: p.id });
        st = p.status;
        if (wantAuto && p.creditCardToken) await saveAutopay("asaas", user.id, customer!, String(p.creditCardToken), p.creditCard?.creditCardBrand, p.creditCard?.creditCardNumber, cardInfo.remoteIp, ck.id);
      } else {
        const s = await asaas("/subscriptions", {
          method: "POST",
          body: {
            customer, billingType: "CREDIT_CARD", value: (mensal - refCents) / 100, nextDueDate: todayBR(), cycle: "MONTHLY",
            description: desc + (per === "cartao6" ? " · fidelidade 6 meses" : per === "cartao12" ? " · fidelidade 12 meses" : ""), externalReference: ref, ...cardInfo,
          },
        });
        await upd({ gateway_ref: s.id });
        // a primeira cobranca e feita na hora; o webhook confirma, mas ja respondemos com o que o Asaas diz
        const ps = await asaas(`/subscriptions/${s.id}/payments`).catch(() => null);
        st = ps?.data?.[0]?.status as string | undefined;
        await restoreSub(s.id);
      }
      const paid = st === "CONFIRMED" || st === "RECEIVED";
      if (paid) {
        await upd({ status: "paid", paid_at: new Date().toISOString() });
        if (chargeId) await admin.from("charges").update({ paid_on: todayBR(), note: `Pago no app por cartão · checkout #${ck.id}` }).eq("id", chargeId).is("paid_on", null);
      }
      return out({ id: ck.id, kind: "card", status: paid ? "paid" : "pending" });
    }

    /* ================= Stripe (EUR) ================= */
    const prevS = await admin.from("checkouts").select("gateway_customer_id").eq("user_id", user.id).eq("gateway", "stripe").not("gateway_customer_id", "is", null).order("created_at", { ascending: false }).limit(1).maybeSingle();
    let customer = prevS.data?.gateway_customer_id as string | undefined;
    if (!customer) customer = (await stripe("/customers", { email: email || undefined, name, metadata: { student_id: user.id } })).id;
    await upd({ gateway_customer_id: customer });
    const meta: Record<string, string> = { student_id: user.id, plan_slug: slug, checkout_id: String(ck.id), periodo: per };
    if (chargeId) meta.charge_id = String(chargeId);
    if (wantAuto) meta.autopay = "1";

    if (!once && (per === "mensal" || per === "cartao6" || per === "cartao12")) {
      const price = await stripe("/prices", { currency: "eur", unit_amount: mensal, recurring: { interval: "month" }, product_data: { name: plano } });
      const cp = refCents ? await stripe("/coupons", { amount_off: refCents, currency: "eur", duration: "once", name: "Convite Britland" }) : null;
      const sub = await stripe("/subscriptions", {
        customer, items: [{ price: price.id }], ...(cp ? { discounts: [{ coupon: cp.id }] } : {}), payment_behavior: "default_incomplete",
        payment_settings: { save_default_payment_method: "on_subscription" },
        expand: ["latest_invoice.payment_intent"], metadata: meta, description: desc,
      });
      await upd({ gateway_ref: sub.id });
      return out({ id: ck.id, kind: "stripe", clientSecret: sub.latest_invoice?.payment_intent?.client_secret, pk: STRIPE_PK, total: mensal - refCents });
    }
    const pi = await stripe("/payment_intents", { amount: total, currency: "eur", customer, description: desc, metadata: meta, setup_future_usage: wantAuto ? "off_session" : undefined, "automatic_payment_methods": { enabled: "true", allow_redirects: "never" } });
    await upd({ gateway_ref: pi.id });
    return out({ id: ck.id, kind: "stripe", clientSecret: pi.client_secret, pk: STRIPE_PK, total });
  } catch (e) {
    const user_ = (e as any)?.user;
    const msg = user_ ? String((e as Error).message).slice(0, 300) : "erro";
    console.error("checkout", ck.id, user_ ? msg : e); // nunca registra dados de cartao
    await upd({ status: "failed", erro: msg });
    return out({ error: user_ ? "gateway" : "interno", message: user_ ? msg : null }, user_ ? 402 : 500);
  }
});
