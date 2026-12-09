// offer-2027: condição de 2027 para alunos atuais (tabela price_offer_2027).
//   action "accept" (aluno logado): firma a fidelidade de 6 meses com pagamento automático e valor mantido; registra o aceite,
//     prepara o contrato (periodo fid6, valor_fixo) e pede o envio ao Autentique pela função contract-send.
//   action "mail" (professor): envia o e-mail "Agradecimento primeiro" de finance@ a quem ainda não recebeu; {test:true} manda só para o professor.
// Prazo: 31/12/2026, fim do dia em Brasília. Segredos: SMTP_USER, SMTP_PASS, MAIL_FROM (os mesmos do pay-mail).
// Deploy com verify_jwt = true.
import { createClient } from "npm:@supabase/supabase-js@2";

// Rodape com as redes da escola, acrescentado a todo e-mail enviado a alunos e interessados.
const SOC_BASE = "https://www.britlandacademy.co.uk/app/img/mail/";
const SOC = [["ig", "https://www.instagram.com/britlandacademy/", "@britlandacademy"], ["wa", "https://wa.me/5511914881274", "+55 11 91488-1274"], ["x", "https://x.com/britlandonline", "@britlandonline"]];
const SOC_FOOT = `<table role="presentation" align="center" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;margin:12px auto;background:#ffffff;border:1px solid #e6e0d2;border-radius:14px;font-family:Arial,Helvetica,sans-serif"><tr><td align="center" style="padding:16px"><table role="presentation" cellpadding="0" cellspacing="0">${SOC.map(([i, u, t]) => `<tr><td style="padding:4px 10px 4px 0"><a href="${u}"><img src="${SOC_BASE}${i}.png" width="16" height="16" alt="" style="display:block;border:0"></a></td><td align="left" style="padding:4px 0;font-size:13px"><a href="${u}" style="color:#8a6a14;text-decoration:none">${t}</a></td></tr>`).join("")}</table><div style="padding-top:10px;font-size:11px;color:#5a6577">Britland Academy · britlandacademy.co.uk</div></td></tr></table>`;
const withSocial = (h?: string) => !h ? h : h.includes("</body>") ? h.replace("</body>", SOC_FOOT + "</body>") : h + SOC_FOOT;
const socialText = (t?: string) => (t || "") + "\n\nInstagram @britlandacademy | WhatsApp +55 11 91488-1274 | X @britlandonline";


const URL_ = Deno.env.get("SUPABASE_URL")!, SVC = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const sb = createClient(URL_, SVC, { auth: { persistSession: false } });
const CORS = { "access-control-allow-origin": "*", "access-control-allow-headers": "authorization, x-client-info, apikey, content-type", "access-control-allow-methods": "POST, OPTIONS" };
const out = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...CORS, "content-type": "application/json" } });
const DEADLINE = Date.UTC(2027, 0, 1, 3, 0, 0); // 31/12/2026 fim do dia em Brasília
const SITE = "https://www.britlandacademy.co.uk/app/";
const SHIELD = URL_ + "/storage/v1/object/public/pix-qr/brand/britland-shield-v1.png";
const todayBR = () => new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10);
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]!));
function money(cur: string, v: number) {
  const [i, d] = Number(v || 0).toFixed(2).split(".");
  const n = i.replace(/\B(?=(\d{3})+(?!\d))/g, ".") + (d === "00" ? "" : "," + d);
  return cur === "BRL" ? "R$ " + n : "€" + n;
}

