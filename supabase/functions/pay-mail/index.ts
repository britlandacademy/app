// pay-mail: e-mails de mensalidade (modelo B "Fatura").
//   Aviso: 5 dias antes do vencimento, com o valor em destaque. Em real, se o aluno ja tem cadastro no Asaas (CPF de um pagamento anterior),
//          gera uma cobranca Pix da parcela e poe o QR Code e o copia e cola no e-mail; senao, so o botao para pagar no app.
//          Quem esta no debito automatico (cartao ou Pix Automatico ativo) recebe so a data e o valor, sem codigo para pagar.
//          Pix Automatico ainda sem autorizacao: vai o QR da propria assinatura (com o desconto), que e o que ativa a autorizacao.
//   Recibo: quando a parcela fica paga (no app, pelo Pix do e-mail ou baixa manual), envia o recibo com o botao para baixar o PDF no app.
// Roda pelo agendamento (cron pay-mail-hourly), so entre 9h e 19h de Brasilia. Deploy com verify_jwt = false; exige x-cron-secret ou service role. Nao recebe dados,
// so envia o que esta pendente, e cada e-mail e registrado em notif_log (pay_email / paid_email) para nunca repetir.
// Segredos: SMTP_USER, SMTP_PASS, MAIL_FROM (os mesmos do e-mail de aniversario), ASAAS_API_KEY, STRIPE_SECRET_KEY (reserva do Pix se o Asaas der erro).
import { createClient } from "npm:@supabase/supabase-js@2";

// Rodape com as redes da escola, acrescentado a todo e-mail enviado a alunos e interessados.
const SOC_BASE = "https://www.britlandacademy.co.uk/app/img/mail/";
const SOC = [["ig", "https://www.instagram.com/britlandacademy/", "@britlandacademy"], ["wa", "https://wa.me/5511914881274", "+55 11 91488-1274"], ["x", "https://x.com/britlandonline", "@britlandonline"]];
const SOC_FOOT = `<table role="presentation" align="center" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;margin:12px auto;background:#ffffff;border:1px solid #e6e0d2;border-radius:14px;font-family:Arial,Helvetica,sans-serif"><tr><td align="center" style="padding:16px"><table role="presentation" cellpadding="0" cellspacing="0">${SOC.map(([i, u, t]) => `<tr><td style="padding:4px 10px 4px 0"><a href="${u}"><img src="${SOC_BASE}${i}.png" width="16" height="16" alt="" style="display:block;border:0"></a></td><td align="left" style="padding:4px 0;font-size:13px"><a href="${u}" style="color:#8a6a14;text-decoration:none">${t}</a></td></tr>`).join("")}</table><div style="padding-top:10px;font-size:11px;color:#5a6577">Britland Academy · britlandacademy.co.uk</div></td></tr></table>`;
const withSocial = (h?: string) => !h ? h : h.includes("</body>") ? h.replace("</body>", SOC_FOOT + "</body>") : h + SOC_FOOT;
const socialText = (t?: string) => (t || "") + "\n\nInstagram @britlandacademy | WhatsApp +55 11 91488-1274 | X @britlandonline";


const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const out = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json" } });
const ASAAS_KEY = Deno.env.get("ASAAS_API_KEY") || "";
const ASAAS_URL = (Deno.env.get("ASAAS_ENV") || "production") === "sandbox" ? "https://api-sandbox.asaas.com/v3" : "https://api.asaas.com/v3";
const STRIPE_KEY = Deno.env.get("STRIPE_SECRET_KEY") || "";
const SITE = "https://www.britlandacademy.co.uk/app/";
// logo do e-mail no Storage do Supabase (o Gmail nao consegue buscar a imagem no site, que fica atras do Cloudflare)
const SHIELD = Deno.env.get("SUPABASE_URL") + "/storage/v1/object/public/pix-qr/brand/britland-shield-v1.png";
// QR Code de exemplo, so para o e-mail de teste (codigo falso, nao paga nada)
const QR_TEST = Deno.env.get("SUPABASE_URL") + "/storage/v1/object/public/pix-qr/brand/qr-teste-v1.png";
const START = "2026-11-25"; // recibos so de pagamentos a partir do lancamento (nao manda recibo de pagamentos antigos)

