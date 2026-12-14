// weekly-tips: relatorio semanal "sanduiche" (elogio, 3 correcoes, elogio + motivacao) para cada aluno.
// Chamado pelo agendamento de sabado (10h de Brasilia, com x-cron-secret). Seguro de chamar varias vezes: gera no maximo 1 por aluno por semana.
// Alunos com pouco uso recebem um texto fixo de incentivo (sem IA). O nome do aluno NAO vai para o Gemini.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { gemini as gem, parseJson } from "./gem.ts";
const ALLOWED_ORIGINS = new Set(["https://www.britlandacademy.co.uk", "https://britlandacademy.co.uk", "http://127.0.0.1:8080", "http://localhost:8080"]);
function corsHeaders(req: Request) {
  const origin = req.headers.get("origin") || "";
  const h: Record<string, string> = {
    "content-type": "application/json",
    "access-control-allow-headers": "authorization, x-client-info, apikey, content-type, x-cron-secret",
    "access-control-allow-methods": "POST, OPTIONS",
    vary: "Origin",
  };
  if (ALLOWED_ORIGINS.has(origin)) h["access-control-allow-origin"] = origin;
  return h;
}
const URL_ = Deno.env.get("SUPABASE_URL")!;
const sb = createClient(URL_, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const ES = URL_.includes("utjiyhjoretlgnlqpxrk");
const LANG = ES ? "espanhol" : "inglês";
const MIN_EX = 3;

async function cronOk(req: Request): Promise<boolean> {
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
  if (key && req.headers.get("authorization") === "Bearer " + key) return true;
  const s = req.headers.get("x-cron-secret") || "";
  if (!s) return false;
  const { data } = await sb.rpc("cron_ok", { p: s });
  return data === true;
}

const brt = (d = new Date()) => new Date(d.getTime() - 3 * 3600_000);
const iso = (d: Date) => d.toISOString().slice(0, 10);
const hash = (s: string) => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };

function light(fn: string, n: number, seed: number) {
  const nm = fn || "aluno";
  if (n === 0) {
    const L = [
      { praise: `Oi, ${nm}! Sentimos a sua falta esta semana.`, closing: `Que tal retomar com um exercício rápido de 5 minutos? Pequenos passos, todos os dias, levam longe. Estamos torcendo por você!` },
      { praise: `Oi, ${nm}! Semana corrida? Acontece com todo mundo.`, closing: `Volte quando puder: um exercício curto já reacende o ritmo. Você consegue, e a Britland Academy está aqui com você!` },
    ];
    return { ...L[seed % L.length], fixes: [] };
  }
  const L = [
    { praise: `Oi, ${nm}! Que legal que você manteve o contato com o ${LANG} esta semana: cada exercício conta!`, closing: `Na próxima semana, tente fazer um pouquinho a mais: 10 minutos por dia já fazem uma grande diferença. Vamos juntos!` },
    { praise: `Oi, ${nm}! Que bom ver você praticando esta semana. Constância é o segredo!`, closing: `Continue assim e, se puder, some mais uma sessão curta. Você está no caminho certo, e a Britland Academy está torcendo por você!` },
  ];
  return { ...L[seed % L.length], fixes: [] };
}

const gemini = (system: string, user: string) => gem({
  systemInstruction: { parts: [{ text: system }] },
  contents: [{ role: "user", parts: [{ text: user }] }],
  generationConfig: { temperature: 0.7, maxOutputTokens: 4000, responseMimeType: "application/json" },
}, { fn: "weekly-tips", timeoutMs: 40000 });

const SYS = `Você escreve o feedback semanal de um aluno da Britland Academy, escola de ${LANG}. Escreva em português do Brasil.
Tom: caloroso, otimista, de bom astral, alegre, assertivo e construtivo. Fale diretamente com o aluno ("você").
Formato "sanduíche", exatamente nesta ordem:
1) "praise": 1 a 2 frases de elogio sincero, baseado nos números reais (exercícios feitos, dias estudados, média de acerto).
2) "fixes": EXATAMENTE 3 correções. Cada uma: "t" (título curto), "d" (explicação clara em 1 a 2 frases) e "e" (um exemplo em ${LANG}, com a tradução entre parênteses).
3) "closing": 1 a 2 frases de elogio final e motivação para a próxima semana.
Regras: use SOMENTE os dados fornecidos; se houver respostas erradas ("errs"), explique-as; senão, use os temas gramaticais das lições com menor nota ("weak"). Não invente erros. Não cite o nome do aluno, o método Callan nem notas de outros alunos. No máximo 3 emojis no total. Responda SOMENTE um JSON: {"praise":"...","fixes":[{"t":"","d":"","e":""},{"t":"","d":"","e":""},{"t":"","d":"","e":""}],"closing":"..."}`;

