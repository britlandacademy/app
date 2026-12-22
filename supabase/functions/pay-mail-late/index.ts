// pay-mail-late: e-mails da mensalidade no dia do vencimento e quando passa de 5 dias de atraso (multa e juros), com o Pix atualizado.
//   Dia do vencimento: valor da parcela. Atraso (do 6o ao 8o dia): valor com multa e juros do dia (charge_quote), uma vez so.
//   Pix: cobranca avulsa no Asaas (cliente e CPF ja cadastrados); codigos de valor antigo da mesma parcela saem do ar. Sem cadastro no Asaas, vai so o botao do app.
//   Nao manda para quem ja tem debito automatico (cartao ou Pix Automatico), so para parcelas de 2026-11-25 em diante (nada de cobrar atrasos antigos),
//   so entre 9h e 19h de Brasilia, e cada e-mail fica em notif_log (due_email / late_email) para nunca repetir.
// Exige x-cron-secret (Vault) ou service role. body.test = manda exemplos so para o e-mail do professor. body.force ignora o horario.
// Segredos: SMTP_USER, SMTP_PASS, MAIL_FROM, ASAAS_API_KEY, ASAAS_ENV.
import { createClient } from "npm:@supabase/supabase-js@2";

const SU = Deno.env.get("SUPABASE_URL")!;
const sb = createClient(SU, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const out = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json" } });
const ASAAS_KEY = Deno.env.get("ASAAS_API_KEY") || "";
const ASAAS_URL = (Deno.env.get("ASAAS_ENV") || "production") === "sandbox" ? "https://api-sandbox.asaas.com/v3" : "https://api.asaas.com/v3";
const SITE = "https://www.britlandacademy.co.uk/app/";
const SHIELD = SU + "/storage/v1/object/public/pix-qr/brand/britland-shield-v1.png";
const QR_TEST = SU + "/storage/v1/object/public/pix-qr/brand/qr-teste-v1.png";
const START = "2026-11-25";

const nowBR = () => new Date(Date.now() - 3 * 3600e3);
const isoBR = () => nowBR().toISOString().slice(0, 10);
const addDays = (iso: string, n: number) => { const d = new Date(iso + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const br = (iso: string) => iso.split("-").reverse().join("/");
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]!));
const money = (v: number) => { const [i, d] = Number(v || 0).toFixed(2).split("."); return "R$ " + i.replace(/\B(?=(\d{3})+(?!\d))/g, ".") + "," + d; };
const MES = {
  pt: ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"],
  es: ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"],
};

async function asaas(path: string, init: { method?: string; body?: unknown } = {}) {
  const r = await fetch(ASAAS_URL + path, { method: init.method || "GET", headers: { "access_token": ASAAS_KEY, "content-type": "application/json", "user-agent": "BritlandAcademy" }, body: init.body ? JSON.stringify(init.body) : undefined });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error((j?.errors?.[0]?.description as string) || `asaas ${r.status}`);
  return j;
}

