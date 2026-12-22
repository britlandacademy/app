// asaas-keepalive: uma consulta de leitura (saldo) ao Asaas a cada 15 dias, so para a chave de API contar como em uso
// (o Asaas desabilita chaves sem uso por 3 meses). Nao altera nada. Chamada pelo pg_cron com x-cron-secret (Vault).
// Segredos: ASAAS_API_KEY, ASAAS_ENV. Se a chave estiver ruim, avisa o professor (teacher_events nao e usado: so registra no log e responde erro).
import { createClient } from "npm:@supabase/supabase-js@2";
const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const J = { "content-type": "application/json" };
const out = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: J });
const KEY = Deno.env.get("ASAAS_API_KEY") || "";
const URL_ = (Deno.env.get("ASAAS_ENV") || "production") === "sandbox" ? "https://api-sandbox.asaas.com/v3" : "https://api.asaas.com/v3";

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
  if (!KEY) return out({ error: "sem ASAAS_API_KEY" }, 503);
  try {
    const r = await fetch(URL_ + "/finance/balance", { headers: { access_token: KEY, "user-agent": "BritlandAcademy" } });
    console.log("asaas-keepalive", r.status);
    return out({ ok: r.ok, status: r.status }, r.ok ? 200 : 502);
  } catch (e) {
    console.error("asaas-keepalive", e);
    return out({ error: "interno" }, 500);
  }
});
