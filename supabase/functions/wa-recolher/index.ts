// wa-recolher: tira da pasta do computador as mensagens que nao devem mais sair: as que o professor ja mandou pelo celular
// (botao "Ja avisei", status segura) e as de aula cancelada cuja aula ja passou (status vence).
// Chamada pelo Apps Script "Semanal.gs" a cada 5 min com o cabecalho x-invite-key (INVITE_KEY ou teacher_cfg.weekly_key).
// {action:"lista"} -> chaves "w|id" para apagar da pasta "pendentes"; {action:"feito", key} -> confirma que o arquivo foi apagado.
// Se o computador ja pegou o arquivo, o Apps Script nao confirma e o envio normal marca "sent".
import { createClient } from "npm:@supabase/supabase-js@2";
const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const IK = Deno.env.get("INVITE_KEY") || "";
const out = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json" } });
Deno.serve(async (req) => {
  const b = await req.json().catch(() => ({})), k = req.headers.get("x-invite-key") || "";
  let ok = !!IK && k === IK;
  if (!ok && k.length >= 24) { const { data: c } = await db.from("teacher_cfg").select("value").eq("key", "weekly_key").maybeSingle(); ok = !!c && c.value?.k === k; }
  if (!ok) return out({ error: "forbidden" }, 403);
  if (b.action === "lista") {
    const v = await db.rpc("wa_vence"); if (v.error) console.error("wa_vence", v.error.message);
    const { data, error } = await db.from("wa_outbox").select("id").in("status", ["segura", "vence"]).order("id", { ascending: false }).limit(80);
    return error ? out({ error: error.message }, 500) : out({ keys: (data || []).map((x: any) => "w|" + x.id) });
  }
  if (b.action === "feito") {
    const id = Number(String(b.key || "").replace(/^w\|/, "")); if (!Number.isInteger(id) || id <= 0) return out({ error: "chave" }, 400);
    let n = 0;
    for (const [de, para] of [["segura", "avisado"], ["vence", "vencido"]]) { const { data } = await db.from("wa_outbox").update({ status: para }).eq("id", id).eq("status", de).select("id"); n += (data || []).length; }
    return out({ ok: true, n });
  }
  return out({ error: "acao desconhecida" }, 400);
});
