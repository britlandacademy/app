// prime: programa Britland Prime (cartao recorrente com fidelidade de 6 ou 12 meses e desconto).
//   action "activate" {periodo:'cartao6'|'cartao12'}: chamada logo depois do "recur" com cartao; confere o cartao guardado e o pedido de fidelidade,
//     grava a linha em public.prime, aplica o desconto no valor da assinatura (subs.amount) e avisa o professor.
//   action "withdraw": desistencia dentro do prazo (14 dias no exterior, 7 dias no Brasil): volta ao valor cheio, apaga o cartao guardado e avisa o professor.
// Deploy com verify_jwt = true.
import { createClient } from "npm:@supabase/supabase-js@2";
const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const CORS = { "access-control-allow-origin": "*", "access-control-allow-headers": "authorization, x-client-info, apikey, content-type", "access-control-allow-methods": "POST, OPTIONS" };
const out = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...CORS, "content-type": "application/json" } });
const todayBR = () => new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10);
function addDays(iso: string, n: number) { const d = new Date(iso + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
function addMonths(iso: string, n: number) { const [y, m, d] = iso.split("-").map(Number); const last = new Date(Date.UTC(y, m - 1 + n + 1, 0)).getUTCDate(); return new Date(Date.UTC(y, m - 1 + n, Math.min(d, last), 12)).toISOString().slice(0, 10); }
const isBR = (c: unknown) => /^(br|brasil|brazil)$/i.test(String(c || "").trim());

async function tell(label: string) {
  const { data: adm } = await admin.from("profiles").select("id").eq("is_admin", true).order("created_at").limit(1).maybeSingle();
  if (adm?.id) await admin.from("teacher_events").insert({ student_id: adm.id, kind: "msg", label });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return out({ error: "method" }, 405);
  const { data: u } = await admin.auth.getUser((req.headers.get("authorization") || "").replace(/^Bearer\s+/i, ""));
  const user = u?.user;
  if (!user) return out({ error: "login" }, 401);
  let b: any = {};
  try { b = await req.json(); } catch { return out({ error: "json" }, 400); }
  const { data: prof } = await admin.from("profiles").select("name,country").eq("id", user.id).maybeSingle();
  const nome = prof?.name || "aluno";
  const today = todayBR();

  if (b.action === "activate") {
    const per = String(b.periodo || "");
    if (per !== "cartao6" && per !== "cartao12") return out({ error: "periodo" }, 400);
    const months = per === "cartao6" ? 6 : 12;
    const { data: ex } = await admin.from("prime").select("*").eq("user_id", user.id).maybeSingle();
    if (ex && ex.status === "active") return out({ ok: true, already: true, prime: ex });
    const { data: ap } = await admin.from("autopay").select("brand,last4").eq("user_id", user.id).eq("gateway", "asaas").eq("active", true).maybeSingle();
    if (!ap) return out({ error: "cartao" }, 409);
    const { data: rq } = await admin.from("plan_requests").select("id,created_at").eq("user_id", user.id).eq("tipo", "fidelidade").eq("periodo", per).eq("status", "aberto").order("created_at", { ascending: false }).limit(1).maybeSingle();
    if (!rq || Date.now() - Date.parse(rq.created_at) > 36e5) return out({ error: "pedido" }, 409);
    const { data: sl } = await admin.from("subs").select("id,plan,amount").eq("user_id", user.id).eq("active", true).eq("currency", "BRL").order("id", { ascending: false }).limit(1);
    const sb0 = sl?.[0];
    if (!sb0) return out({ error: "plano" }, 404);
    const { data: pr } = await admin.from("pricing").select("data").eq("id", 1).maybeSingle();
    const d = (pr?.data?.disc || {}) as Record<string, number>;
    const off = Number(per === "cartao6" ? (d.cartao6_BRL ?? d.cartao6 ?? 6) : (d.cartao12_BRL ?? d.cartao12 ?? 10));
    const full = Math.round(Number(sb0.amount) * 100), value = Math.round(full * (1 - off / 100));
    const win = isBR(prof?.country) ? 7 : 14;
    const row = {
      user_id: user.id, plan: String(sb0.plan || "Mensalidade"), months, discount: off, since_year: Number(today.slice(0, 4)), started_at: new Date().toISOString(),
      ends_at: addMonths(today, months), window_days: win, window_ends: addDays(today, win), full_cents: full, value_cents: value,
      card_brand: ap.brand, card_last4: ap.last4, status: "active", withdrawn_at: null, hide_public: ex?.hide_public ?? false,
    };
    const { data: saved, error } = await admin.from("prime").upsert(row, { onConflict: "user_id" }).select("*").single();
    if (error) { console.error("prime", error.message); return out({ error: "db" }, 500); }
    await admin.from("subs").update({ amount: value / 100 }).eq("id", sb0.id);
    await admin.from("plan_requests").update({ status: "feito", handled_at: new Date().toISOString(), obs: "Britland Prime ativado automaticamente" }).eq("id", rq.id);
    await tell(`Britland Prime ativado: ${nome} · ${months} meses · ${off}% de desconto · ${sb0.plan}`);
    return out({ ok: true, prime: saved });
  }

  if (b.action === "withdraw") {
    const { data: p } = await admin.from("prime").select("*").eq("user_id", user.id).maybeSingle();
    if (!p || p.status !== "active") return out({ error: "nada" }, 404);
    if (today > p.window_ends) return out({ error: "prazo" }, 409);
    if (p.via === "avista") {
      await admin.from("prime").update({ status: "withdrawn", withdrawn_at: new Date().toISOString() }).eq("user_id", user.id);
      await tell(`Britland Prime (à vista) CANCELADO dentro do prazo: ${nome} · ${p.months} meses · DEVOLVER o valor pago`);
      return out({ ok: true });
    }
    const { data: sl } = await admin.from("subs").select("id").eq("user_id", user.id).eq("active", true).eq("currency", "BRL").order("id", { ascending: false }).limit(1);
    if (sl?.[0] && p.full_cents) await admin.from("subs").update({ amount: p.full_cents / 100 }).eq("id", sl[0].id);
    await admin.from("autopay").update({ active: false, canceled_at: new Date().toISOString() }).eq("user_id", user.id).eq("gateway", "asaas");
    await admin.from("prime").update({ status: "withdrawn", withdrawn_at: new Date().toISOString() }).eq("user_id", user.id);
    await tell(`Britland Prime CANCELADO dentro do prazo: ${nome} · ${p.months} meses · cartão removido, valor voltou ao cheio`);
    return out({ ok: true });
  }
  return out({ error: "action" }, 400);
});