/* ---------- visual (mesmo padrao do e-mail de aviso) ---------- */
const F = "font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.6;color:#17202F";
const btn = (t: string, href: string) => `<a href="${href}" style="display:inline-block;background:#C9A13B;color:#0B1733;font-family:Arial,sans-serif;font-weight:bold;font-size:15px;text-decoration:none;padding:13px 28px;border-radius:999px">${t}</a>`;
const big = (lbl: string, val: string, sub: string) => `<div style="text-align:center;margin:0 0 18px"><div style="font-size:12px;letter-spacing:2px;color:#5A6577;font-weight:bold">${lbl}</div><div style="font-family:Georgia,serif;font-size:40px;font-weight:bold;color:#0B1733;line-height:1.2">${val}</div><div style="font-size:14px;color:#5A6577">${sub}</div></div>`;
function frame(inner: string, es: boolean) {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#EFE9D9"><tr><td align="center" style="padding:20px 10px"><table role="presentation" width="560" cellpadding="0" cellspacing="0" border="0" bgcolor="#FAF8F3" style="width:100%;max-width:560px;border-radius:6px;overflow:hidden"><tr><td bgcolor="#0B1733" style="padding:22px 30px;border-bottom:4px solid #C9A13B"><table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td style="padding-right:14px"><img src="${SHIELD}" width="48" alt="Britland Academy" style="display:block;border:0"></td><td style="font-family:Georgia,serif;color:#F2F5FA"><div style="font-size:21px;font-weight:bold;letter-spacing:2px">BRITLAND</div><div style="font-family:Arial,sans-serif;font-size:10px;letter-spacing:5px;color:#EC4654;font-weight:bold">ACADEMY</div></td></tr></table></td></tr><tr><td style="padding:30px 30px 8px;${F}">${inner}</td></tr><tr><td style="padding:14px 30px 26px;font-family:Arial,Helvetica,sans-serif;font-size:13px;color:#17202F"><div style="border-top:1px solid #d9d2bf;padding-top:14px"><div style="font-family:Georgia,serif;font-weight:bold;font-size:16px;color:#0B1733">Britland Academy</div><div style="color:#5A6577">${es ? "Financiero · Inglés y español 100% online" : "Financeiro · Inglês e espanhol 100% online"}</div></div></td></tr><tr><td bgcolor="#0B1733" style="padding:14px 30px;font-family:Arial,sans-serif;font-size:11px;line-height:1.5;color:#B4BFD6;text-align:center">Britland Academy · Cruz e Trento Cursos de Idiomas · Franca, SP</td></tr></table></td></tr></table>`;
}

type Row = { id: number; sub_id: number; due_date: string; amount: number; title: string | null; uid: string; email: string; name: string; course: string; plan: string };
type Q = { base: number; multa: number; juros: number; total: number; days: number };

function mail(r: Row, kind: "due" | "late", q: Q, pix: { payload: string; img: string } | null) {
  const es = r.course === "es", first = esc(String(r.name || "").trim().split(/\s+/)[0] || (es ? "alumno" : "aluno"));
  const app = SITE + (es ? "espanol/" : "") + "account.html#payments";
  const mes = r.title ? esc(r.title) : MES[es ? "es" : "pt"][Number(r.due_date.slice(5, 7)) - 1];
  const val = money(q.total), late = kind === "late";
  const T = es
    ? { sub: late ? `Tu mensualidad de ${mes} está vencida: ${val}` : `Tu mensualidad de ${mes} vence hoy: ${val}`,
        hi: late ? `¡Hola, ${first}! Tu mensualidad de <b>${mes}</b> (${esc(r.plan)}) sigue pendiente.` : `¡Hola, ${first}! Tu mensualidad de <b>${mes}</b> (${esc(r.plan)}) vence hoy.`,
        lbl: "VALOR A PAGAR", due: late ? `venció el ${br(r.due_date)}` : "vence hoy",
        det: `Mensualidad ${money(q.base)} + multa ${money(q.multa)} + intereses ${money(q.juros)} (${q.days} días de atraso). El valor ya está actualizado a hoy.`,
        scan: "Abre la app de tu banco y escanea el código QR", cc: "O usa Pix copia y pega:", valid: "El código vale solo hoy: mañana el valor cambia y llega uno nuevo.", card: "O paga con tarjeta en la app", only: "Pagar con Pix o tarjeta en la app", ign: "Si ya pagaste, puedes ignorar este correo." }
    : { sub: late ? `Sua mensalidade de ${mes} está em atraso: ${val}` : `Sua mensalidade de ${mes} vence hoje: ${val}`,
        hi: late ? `Oi, ${first}! Sua mensalidade de <b>${mes}</b> (${esc(r.plan)}) continua em aberto.` : `Oi, ${first}! Sua mensalidade de <b>${mes}</b> (${esc(r.plan)}) vence hoje.`,
        lbl: "VALOR A PAGAR", due: late ? `venceu em ${br(r.due_date)}` : "vence hoje",
        det: `Mensalidade ${money(q.base)} + multa ${money(q.multa)} + juros ${money(q.juros)} (${q.days} dias de atraso). O valor já está atualizado para hoje.`,
        scan: "Abra o app do seu banco e leia o QR Code", cc: "Ou use o Pix copia e cola:", valid: "O código vale só hoje: amanhã o valor muda e chega um novo.", card: "Ou pague com cartão no app", only: "Pagar com Pix ou cartão no app", ign: "Se já pagou, pode ignorar este e-mail." };
  let body = `<p style="margin:0 0 18px">${T.hi}</p>${big(T.lbl, val, T.due)}`;
  if (late) body += `<p style="margin:0 0 16px;font-size:13px;color:#5A6577;text-align:center">${T.det}</p>`;
  if (pix) {
    body += `<div style="text-align:center;margin:0 0 10px"><img src="${pix.img}" width="170" height="170" alt="QR Code Pix" style="border:6px solid #fff;border-radius:6px"></div>`
      + `<div style="text-align:center;font-size:13px;color:#5A6577;margin:0 0 14px">${T.scan}</div>`
      + `<div style="font-size:13px;color:#5A6577;margin:0 0 6px">${T.cc}</div><div style="font-family:Consolas,monospace;font-size:12px;background:#fff;border:1px dashed #C9A13B;border-radius:6px;padding:10px 12px;color:#17202F;word-break:break-all">${esc(pix.payload)}</div>`
      + `<div style="font-size:12px;color:#5A6577;margin:8px 0 0">${T.valid}</div>`
      + `<div style="text-align:center;margin:20px 0">${btn(T.card, app)}</div>`;
  } else {
    body += `<div style="text-align:center;margin:0 0 20px">${btn(T.only, app)}</div>`;
  }
  body += `<p style="margin:0 0 6px;font-size:13px;color:#5A6577">${T.ign}</p>`;
  const text = `${T.hi.replace(/<[^>]+>/g, "")}\n${T.lbl}: ${val} (${T.due})\n` + (late ? `${T.det}\n` : "") + (pix ? `${T.cc}\n${pix.payload}\n${T.valid}\n` : "") + `${app}\n\nBritland Academy · ${es ? "Financiero" : "Financeiro"}`;
  return { subject: T.sub, html: frame(body, es), text };
}

