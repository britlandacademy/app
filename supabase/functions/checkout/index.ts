// checkout: pagamento dentro do app.
//   Pix (BRL, Asaas): cobranca avulsa (a vista) ou assinatura mensal por Pix; devolve QR Code e copia-e-cola.
//   Cartao (BRL, Asaas): assinatura mensal no cartao (mensal ou fidelidade de 6 ou 12 meses), dados enviados uma vez e tokenizados pelo Asaas.
//   Cartao (EUR, Stripe): assinatura (mensal/fidelidade) ou PaymentIntent (a vista); devolve client_secret para o Payment Element.
//   Reserva: se o Asaas devolver erro (ou estiver desligado), a operacao em reais vai para o Stripe (conta brasileira, Pix e cartao em BRL):
//     Pix -> PaymentIntent Pix do Stripe (mesmo formato de resposta: QR Code + copia e cola; sem assinatura recorrente, so a cobranca da vez);
//     Cartao -> PaymentIntent/assinatura em BRL no Stripe (resposta kind "stripe" com client_secret; o app abre o campo seguro do Stripe).
// O preco e sempre recalculado aqui (o navegador nao decide valor). Dados de cartao nunca sao gravados nem registrados em log.
// Segredos: ASAAS_API_KEY, ASAAS_ENV (sandbox|production), STRIPE_SECRET_KEY, STRIPE_PUBLISHABLE_KEY.
//   Mensalidade (charge_id): Pix ou cartao (BRL) e cartao (EUR) numa cobranca unica; o webhook marca a parcela como paga.
//   Mensalidade vencida: o Pix sai com multa e juros do dia (charge_quote); o CPF vem do cliente Asaas ja cadastrado, sem pedir de novo;
//   codigos de dias anteriores (valor diferente) sao cancelados no Asaas para o aluno nao pagar o valor velho.
//   action "offer": descontos da oferta pos-pagamento. action "recur": ativa Pix Automatico (assinatura Asaas com desconto) ou cartao recorrente (token).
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
const stripeOn = () => !!(STRIPE_KEY && STRIPE_PK);

/* ---------- regras de preco: lidas da tabela public.pricing (aba Precos do painel); espelho de js/planpick.js ---------- */
const fam = (slug: string) => slug.replace(/-(brl|eur)$/, "");
type Pricing = { dupla?: { BRL: number; EUR: number; xfer: number }; plans: Record<string, { BRL: number; EUR: number; xfer: number; per?: string[] }>; disc: Record<string, number>; promo: { until?: string; cartao6_BRL?: number; avista6?: number } };
let PRICING: Pricing = { plans: {}, disc: { cartao6_BRL: 6, cartao6_EUR: 6, cartao12_BRL: 10, cartao12_EUR: 10, avista3: 5, avista6: 10, avista12: 15, pixauto: 3 }, promo: {}, dupla: { BRL: 441, EUR: 105, xfer: 5.1 } };
async function loadPricing() {
  const { data } = await admin.from("pricing").select("data").eq("id", 1).maybeSingle();
  if (data?.data) PRICING = data.data as Pricing;
}
const pixautoOff = () => Number(PRICING.disc?.pixauto ?? 3);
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
/* formas aceitas por moeda e periodo: cartao so no mes a mes e nos planos de 6 e 12 meses no cartao; o trimestral saiu da venda */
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
function addMonthISO(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  const last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  return new Date(Date.UTC(y, m, Math.min(d, last), 12)).toISOString().slice(0, 10);
}

/* debito automatico: guarda o cartao (Stripe: payment method; Asaas: creditCardToken) com a autorizacao do aluno */
async function saveAutopay(gateway: string, uid: string, customer: string, ref: string, brand: unknown, last4: unknown, ip: string | undefined, ckId: number | null) {
  const { error } = await admin.from("autopay").upsert({
    user_id: uid, gateway, customer_id: customer, method_ref: ref, brand: brand ? String(brand).slice(0, 30) : null,
    last4: last4 ? String(last4).replace(/\D/g, "").slice(-4) : null, remote_ip: ip || null, active: true,
    consent_at: new Date().toISOString(), from_checkout: ckId, canceled_at: null,
  }, { onConflict: "user_id,gateway" });
  if (error) console.error("autopay", gateway, error.message);
}

