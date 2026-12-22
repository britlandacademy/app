// audio-sync: copia para o Cloudflare R2 os audios novos ou regravados no Supabase Storage. Chamada pelo pg_cron a cada 10 minutos.
// 17/12/2026: o controle do que ja foi copiado fica em private.audio_synced (antes listava o R2 inteiro, que passou de 160 mil arquivos e estourava o Worker).
import { createClient } from "jsr:@supabase/supabase-js@2";
const W = "https://britland-audio.pscenesp.workers.dev";
Deno.serve(async (req: Request) => {
  const token = req.headers.get("x-sync-token") || "";
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const ok = await sb.rpc("audio_sync_ok", { p: token });
  if (ok.data !== true) return new Response("forbidden", { status: 403 });
  const q = await sb.rpc("audio_sync_todo");
  if (q.error) return Response.json({ error: q.error.message }, { status: 500 });
  const todo: { name: string; updated_at: string }[] = q.data;
  let copied = 0; const errors: string[] = []; const start = Date.now();
  for (const f of todo) {
    if (Date.now() - start > 45000) break;
    const d = await sb.storage.from("audio").download(f.name);
    if (d.error) { errors.push(f.name + ": download"); continue; }
    const body = await d.data.arrayBuffer();
    const p = await fetch(W + "/sync/" + f.name.split("/").map(encodeURIComponent).join("/"), { method: "PUT", headers: { "x-sync-token": token }, body });
    if (p.ok) { copied++; await sb.rpc("audio_sync_mark", { p_name: f.name, p_at: f.updated_at }); } else errors.push(f.name + ": " + p.status);
  }
  return Response.json({ pending: todo.length, copied, errors });
});