/* Pix da parcela com o valor de hoje. Reaproveita o codigo ainda valido do mesmo valor; derruba os de valor diferente. */
async function pixFor(r: Row, cents: number): Promise<{ payload: string; img: string } | null> {
  if (!ASAAS_KEY) return null;
  const { data: prev } = await sb.from("checkouts").select("gateway_customer_id").eq("user_id", r.uid).eq("gateway", "asaas").not("gateway_customer_id", "is", null).order("created_at", { ascending: false }).limit(1).maybeSingle();
  const customer = prev?.gateway_customer_id;
  if (!customer) return null;
  const { data: olds } = await sb.from("checkouts").select("id,gateway_ref,total_centavos,pix_payload,pix_image,pix_expires_at").eq("charge_id", r.id).eq("metodo", "pix").eq("status", "pending").eq("gateway", "asaas").not("pix_payload", "is", null).order("created_at", { ascending: false });
  let ckId: number | null = null, payload = "", image = "";
  for (const o of olds || []) {
    if (!ckId && o.total_centavos === cents && (!o.pix_expires_at || new Date(o.pix_expires_at).getTime() > Date.now() + 36e5)) { ckId = o.id; payload = o.pix_payload; image = o.pix_image; continue; }
    if (o.total_centavos !== cents && o.gateway_ref) { try { await asaas(`/payments/${o.gateway_ref}`, { method: "DELETE" }); } catch (_e) { /* ja paga ou removida */ } await sb.from("checkouts").update({ status: "canceled" }).eq("id", o.id); }
  }
  if (!ckId) {
    const { data: ck, error } = await sb.from("checkouts").insert({ user_id: r.uid, slug: "mensalidade", plano: r.plan, periodo: "mensalidade", moeda: "BRL", meses: 1, charge_id: r.id, valor_centavos: Math.round(r.amount * 100), total_centavos: cents, metodo: "pix", gateway: "asaas", gateway_customer_id: customer, erro: "via e-mail" }).select("id").single();
    if (error) throw error;
    try {
      const p = await asaas("/payments", { method: "POST", body: { customer, billingType: "PIX", value: cents / 100, dueDate: isoBR(), description: `Britland Academy · Mensalidade ${r.plan} · ${r.title || br(r.due_date)}`, externalReference: `${r.uid}|charge|${r.id}` } });
      const q = await asaas(`/payments/${p.id}/pixQrCode`);
      await sb.from("checkouts").update({ gateway_ref: p.id, pix_payload: q.payload, pix_image: q.encodedImage, pix_expires_at: q.expirationDate ? new Date(String(q.expirationDate).replace(" ", "T") + "-03:00").toISOString() : null }).eq("id", ck.id);
      ckId = ck.id; payload = q.payload; image = q.encodedImage;
    } catch (e) {
      await sb.from("checkouts").update({ status: "failed", erro: String((e as Error).message).slice(0, 300) }).eq("id", ck.id);
      return null;
    }
  }
  // e-mail nao mostra imagem embutida (data:), entao o QR vai para o bucket publico com nome impossivel de adivinhar
  const path = `${ckId}-${crypto.randomUUID()}.png`;
  const bin = Uint8Array.from(atob(image), (c) => c.charCodeAt(0));
  const up = await sb.storage.from("pix-qr").upload(path, bin, { contentType: "image/png", upsert: true });
  if (up.error) return null;
  return { payload, img: sb.storage.from("pix-qr").getPublicUrl(path).data.publicUrl };
}

