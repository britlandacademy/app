// nivel-semana: um unico e-mail, 7 dias depois do mapa do nivel, com um exercicio do nivel da pessoa (opcao B, aprovada pelo Paulo em 26/12/2026).
// So quem recebeu o mapa e parou ali: a escolha fica em placement_week_due(). Chamada pelo cron (x-cron-secret) ou por administrador.
// {} = envia; {"dry":true} = so conta; {"test":true,"lv":"A2"} = manda uma amostra so para o professor.
// Os mesmos textos, em versao WhatsApp, estao em js/interessados.js (SEMANA). Mudou aqui, mude la.
import { createClient } from "npm:@supabase/supabase-js@2";
const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const SITE = "https://www.britlandacademy.co.uk/app/", STORE = Deno.env.get("SUPABASE_URL") + "/storage/v1/object/public/pix-qr/brand/";
const FROM = Deno.env.get("MAIL_FROM_TEACHER") || "Britland Academy <teacher@britlandacademy.co.uk>";
const MAILRE = /[^\s@·]+@[^\s@·]+\.[a-z]{2,}/i;
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]!));
// exercicio, exemplo, como repetir, objetivo
const S: Record<string, string[]> = {
  A1: ["Diga em voz alta quem você é e onde mora.", "My name is Ana. I live in Franca.", "com frases novas", "se apresentar sem ler e sem traduzir"],
  A2: ["Conte em voz alta três coisas que você fez ontem.", "Yesterday I went to the market.", "com frases novas", "contar o seu dia sem parar a cada frase"],
  B1: ["Dê a sua opinião sobre três assuntos e diga o motivo.", "I prefer working from home because it's quieter.", "com outros assuntos", "defender uma ideia sem voltar para o português"],
  B2: ["Troque o \"very\" por uma palavra mais forte.", "very tired: exhausted. very cold: freezing.", "com outras palavras", "escolher a palavra certa, não a primeira que vem"],
  C1: ["Ouça 10 minutos de uma entrevista sem legenda e anote 5 expressões.", "", "com outra entrevista", "falar de assunto difícil com palavras simples"],
  C2: ["Ouça o mesmo assunto em dois sotaques e compare a pronúncia.", "", "com outro assunto", "ter o mesmo domínio em qualquer situação"],
};
function mail(first: string, lv: string, code: string) {
  const x = S[lv], F = "font-family:Arial,Helvetica,sans-serif;", G = "font-family:Georgia,'Times New Roman',serif;", url = SITE + "mapa.html" + (code ? "#c=" + code + "&a=1" : "");
  const n = first.charAt(0).toUpperCase() + first.slice(1).slice(0, 29);
  const p = (s: string) => `<p style="margin:0 0 14px;${F}font-size:17px;line-height:1.5;color:#17202F">${s}</p>`;
  const T = 'role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"';
  const html = `<div style="display:none;max-height:0;overflow:hidden">Um exercício rápido de inglês para fazer agora.</div><table ${T} bgcolor="#EFE9D9"><tr><td align="center" style="padding:16px 8px"><table role="presentation" width="560" cellpadding="0" cellspacing="0" border="0" bgcolor="#FAF8F3" style="width:100%;max-width:560px;border-radius:6px;overflow:hidden">` +
    `<tr><td bgcolor="#0B1733" style="padding:20px 24px;border-bottom:4px solid #C9A13B"><table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td style="padding-right:14px"><img src="${STORE}britland-shield-v1.png" width="44" alt="Britland Academy" style="display:block;border:0"></td><td style="${G}color:#F2F5FA"><div style="font-size:20px;font-weight:bold;letter-spacing:2px">BRITLAND</div><div style="${F}font-size:10px;letter-spacing:5px;color:#EC4654;font-weight:bold">ACADEMY</div></td></tr></table></td></tr>` +
    `<tr><td style="padding:22px 22px 24px">${p(`Oi, ${esc(n)}!`)}${p("Faz uma semana que você recebeu o seu mapa de nível. Hoje eu queria deixar só um exercício, para fazer agora mesmo:")}` +
    `<table ${T} bgcolor="#ffffff" style="background:#ffffff;border:2px solid #C9A13B;border-radius:16px;border-collapse:separate;margin:4px 0 18px"><tr><td align="center" style="padding:22px 20px"><img src="${STORE}map-${lv[0] === "C" ? "ear" : "mic"}-v1.png" width="46" height="46" alt="" style="display:block;border:0;margin:0 auto"><div style="${G}font-size:23px;line-height:1.3;font-weight:bold;color:#0B1733;padding-top:10px">${esc(x[0])}</div>${x[1] ? `<div lang="en" style="${G}font-size:19px;line-height:1.4;font-style:italic;color:#8A5A00;padding-top:8px">${esc(x[1])}</div>` : ""}</td></tr></table>` +
    p(`Repita amanhã, ${x[2]}. O objetivo da semana é ${x[3]}.`) + p("Se quiser fazer isso comigo, tenho duas aulas experimentais, sem compromisso.") +
    `<table ${T} style="margin:4px 0 20px"><tr><td align="center" bgcolor="#C9A13B" style="border-radius:999px"><a href="${url}" style="display:block;padding:15px 20px;${F}font-size:17px;font-weight:bold;text-decoration:none;color:#0B1733">Quero minhas 2 aulas</a></td></tr></table>` +
    `<img src="${STORE}map-assinatura-v1.png" width="190" alt="Paulo Cruz" style="display:block;border:0;margin-bottom:6px">${p("<b>Professor Paulo Cruz</b><br>Britland Academy")}</td></tr>` +
    `<tr><td bgcolor="#0B1733" style="padding:15px 24px;${F}font-size:13px;line-height:1.5;color:#B4BFD6;text-align:center">Você recebeu este e-mail porque fez o teste de nível da Britland Academy. Não vamos mandar outros sobre o teste.</td></tr></table></td></tr></table>`;
  const text = `Oi, ${n}!\n\nFaz uma semana que você recebeu o seu mapa de nível. Hoje eu queria deixar só um exercício, para fazer agora mesmo:\n\n${x[0]}${x[1] ? "\n" + x[1] : ""}\n\nRepita amanhã, ${x[2]}. O objetivo da semana é ${x[3]}.\n\nSe quiser fazer isso comigo, tenho duas aulas experimentais, sem compromisso: ${url}\n\nProfessor Paulo Cruz\nBritland Academy\n\nVocê recebeu este e-mail porque fez o teste de nível. Não vamos mandar outros sobre o teste.`;
  return { subject: `${n}, um exercício de inglês para hoje`, html, text };
}
async function ok(req: Request) {
  const s = req.headers.get("x-cron-secret");
  if (s) { const { data } = await sb.rpc("cron_ok", { p: s }); return data === true; }
  const { data } = await sb.auth.getUser((req.headers.get("authorization") || "").replace(/^Bearer\s+/i, ""));
  if (!data?.user) return false;
  const { data: pr } = await sb.from("profiles").select("is_admin").eq("id", data.user.id).maybeSingle();
  return !!pr?.is_admin;
}
Deno.serve(async (req) => {
  const out = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json" } });
  if (!(await ok(req))) return out({ error: "forbidden" }, 403);
  const b = await req.json().catch(() => ({}));
  const user = Deno.env.get("SMTP_USER"), pass = (Deno.env.get("SMTP_PASS") || "").replace(/\s/g, "");
  if (!user || !pass) return out({ error: "sem-smtp" }, 500);
  const { SMTPClient } = await import("https://deno.land/x/denomailer@1.6.0/mod.ts");
  const send = async (to: string, m: { subject: string; html: string; text: string }) => {
    const c = new SMTPClient({ connection: { hostname: "smtp.gmail.com", port: 465, tls: true, auth: { username: user, password: pass } } });
    try { await c.send({ from: FROM, to, subject: m.subject, content: m.text, html: m.html }); } finally { try { await c.close(); } catch (_e) { /* ignora */ } }
  };
  try {
    if (b.test) {
      const lv = S[b.lv] ? String(b.lv) : "A2";
      const { data: a } = await sb.from("profiles").select("email").eq("is_admin", true).limit(1).single();
      const m = mail("Ana", lv, ""); m.subject = "[TESTE " + lv + "] " + m.subject;
      await send(a!.email, m); return out({ ok: true, test: lv });
    }
    const { data: due, error } = await sb.rpc("placement_week_due");
    if (error) return out({ error: error.message }, 500);
    if (b.dry) return out({ ok: true, n: due.length });
    let n = 0, f = 0;
    for (const d of due) {
      // marca antes de enviar: na duvida, a pessoa fica sem o e-mail, nunca com dois
      const { data: mine } = await sb.from("placement").update({ week_sent_at: new Date().toISOString() }).eq("id", d.id).is("week_sent_at", null).select("id");
      if (!mine?.length) continue;
      try { await send((String(d.contact).match(MAILRE) || [""])[0], mail(d.first_name, d.lv, d.code)); n++; }
      catch (e) { f++; console.error("nivel-semana", String((e as Error).message || e).slice(0, 200)); }
    }
    return out({ ok: true, n, falhas: f });
  } catch (e) { console.error("nivel-semana", String((e as Error).message || e).slice(0, 300)); return out({ error: "falhou" }, 500); }
});