const nowBR = () => new Date(Date.now() - 3 * 3600e3);
const isoBR = (d = nowBR()) => d.toISOString().slice(0, 10);
const addDays = (iso: string, n: number) => { const d = new Date(iso + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const br = (iso: string) => iso.split("-").reverse().join("/");
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]!));
function money(cur: string, v: number) {
  const [i, d] = Number(v || 0).toFixed(2).split(".");
  return (cur === "BRL" ? "R$ " : "€ ") + i.replace(/\B(?=(\d{3})+(?!\d))/g, ".") + "," + d;
}
const MES = {
  pt: ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"],
  es: ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"],
};

async function asaas(path: string, init: { method?: string; body?: unknown } = {}) {
  const r = await fetch(ASAAS_URL + path, {
    method: init.method || "GET",
    headers: { "access_token": ASAAS_KEY, "content-type": "application/json", "user-agent": "BritlandAcademy" },
    body: init.body ? JSON.stringify(init.body) : undefined,
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error((j?.errors?.[0]?.description as string) || `asaas ${r.status}`);
  return j;
}

/* ---------- visual (mesmo padrao do e-mail de aniversario) ---------- */
const F = "font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.6;color:#17202F";
const btn = (t: string, href: string) => `<a href="${href}" style="display:inline-block;background:#C9A13B;color:#0B1733;font-family:Arial,sans-serif;font-weight:bold;font-size:15px;text-decoration:none;padding:13px 28px;border-radius:999px">${t}</a>`;
const big = (lbl: string, val: string, sub: string) => `<div style="text-align:center;margin:0 0 18px"><div style="font-size:12px;letter-spacing:2px;color:#5A6577;font-weight:bold">${lbl}</div><div style="font-family:Georgia,serif;font-size:40px;font-weight:bold;color:#0B1733;line-height:1.2">${val}</div><div style="font-size:14px;color:#5A6577">${sub}</div></div>`;
function rows(rs: [string, string][]) {
  return `<table width="100%" cellpadding="0" cellspacing="0" style="font-size:15px">` + rs.map(([a, b]) => `<tr><td style="padding:7px 0;color:#5A6577;border-bottom:1px solid #e6e0cf">${a}</td><td align="right" style="padding:7px 0;border-bottom:1px solid #e6e0cf">${b}</td></tr>`).join("") + `</table>`;
}
function frame(inner: string, es: boolean) {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#EFE9D9"><tr><td align="center" style="padding:20px 10px"><table role="presentation" width="560" cellpadding="0" cellspacing="0" border="0" bgcolor="#FAF8F3" style="width:100%;max-width:560px;border-radius:6px;overflow:hidden"><tr><td bgcolor="#0B1733" style="padding:22px 30px;border-bottom:4px solid #C9A13B"><table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td style="padding-right:14px"><img src="${SHIELD}" width="48" alt="Britland Academy" style="display:block;border:0"></td><td style="font-family:Georgia,serif;color:#F2F5FA"><div style="font-size:21px;font-weight:bold;letter-spacing:2px">BRITLAND</div><div style="font-family:Arial,sans-serif;font-size:10px;letter-spacing:5px;color:#EC4654;font-weight:bold">ACADEMY</div></td></tr></table></td></tr><tr><td style="padding:30px 30px 8px;${F}">${inner}</td></tr><tr><td style="padding:14px 30px 26px;font-family:Arial,Helvetica,sans-serif;font-size:13px;color:#17202F"><div style="border-top:1px solid #d9d2bf;padding-top:14px"><div style="font-family:Georgia,serif;font-weight:bold;font-size:16px;color:#0B1733">Britland Academy</div><div style="color:#5A6577">${es ? "Financiero · Inglés y español 100% online" : "Financeiro · Inglês e espanhol 100% online"}</div></div></td></tr><tr><td bgcolor="#0B1733" style="padding:14px 30px;font-family:Arial,sans-serif;font-size:11px;line-height:1.5;color:#B4BFD6;text-align:center">Britland Academy · Cruz e Trento Cursos de Idiomas · Franca, SP</td></tr></table></td></tr></table>`;
}

type Row = { id: number; sub_id: number; due_date: string; currency: string; amount: number; paid_on: string | null; note: string | null; title: string | null; uid: string; email: string; name: string; course: string; plan: string };

function refOf(r: Row, es: boolean) {
  if (r.title) return r.title;
  const m = MES[es ? "es" : "pt"][Number(r.due_date.slice(5, 7)) - 1];
  return `${m.charAt(0).toUpperCase() + m.slice(1)} ${es ? "de" : "de"} ${r.due_date.slice(0, 4)}`;
}

/* k: card = cartao automatico; pix = Pix Automatico ativo; wait = Pix Automatico esperando a autorizacao */
type Auto = { k: "card" | "pix" | "wait"; amount: number; ref?: string };
function noticeMail(r0: Row, pix: { payload: string; img: string } | null, auto: Auto | null = null) {
  const r = auto ? { ...r0, amount: auto.amount } : r0;
  const es = r.course === "es", first = esc(String(r.name || "").trim().split(/\s+/)[0] || (es ? "alumno" : "aluno"));
  const app = SITE + (es ? "espanol/" : "") + "account.html#payments";
  const val = money(r.currency, r.amount), mes = r.title ? esc(r.title) : MES[es ? "es" : "pt"][Number(r.due_date.slice(5, 7)) - 1];
  const T = es
    ? { sub: `Tu mensualidad de ${mes}: ${val}`, hi: `¡Hola, ${first}! Tu mensualidad de <b>${mes}</b> (${esc(r.plan)}) ya está disponible.`, lbl: "VALOR A PAGAR", due: `vence el ${br(r.due_date)}`, scan: "Abre la app de tu banco y escanea el código QR", cc: "O usa Pix copia y pega:", card: "O paga con tarjeta en la app", only: r.currency === "BRL" ? "Pagar con Pix o tarjeta en la app" : "Pagar en la app", hint: r.currency === "BRL" ? "" : "Tarjeta o Wise, en menos de un minuto.", ign: "Si ya pagaste, puedes ignorar este correo." }
    : { sub: `Sua mensalidade de ${mes}: ${val}`, hi: `Oi, ${first}! Sua mensalidade de <b>${mes}</b> (${esc(r.plan)}) já está disponível.`, lbl: "VALOR A PAGAR", due: `vence em ${br(r.due_date)}`, scan: "Abra o app do seu banco e leia o QR Code", cc: "Ou use o Pix copia e cola:", card: "Ou pague com cartão no app", only: r.currency === "BRL" ? "Pagar com Pix ou cartão no app" : "Pagar no app", hint: r.currency === "BRL" ? "" : "Cartão ou Wise, em menos de um minuto.", ign: "Se já pagou, pode ignorar este e-mail." };
  if (auto && auto.k !== "wait") {
    const how = auto.k === "card" ? (es ? "en tu tarjeta" : "no seu cartão") : (es ? "por Pix Automático" : "por Pix Automático");
    const A = es
      ? { sub: `Tu mensualidad de ${mes} se cobrará sola: ${val}`, hi: `¡Hola, ${first}! Tu mensualidad de <b>${mes}</b> (${esc(r.plan)}) se cobrará automáticamente ${how}.`, lbl: "VALOR", due: `se cobrará el ${br(r.due_date)}`, no: "No tienes que hacer nada. Después del cobro te enviamos el recibo.", b: "Ver en la app" }
      : { sub: `Sua mensalidade de ${mes} será debitada: ${val}`, hi: `Oi, ${first}! Sua mensalidade de <b>${mes}</b> (${esc(r.plan)}) será debitada automaticamente ${how}.`, lbl: "VALOR", due: `débito em ${br(r.due_date)}`, no: "Você não precisa fazer nada. Depois do débito, enviamos o recibo.", b: "Ver no app" };
    return {
      subject: A.sub,
      html: frame(`<p style="margin:0 0 18px">${A.hi}</p>${big(A.lbl, val, A.due)}<p style="margin:0 0 18px;text-align:center">${A.no}</p><div style="text-align:center;margin:0 0 20px">${btn(A.b, app)}</div>`, es),
      text: `${A.hi.replace(/<[^>]+>/g, "")}\n${A.lbl}: ${val} (${A.due})\n${A.no}\n${app}\n\nBritland Academy · ${es ? "Financiero" : "Financeiro"}`,
    };
  }
  const act = auto?.k !== "wait" ? "" : es ? "Al pagar con este código y aceptar en tu banco, activas el Pix Automático y los próximos meses se cobran solos." : "Ao pagar com este código e aceitar no seu banco, você ativa o Pix Automático, e os próximos meses são debitados sozinhos.";
  let body = `<p style="margin:0 0 18px">${T.hi}</p>${big(T.lbl, val, T.due)}`;
  if (pix && act) body += `<p style="margin:0 0 16px;font-size:13px;color:#5A6577;text-align:center">${act}</p>`;
  if (pix) {
    body += `<div style="text-align:center;margin:0 0 10px"><img src="${pix.img}" width="170" height="170" alt="QR Code Pix" style="border:6px solid #fff;border-radius:6px"></div>`
      + `<div style="text-align:center;font-size:13px;color:#5A6577;margin:0 0 14px">${T.scan}</div>`
      + `<div style="font-size:13px;color:#5A6577;margin:0 0 6px">${T.cc}</div><div style="font-family:Consolas,monospace;font-size:12px;background:#fff;border:1px dashed #C9A13B;border-radius:6px;padding:10px 12px;color:#17202F;word-break:break-all">${esc(pix.payload)}</div>`
      + `<div style="text-align:center;margin:20px 0">${btn(T.card, app)}</div>`;
  } else {
    body += `<div style="text-align:center;margin:0 0 ${T.hint ? 8 : 20}px">${btn(T.only, app)}</div>` + (T.hint ? `<div style="text-align:center;font-size:13px;color:#5A6577;margin:0 0 20px">${T.hint}</div>` : "");
  }
  body += `<p style="margin:0 0 6px;font-size:13px;color:#5A6577">${T.ign}</p>`;
  const text = `${T.hi.replace(/<[^>]+>/g, "")}\n${T.lbl}: ${val} (${T.due})\n` + (pix ? `${act ? act + "\n" : ""}${T.cc}\n${pix.payload}\n` : "") + `${app}\n\nBritland Academy · ${es ? "Financiero" : "Financeiro"}`;
  return { subject: T.sub, html: frame(body, es), text };
}

function receiptMail(r: Row) {
  const es = r.course === "es", paid = r.paid_on!;
  const n = `BA-REC-${paid.slice(0, 4)}-${String(r.id).padStart(4, "0")}`;
  const note = String(r.note || "");
  const met = /pix/i.test(note) ? "Pix" : /cart|tarj|card/i.test(note) ? (es ? "tarjeta" : "cartão") : /wise/i.test(note) ? "Wise" : "";
  const val = money(r.currency, r.amount), link = SITE + (es ? "espanol/" : "") + `account.html#recibo-${r.id}`;
  const T = es
    ? { sub: `Pago confirmado: ${val}`, pill: "Pagado", lbl: `RECIBO Nº ${n}`, when: `pagado el ${br(paid)}` + (met ? ` con ${met}` : ""), a: "Alumno", p: "Plan", ref: "Referente a", by: "Recibido por", b: "Descargar recibo en PDF", thx: `¡Gracias, ${esc(String(r.name || "").split(/\s+/)[0])}! Tu mensualidad ya aparece como pagada en la app.` }
    : { sub: `Pagamento confirmado: ${val}`, pill: "Pago", lbl: `RECIBO Nº ${n}`, when: `pago em ${br(paid)}` + (met ? ` por ${met}` : ""), a: "Aluno", p: "Plano", ref: "Referente a", by: "Recebido por", b: "Baixar recibo em PDF", thx: `Obrigado, ${esc(String(r.name || "").split(/\s+/)[0])}! Sua mensalidade já aparece como paga no app.` };
  const body = `<div style="text-align:center;margin:0 0 6px"><span style="display:inline-block;background:#E3F1E6;color:#1E6B34;font-weight:bold;font-size:13px;padding:5px 14px;border-radius:999px">${T.pill}</span></div>`
    + big(T.lbl, val, T.when)
    + `<table width="100%" cellpadding="0" cellspacing="0" style="background:#fff;border:1px solid #e6e0cf;border-radius:6px;margin:0 0 18px"><tr><td style="padding:12px 16px">${rows([[T.a, esc(r.name)], [T.p, esc(r.plan)], [T.ref, esc(refOf(r, es))], [T.by, "Cruz e Trento Cursos de Idiomas"]])}</td></tr></table>`
    + `<p style="margin:0 0 18px;text-align:center">${T.thx}</p><div style="text-align:center;margin:0 0 20px">${btn(T.b, link)}</div>`;
  const text = `${T.lbl}\n${val} · ${T.when}\n${T.a}: ${r.name}\n${T.p}: ${r.plan}\n${T.ref}: ${refOf(r, es)}\n${T.by}: Cruz e Trento Cursos de Idiomas\n\n${link}\n\nBritland Academy · ${es ? "Financiero" : "Financeiro"}`;
  return { subject: T.sub, html: frame(body, es), text };
}

/* cobranca Pix da parcela: Asaas (so se o aluno ja tem cliente Asaas com CPF); se o Asaas der erro, Pix do Stripe (reserva).
   Reaproveita uma pendente que ainda valha. */
function form(o: Record<string, unknown>, pre = "", acc: string[] = []) {
  for (const [k, v] of Object.entries(o)) {
    if (v === undefined || v === null) continue;
    const key = pre ? `${pre}[${k}]` : k;
    if (typeof v === "object" && !Array.isArray(v)) form(v as Record<string, unknown>, key, acc);
    else if (Array.isArray(v)) v.forEach((x) => acc.push(`${encodeURIComponent(`${key}[]`)}=${encodeURIComponent(String(x))}`));
    else acc.push(`${encodeURIComponent(key)}=${encodeURIComponent(String(v))}`);
  }
  return acc.join("&");
}
async function stripe(path: string, body?: Record<string, unknown>) {
  const r = await fetch("https://api.stripe.com/v1" + path, {
    method: body ? "POST" : "GET",
    headers: { authorization: `Bearer ${STRIPE_KEY}`, "content-type": "application/x-www-form-urlencoded", "stripe-version": "2024-06-20" },
    body: body ? form(body) : undefined,
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j?.error?.message || `stripe ${r.status}`);
  return j;
}
function toB64(buf: ArrayBuffer) {
  const u = new Uint8Array(buf); let s = "";
  for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000));
  return btoa(s);
}
async function stripePixFor(r: Row, cents: number) {
  if (!STRIPE_KEY) return null;
  const { data: prevS } = await sb.from("checkouts").select("gateway_customer_id").eq("user_id", r.uid).eq("gateway", "stripe").not("gateway_customer_id", "is", null).order("created_at", { ascending: false }).limit(1).maybeSingle();
  const customer = (prevS?.gateway_customer_id as string) || (await stripe("/customers", { email: r.email || undefined, name: r.name || undefined, metadata: { student_id: r.uid } })).id;
  const { data: ck, error } = await sb.from("checkouts").insert({
    user_id: r.uid, slug: "mensalidade", plano: r.plan, periodo: "mensalidade", moeda: "BRL", meses: 1, charge_id: r.id,
    valor_centavos: cents, total_centavos: cents, metodo: "pix", gateway: "stripe", gateway_customer_id: customer, erro: "via e-mail · reserva Stripe (Asaas com erro)",
  }).select("id").single();
  if (error) throw error;
  try {
    // vale ate o fim do dia do vencimento (minimo 1 dia, maximo 14 dias, limite do Stripe)
    const end = Date.parse(r.due_date + "T23:59:00-03:00");
    const secs = Math.max(86400, Math.min(1209600, Math.round((end - Date.now()) / 1000)));
    const pi = await stripe("/payment_intents", {
      amount: cents, currency: "brl", customer, description: `Britland Academy · Mensalidade ${r.plan} · ${refOf(r, false)}`,
      metadata: { student_id: r.uid, plan_slug: "mensalidade", checkout_id: String(ck.id), periodo: "mensalidade", charge_id: String(r.id), fallback: "asaas" },
      payment_method_types: ["pix"], payment_method_data: { type: "pix", billing_details: { name: r.name || "Aluno", email: r.email || undefined } },
      payment_method_options: { pix: { expires_after_seconds: secs } }, confirm: "true",
    });
    const qr = pi?.next_action?.pix_display_qr_code;
    if (!qr?.data) throw new Error("stripe sem QR");
    let image = "";
    try { const im = await fetch(qr.image_url_png); if (im.ok) image = toB64(await im.arrayBuffer()); } catch (_e) { /* abaixo */ }
    if (!image) { const QR = (await import("npm:qrcode@1.5.4")).default; image = String(await QR.toDataURL(String(qr.data), { margin: 1, width: 360 })).split(",")[1] || ""; }
    const exp = qr.expires_at ? new Date(Number(qr.expires_at) * 1000).toISOString() : new Date(Date.now() + secs * 1000).toISOString();
    await sb.from("checkouts").update({ gateway_ref: pi.id, pix_payload: String(qr.data), pix_image: image, pix_expires_at: exp }).eq("id", ck.id);
    return { ckId: ck.id as number, payload: String(qr.data), image };
  } catch (e) {
    await sb.from("checkouts").update({ status: "failed", erro: String((e as Error).message).slice(0, 300) }).eq("id", ck.id);
    return null;
  }
}
async function pixFor(r: Row): Promise<{ payload: string; img: string } | null> {
  if (r.currency !== "BRL" || (!ASAAS_KEY && !STRIPE_KEY)) return null;
  const { data: open } = await sb.from("checkouts").select("id,pix_payload,pix_image,pix_expires_at").eq("charge_id", r.id).eq("metodo", "pix").eq("status", "pending").not("pix_payload", "is", null).order("created_at", { ascending: false }).limit(1).maybeSingle();
  let ckId: number, payload: string, image: string;
  const cents = Math.round(Number(r.amount) * 100);
  if (open && open.pix_image && (!open.pix_expires_at || new Date(open.pix_expires_at).getTime() > Date.now() + 864e5)) {
    ckId = open.id; payload = open.pix_payload; image = open.pix_image;
  } else {
    const { data: prev } = await sb.from("checkouts").select("gateway_customer_id").eq("user_id", r.uid).eq("gateway", "asaas").not("gateway_customer_id", "is", null).order("created_at", { ascending: false }).limit(1).maybeSingle();
    const customer = prev?.gateway_customer_id;
    let made: { ckId: number; payload: string; image: string } | null = null;
    if (customer && ASAAS_KEY) {
      const { data: ck, error } = await sb.from("checkouts").insert({
        user_id: r.uid, slug: "mensalidade", plano: r.plan, periodo: "mensalidade", moeda: "BRL", meses: 1, charge_id: r.id,
        valor_centavos: cents, total_centavos: cents, metodo: "pix", gateway: "asaas", gateway_customer_id: customer, erro: "via e-mail",
      }).select("id").single();
      if (error) throw error;
      try {
        const today = isoBR();
        const p = await asaas("/payments", { method: "POST", body: { customer, billingType: "PIX", value: cents / 100, dueDate: r.due_date < today ? today : r.due_date, description: `Britland Academy · Mensalidade ${r.plan} · ${refOf(r, false)}`, externalReference: `${r.uid}|charge|${r.id}` } });
        await sb.from("checkouts").update({ gateway_ref: p.id }).eq("id", ck.id);
        try {
          const q = await asaas(`/payments/${p.id}/pixQrCode`);
          await sb.from("checkouts").update({ pix_payload: q.payload, pix_image: q.encodedImage, pix_expires_at: q.expirationDate ? new Date(String(q.expirationDate).replace(" ", "T") + "-03:00").toISOString() : null }).eq("id", ck.id);
          made = { ckId: ck.id, payload: q.payload, image: q.encodedImage };
        } catch (e) {
          await asaas(`/payments/${p.id}`, { method: "DELETE" }).catch(() => null); // sem QR, a cobranca sai do ar antes da reserva
          throw e;
        }
      } catch (e) {
        await sb.from("checkouts").update({ status: "failed", erro: String((e as Error).message).slice(0, 300) }).eq("id", ck.id);
        made = await stripePixFor(r, cents).catch(() => null); // reserva: Pix do Stripe
      }
    } else if (customer && !ASAAS_KEY) {
      made = await stripePixFor(r, cents).catch(() => null);
    }
    if (!made) return null;
    ckId = made.ckId; payload = made.payload; image = made.image;
  }
  return await publishQr(String(ckId), payload, image);
}
// e-mail nao mostra imagem embutida (data:), entao o QR vai para o bucket publico com nome impossivel de adivinhar
async function publishQr(id: string, payload: string, image: string) {
  const path = `${id}-${crypto.randomUUID()}.png`;
  const bin = Uint8Array.from(atob(image), (c) => c.charCodeAt(0));
  const up = await sb.storage.from("pix-qr").upload(path, bin, { contentType: "image/png", upsert: true });
  if (up.error) return null;
  return { payload, img: sb.storage.from("pix-qr").getPublicUrl(path).data.publicUrl };
}

/* quem esta no debito automatico, por aluno. Erro de consulta interrompe o envio (tenta na proxima hora), para nunca mandar um codigo a mais */
async function autoMap(uids: string[]) {
  const m = new Map<string, Auto>();
  if (!uids.length) return m;
  const { data: pa, error: e1 } = await sb.from("checkouts").select("user_id,gateway_ref,total_centavos").eq("periodo", "pixauto").eq("gateway", "asaas").in("status", ["pending", "paid"]).not("gateway_ref", "is", null).in("user_id", uids).order("created_at", { ascending: true });
  if (e1) throw e1;
  const refs = (pa || []).map((x: any) => x.gateway_ref);
  const { data: ss, error: e2 } = refs.length ? await sb.from("subscriptions").select("gateway_subscription_id,pix_auto_status").eq("gateway", "asaas").in("gateway_subscription_id", refs) : { data: [], error: null };
  if (e2) throw e2;
  const st = new Map<string, string | null>((ss || []).map((x: any) => [x.gateway_subscription_id, x.pix_auto_status]));
  for (const x of pa || []) {
    const s = st.get(x.gateway_ref);
    if (s === "cancelled" || s === "expired") continue; // autorizacao encerrada: volta ao aviso comum
    m.set(x.user_id, { k: s === "active" ? "pix" : "wait", amount: Number(x.total_centavos) / 100, ref: x.gateway_ref });
  }
  const { data: ap, error: e3 } = await sb.from("autopay").select("user_id").eq("active", true).in("user_id", uids);
  if (e3) throw e3;
  for (const x of ap || []) if (m.get(x.user_id)?.k !== "pix") m.set(x.user_id, { k: "card", amount: 0 });
  return m;
}
/* QR da cobranca da assinatura do Pix Automatico (o mesmo que o app mostra) */
async function pixautoQr(r: Row, a: Auto): Promise<{ payload: string; img: string } | null> {
  const ps = await asaas(`/subscriptions/${a.ref}/payments?status=PENDING`);
  const p = (ps?.data || []).find((x: any) => Math.abs(Date.parse(x.dueDate) - Date.parse(r.due_date)) <= 20 * 864e5);
  if (!p) return null;
  a.amount = Number(p.value);
  const q = await asaas(`/payments/${p.id}/pixQrCode`);
  return await publishQr("pa" + r.id, q.payload, q.encodedImage);
}

/* parcela paga por outro caminho: cancela a cobranca Pix do e-mail no Asaas ou no Stripe para o aluno nao pagar duas vezes */
async function cancelStalePix() {
  const { data } = await sb.from("checkouts").select("id,gateway,gateway_ref,charge_id").in("gateway", ["asaas", "stripe"]).eq("metodo", "pix").eq("status", "pending").not("charge_id", "is", null).not("gateway_ref", "is", null);
  let n = 0;
  for (const ck of data || []) {
    const { data: c } = await sb.from("charges").select("paid_on").eq("id", ck.charge_id).maybeSingle();
    if (!c?.paid_on) continue;
    try {
      if (ck.gateway === "stripe") await stripe(`/payment_intents/${ck.gateway_ref}/cancel`, {});
      else await asaas(`/payments/${ck.gateway_ref}`, { method: "DELETE" });
    } catch (_e) { /* ja paga ou ja removida */ }
    await sb.from("checkouts").update({ status: "canceled" }).eq("id", ck.id);
    n++;
  }
  return n;
}

async function load(where: (q: any) => any) {
  let q = sb.from("charges").select("id,sub_id,due_date,currency,amount,paid_on,note,title,subs!inner(user_id,plan,active,profiles!inner(id,email,name,course,status,is_admin))");
  q = where(q);
  const { data, error } = await q.limit(200);
  if (error) throw error;
  return (data || []).map((c: any) => ({
    id: c.id, sub_id: c.sub_id, due_date: c.due_date, currency: c.currency === "EUR" ? "EUR" : "BRL", amount: Number(c.amount), paid_on: c.paid_on, note: c.note, title: c.title,
    uid: c.subs.user_id, email: c.subs.profiles.email, name: c.subs.profiles.name || "", course: c.subs.profiles.course === "es" ? "es" : "en", plan: c.subs.plan || "",
    ok: c.subs.profiles.status === "approved" && !c.subs.profiles.is_admin && !!c.subs.profiles.email && Number(c.amount) > 0, active: c.subs.active !== false,
  })).filter((r: any) => r.ok) as (Row & { active: boolean })[];
}

async function sentSet(kind: string, ids: number[]) {
  if (!ids.length) return new Set<string>();
  const { data } = await sb.from("notif_log").select("ref").eq("kind", kind).in("ref", ids.map(String));
  return new Set((data || []).map((x: any) => x.ref));
}

// so o agendamento (cabecalho x-cron-secret, guardado no Vault) ou a service role podem chamar
async function cronOk(req: Request) {
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (key && req.headers.get("authorization") === "Bearer " + key) return true;
  const s = req.headers.get("x-cron-secret");
  if (!s) return false;
  const { data } = await sb.rpc("cron_ok", { p: s });
  return data === true;
}
const deny = () => new Response(JSON.stringify({ error: "forbidden" }), { status: 403, headers: { "content-type": "application/json" } });

Deno.serve(async (req) => {
  if (!(await cronOk(req))) return deny();
  const body = await req.json().catch(() => ({}));
  const h = nowBR().getUTCHours();
  if (!body.force && (h < 9 || h >= 19)) return out({ skipped: "fora do horario" });
  const pass = (Deno.env.get("SMTP_PASS") || "").replace(/\s/g, ""), user = Deno.env.get("SMTP_USER");
  let canceled = 0;
  try { canceled = await cancelStalePix(); } catch (_e) { /* tenta de novo */ }
  if (!pass || !user) return out({ skipped: "sem SMTP_PASS", canceled });

  /* teste: manda um aviso e um recibo de exemplo so para o e-mail do professor (admin) */
  if (body.test) {
    const { data: adm } = await sb.from("profiles").select("email,name").eq("is_admin", true).order("created_at").limit(1).maybeSingle();
    if (!adm?.email) return out({ error: "sem admin" });
    const { SMTPClient } = await import("https://deno.land/x/denomailer@1.6.0/mod.ts");
    const client = new SMTPClient({ connection: { hostname: "smtp.gmail.com", port: 465, tls: true, auth: { username: user, password: pass } } });
    const ex: Row = { id: 231, sub_id: 0, due_date: addDays(isoBR(), 5), currency: "BRL", amount: 790, paid_on: null, note: null, title: null, uid: "", email: adm.email, name: adm.name || "Paulo", course: body.test === "es" ? "es" : "en", plan: "Fluency Club" };
    const qr = { payload: "00020126580014br.gov.bcb.pix0136exemplo-de-teste-nao-pague5204000053039865406790.005802BR5925CRUZ E TRENTO6009FRANCA6304ABCD", img: QR_TEST };
    const ms = [noticeMail(ex, qr), noticeMail({ ...ex, currency: "EUR", amount: 120 }, null), noticeMail(ex, null, { k: "card", amount: ex.amount }), receiptMail({ ...ex, paid_on: isoBR(), note: "Pago no app por Pix" })];
    const errs: string[] = [];
    for (const m of ms) { try { await client.send({ from: Deno.env.get("MAIL_FROM") || user, to: adm.email, subject: "[TESTE] " + m.subject, content: socialText(m.text), html: withSocial(m.html) }); } catch (e) { errs.push(String((e as Error).message).slice(0, 160)); } }
    try { await client.close(); } catch (_e) { /* ignora */ }
    return out({ test: adm.email.replace(/^(.).*@/, "$1***@"), from: Deno.env.get("MAIL_FROM") || user, sent: ms.length - errs.length, errs });
  }
  const today = isoBR();
  const due = (await load((q) => q.is("paid_on", null).gte("due_date", today).lte("due_date", addDays(today, 5)))).filter((r) => r.active);
  const paid = await load((q) => q.not("paid_on", "is", null).gte("paid_on", START).gte("paid_on", addDays(today, -3)));
  const sentA = await sentSet("pay_email", due.map((r) => r.id)), sentB = await sentSet("paid_email", paid.map((r) => r.id));
  const todo = [...due.filter((r) => !sentA.has(String(r.id))).map((r) => ({ r, k: "pay_email" })), ...paid.filter((r) => !sentB.has(String(r.id))).map((r) => ({ r, k: "paid_email" }))];
  if (!todo.length) return out({ due: due.length, paid: paid.length, sent: 0, canceled });
  const autos = await autoMap([...new Set(todo.filter((x) => x.k === "pay_email").map((x) => x.r.uid))]);

  const { SMTPClient } = await import("https://deno.land/x/denomailer@1.6.0/mod.ts");
  const client = new SMTPClient({ connection: { hostname: "smtp.gmail.com", port: 465, tls: true, auth: { username: user, password: pass } } });
  let sent = 0; const errs: string[] = [];
  for (const { r, k } of todo) {
    try {
      let m;
      if (k !== "pay_email") m = receiptMail(r);
      else {
        const a = autos.get(r.uid) || null;
        if (a?.k === "card") a.amount = r.amount;
        const pix = !a ? await pixFor(r).catch(() => null) : a.k === "wait" ? await pixautoQr(r, a).catch(() => null) : null;
        m = noticeMail(r, pix, a);
      }
      await client.send({ from: Deno.env.get("MAIL_FROM") || user, to: r.email, subject: m.subject, content: socialText(m.text), html: withSocial(m.html) });
      await sb.from("notif_log").insert({ user_id: r.uid, kind: k, ref: String(r.id) });
      sent++;
    } catch (e) { errs.push(`${k} ${r.id}: ${String((e as Error).message).slice(0, 120)}`); }
  }
  try { await client.close(); } catch (_e) { /* ignora */ }
  return out({ due: due.length, paid: paid.length, sent, canceled, errs });
});