async function cronOk(req: Request) {
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (key && req.headers.get("authorization") === "Bearer " + key) return true;
  const s = req.headers.get("x-cron-secret");
  if (!s) return false;
  const { data } = await sb.rpc("cron_ok", { p: s });
  return data === true;
}

Deno.serve(async (req) => {
  if (!(await cronOk(req))) return out({ error: "forbidden" }, 403);
  const body = await req.json().catch(() => ({}));
  const h = nowBR().getUTCHours();
  if (!body.force && !body.test && (h < 9 || h >= 19)) return out({ skipped: "fora do horario" });
  const pass = (Deno.env.get("SMTP_PASS") || "").replace(/\s/g, ""), user = Deno.env.get("SMTP_USER");
  if (!pass || !user) return out({ skipped: "sem SMTP_PASS" });
  const { SMTPClient } = await import("https://deno.land/x/denomailer@1.6.0/mod.ts");
  const client = new SMTPClient({ connection: { hostname: "smtp.gmail.com", port: 465, tls: true, auth: { username: user, password: pass } } });
  const from = Deno.env.get("MAIL_FROM") || user;

  /* teste: um e-mail do dia do vencimento e um de atraso, so para o e-mail do professor (codigo Pix de exemplo, nao paga nada) */
  if (body.test) {
    const { data: adm } = await sb.from("profiles").select("email,name").eq("is_admin", true).order("created_at").limit(1).maybeSingle();
    if (!adm?.email) return out({ error: "sem admin" });
    const ex: Row = { id: 0, sub_id: 0, due_date: addDays(isoBR(), -7), amount: 450, title: null, uid: "", email: adm.email, name: adm.name || "Paulo", course: body.test === "es" ? "es" : "en", plan: "Fluency Club" };
    const qr = { payload: "00020126580014br.gov.bcb.pix0136exemplo-de-teste-nao-pague5204000053039865406458.255802BR5925CRUZ E TRENTO6009FRANCA6304ABCD", img: QR_TEST };
    const ms = [mail({ ...ex, due_date: isoBR() }, "due", { base: 450, multa: 0, juros: 0, total: 450, days: 0 }, qr), mail(ex, "late", { base: 450, multa: 6.75, juros: 1.5, total: 458.25, days: 7 }, qr)];
    const errs: string[] = [];
    for (const m of ms) { try { await client.send({ from, to: adm.email, subject: "[TESTE] " + m.subject, content: m.text, html: m.html }); } catch (e) { errs.push(String((e as Error).message).slice(0, 160)); } }
    try { await client.close(); } catch (_e) { /* ignora */ }
    return out({ test: adm.email.replace(/^(.).*@/, "$1***@"), sent: ms.length - errs.length, errs });
  }

  const today = isoBR();
  const { data: cs, error } = await sb.from("charges").select("id,sub_id,due_date,currency,amount,title,late_waived,subs!inner(user_id,plan,active,profiles!inner(id,email,name,course,status,is_admin))").is("paid_on", null).eq("currency", "BRL").gte("due_date", START).gte("due_date", addDays(today, -8)).lte("due_date", today).limit(200);
  if (error) return out({ error: error.message }, 500);
  const rows = (cs || []).filter((c: any) => c.subs.active !== false && c.subs.profiles.status === "approved" && !c.subs.profiles.is_admin && !!c.subs.profiles.email && Number(c.amount) > 0 && !c.late_waived).map((c: any) => ({
    id: c.id, sub_id: c.sub_id, due_date: c.due_date, amount: Number(c.amount), title: c.title, uid: c.subs.user_id, email: c.subs.profiles.email, name: c.subs.profiles.name || "",
    course: c.subs.profiles.course === "es" ? "es" : "en", plan: c.subs.plan || "" } as Row));
  const days = (r: Row) => Math.round((Date.parse(today) - Date.parse(r.due_date)) / 864e5);
  const want = rows.map((r) => ({ r, k: days(r) === 0 ? "due" : days(r) >= 6 ? "late" : "" })).filter((x) => x.k) as { r: Row; k: "due" | "late" }[];
  if (!want.length) return out({ due: 0, late: 0, sent: 0 });
  const uids = [...new Set(want.map((x) => x.r.uid))];
  const { data: ap } = await sb.from("autopay").select("user_id").eq("active", true).in("user_id", uids);
  const { data: pa } = await sb.from("checkouts").select("user_id,gateway_ref").eq("periodo", "pixauto").in("status", ["pending", "paid"]).in("user_id", uids);
  // Pix Automatico cancelado, recusado ou vencido: o aluno volta a receber os e-mails
  const refs = (pa || []).map((x: any) => x.gateway_ref).filter(Boolean);
  const { data: fim } = refs.length ? await sb.from("subscriptions").select("gateway_subscription_id").eq("gateway", "asaas").in("gateway_subscription_id", refs).in("pix_auto_status", ["cancelled", "expired"]) : { data: [] };
  const encerradas = new Set((fim || []).map((x: any) => x.gateway_subscription_id));
  const skip = new Set([...(ap || []), ...(pa || []).filter((x: any) => !encerradas.has(x.gateway_ref))].map((x: any) => x.user_id));
  const ids = want.map((x) => String(x.r.id));
  const { data: sent0 } = await sb.from("notif_log").select("ref,kind").in("kind", ["due_email", "late_email"]).in("ref", ids);
  const done = new Set((sent0 || []).map((x: any) => x.kind + x.ref));
  let sent = 0; const errs: string[] = [];
  for (const { r, k } of want) {
    if (skip.has(r.uid) || done.has(k + "_email" + r.id)) continue;
    try {
      const { data: qt } = await sb.rpc("charge_quote", { p_charge: r.id });
      const q: Q = { base: Number(qt?.base ?? r.amount), multa: Number(qt?.multa ?? 0), juros: Number(qt?.juros ?? 0), total: Number(qt?.total ?? r.amount), days: days(r) };
      if (k === "late" && !(q.multa > 0 || q.juros > 0)) continue; // sem multa e juros nao ha o que avisar a mais
      const pix = await pixFor(r, Math.round(q.total * 100)).catch(() => null);
      const m = mail(r, k, q, pix);
      await client.send({ from, to: r.email, subject: m.subject, content: m.text, html: m.html });
      await sb.from("notif_log").insert({ user_id: r.uid, kind: k + "_email", ref: String(r.id) });
      sent++;
    } catch (e) { errs.push(`${k} ${r.id}: ${String((e as Error).message).slice(0, 120)}`); }
  }
  try { await client.close(); } catch (_e) { /* ignora */ }
  return out({ candidates: want.length, sent, errs });
});