/* ---------- e-mail (modelo "Fatura", texto "Agradecimento primeiro") ---------- */
const F = "font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.6;color:#17202F";
const btn = (t: string, href: string) => `<a href="${href}" style="display:inline-block;background:#C9A13B;color:#0B1733;font-family:Arial,sans-serif;font-weight:bold;font-size:15px;text-decoration:none;padding:13px 28px;border-radius:999px">${t}</a>`;
function frame(inner: string) {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#EFE9D9"><tr><td align="center" style="padding:20px 10px"><table role="presentation" width="560" cellpadding="0" cellspacing="0" border="0" bgcolor="#FAF8F3" style="width:100%;max-width:560px;border-radius:6px;overflow:hidden"><tr><td bgcolor="#0B1733" style="padding:22px 30px;border-bottom:4px solid #C9A13B"><table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td style="padding-right:14px"><img src="${SHIELD}" width="48" alt="Britland Academy" style="display:block;border:0"></td><td style="font-family:Georgia,serif;color:#F2F5FA"><div style="font-size:21px;font-weight:bold;letter-spacing:2px">BRITLAND</div><div style="font-family:Arial,sans-serif;font-size:10px;letter-spacing:5px;color:#EC4654;font-weight:bold">ACADEMY</div></td></tr></table></td></tr><tr><td style="padding:30px 30px 8px;${F}">${inner}</td></tr><tr><td style="padding:14px 30px 26px;font-family:Arial,Helvetica,sans-serif;font-size:13px;color:#17202F"><div style="border-top:1px solid #d9d2bf;padding-top:14px"><div style="font-family:Georgia,serif;font-weight:bold;font-size:16px;color:#0B1733">Professor Paulo Cruz</div><div style="color:#5A6577">Britland Academy · Inglês e espanhol 100% online</div></div></td></tr><tr><td bgcolor="#0B1733" style="padding:14px 30px;font-family:Arial,sans-serif;font-size:11px;line-height:1.5;color:#B4BFD6;text-align:center">Britland Academy · Cruz e Trento Cursos de Idiomas · Franca, SP</td></tr></table></td></tr></table>`;
}
type Offer = { id: number; user_id: string; student_name: string; plan: string; currency: string; current_amount: number; new_amount: number };
function offerMail(o: Offer, first: string, es: boolean) {
  const cur = money(o.currency, o.current_amount), nw = money(o.currency, o.new_amount), save = money(o.currency, (o.new_amount - o.current_amount) * 6);
  const app = SITE + (es ? "espanol/" : "") + "account.html#payments";
  const n = esc(first);
  const p = [
    `Oi, ${n}!`,
    `Obrigado por estudar comigo em 2026. Ver o seu progresso nas aulas é o que me motiva a melhorar a Britland todo mês.`,
    `Em 2027, as mensalidades da escola serão reajustadas: o seu plano passa de <b>${cur}</b> para <b>${nw}</b> por mês a partir de janeiro. Mas, para quem já é aluno, preparei uma condição especial.`,
    `Se você firmar a fidelidade de 6 meses até <b>31 de dezembro</b>, continua pagando <b>${cur}</b>. São <b>${save}</b> de economia nos próximos 6 meses, com o mesmo professor, os mesmos horários, o app completo e os certificados.`,
    `O pagamento fica automático, ${o.currency === "BRL" ? "no cartão" : "no cartão ou por ordem permanente no seu banco"}, e você não precisa se preocupar com a data.`,
  ];
  const box = `<div style="background:#fff;border:2px solid #C9A13B;border-radius:8px;padding:14px 16px;margin:0 0 18px;text-align:center"><div style="font-size:12px;letter-spacing:2px;color:#1E6B34;font-weight:bold">SEU PREÇO GARANTIDO</div><div style="font-family:Georgia,serif;font-size:38px;font-weight:bold;color:#0B1733;line-height:1.2">${cur}<span style="font-size:15px">/mês</span></div><div style="font-size:14px;color:#5A6577">em vez de <s>${nw}</s> a partir de janeiro</div></div>`;
  const html = frame(p.slice(0, 3).map((x) => `<p style="margin:0 0 14px">${x}</p>`).join("") + box + p.slice(3).map((x) => `<p style="margin:0 0 14px">${x}</p>`).join("")
    + `<div style="text-align:center;margin:6px 0 10px">${btn(`Garantir meus ${cur}`, app)}</div><p style="margin:0 0 6px;font-size:13px;color:#5A6577;text-align:center">No app: Pagamentos › Garantir meus ${cur}. Válido até 31/12/2026.</p><p style="margin:16px 0 6px">Um abraço,<br>Professor Paulo Cruz</p>`);
  const text = p.map((x) => x.replace(/<[^>]+>/g, "")).join("\n\n") + `\n\nÉ só abrir o app, ir em Pagamentos e tocar em "Garantir meus ${cur}": ${app}\n\nUm abraço,\nProfessor Paulo Cruz\nBritland Academy`;
  return { subject: `Um presente para quem estuda comigo, ${first}`, html, text };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return out({ error: "method" }, 405);
  const tok = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  const { data: u } = await sb.auth.getUser(tok);
  const user = u?.user;
  if (!user) return out({ error: "login" }, 401);
  const b = await req.json().catch(() => ({}));

  /* ---------- professor: envio dos e-mails ---------- */
  if (b.action === "mail") {
    const { data: me } = await sb.from("profiles").select("is_admin,email").eq("id", user.id).maybeSingle();
    if (!me?.is_admin) return out({ error: "forbidden" }, 403);
    const pass = (Deno.env.get("SMTP_PASS") || "").replace(/\s/g, ""), smtpUser = Deno.env.get("SMTP_USER");
    if (!pass || !smtpUser) return out({ error: "smtp" }, 503);
    const q = sb.from("price_offer_2027").select("id,user_id,student_name,plan,currency,current_amount,new_amount").eq("status", "pending");
    const { data: offers } = b.test ? await q.limit(1) : await q.is("mailed_at", null);
    const { SMTPClient } = await import("https://deno.land/x/denomailer@1.6.0/mod.ts");
    const client = new SMTPClient({ connection: { hostname: "smtp.gmail.com", port: 465, tls: true, auth: { username: smtpUser, password: pass } } });
    const from = Deno.env.get("MAIL_FROM") || smtpUser;
    let sent = 0; const errs: string[] = [];
    try {
      for (const o of (offers || []) as Offer[]) {
        const { data: p } = await sb.from("profiles").select("name,email,course").eq("id", o.user_id).maybeSingle();
        let email = p?.email as string | undefined;
        if (!email) { const { data: au } = await sb.auth.admin.getUserById(o.user_id); email = au?.user?.email; }
        const first = String(p?.name || o.student_name || "").trim().split(/\s+/)[0] || "aluno";
        const m = offerMail(o, first, p?.course === "es");
        const to = b.test ? (me.email || user.email || "") : email;
        if (!to) { errs.push(`${o.student_name}: sem e-mail`); continue; }
        try {
          await client.send({ from, to, subject: (b.test ? "[TESTE] " : "") + m.subject, content: socialText(m.text), html: withSocial(m.html) });
          sent++;
          if (!b.test) await sb.from("price_offer_2027").update({ mailed_at: new Date().toISOString() }).eq("id", o.id);
        } catch (e) { errs.push(`${o.student_name}: ${String((e as Error).message).slice(0, 120)}`); }
      }
    } finally { try { await client.close(); } catch (_e) { /* ignora */ } }
    return out({ ok: true, test: !!b.test, sent, errs });
  }

  /* ---------- aluno: aceite ---------- */
  if (b.action !== "accept") return out({ error: "action" }, 400);
  const method = String(b.method || "");
  if (!["card", "standing_order"].includes(method)) return out({ error: "method" }, 400);
  if (Date.now() >= DEADLINE) return out({ error: "expired" }, 409);
  const { data: o } = await sb.from("price_offer_2027").select("*").eq("user_id", user.id).maybeSingle();
  if (!o) return out({ error: "no_offer" }, 404);
  if (o.status === "accepted") return out({ ok: true, already: true });
  if (o.status !== "pending") return out({ error: "closed" }, 409);
  if (method === "standing_order" && o.currency !== "EUR") return out({ error: "method" }, 400);

  await sb.from("price_offer_2027").update({ status: "accepted", method, accepted_at: new Date().toISOString() }).eq("id", o.id);

  // contrato de fidelidade com o valor mantido
  const { data: sub } = await sb.from("subs").select("due_day").eq("id", o.sub_id).maybeSingle();
  const { data: p } = await sb.from("profiles").select("course,country").eq("id", user.id).maybeSingle();
  const { data: c } = await sb.from("contracts").select("*").eq("user_id", user.id).maybeSingle();
  const fields: Record<string, unknown> = {
    plan: c?.plan && ["VIP", "Turma"].includes(c.plan) ? c.plan : "VIP", currency: o.currency, periodo: "fid6", valor_fixo: o.current_amount,
    pay_method: method === "card" ? "Cartão" : "Ordem permanente (IBAN)", due_day: c?.due_day ?? sub?.due_day ?? null,
    start_date: todayBR(), desconto: 0, updated_at: new Date().toISOString(),
    country: c?.country || p?.country || (o.currency === "BRL" ? "Brasil" : null),
    course: c?.course || (p?.course === "es" ? "Espanhol" : "Inglês"),
  };
  let note = "";
  if (c?.status === "signed") {
    note = "contrato anterior já assinado: enviar aditivo pelo painel";
  } else {
    if (c) await sb.from("contracts").update(fields).eq("user_id", user.id);
    else await sb.from("contracts").insert({ user_id: user.id, status: "draft", ...fields });
    const r = await fetch(URL_ + "/functions/v1/contract-send", {
      method: "POST", headers: { authorization: `Bearer ${SVC}`, apikey: SVC, "content-type": "application/json" },
      body: JSON.stringify({ user_id: user.id, replace: c?.status === "sent" }),
    }).catch(() => null);
    const j = r ? await r.json().catch(() => ({})) : {};
    note = j?.ok ? "contrato enviado" : `contrato não enviado: ${j?.error || "falha"}${j?.fields ? " (" + j.fields.join(", ") + ")" : ""}`;
  }
  await sb.from("price_offer_2027").update({ note }).eq("id", o.id);
  return out({ ok: true, contract: note === "contrato enviado" });
});
