// svc-stats: junta os numeros do Supabase (ingles e espanhol) e do Cloudflare para Estatisticas > Servicos.
// Chamada pelo painel (token do professor) ou pelo pg_cron (x-svc-token), que guarda uma medicao por dia.
import { createClient } from "jsr:@supabase/supabase-js@2";
const W = "https://britland-audio.pscenesp.workers.dev";
const CORS = { "access-control-allow-origin": "*", "access-control-allow-headers": "authorization,apikey,content-type,x-client-info,x-svc-token", "access-control-allow-methods": "POST,OPTIONS" };
const out = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...CORS, "content-type": "application/json" } });
type F = { name: string; size?: number };

async function cloudflare() {
  const t = Deno.env.get("CF_ANALYTICS_TOKEN"), a = Deno.env.get("CF_ACCOUNT_ID");
  if (!t || !a) return null;
  const now = new Date(), m0 = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)), d0 = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const query = `query($a:string!,$m:Time,$d:Time,$n:Time){viewer{accounts(filter:{accountTag:$a}){
    ops:r2OperationsAdaptiveGroups(limit:1000,filter:{datetime_geq:$m,datetime_leq:$n}){sum{requests} dimensions{actionType}}
    wk:workersInvocationsAdaptive(limit:100,filter:{datetime_geq:$d,datetime_leq:$n}){sum{requests errors} dimensions{scriptName}}}}}`;
  const r = await fetch("https://api.cloudflare.com/client/v4/graphql", { method: "POST", headers: { authorization: "Bearer " + t, "content-type": "application/json" }, body: JSON.stringify({ query, variables: { a, m: m0.toISOString(), d: d0.toISOString(), n: now.toISOString() } }) });
  const j = await r.json(), acc = j?.data?.viewer?.accounts?.[0];
  if (!acc) return { error: String(j?.errors?.[0]?.message || r.status).slice(0, 160) };
  const reads = /^(GetObject|HeadObject|HeadBucket|UsageSummary|GetBucket)/;
  let read = 0, write = 0, req = 0, err = 0;
  for (const o of acc.ops) { const n = o.sum.requests; if (reads.test(o.dimensions.actionType)) read += n; else if (!/^(Delete|Abort)/.test(o.dimensions.actionType)) write += n; }
  for (const w of acc.wk) { req += w.sum.requests; err += w.sum.errors; }
  return { read, write, req, err };
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
  const url = Deno.env.get("SUPABASE_URL")!, sb = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const sec = await sb.rpc("svc_secrets");
  if (sec.error || !sec.data) return out({ error: "config" }, 500);
  const c = sec.data, cron = (req.headers.get("x-svc-token") || "") === c.token, auth = req.headers.get("authorization") || "";
  if (!cron) {
    const me = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { authorization: auth } } });
    if ((await me.rpc("is_admin")).data !== true) return out({ error: "forbidden" }, 403);
  }
  const safe = async <T>(p: Promise<T>) => { try { return await p; } catch (_) { return null; } };
  const [en, es, files, sync, cf] = await Promise.all([
    safe(sb.rpc("svc_local").then((r) => r.error ? null : r.data)),
    safe(fetch(c.es_url + "/rest/v1/rpc/svc_stats", { method: "POST", headers: { apikey: c.es_key, "content-type": "application/json" }, body: JSON.stringify({ p_token: c.token }), signal: AbortSignal.timeout(12000) }).then((r) => r.ok ? r.json() : null)),
    safe(fetch(W + (cron ? "/sync" : "/list"), { headers: cron ? { "x-sync-token": c.audio } : { authorization: auth }, signal: AbortSignal.timeout(12000) }).then(async (r) => r.ok ? (await r.json()).files as F[] : null)),
    safe((async () => { const a: string[] = []; for (let i = 0; ; i += 1000) { const q = await sb.rpc("audio_sync_files").order("name").range(i, i + 999); if (q.error) return null; a.push(...q.data.map((x: F) => x.name)); if (q.data.length < 1000) return a; } })()),
    safe(cloudflare()),
  ]);
  let r2 = null;
  if (files) {
    const g = { lessons: { n: 0, b: 0 }, game: { n: 0, b: 0 }, trash: { n: 0, b: 0 } }, have = new Set<string>();
    for (const f of files) { const k = /^(w|s|t)\//.test(f.name) ? "game" : f.name.startsWith("_lixeira/") ? "trash" : "lessons"; g[k].n++; g[k].b += f.size || 0; have.add(f.name); }
    r2 = { ...g, sized: !cron, pending: sync ? sync.filter((n) => !have.has(n)).length : null };
  }
  const day = new Date(Date.now() - 3 * 36e5).toISOString().slice(0, 10);
  const old = (await sb.from("svc_snaps").select("data").eq("day", day).maybeSingle()).data?.data;
  // o cron nao recebe os tamanhos do Cloudflare; nao apaga a medicao feita pelo painel no mesmo dia
  const keep = r2 && !r2.sized && old?.r2?.sized ? { ...old.r2, pending: r2.pending } : r2 || old?.r2 || null;
  const data = { en, es, r2: keep, cf };
  await sb.from("svc_snaps").upsert({ day, at: new Date().toISOString(), data });
  return out({ at: new Date().toISOString(), ...data });
});
