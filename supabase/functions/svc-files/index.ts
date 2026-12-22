// svc-files: gerenciador de arquivos do painel (audios e livros). So o professor (is_admin) usa.
// Lixeira: copia em R2 (_lixeira/<id>) + linha em files_trash, por 30 dias; os vencidos saem quando a tela e aberta.
import { createClient } from "jsr:@supabase/supabase-js@2";
const W = "https://britland-audio.pscenesp.workers.dev", DAYS = 30;
const CORS = { "access-control-allow-origin": "*", "access-control-allow-headers": "authorization,apikey,content-type,x-client-info", "access-control-allow-methods": "POST,OPTIONS" };
const out = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...CORS, "content-type": "application/json" } });
const enc = (p: string) => p.split("/").map(encodeURIComponent).join("/");
const typeOf = (n: string) => /\.wav$/i.test(n) ? "audio/wav" : /\.pdf$/i.test(n) ? "application/pdf" : "audio/mpeg";
type Row = { id: string; bucket: string; name: string; size: number; in_sb: boolean; in_r2: boolean };

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
  const url = Deno.env.get("SUPABASE_URL")!, auth = req.headers.get("authorization") || "";
  const me = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { authorization: auth } } });
  if ((await me.rpc("is_admin")).data !== true) return out({ error: "forbidden" }, 403);
  const sb = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

  const r2 = (path: string, init: RequestInit = {}) => fetch(W + path, { ...init, headers: { authorization: auth } });
  const r2List = async (prefix = "") => { const r = await r2("/list?prefix=" + encodeURIComponent(prefix)); if (!r.ok) throw new Error("Cloudflare não respondeu (" + r.status + ")"); return (await r.json()).files as { name: string; size: number }[]; };
  // por pasta: listar o R2 inteiro (mais de 160 mil vozes do Game Mode) estoura o Worker
  const r2Lessons = async () => (await Promise.all(["Stage ", "Etapa ", "Business"].map((p) => r2List(p)))).flat();
  const r2Put = async (key: string, body: ArrayBuffer) => { const r = await r2("/a/" + enc(key), { method: "PUT", body }); if (!r.ok) throw new Error("falha ao gravar no Cloudflare (" + r.status + ")"); };
  const r2Del = async (key: string) => { const r = await r2("/a/" + enc(key), { method: "DELETE" }); if (!r.ok) throw new Error("falha ao apagar no Cloudflare (" + r.status + ")"); };
  const r2Get = async (key: string) => { const r = await r2("/a/" + enc(key)); if (!r.ok) throw new Error("falha ao ler do Cloudflare (" + r.status + ")"); return await r.arrayBuffer(); };
  const where = async (bucket: string, name: string) => {
    const l = await sb.rpc("svc_files"); if (l.error) throw new Error(l.error.message);
    const in_sb = (l.data as { k: string; n: string }[]).some((f) => f.k === bucket && f.n === name);
    const in_r2 = bucket === "audio" && (await r2List(name)).some((f) => f.name === name);
    return { in_sb, in_r2 };
  };
  // guarda uma copia conferida na lixeira; so depois disso alguem pode apagar o original
  const keep = async (bucket: string, name: string, why: string) => {
    const at = await where(bucket, name); if (!at.in_sb && !at.in_r2) throw new Error("arquivo não encontrado");
    let body: ArrayBuffer;
    if (at.in_r2) body = await r2Get(name); else { const d = await sb.storage.from(bucket).download(name); if (d.error) throw new Error("falha ao ler do Supabase"); body = await d.data.arrayBuffer(); }
    const id = crypto.randomUUID(), key = "_lixeira/" + id;
    await r2Put(key, body);
    if ((await r2List(key))[0]?.size !== body.byteLength) throw new Error("a cópia na lixeira não conferiu; nada foi apagado");
    const i = await sb.from("files_trash").insert({ id, bucket, name, size: body.byteLength, ctype: typeOf(name), why, ...at });
    if (i.error) { await r2Del(key); throw new Error(i.error.message); }
    return { id, ...at };
  };
  const purge = async (rows: { id: string }[]) => { for (const t of rows) { await r2Del("_lixeira/" + t.id); await sb.from("files_trash").delete().eq("id", t.id); } };

  try {
    const b = await req.json().catch(() => ({})), bucket = String(b.bucket || ""), name = String(b.name || "");
    if (b.action === "list") {
      const old = await sb.from("files_trash").select("id").lt("deleted_at", new Date(Date.now() - DAYS * 864e5).toISOString());
      try { await purge(old.data || []); } catch (_) { /* tenta de novo na proxima abertura */ }
      const [s, r, t] = await Promise.all([sb.rpc("svc_files"), r2Lessons().catch(() => null), sb.from("files_trash").select("id,bucket,name,size,why,deleted_at").order("deleted_at", { ascending: false })]);
      if (s.error) throw new Error(s.error.message);
      const m = new Map<string, Record<string, unknown>>();
      for (const f of s.data) m.set(f.k + ":" + f.n, { k: f.k, n: f.n, b: f.b, d: f.d, sb: true });
      for (const f of r || []) { if (/^(w|s|t|_lixeira|_backup)\//.test(f.name)) continue; const k = "audio:" + f.name, x = m.get(k); if (x) { x.r2 = true; x.b = f.size; } else m.set(k, { k: "audio", n: f.name, b: f.size, d: null, r2: true }); }
      return out({ files: [...m.values()], trash: t.data || [], r2: !!r, days: DAYS });
    }
    if (b.action === "trash" || b.action === "keep") {
      if (!["audio", "teacher-books"].includes(bucket) || !name || name.includes("..") || (bucket === "audio" && /^(w|s|t|_lixeira|_backup)\//.test(name))) return out({ error: "pedido inválido" });
      const k = await keep(bucket, name, b.action === "keep" ? "trocado" : "apagado");
      if (b.action === "trash") {
        // Supabase primeiro: senao a copia automatica traria o arquivo de volta ao Cloudflare
        if (k.in_sb) { const d = await sb.storage.from(bucket).remove([name]); if (d.error) throw new Error("falha ao apagar no Supabase: " + d.error.message); }
        if (k.in_r2) await r2Del(name);
      }
      return out({ ok: true, ...k });
    }
    if (b.action === "restore") {
      const q = await sb.from("files_trash").select("*").eq("id", String(b.id)).maybeSingle(), t = q.data as Row | null;
      if (!t) return out({ error: "não está mais na lixeira" });
      const at = await where(t.bucket, t.name);
      if (at.in_sb || at.in_r2) { if (!b.force) return out({ exists: true }); await keep(t.bucket, t.name, "trocado"); }
      const body = await r2Get("_lixeira/" + t.id);
      if (t.in_sb || at.in_sb) { const u = await sb.storage.from(t.bucket).upload(t.name, body, { upsert: true, contentType: typeOf(t.name) }); if (u.error) throw new Error("falha ao gravar no Supabase: " + u.error.message); }
      if (t.bucket === "audio") await r2Put(t.name, body);
      await purge([t]);
      return out({ ok: true });
    }
    if (b.action === "purge") { const q = await sb.from("files_trash").select("id").eq("id", String(b.id)); await purge(q.data || []); return out({ ok: true }); }
    return out({ error: "pedido inválido" });
  } catch (e) { return out({ error: String((e as Error).message || e).slice(0, 200) }); }
});
