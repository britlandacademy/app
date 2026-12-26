// svc-backup: copia diaria do banco (svc_backup, formato 2: dados + comandos para recriar tudo) para o Cloudflare R2, fora do Supabase, e dos arquivos que so existem no Supabase.
// Chamada pelo pg_cron (x-svc-token) ou pelo painel (token do professor). Nomes giratorios: 14 dias + 8 semanas + 1 por mes (12), entao nada precisa ser apagado.
// Restauracao: tools/restaurar_backup.py e o documento "backup-e-restauracao" do projeto.
import { createClient } from "jsr:@supabase/supabase-js@2";
const W = "https://britland-audio.pscenesp.workers.dev";
const CORS = { "access-control-allow-origin": "*", "access-control-allow-headers": "authorization,apikey,content-type,x-client-info,x-svc-token", "access-control-allow-methods": "POST,OPTIONS" };
const out = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...CORS, "content-type": "application/json" } });
const enc = (p: string) => p.split("/").map(encodeURIComponent).join("/");

// nomes da copia feita neste instante (dia de Brasilia)
const names = (t: number) => { const d = new Date(t - 3 * 36e5), n = Math.floor(d.getTime() / 864e5); return [`_backup/dia-${String(n % 14 + 1).padStart(2, "0")}.json.gz`, `_backup/semana-${Math.floor(n / 7) % 8 + 1}.json.gz`, `_backup/mes-${String(d.getUTCMonth() + 1).padStart(2, "0")}.json.gz`]; };

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
  const start = Date.now(), url = Deno.env.get("SUPABASE_URL")!, svc = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, sb = createClient(url, svc);
  const sec = await sb.rpc("svc_secrets");
  if (sec.error || !sec.data) return out({ error: "config" }, 500);
  const auth = req.headers.get("authorization") || "";
  if ((req.headers.get("x-svc-token") || "") !== sec.data.token) {
    const me = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { authorization: auth } } });
    if ((await me.rpc("is_admin")).data !== true) return out({ error: "forbidden" }, 403);
  }
  const sync = { "x-sync-token": sec.data.audio };
  const put = async (key: string, body: ArrayBuffer | Uint8Array) => { const r = await fetch(W + "/sync/" + enc(key), { method: "PUT", headers: sync, body }); await r.body?.cancel(); if (!r.ok) throw new Error("Cloudflare recusou a gravação (" + r.status + ")"); };

  try {
    const b = await req.json().catch(() => ({}));
    if (b.action === "list" || b.action === "download") { // so o professor: o Worker confere o token dele de novo
      const q = await sb.from("backup_log").select("id,at,key,bytes,sha256,rows").eq("ok", true).order("at", { ascending: false }).limit(400);
      if (q.error) throw new Error(q.error.message);
      // cada copia vai para 3 nomes giratorios (dia, semana e mes); vale o primeiro que nenhuma copia mais nova ocupou
      const used = new Set<string>(), copies = [];
      for (const r of q.data) { const ks = r.key.startsWith("_backup/dia-") ? names(Date.parse(r.at)) : [r.key], key = ks.find((k) => !used.has(k)); ks.forEach((k) => used.add(k)); if (key) copies.push({ ...r, key }); }
      if (b.action === "list") return out({ copies });
      const l = b.id ? copies.find((x) => x.id === Number(b.id)) : copies[0];
      if (!l) return out({ error: "essa cópia não existe mais" });
      const r = await fetch(W + "/a/" + enc(l.key), { headers: { authorization: auth } });
      if (!r.ok) return out({ error: "Cloudflare não entregou a cópia (" + r.status + ")" });
      return new Response(r.body, { headers: { ...CORS, "content-type": "application/octet-stream" } });
    }
    let log: Record<string, unknown> | null = null;
    // "auto" roda todo dia; so pula se ja houve uma copia nas ultimas 12 horas
    const recent = b.action === "auto" && ((await sb.from("backup_log").select("id").eq("ok", true).gt("at", new Date(Date.now() - 12 * 36e5).toISOString()).limit(1)).data || []).length > 0;
    if (b.action !== "files" && !recent) {
      // o limite de tempo da leitura fica na propria svc_backup (statement_timeout 120s): com o limite geral de 8s ela falhava desde 23/12/2026
      const r = await fetch(url + "/rest/v1/rpc/svc_backup", { method: "POST", headers: { apikey: svc, authorization: "Bearer " + svc, "content-type": "application/json" }, body: "{}" });
      if (!r.ok || !r.body) { const m = (await r.text()).slice(0, 120); throw new Error("a leitura do banco veio incompleta (" + r.status + ") " + m); }
      // compacta enquanto recebe, sem guardar o texto inteiro na memoria; confere so o comeco e o fim
      let head = "", tail = ""; const td = new TextDecoder();
      const tap = new TransformStream<Uint8Array, Uint8Array>({ transform(c, ctl) { if (head.length < 400) head += td.decode(c.subarray(0, 400)); tail = (tail + td.decode(c.subarray(-16))).slice(-16); ctl.enqueue(c); } });
      const gz = new Uint8Array(await new Response(r.body.pipeThrough(tap).pipeThrough(new CompressionStream("gzip"))).arrayBuffer());
      const h = /^\{"versao":2,"feito_em":"[^"]+","tabelas":(\d+),"registros":(\d+),/.exec(head);
      if (!h || !tail.trimEnd().endsWith("}}")) throw new Error("a leitura do banco veio incompleta (" + r.status + ")");
      const sha = [...new Uint8Array(await crypto.subtle.digest("SHA-256", gz))].map((x) => x.toString(16).padStart(2, "0")).join("");
      const ks = names(Date.now()), key = ks[0];
      for (const k of ks) await put(k, gz);
      const i = await sb.from("backup_log").insert({ key, bytes: gz.byteLength, sha256: sha, tables: +h[1], rows: +h[2] }).select("*").single();
      if (i.error) throw new Error(i.error.message);
      log = i.data;
    }
    // arquivos novos ou trocados; o que nao couber no tempo fica para a proxima chamada
    // o controle do que ja foi copiado fica em private.backup_files (listar o R2 inteiro, com mais de 160 mil audios, estourava o Worker)
    const f = await sb.rpc("svc_backup_todo"); if (f.error) throw new Error(f.error.message);
    const todo = (f.data || []) as { k: string; n: string; d: string }[];
    let copied = 0; const bad: string[] = [];
    while (todo.length && Date.now() - start < 80000) {
      await Promise.all(todo.splice(0, 6).map(async (x) => { try { const d = await sb.storage.from(x.k).download(x.n); if (d.error) throw d.error; await put("_backup/arquivos/" + x.k + "/" + x.n, await d.data.arrayBuffer()); const m = await sb.rpc("svc_backup_mark", { p_k: x.k, p_n: x.n, p_d: x.d }); if (m.error) throw m.error; copied++; } catch (_) { bad.push(x.k + "/" + x.n); } }));
    }
    const pending = todo.length + bad.length;
    const last = log || (await sb.from("backup_log").select("*").order("at", { ascending: false }).limit(1).maybeSingle()).data;
    if (last) await sb.from("backup_log").update({ files_copied: Number(last.files_copied || 0) + copied, files_pending: pending }).eq("id", last.id);
    return out({ ok: true, backup: log, copied, pending, bad: bad.slice(0, 5) });
  } catch (e) { return out({ error: String((e as Error).message || e).slice(0, 200) }, 500); }
});