async function aiTip(r: any, topics: Map<number, string>) {
  const lab = (l: number) => (l > 1000 ? "Business " + (l - 1000) : "Lição " + l);
  const weak = (r.weak || []).map((w: any) => ({ "lição": lab(w.lesson), tipo: w.kind, "exercício": w.ex, acerto_pct: w.pct, tema: topics.get(w.lesson) || null }));
  const data = { exercicios_na_semana: r.n_ex, dias_estudados: r.days, media_acerto_pct: r.avg_pct, weak, errs: r.errs || [] };
  const t = await gemini(SYS, JSON.stringify(data));
  const j = parseJson(t);
  const fixes = Array.isArray(j.fixes) ? j.fixes.slice(0, 3).map((f: any) => ({ t: String(f.t || "").slice(0, 80), d: String(f.d || "").slice(0, 400), e: String(f.e || "").slice(0, 240) })) : [];
  if (!j.praise || fixes.length < 1 || !j.closing) throw new Error("bad-shape");
  return { praise: String(j.praise).slice(0, 400), fixes, closing: String(j.closing).slice(0, 400) };
}

Deno.serve(async (req) => {
  const H = corsHeaders(req);
  const out = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: H });
  if (req.method === "OPTIONS") return new Response("ok", { headers: H });
  const b = await req.json().catch(() => ({}));
  let admin = false;
  try {
    const uc = createClient(URL_, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: req.headers.get("Authorization") || "" } } });
    const { data: u } = await uc.auth.getUser();
    if (u?.user) { const { data: me } = await sb.from("profiles").select("is_admin").eq("id", u.user.id).maybeSingle(); admin = !!me?.is_admin; }
  } catch (_e) { /* ignora */ }
  const isCron = await cronOk(req);
  if (!admin && !isCron) return out({ error: "forbidden" }, 403);
  const now = new Date(), l = brt(now), dow = l.getUTCDay(), hr = l.getUTCHours();
  if (!admin && (b.force || b.preview || b.dry || b.only)) return out({ error: "forbidden" }, 403);
  if (!(admin && (b.force || b.preview || b.dry)) && !(dow === 6 && hr >= 9 && hr < 19)) return out({ skipped: "fora da janela de sábado, 9h às 19h" });
  const weekStart = iso(l);
  const { data: rows, error } = await sb.rpc("weekly_tip_stats", { p_from: new Date(now.getTime() - 7 * 86400_000).toISOString(), p_to: now.toISOString() });
  if (error) return out({ error: error.message }, 500);
  const { data: done } = await sb.from("weekly_tips").select("user_id").eq("week_start", weekStart);
  const have = new Set((done || []).map((x: any) => x.user_id));
  let todo = (rows || []).filter((r: any) => !have.has(r.user_id));
  if (admin && b.only) todo = todo.filter((r: any) => r.user_id === b.only);
  if (admin && b.dry) return out({ weekStart, students: (rows || []).length, todo: todo.length, withAI: todo.filter((r: any) => r.n_ex >= MIN_EX).length });
  const lessons = new Set<number>();
  todo.forEach((r: any) => (r.weak || []).forEach((w: any) => lessons.add(w.lesson)));
  const topics = new Map<number, string>();
  if (lessons.size) {
    const { data: c } = await sb.from("content").select("lesson,body").eq("kind", "ex").in("lesson", [...lessons]);
    (c || []).forEach((x: any) => { const g = x.body?.gram; if (g?.title) topics.set(x.lesson, String(g.title).slice(0, 120)); });
  }
  if (admin && b.preview) {
    const pr = (b.only ? todo : (todo.filter((r: any) => r.n_ex >= MIN_EX)[0] ? todo.filter((r: any) => r.n_ex >= MIN_EX) : todo))[0];
    if (!pr) return out({ none: true });
    try { const body = pr.n_ex >= MIN_EX ? await aiTip(pr, topics) : light(pr.first_name || "", pr.n_ex, 0); return out({ stats: { n_ex: pr.n_ex, days: pr.days, avg_pct: pr.avg_pct, weak: pr.weak }, topics: [...topics.entries()], body }); }
    catch (e) { return out({ error: String((e as Error).message).slice(0, 300) }, 502); }
  }
  let ai = 0, lightN = 0, failed = 0, stop = false;
  const queue = [...todo];
  async function work() {
    while (queue.length && !stop) {
      const r = queue.shift()!;
      const fn = r.first_name || "";
      let body: any, kind = "light";
      if (r.n_ex >= MIN_EX) {
        try { body = await aiTip(r, topics); kind = "ai"; body.praise = `Oi, ${fn || "aluno"}! ` + body.praise; }
        catch (e) { failed++; if (/ 429 |no-key/.test(String((e as Error).message))) stop = true; console.error("weekly-tips ai failed:", String((e as Error).message).slice(0, 200)); continue; }
      } else body = light(fn, r.n_ex, hash(r.user_id + weekStart));
      const { error: ie } = await sb.from("weekly_tips").insert({ user_id: r.user_id, week_start: weekStart, kind, body, stats: { n_ex: r.n_ex, days: r.days, avg_pct: r.avg_pct, weak: r.weak } });
      if (ie) { failed++; continue; }
      await sb.from("student_msgs").insert({ user_id: r.user_id, body: `${fn || "Oi"}, suas dicas da semana chegaram!`, url: ES ? "/app/espanol/#dicas" : "/app/#dicas" });
      kind === "ai" ? ai++ : lightN++;
    }
  }
  await Promise.all([work(), work(), work()]);
  return out({ weekStart, ai, light: lightN, failed, left: queue.length });
});
