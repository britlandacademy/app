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

async function list(prefix: string, auth: string): Promise<F[]> {
  const r = await fetch(W + "/list?prefix=" + encodeURIComponent(prefix), { headers: { authorization: auth }, signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error("list " + r.status);
  return (await r.json()).files;
}
// vozes do Game Mode: uma pasta por voz; demora, entao roda em segundo plano e vale por 3 dias
const VOICES = [..."gb us au ie ca nz in ck tx".split(" ").flatMap((a) => ["en-" + a, "en-" + a + "-m"]), "en-ku", "en-kb", ..."es mx ar co".split(" ").flatMap((a) => ["es-" + a, "es-" + a + "-m"])];
async function game(auth: string) {
  const todo = VOICES.flatMap((v) => ["w/" + v + "/", "s/" + v + "/", "t/" + v + "/"]), g = { n: 0, b: 0 };
  while (todo.length) for (const fs of await Promise.all(todo.splice(0, 4).map((p) => list(p, auth)))) { g.n += fs.length; for (const f of fs) g.b += f.size || 0; }
  return g;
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
    // por pasta: listar o R2 inteiro (mais de 160 mil vozes do Game Mode) estoura o Worker. O cron nao tem acesso a /list.
    cron ? Promise.resolve(null) : safe(Promise.all(["Stage ", "Etapa ", "Business", "_lixeira/", "_backup/"].map((p) => list(p, auth))).then((x) => x.flat())),
    safe((async () => { const a: string[] = []; for (let i = 0; ; i += 1000) { const q = await sb.rpc("audio_sync_files").order("name").range(i, i + 999); if (q.error) return null; a.push(...q.data.map((x: F) => x.name)); if (q.data.length < 1000) return a; } })()),
    safe(cloudflare()),
  ]);
  const day = new Date(Date.now() - 3 * 36e5).toISOString().slice(0, 10);
  const last = (await sb.from("svc_snaps").select("data").eq("data->r2->>sized", "true").order("day", { ascending: false }).limit(1).maybeSingle()).data?.data?.r2 || null;
  let r2 = last, measure = false;
  if (files) {
    const g = { lessons: { n: 0, b: 0 }, trash: { n: 0, b: 0 }, backup: { n: 0, b: 0 } }, have = new Set<string>();
    for (const f of files) { const k = f.name.startsWith("_lixeira/") ? "trash" : f.name.startsWith("_backup/") ? "backup" : "lessons"; g[k].n++; g[k].b += f.size || 0; have.add(f.name); }
    measure = !last?.game_at || Date.now() - Date.parse(last.game_at) > 3 * 864e5;
    r2 = { ...g, game: last?.game_at ? last.game : { n: 0, b: 0 }, game_at: last?.game_at || null, sized: true, pending: sync ? sync.filter((n) => !have.has(n)).length : null };
  } else if (r2) { const q = await sb.rpc("audio_sync_todo"); r2 = { ...r2, pending: q.error ? null : q.data.length }; }
  const data = { en, es, r2, cf };
  // deno-lint-ignore no-explicit-any
  if (measure) (globalThis as any).EdgeRuntime?.waitUntil((async () => { try { const g = await game(auth); await sb.from("svc_snaps").upsert({ day, at: new Date().toISOString(), data: { ...data, r2: { ...r2, game: g, game_at: new Date().toISOString() } } }); } catch (e) { console.error("game", e); } })());
  await sb.from("svc_snaps").upsert({ day, at: new Date().toISOString(), data });
  return out({ at: new Date().toISOString(), ...data });
});
