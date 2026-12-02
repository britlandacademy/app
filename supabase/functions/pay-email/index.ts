// pay-email: recebe os avisos de pagamento recebido (Wise e XP) que o Apps Script do Gmail do professor encaminha.
// Autenticacao propria: cabecalho x-secret igual ao valor guardado em public.pay_secret (ou no segredo PAY_SECRET).
// Deploy com verify_jwt = false (o Apps Script nao tem login de aluno).
import { createClient } from "npm:@supabase/supabase-js@2";
const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
// "1.234,56", "1,234.56", "100.00", "1.234" (milhar)
const num = (v: string) => {
  const s = v.replace(/[.,]+$/, ""), i = Math.max(s.lastIndexOf("."), s.lastIndexOf(","));
  if (i < 0) return parseFloat(s);
  const dec = s.slice(i + 1), both = s.includes(".") && s.includes(",");
  if (!both && dec.length === 3) return parseFloat(s.replace(/[.,]/g, ""));
  return parseFloat(s.slice(0, i).replace(/[.,]/g, "") + "." + dec);
};

const ENT: Record<string, string> = { nbsp: " ", amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", ndash: "-", mdash: "-", ldquo: '"', rdquo: '"', ccedil: "ç", Ccedil: "Ç", atilde: "ã", otilde: "õ", aacute: "á", eacute: "é", iacute: "í", oacute: "ó", uacute: "ú", acirc: "â", ecirc: "ê", ocirc: "ô", agrave: "à", ordm: "º", ordf: "ª" };
function toText(s: string) {
  return s
    .replace(/<(style|head|script)[^>]*>[\s\S]*?<\/\1>/gi, " ")
    .replace(/<br\s*\/?>|<\/(p|td|div|tr|h\d|li)>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCharCode(parseInt(n, 16)))
    .replace(/&([a-z]+);/gi, (m, n) => ENT[n] ?? m)
    .replace(/[ ​-‍⁠﻿͏]/g, " ")
    .replace(/[ \t]+/g, " ")
    .replace(/\s*\n\s*/g, "\n")
    .trim();
}

type P = { source: string; amount: number; currency: string; payer: string; ref: string };
function parse(subject: string, raw: string, msgId: string): P | null {
  const t = toText(raw);
  const all = subject + "\n" + t;
  // Wise: "Voce recebeu um Pix de 700 BRL de NOME." ou "Voce recebeu 20 EUR de NOME."
  const ref = t.match(/transfer[eê]ncia:?\s*#?\s*(\d{6,})/i)?.[1];
  let m = all.match(/Voc[eê] recebeu (?:um Pix de )?([\d.,]+)\s*([A-Z]{3}) de ([^\n]+?)\.?\s*(?:\n|E j[aá])/);
  if (!m) m = all.match(/(?:you received|received)\s+([\d.,]+)\s*([A-Z]{3})\s+from\s+([^\n]+?)\.?\s*\n/i);
  if (m && ref) return { source: "wise", amount: num(m[1]), currency: m[2], payer: m[3].trim(), ref: "wise-" + ref };
  // XP: "Voce recebeu um Pix de NOME. Confira so: R$ 100,00"
  if (/xp/i.test(all) && /pix recebido|recebeu um pix/i.test(all)) {
    const n = t.match(/recebeu um Pix de\s+(.+?)\.\s*Confira/i);
    const v = t.match(/R\$\s*([\d.,]+)/);
    if (n && v) return { source: "xp", amount: num(v[1]), currency: "BRL", payer: n[1].trim(), ref: "xp-" + (msgId || norm(n[1]) + "-" + v[1]) };
  }
  return null;
}

async function secretOk(got: string | null) {
  if (!got) return false;
  const env = Deno.env.get("PAY_SECRET");
  if (env && got === env) return true;
  const { data } = await sb.from("pay_secret").select("value").eq("id", 1).maybeSingle();
  return !!data?.value && got === data.value;
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("no", { status: 405 });
  if (!(await secretOk(req.headers.get("x-secret")))) return new Response("no", { status: 401 });
  const { subject = "", body = "", msgId = "", test = false } = await req.json().catch(() => ({}));
  const p = parse(String(subject), String(body), String(msgId));
  if (test) return Response.json({ ok: !!p, parsed: p });
  if (!p || !isFinite(p.amount)) return Response.json({ ok: false, reason: "formato nao reconhecido" });
  const dup = await sb.from("pay_inbox").select("ref").eq("ref", p.ref).maybeSingle();
  if (dup.data) return Response.json({ ok: true, dup: true });
  const al = await sb.from("pay_aliases").select("user_id").eq("alias", norm(p.payer)).maybeSingle();
  const uid = al.data?.user_id || null;
  let row: Record<string, unknown> = { ...p, status: "conferir", user_id: uid };
  if (uid) {
    const ch = await sb.from("charges").select("id,sub_id,due_date,subs!inner(user_id)").is("paid_on", null)
      .eq("currency", p.currency).eq("amount", p.amount).eq("subs.user_id", uid).order("due_date").limit(1);
    if (ch.data && ch.data.length) {
      const c = ch.data[0];
      await sb.from("charges").update({ paid_on: new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10), note: "Baixa automática (" + p.source + " " + p.ref + ")" }).eq("id", c.id);
      row = { ...row, status: "baixado", charge_id: c.id };
    }
  }
  const ins = await sb.from("pay_inbox").insert(row);
  if (ins.error) { console.error("pay_inbox", ins.error.message); return Response.json({ ok: false, reason: "db" }, { status: 500 }); }
  // um comprovante "em analise" pode ser confirmado por este e-mail
  try { await sb.rpc("pay_match_claims"); } catch (_) { /* ignora */ }
  return Response.json({ ok: true, status: row.status });
});
