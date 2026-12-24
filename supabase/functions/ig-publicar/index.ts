// ig-publicar: publica no Instagram os posts que Paulo aprovou no painel ("Okay, pode postar").
// So chamada interna (x-cron-secret), por isso verify_jwt = false.
// Entrada: {} publica o proximo aprovado e vencido | {modo:"testar"} so confere a conta.
import { createClient } from "npm:@supabase/supabase-js@2";
const G = "https://graph.facebook.com/v26.0"; // Instagram API com Login Unificado: autorizacao de usuario do sistema, sem vencimento
const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { "content-type": "application/json" } });
const espera = (ms: number) => new Promise((r) => setTimeout(r, ms));
class ErroIG extends Error { constructor(m: string, public codigo = 0) { super(m); } }

async function chama(metodo: string, caminho: string, p: Record<string, string>, token: string) {
  const u = new URLSearchParams(p);
  // o token vai no cabecalho, nunca no endereco nem nos registros
  const r = await fetch(G + caminho + (metodo === "GET" && u.size ? "?" + u : ""), {
    method: metodo, headers: { authorization: "Bearer " + token, ...(metodo === "POST" ? { "content-type": "application/x-www-form-urlencoded" } : {}) },
    body: metodo === "POST" ? u : undefined, signal: AbortSignal.timeout(30000),
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok || d.error) throw new ErroIG(String(d.error?.error_user_msg || d.error?.message || "HTTP " + r.status).slice(0, 300), Number(d.error?.code || r.status));
  return d;
}
const humano = (e: unknown) => {
  const x = e as ErroIG;
  if (x?.codigo === 190) return "A autorização do Instagram venceu ou foi cancelada. É preciso gerar outra.";
  return "O Instagram recusou: " + (x?.message || String(e));
};

Deno.serve(async (req) => {
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  const cs = req.headers.get("x-cron-secret");
  if (!cs || (await sb.rpc("cron_ok", { p: cs })).data !== true) return json({ error: "forbidden" }, 403);
  const b = await req.json().catch(() => ({}));
  const token = (await sb.rpc("ig_token_ler")).data as string | null;

  const conta = (o: Record<string, unknown>) => sb.from("ig_conta").update({ ...o, testado_em: new Date().toISOString() }).eq("id", 1);

  // so a conta da escola: nunca publica em outra conta liberada por engano
  const minha = async () => {
    const l: { id: string; username: string }[] = (await chama("GET", "/me/assigned_instagram_accounts", { fields: "id,username" }, token!)).data || [];
    const c = l.find((x) => /britland/i.test(x.username));
    if (!c) throw new ErroIG(l.length ? "a conta da Britland não está entre as contas liberadas" : "nenhuma conta do Instagram foi liberada");
    return c;
  };

  if (b.modo === "testar") {
    if (!token) return json({ ok: false, erro: "Falta a autorização do Instagram." });
    try { const me = await minha(); await conta({ conta: me.username, erro: null }); return json({ ok: true, conta: me.username }); }
    catch (e) { await conta({ erro: humano(e) }); return json({ ok: false, erro: humano(e) }); }
  }

  // ficou preso no meio: nao tenta de novo sozinho, para nunca postar duas vezes
  await sb.from("instagram_posts").update({ status: "erro_publicar", ig_erro: "A publicação foi interrompida. Veja no Instagram se o post saiu antes de aprovar de novo." })
    .eq("status", "publicando").lt("ig_desde", new Date(Date.now() - 15 * 60000).toISOString());

  const { data: lista } = await sb.rpc("ig_pegar");
  const p = (lista || [])[0];
  if (!p) return json({ ok: true, nada: true });
  const grava = (o: Record<string, unknown>) => sb.from("instagram_posts").update(o).eq("id", p.id);
  if (!token) { await grava({ status: "erro_publicar", ig_erro: "Falta a autorização do Instagram." }); return json({ ok: false, id: p.id }); }

  let publicando = false;
  try {
    const eu = (await minha()).id, legenda = String(p.legenda || "").slice(0, 2200);
    const fotos: string[] = Array.isArray(p.url_feed) ? p.url_feed : [];
    let c: string = p.ig_container || "";
    const pronto = async (id: string, ate: number) => {
      for (;;) {
        const s = await chama("GET", "/" + id, { fields: "status_code,status" }, token);
        if (s.status_code === "FINISHED") return true;
        if (s.status_code === "ERROR" || s.status_code === "EXPIRED") throw new ErroIG(String(s.status || s.status_code));
        if (Date.now() > ate) return false;
        await espera(6000);
      }
    };
    const fim = Date.now() + 90000;
    if (!c) {
      const media = (o: Record<string, string>) => chama("POST", "/" + eu + "/media", o, token).then((r) => String(r.id));
      if (p.url_video) c = await media({ media_type: "REELS", video_url: p.url_video, caption: legenda, share_to_feed: "true" });
      else if (fotos.length === 1) c = await media({ image_url: fotos[0], caption: legenda });
      else if (fotos.length > 1 && fotos.length <= 10) {
        const f: string[] = [];
        for (const u of fotos) f.push(await media({ image_url: u, is_carousel_item: "true" }));
        for (const id of f) if (!await pronto(id, fim)) throw new ErroIG("as imagens demoraram demais para processar");
        c = await media({ media_type: "CAROUSEL", children: f.join(","), caption: legenda });
      } else throw new ErroIG("o post não tem vídeo nem imagens válidas");
      await grava({ ig_container: c });
    }
    // video ainda processando: volta para a fila e o proximo ciclo continua do mesmo ponto
    if (!await pronto(c, fim)) { await grava({ status: "aprovado" }); return json({ ok: true, id: p.id, processando: true }); }
    publicando = true;
    const m = await chama("POST", "/" + eu + "/media_publish", { creation_id: c }, token);
    const l = await chama("GET", "/" + m.id, { fields: "permalink" }, token).catch(() => ({ permalink: null }));
    await grava({ status: "publicado", publicado_em: new Date().toISOString(), ig_media_id: String(m.id), ig_link: l.permalink, ig_erro: null });
    return json({ ok: true, id: p.id, link: l.permalink });
  } catch (e) {
    if (e instanceof ErroIG && e.codigo === 190) await conta({ erro: humano(e) });
    const semResposta = publicando && !(e instanceof ErroIG);
    await grava({ status: "erro_publicar", ig_container: null, ig_erro: semResposta ? "O Instagram não respondeu a tempo. Veja se o post saiu antes de aprovar de novo." : humano(e) });
    return json({ ok: false, id: p.id, erro: humano(e) });
  }
});
