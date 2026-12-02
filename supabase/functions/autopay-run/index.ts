// autopay-run: debito automatico da mensalidade no cartao (Stripe EUR, Asaas BRL).
// Roda 1x por dia (cron autopay-daily, 10h de Brasilia). Para cada parcela (charges) em aberto de um aluno que autorizou o debito
// (tabela autopay), cobra o cartao guardado. Tentativas: no vencimento, no dia seguinte e no 3o dia; depois a parcela fica em atraso
// e o aluno paga manualmente, como antes. So cobra parcelas que vencem DEPOIS da autorizacao e que venceram nos ultimos 5 dias.
// Aviso de falha: push + sino para o aluno (sempre em portugues, via student_msgs) e evento no painel do professor.
// Deploy com verify_jwt = true. So aceita o cron (x-cron-secret, ver autopay_security.sql) ou a service role. Corpo opcional: { dry_run: true } so lista o que seria cobrado; { force: true } ignora o horario; { user_id } limita a um aluno.
import { createClient } from "npm:@supabase/supabase-js@2";

const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const out = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json" } });

const ASAAS_KEY = Deno.env.get("ASAAS_API_KEY") || "";
const ASAAS_URL = (Deno.env.get("ASAAS_ENV") || "production") === "sandbox" ? "https://api-sandbox.asaas.com/v3" : "https://api.asaas.com/v3";
const STRIPE_KEY = Deno.env.get("STRIPE_SECRET_KEY") || "";
const MAX_TRIES = 3;
const WINDOW_DAYS = 5;