async function asaas(path: string, init: { method?: string; body?: unknown } = {}) {
  let r: Response;
  try {
    r = await fetch(ASAAS_URL + path, {
      method: init.method || "GET",
      headers: { "access_token": ASAAS_KEY, "content-type": "application/json", "user-agent": "BritlandAcademy" },
      body: init.body ? JSON.stringify(init.body) : undefined,
      signal: AbortSignal.timeout(20000),
    });
  } catch (_e) {
    throw Object.assign(new Error("Asaas fora do ar"), { user: true, asaas: true });
  }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) {
    const msg = (j?.errors?.[0]?.description as string) || `asaas ${r.status}`;
    throw Object.assign(new Error(msg), { user: true, asaas: true, status: r.status });
  }
  return j;
}

/* cliente Asaas ja cadastrado do aluno e o CPF dele (evita pedir o CPF de novo a quem ja pagou antes) */
async function userCustomer(uid: string): Promise<string | null> {
  const { data } = await admin.from("checkouts").select("gateway_customer_id").eq("user_id", uid).eq("gateway", "asaas").not("gateway_customer_id", "is", null).order("created_at", { ascending: false }).limit(1).maybeSingle();
  return (data?.gateway_customer_id as string) || null;
}
/* "" = sem CPF conhecido; null = o Asaas deu erro ao consultar (vai para a reserva no Stripe) */
async function knownCpf(customer: string | null): Promise<string | null> {
  if (!customer) return "";
  try { const c = await asaas(`/customers/${customer}`); const d = onlyDigits(c?.cpfCnpj); return cpfOk(d) ? d : ""; } catch { return null; }
}
/* codigos Pix antigos da mesma parcela (valor diferente, ex.: de ontem, sem os juros de hoje) saem do ar no gateway */
async function dropOldPix(chargeId: number, uid: string, keepTotal: number, exceptId: number) {
  const { data } = await admin.from("checkouts").select("id,gateway,gateway_ref,total_centavos").eq("charge_id", chargeId).eq("user_id", uid).eq("metodo", "pix").eq("status", "pending").not("gateway_ref", "is", null).neq("id", exceptId);
  for (const o of data || []) {
    if (o.total_centavos === keepTotal) continue;
    try {
      if (o.gateway === "stripe") await stripe(`/payment_intents/${o.gateway_ref}/cancel`, {});
      else await asaas(`/payments/${o.gateway_ref}`, { method: "DELETE" });
    } catch (_e) { /* ja paga, vencida ou removida */ }
    await admin.from("checkouts").update({ status: "canceled" }).eq("id", o.id);
  }
}
/* aluno com Pix Automatico pendente/ativo: o codigo da mensalidade e o da cobranca da assinatura (QR composto, com o desconto) */
async function pixautoPix(uid: string, due: string) {
  const { data: pa } = await admin.from("checkouts").select("id,gateway_ref").eq("user_id", uid).eq("periodo", "pixauto").eq("gateway", "asaas").not("gateway_ref", "is", null).order("created_at", { ascending: false }).limit(1).maybeSingle();
  if (!pa) return null;
  const { data: sb } = await admin.from("subscriptions").select("pix_auto_status").eq("gateway", "asaas").eq("gateway_subscription_id", pa.gateway_ref).maybeSingle();
  if (sb?.pix_auto_status === "cancelled" || sb?.pix_auto_status === "expired") return null;
  try {
    const ps = await asaas(`/subscriptions/${pa.gateway_ref}/payments?status=PENDING`);
    const p = (ps?.data || []).find((x: any) => Math.abs(Date.parse(x.dueDate) - Date.parse(due)) <= 20 * 864e5);
    if (!p) return null;
    const q = await asaas(`/payments/${p.id}/pixQrCode`);
    return { id: pa.id, kind: "pix", payload: q.payload, image: q.encodedImage, expires: q.expirationDate || null, total: Math.round(Number(p.value) * 100), pixauto: true };
  } catch { return null; }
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

/* ---------- reserva no Stripe (reais) ---------- */
async function stripeCustomer(uid: string, email: string, name: string): Promise<string> {
  const { data } = await admin.from("checkouts").select("gateway_customer_id").eq("user_id", uid).eq("gateway", "stripe").not("gateway_customer_id", "is", null).order("created_at", { ascending: false }).limit(1).maybeSingle();
  if (data?.gateway_customer_id) return data.gateway_customer_id as string;
  return (await stripe("/customers", { email: email || undefined, name, metadata: { student_id: uid } })).id as string;
}
function toB64(buf: ArrayBuffer) {
  const u = new Uint8Array(buf); let s = "";
  for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000));
  return btoa(s);
}
/* hora de Brasilia no formato do Asaas ("AAAA-MM-DD HH:MM:SS"), que o app ja sabe ler */
const brStamp = (ms: number) => new Date(ms - 3 * 3600e3).toISOString().slice(0, 19).replace("T", " ");
/* Pix no Stripe: PaymentIntent confirmado na hora; devolve copia e cola + QR em base64 (mesmo formato do Asaas) */
async function stripePix(o: { amount: number; customer: string; desc: string; meta: Record<string, string>; name: string; email: string; seconds?: number }) {
  const pi = await stripe("/payment_intents", {
    amount: o.amount, currency: "brl", customer: o.customer, description: o.desc, metadata: o.meta,
    payment_method_types: ["pix"],
    payment_method_data: { type: "pix", billing_details: { name: o.name, email: o.email || undefined } },
    payment_method_options: { pix: { expires_after_seconds: o.seconds || 86400 } },
    confirm: "true",
  });
  const qr = pi?.next_action?.pix_display_qr_code;
  if (!qr?.data) throw Object.assign(new Error("Não foi possível gerar o Pix agora. Tente de novo em instantes."), { user: true });
  let image = "";
  try { const r = await fetch(qr.image_url_png); if (r.ok) image = toB64(await r.arrayBuffer()); } catch (_e) { /* gera abaixo */ }
  if (!image) {
    try { const QR = (await import("npm:qrcode@1.5.4")).default; image = String(await QR.toDataURL(String(qr.data), { margin: 1, width: 360 })).split(",")[1] || ""; } catch (_e) { /* sem imagem: fica o copia e cola */ }
  }
  const expMs = qr.expires_at ? Number(qr.expires_at) * 1000 : Date.now() + (o.seconds || 86400) * 1000;
  return { id: pi.id as string, payload: String(qr.data), image, expiresIso: new Date(expMs).toISOString(), expires: brStamp(expMs) };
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
  if (b.action === "config") return out({ asaas: !!ASAAS_KEY, stripe: stripeOn(), stripePk: STRIPE_PK || null, brl: !!ASAAS_KEY || stripeOn() });

  /* oferta depois do pagamento: percentuais vem da tabela pricing (o app so mostra) */
  if (b.action === "offer") {
    const f = (k: string) => periodOf(k, "BRL")?.off || 0;
    return out({ pixauto: pixautoOff(), cartao6: f("cartao6"), cartao12: f("cartao12") });
  }

  /* recorrencia: Pix Automatico (assinatura Asaas com desconto; a autorizacao vem no QR da 1a cobranca) ou cartao recorrente (token) */
  if (b.action === "recur") {
    if (!ASAAS_KEY) return out({ error: "asaas-off" }, 503);
    const m = String(b.metodo || "");
    if (m !== "pix" && m !== "card") return out({ error: "forma" }, 400);
    const { data: sl } = await admin.from("subs").select("id,plan").eq("user_id", user.id).eq("active", true).eq("currency", "BRL");
    const sids = (sl || []).map((x: any) => x.id);
    const { data: lc } = sids.length ? await admin.from("charges").select("amount,due_date").in("sub_id", sids).order("due_date", { ascending: false }).limit(1).maybeSingle() : { data: null };
    if (!lc) return out({ error: "plano" }, 404);
    const full = Math.round(Number(lc.amount) * 100), plano = String(sl![0].plan || "Mensalidade");
    const customer = await userCustomer(user.id);
    let cpf = onlyDigits(b.cpf || b.holder?.cpf);
    if (!cpfOk(cpf)) cpf = (await knownCpf(customer)) || "";
    if (!customer || !cpfOk(cpf)) return out({ error: "cpf" }, 400);
    const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || undefined;
    try {
      if (m === "pix") {
        const { data: ex } = await admin.from("checkouts").select("id").eq("user_id", user.id).eq("periodo", "pixauto").eq("gateway", "asaas").in("status", ["pending", "paid"]).limit(1).maybeSingle();
        if (ex) return out({ ok: true, already: true });
        const off = pixautoOff(), vc = Math.round(full * (1 - off / 100));
        let first = addMonthISO(String(lc.due_date));
        if (first < todayBR()) first = todayBR();
        const ref = `${user.id}|mensalidade|pixauto`;
        const s = await asaas("/subscriptions", { method: "POST", body: { customer, billingType: "PIX", value: vc / 100, nextDueDate: first, cycle: "MONTHLY", description: `Britland Academy · Mensalidade ${plano} · Pix Automático`, externalReference: ref } });
        await admin.from("checkouts").insert({ user_id: user.id, slug: "mensalidade", plano, periodo: "pixauto", moeda: "BRL", meses: 1, valor_centavos: full, total_centavos: vc, desconto: `pixauto-${off}`, metodo: "pix", gateway: "asaas", gateway_customer_id: customer, gateway_ref: s.id });
        return out({ ok: true, first, value: vc, full, off });
      }
      // cartao recorrente: so guarda o cartao (token do Asaas) com a autorizacao do aluno; nada e cobrado agora
      const cc = b.card || {}, h = b.holder || {};
      const [mm, yy] = String(cc.exp || "").split("/").map((x: string) => x.trim());
      const { data: prof } = await admin.from("profiles").select("name,email").eq("id", user.id).maybeSingle();
      const name = String(cc.name || h.name || prof?.name || user.email || "Aluno").slice(0, 100);
      const tk = await asaas("/creditCard/tokenizeCreditCard", { method: "POST", body: {
        customer, remoteIp: ip,
        creditCard: { holderName: name, number: onlyDigits(cc.number), expiryMonth: mm, expiryYear: yy && yy.length === 2 ? "20" + yy : yy, ccv: onlyDigits(cc.cvc) },
        creditCardHolderInfo: { name, email: String(prof?.email || user.email || ""), cpfCnpj: cpf, postalCode: onlyDigits(h.cep), addressNumber: String(h.number || "").slice(0, 10), phone: onlyDigits(h.phone), mobilePhone: onlyDigits(h.phone) },
      } });
      if (!tk?.creditCardToken) return out({ error: "gateway", message: "Não foi possível guardar o cartão." }, 402);
      await saveAutopay("asaas", user.id, customer, String(tk.creditCardToken), tk.creditCardBrand, tk.creditCardNumber, ip, null);
      // fidelidade (6 ou 12 meses) vira um pedido para o professor confirmar; o contrato nao muda sozinho
      const per = String(b.periodo || "");
      if (per === "cartao6" || per === "cartao12") {
        const off = periodOf(per, "BRL")?.off || 0;
        await admin.from("plan_requests").insert({ user_id: user.id, slug: "mensalidade", plano, periodo: per, moeda: "BRL", valor_centavos: Math.round(full * (1 - off / 100)), desconto: `${per}-${off}`, tipo: "fidelidade", status: "aberto", obs: "Pedido de fidelidade no cartão recorrente (oferta após o pagamento)" });
      }
      return out({ ok: true });
    } catch (e) {
      const u_ = (e as any)?.user;
      console.error("recur", m, u_ ? (e as Error).message : "erro");
      return out({ error: u_ ? "gateway" : "interno", message: u_ ? String((e as Error).message).slice(0, 300) : null }, u_ ? 402 : 500);
    }
  }

  if (b.action !== "start") return out({ error: "action" }, 400);

  const metodo = String(b.metodo || "");
  /* "autopay": o aluno deixou marcada a caixa de debito automatico; so vale para mensalidade paga no cartao */
  const wantAuto = b.autopay === true && !!b.charge_id && metodo === "card";
  /* "job": o que vai ser cobrado. Ou um plano novo (slug + periodo), ou uma mensalidade ja lancada (charge_id). */
  let slug: string, per: string, cur: string, months: number, mensal: number, total: number, ref: string, desc: string,
    plano: string, via: string | null = null, chargeId: number | null = null, once = false,
    refCents = 0, refCode: string | null = null, refAmb: string | null = null, chargeDue = "", lateFee = false;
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
    chargeId = chg.id; once = true; slug = "mensalidade"; per = "mensalidade"; months = 1; chargeDue = String(chg.due_date);
    /* multa, juros (atraso > 5 dias) e cashback (>= 7 dias antes) vem do banco (charge_quote), nunca do navegador */
    const { data: qt } = await admin.rpc("charge_quote", { p_charge: chg.id });
    mensal = Math.round(Number(chg.amount) * 100);
    total = Math.round(Number(qt && qt.total != null ? qt.total : chg.amount) * 100);
    lateFee = !!qt && (Number(qt.multa) > 0 || Number(qt.juros) > 0);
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
    /* turma (Essential): so depois que o professor confirma a vaga; vira mensalidade, nunca checkout direto */
    if (fam(slug) === "essential") return out({ error: "turma" }, 403);
    const only = PRICING.plans[fam(slug)]?.per;
    if (!b.dupla && Array.isArray(only) && !only.includes(per)) return out({ error: "periodo" }, 400);
    if (b.dupla && per !== "mensal") return out({ error: "periodo" }, 400);
    /* dupla: preco fixo por aluno (tabela pricing, campo dupla), so no Fluency Club; descontos nao acumulam, vale o menor preco */
    let dupla = false;
    if (b.dupla && fam(slug) === "fluency-club") { // so com o vinculo ativo que o professor criou em Pagamentos
      const { data: dl } = await admin.from("promo_links").select("id").eq("kind", "dupla").eq("active", true).or(`owner_id.eq.${user.id},partner_id.eq.${user.id}`).limit(1);
      if (!dl?.length) return out({ error: "dupla" }, 403); // sem colega confirmado, nada e cobrado
      dupla = true;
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
  /* reais: Asaas primeiro; sem Asaas, vai direto para a reserva no Stripe */
  let brStripe = cur === "BRL" && !ASAAS_KEY;
  if (cur === "BRL" && !ASAAS_KEY && !stripeOn()) return out({ error: "asaas-off" }, 503);
  if (cur === "EUR" && !stripeOn()) return out({ error: "stripe-off" }, 503);

  /* mensalidade por Pix: se ja existe um QR valido para esta parcela (do app ou do e-mail), devolve o mesmo para nao gerar duas cobrancas */
  if (chargeId && metodo === "pix") {
    /* aluno com Pix Automatico: o codigo e o da assinatura (com desconto), enquanto a parcela nao tem multa nem juros */
    if (!lateFee && !brStripe) { const pa = await pixautoPix(user.id, chargeDue); if (pa) return out(pa); }
    const { data: op } = await admin.from("checkouts").select("id,pix_payload,pix_image,pix_expires_at,total_centavos").eq("charge_id", chargeId).eq("user_id", user.id).eq("metodo", "pix").eq("status", "pending").not("pix_payload", "is", null).order("created_at", { ascending: false }).limit(1).maybeSingle();
    if (op && op.total_centavos === total && (!op.pix_expires_at || new Date(op.pix_expires_at).getTime() > Date.now() + 36e5))
      return out({ id: op.id, kind: "pix", payload: op.pix_payload, image: op.pix_image, expires: op.pix_expires_at ? brStamp(new Date(op.pix_expires_at).getTime()) : null, total });
  }
  let cpfV = onlyDigits(b.cpf || b.holder?.cpf);
  if (cur === "BRL" && !brStripe && !cpfOk(cpfV)) {
    const kc = await knownCpf(await userCustomer(user.id)); // quem ja pagou antes nao precisa digitar o CPF de novo
    if (kc === null && stripeOn()) brStripe = true; // o Asaas nao respondeu: reserva no Stripe (que nao precisa do CPF)
    else { cpfV = kc || ""; if (!cpfOk(cpfV)) return out({ error: "cpf" }, 400); }
  }

  const { data: prof } = await admin.from("profiles").select("name,email").eq("id", user.id).maybeSingle();
  const name = String(b.holder?.name || prof?.name || user.email || "Aluno").slice(0, 100);
  const email = String(prof?.email || user.email || "");

  const { data: ck, error: e0 } = await admin.from("checkouts").insert({
    user_id: user.id, slug, plano, periodo: per, moeda: cur, meses: months, charge_id: chargeId,
    valor_centavos: mensal, total_centavos: total, desconto: via, codigo: b.codigo ? String(b.codigo).slice(0, 40) : null,
    metodo, gateway: cur === "BRL" && !brStripe ? "asaas" : "stripe", autopay: wantAuto && !(cur === "BRL" && brStripe),
    erro: brStripe ? "Reserva Stripe: Asaas indisponível" : null,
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
    if (cur === "BRL" && !brStripe) {
      // o que ja foi criado no Asaas nesta tentativa: se algo falhar depois, sai do ar antes de ir para o Stripe
      let madeSub: string | null = null, madePay: string | null = null;
      try {
        const cpf = cpfV;
        // cliente: reaproveita o do aluno se ja existir
        let customer = (await userCustomer(user.id)) || undefined;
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
            madeSub = s.id;
            await upd({ gateway_ref: s.id });
            const ps = await asaas(`/subscriptions/${s.id}/payments`);
            payId = ps?.data?.[0]?.id;
            await restoreSub(s.id);
            if (!payId) throw Object.assign(new Error("Cobrança ainda não gerada no Asaas."), { user: true, asaas: true });
          } else {
            const p = await asaas("/payments", { method: "POST", body: { customer, billingType: "PIX", value: total / 100, dueDate: todayBR(), description: desc, externalReference: ref } });
            payId = p.id; madePay = p.id;
            await upd({ gateway_ref: payId });
          }
          const q = await asaas(`/payments/${payId}/pixQrCode`);
          await upd({ pix_payload: q.payload, pix_image: q.encodedImage, pix_expires_at: q.expirationDate ? new Date(String(q.expirationDate).replace(" ", "T") + "-03:00").toISOString() : null });
          if (chargeId) await dropOldPix(chargeId, user.id, total, ck.id);
          return out({ id: ck.id, kind: "pix", payload: q.payload, image: q.encodedImage, expires: q.expirationDate || null, total });
        }

        // cartao: assinatura mensal (plano mensal ou fidelidade de 6 ou 12 meses) ou cobranca unica (mensalidade ja lancada)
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
      } catch (e) {
        /* o Asaas deu erro: tenta a reserva no Stripe (so para erros do Asaas e com o Stripe ligado) */
        if (!(e as any)?.asaas || !stripeOn()) throw e;
        const why = String((e as Error).message).slice(0, 200);
        console.error("asaas falhou, reserva stripe", ck.id, why); // nunca registra dados de cartao
        if (madeSub) await asaas(`/subscriptions/${madeSub}`, { method: "DELETE" }).catch(() => null);
        if (madePay) await asaas(`/payments/${madePay}`, { method: "DELETE" }).catch(() => null);
        brStripe = true;
        await upd({ gateway: "stripe", gateway_ref: null, gateway_customer_id: null, autopay: false, erro: `Reserva Stripe: ${why}` });
      }
    }

    /* ================= Stripe (EUR, ou BRL na reserva) ================= */
    const scur = cur === "BRL" ? "brl" : "eur";
    const customer = await stripeCustomer(user.id, email, name);
    await upd({ gateway_customer_id: customer });
    const meta: Record<string, string> = { student_id: user.id, plan_slug: slug, checkout_id: String(ck.id), periodo: per };
    if (chargeId) meta.charge_id = String(chargeId);
    if (wantAuto && scur === "eur") meta.autopay = "1"; // debito automatico em reais segue no Asaas
    if (brStripe) meta.fallback = "asaas";

    /* Pix em reais pelo Stripe: cobranca da vez (o plano mensal por Pix nao vira assinatura recorrente aqui) */
    if (scur === "brl" && metodo === "pix") {
      const amount = !once && per === "mensal" ? mensal - refCents : total;
      const px = await stripePix({ amount, customer, desc, meta, name, email });
      await upd({ gateway_ref: px.id, total_centavos: amount, pix_payload: px.payload, pix_image: px.image || null, pix_expires_at: px.expiresIso });
      if (chargeId) await dropOldPix(chargeId, user.id, total, ck.id);
      return out({ id: ck.id, kind: "pix", payload: px.payload, image: px.image, expires: px.expires, total: amount, fallback: true });
    }

    const cardOnly = scur === "brl" ? { payment_method_types: ["card"] } : null;
    if (!once && (per === "mensal" || per === "cartao6" || per === "cartao12")) {
      const price = await stripe("/prices", { currency: scur, unit_amount: mensal, recurring: { interval: "month" }, product_data: { name: plano } });
      const cp = refCents ? await stripe("/coupons", { amount_off: refCents, currency: scur, duration: "once", name: "Convite Britland" }) : null;
      const sub = await stripe("/subscriptions", {
        customer, items: [{ price: price.id }], ...(cp ? { discounts: [{ coupon: cp.id }] } : {}), payment_behavior: "default_incomplete",
        payment_settings: { save_default_payment_method: "on_subscription", ...(cardOnly || {}) },
        expand: ["latest_invoice.payment_intent"], metadata: meta, description: desc,
      });
      await upd({ gateway_ref: sub.id });
      return out({ id: ck.id, kind: "stripe", clientSecret: sub.latest_invoice?.payment_intent?.client_secret, pk: STRIPE_PK, total: mensal - refCents, fallback: brStripe || undefined });
    }
    const pi = await stripe("/payment_intents", {
      amount: total, currency: scur, customer, description: desc, metadata: meta,
      setup_future_usage: wantAuto && scur === "eur" ? "off_session" : undefined,
      ...(cardOnly || { "automatic_payment_methods": { enabled: "true", allow_redirects: "never" } }),
    });
    await upd({ gateway_ref: pi.id });
    return out({ id: ck.id, kind: "stripe", clientSecret: pi.client_secret, pk: STRIPE_PK, total, fallback: brStripe || undefined });
  } catch (e) {
    const user_ = (e as any)?.user;
    const msg = user_ ? String((e as Error).message).slice(0, 300) : "erro";
    console.error("checkout", ck.id, user_ ? msg : e); // nunca registra dados de cartao
    await upd({ status: "failed", erro: msg });
    return out({ error: user_ ? "gateway" : "interno", message: user_ ? msg : null }, user_ ? 402 : 500);
  }
});