const nowBR = () => new Date(Date.now() - 3 * 3600e3);
const isoBR = () => nowBR().toISOString().slice(0, 10);
const addDays = (iso: string, n: number) => { const d = new Date(iso + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const brDate = (iso: string) => iso.split("-").reverse().slice(0, 2).join("/");
const MES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
const money = (cur: string, v: number) => (cur === "BRL" ? "R$ " : "€ ") + Number(v).toFixed(2).replace(".", ",");

function form(o: Record<string, unknown>, pre = "", acc: string[] = []) {
  for (const [k, v] of Object.entries(o)) {
    if (v === undefined || v === null) continue;
    const key = pre ? `${pre}[${k}]` : k;
    if (typeof v === "object") form(v as Record<string, unknown>, key, acc);
    else acc.push(`${encodeURIComponent(key)}=${encodeURIComponent(String(v))}`);
  }
  return acc.join("&");
}

class PayErr extends Error { constructor(m: string, public code = "") { super(m); } }

async function stripePI(body: Record<string, unknown>, idem: string) {
  const r = await fetch("https://api.stripe.com/v1/payment_intents", {
    method: "POST",
    headers: { authorization: `Bearer ${STRIPE_KEY}`, "content-type": "application/x-www-form-urlencoded", "stripe-version": "2024-06-20", "idempotency-key": idem },
    body: form(body),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new PayErr(j?.error?.message || `stripe ${r.status}`, j?.error?.decline_code || j?.error?.code || "");
  return j;
}

async function asaas(path: string, init: { method?: string; body?: unknown } = {}) {
  const r = await fetch(ASAAS_URL + path, {
    method: init.method || "GET",
    headers: { access_token: ASAAS_KEY, "content-type": "application/json", "user-agent": "BritlandAcademy" },
    body: init.body ? JSON.stringify(init.body) : undefined,
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new PayErr((j?.errors?.[0]?.description as string) || `asaas ${r.status}`, (j?.errors?.[0]?.code as string) || "");
  return j;
}

type Item = {
  id: number; due_date: string; currency: string; amount: number; tries: number; last: string | null; title: string | null;
  uid: string; name: string; plan: string; ap: any;
};

async function loadDue(today: string): Promise<Item[]> {
  const { data, error } = await sb.from("charges")
    .select("id,due_date,currency,amount,title,auto_tries,auto_last,subs!inner(user_id,plan,active,profiles!inner(name,status,is_admin))")
    .is("paid_on", null).lte("due_date", today).gte("due_date", addDays(today, -WINDOW_DAYS)).lt("auto_tries", MAX_TRIES).gt("amount", 0)
    .limit(300);
  if (error) throw error;
  const rows = (data || []).filter((c: any) => c.subs.active !== false && !c.subs.profiles.is_admin && c.subs.profiles.status === "approved");
  if (!rows.length) return [];
  const uids = [...new Set(rows.map((c: any) => c.subs.user_id))];
  const { data: aps } = await sb.from("autopay").select("*").in("user_id", uids).eq("active", true);
  const apMap = new Map((aps || []).map((a: any) => [a.user_id + "|" + a.gateway, a]));
  const items: Item[] = [];
  for (const c of rows as any[]) {
    const cur = c.currency === "EUR" ? "EUR" : "BRL";
    const ap = apMap.get(c.subs.user_id + "|" + (cur === "EUR" ? "stripe" : "asaas"));
    if (!ap) continue;
    // so parcelas que vencem depois da autorizacao (a parcela paga ao autorizar, e as antigas, nao entram)
    const consent = new Date(new Date(ap.consent_at).getTime() - 3 * 3600e3).toISOString().slice(0, 10);
    if (c.due_date <= consent) continue;
    // calendario das tentativas: vencimento, +1 dia, +3 dias
    const tries = Number(c.auto_tries || 0), last = c.auto_last as string | null;
    if (tries > 0 && last && today < addDays(last, tries === 1 ? 1 : 2)) continue;
    items.push({ id: c.id, due_date: c.due_date, currency: cur, amount: Number(c.amount), tries, last, title: c.title, uid: c.subs.user_id, name: c.subs.profiles.name || "", plan: c.subs.plan || "Mensalidade", ap });
  }
  return items.sort((a, b) => a.due_date.localeCompare(b.due_date));
}

async function notifyFail(it: Item, tries: number, why: string) {
  const mes = it.title || MES[Number(it.due_date.slice(5, 7)) - 1];
  const last = tries >= MAX_TRIES;
  const body = last
    ? `Não conseguimos debitar sua mensalidade de ${mes} (${money(it.currency, it.amount)}) no cartão. Abra Pagamentos para pagar por outro cartão ou outra forma.`
    : `Não conseguimos debitar sua mensalidade de ${mes} (${money(it.currency, it.amount)}) no cartão. Vamos tentar de novo em breve. Se preferir, pague agora em Pagamentos.`;
  await sb.from("student_msgs").insert({ user_id: it.uid, body, url: "account.html#pay", skip_list: false });
  const { data: adm } = await sb.from("profiles").select("id").eq("is_admin", true).order("created_at").limit(1).maybeSingle();
  if (adm?.id) {
    await sb.from("teacher_events").insert({ student_id: adm.id, kind: "msg", label: `Débito automático falhou: ${it.name || "aluno"} · ${money(it.currency, it.amount)} · tentativa ${tries}/${MAX_TRIES} · ${why.slice(0, 80)}` });
  }
}

async function chargeOne(it: Item, today: string): Promise<"paid" | "pending" | "failed"> {
  const cents = Math.round(it.amount * 100);
  const gateway = it.currency === "EUR" ? "stripe" : "asaas";
  const mes = it.title || `${MES[Number(it.due_date.slice(5, 7)) - 1]}`;
  const desc = `Britland Academy · Mensalidade ${it.plan} · ${mes} · débito automático`;
  const { data: ck, error: e0 } = await sb.from("checkouts").insert({
    user_id: it.uid, slug: "mensalidade", plano: it.plan, periodo: "mensalidade", moeda: it.currency, meses: 1, charge_id: it.id,
    valor_centavos: cents, total_centavos: cents, metodo: "card", gateway, gateway_customer_id: it.ap.customer_id, autopay: true, erro: `autopay tentativa ${it.tries + 1}`,
  }).select("id").single();
  if (e0) throw e0;
  const upd = (o: Record<string, unknown>) => sb.from("checkouts").update(o).eq("id", ck.id);
  const markPaid = async (ref: string) => {
    await upd({ status: "paid", paid_at: new Date().toISOString(), gateway_ref: ref, erro: null });
    await sb.from("charges").update({ paid_on: today, note: `Pago por débito automático no cartão · checkout #${ck.id}` }).eq("id", it.id).is("paid_on", null);
  };
  try {
    if (gateway === "stripe") {
      const pi = await stripePI({
        amount: cents, currency: "eur", customer: it.ap.customer_id, payment_method: it.ap.method_ref, off_session: "true", confirm: "true", description: desc,
        metadata: { student_id: it.uid, charge_id: String(it.id), checkout_id: String(ck.id), auto: "1" },
      }, `autopay-${it.id}-${it.tries + 1}-${String(it.ap.method_ref).slice(-8)}`);
      await upd({ gateway_ref: pi.id });
      if (pi.status === "succeeded") { await markPaid(pi.id); return "paid"; }
      throw new PayErr(`status ${pi.status}`, pi.status);
    }
    const p = await asaas("/payments", {
      method: "POST",
      body: { customer: it.ap.customer_id, billingType: "CREDIT_CARD", value: cents / 100, dueDate: today, description: desc, externalReference: `${it.uid}|charge|${it.id}`, creditCardToken: it.ap.method_ref, remoteIp: it.ap.remote_ip || undefined },
    });
    await upd({ gateway_ref: p.id });
    if (p.status === "CONFIRMED" || p.status === "RECEIVED") { await markPaid(p.id); return "paid"; }
    if (p.status === "PENDING" || p.status === "AUTHORIZED" || p.status === "AWAITING_RISK_ANALYSIS") return "pending"; // o webhook do Asaas da a baixa
    throw new PayErr(`status ${p.status}`, p.status);
  } catch (e) {
    const msg = e instanceof PayErr ? e.message : String((e as Error).message || e);
    const tries = it.tries + 1;
    await upd({ status: "failed", erro: msg.slice(0, 300) });
    await sb.from("charges").update({ auto_tries: tries, auto_last: today, auto_err: msg.slice(0, 200) }).eq("id", it.id);
    await notifyFail(it, tries, msg).catch((x) => console.error("autopay notify", x));
    console.error("autopay falhou", it.id, tries, msg.slice(0, 120));
    return "failed";
  }
}

// so o cron (x-cron-secret, conferido no banco) e as outras funcoes (service role) podem cobrar; a chave anon e o login de aluno nao
async function allowed(req: Request) {
  if (req.headers.get("authorization") === `Bearer ${Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")}`) return true;
  const secret = req.headers.get("x-cron-secret");
  if (!secret) return false;
  const { data } = await sb.rpc("autopay_cron_ok", { p: secret });
  return data === true;
}

// reserva a parcela antes de cobrar: so uma execucao por vez passa (a reserva vale 10 min se a funcao cair)
async function lockCharge(it: Item) {
  const stale = new Date(Date.now() - 10 * 60e3).toISOString();
  const { data, error } = await sb.from("charges").update({ auto_lock: new Date().toISOString() })
    .eq("id", it.id).is("paid_on", null).eq("auto_tries", it.tries).or(`auto_lock.is.null,auto_lock.lt."${stale}"`).select("id");
  if (error) throw error;
  return !!data?.length;
}

Deno.serve(async (req) => {
  if (!(await allowed(req))) return out({ error: "forbidden" }, 403);
  const body = await req.json().catch(() => ({}));
  const h = nowBR().getUTCHours();
  if (!body.force && !body.dry_run && (h < 9 || h >= 19)) return out({ skipped: "fora do horario" });
  const today = isoBR();
  let items = await loadDue(today);
  if (body.user_id) items = items.filter((i) => i.uid === body.user_id); // troca de cartao: cobra agora so esse aluno
  if (body.dry_run) return out({ today, would_charge: items.map((i) => ({ charge: i.id, due: i.due_date, cur: i.currency, try: i.tries + 1 })) });
  let paid = 0, pending = 0, failed = 0;
  for (const it of items) {
    if ((it.currency === "EUR" && !STRIPE_KEY) || (it.currency === "BRL" && !ASAAS_KEY)) continue;
    let locked = false;
    try {
      locked = await lockCharge(it); // tambem pula parcela ja paga ou ja tentada por outra execucao
      if (!locked) continue;
      // nao cobra se o aluno esta pagando agora (checkout pendente nas ultimas 2h)
      const { data: busy } = await sb.from("checkouts").select("id").eq("charge_id", it.id).eq("status", "pending").gte("created_at", new Date(Date.now() - 2 * 3600e3).toISOString()).limit(1);
      if (busy?.length) continue;
      // debito automatico do cartao ja enviado e ainda aguardando o Asaas confirmar: nao cobra de novo (ate 3 dias)
      const { data: wait } = await sb.from("checkouts").select("id").eq("charge_id", it.id).eq("autopay", true).eq("status", "pending").gte("created_at", new Date(Date.now() - 72 * 3600e3).toISOString()).limit(1);
      if (wait?.length) continue;
      const r = await chargeOne(it, today);
      if (r === "paid") paid++; else if (r === "pending") pending++; else failed++;
    } catch (e) { console.error("autopay erro", it.id, e); failed++; }
    finally { if (locked) await sb.from("charges").update({ auto_lock: null }).eq("id", it.id); }
  }
  return out({ today, due: items.length, paid, pending, failed });
});
