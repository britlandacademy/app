// review-help: gera um RASCUNHO de avaliacao para o aluno editar. Usa so dados reais da jornada (RPC review_journey).
// O aluno sempre le, edita e envia: o texto publicado e o que ele aprovou. Limite: 5 pedidos por aluno por dia.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { gemini, parseJson } from "./gem.ts";
const ALLOWED_ORIGINS = new Set([
  "https://www.britlandacademy.co.uk",
  "https://britlandacademy.co.uk",
  "http://127.0.0.1:8080",
  "http://localhost:8080",
]);
function corsHeaders(req: Request): Record<string, string> {
  const origin = req.headers.get("origin") || "";
  const h: Record<string, string> = {
    "content-type": "application/json",
    "access-control-allow-headers": "authorization, x-client-info, apikey, content-type, x-cron-secret, x-secret",
    "access-control-allow-methods": "POST, OPTIONS",
    "vary": "Origin",
  };
  if (ALLOWED_ORIGINS.has(origin)) h["access-control-allow-origin"] = origin;
  return h;
}
const URL_ = Deno.env.get("SUPABASE_URL")!;
const sb = createClient(URL_, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const ES = URL_.includes("utjiyhjoretlgnlqpxrk");
const LANG = ES ? "espanhol" : "inglês";
const DAILY = 5;

const SYS = `Você ajuda um aluno da Britland Academy (escola online de ${LANG}) a começar a escrever a avaliação dele sobre o curso. Escreva em português do Brasil, na PRIMEIRA PESSOA, como o próprio aluno falaria, de forma natural e simples.
Regras:
- 2 a 3 frases curtas, no máximo 320 caracteres no total.
- Use SOMENTE os dados fornecidos. Não invente fatos, resultados, empregos, viagens, sentimentos específicos nem elogios ao professor que não estejam nos dados.
- Cite os números reais (dias de estudo, sequência, exercícios, notas) de forma natural e só os que forem bons; nunca cite nota baixa.
- Cite nota de prova ou exercícios com 100% só se os dados trouxerem esses números.
- Termine com uma frase aberta curta para o aluno completar, sem inventar o que ele sente (exemplo: "O que mais mudou para mim foi...").
- Sem emojis, sem travessões, sem hashtags, sem o nome do aluno e sem citar o método Callan.
Responda SOMENTE um JSON: {"text":"..."}`;

Deno.serve(async (req) => {
  const H = corsHeaders(req);
  const out = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: H });
  if (req.method === "OPTIONS") return new Response("ok", { headers: H });
  try {
    const auth = req.headers.get("Authorization") || "";
    const uc = createClient(URL_, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: auth } } });
    const { data: u } = await uc.auth.getUser();
    if (!u?.user) return out({ error: "unauthorized" }, 401);
    const b = await req.json().catch(() => ({}));
    const stage = Number(b.stage) || null;
    const since = new Date(Date.now() - 86400_000).toISOString();
    const { count } = await sb.from("review_help_log").select("id", { count: "exact", head: true }).eq("user_id", u.user.id).gte("created_at", since);
    if ((count || 0) >= DAILY) return out({ error: "limit" }, 429);
    const { data: j, error } = await uc.rpc("review_journey");
    if (error || !j) return out({ error: "no-data" }, 500);
    const facts = {
      stage_concluido: stage,
      meses_estudando: j.months, dias_de_estudo: j.days, maior_sequencia_de_dias: j.best_streak,
      exercicios_feitos: j.n_ex, exercicios_com_100_pct: j.perfect, media_de_acerto_pct: j.avg_pct,
      nota_prova_final_pct: j.best_exam_pct || null, com_distincao: !!j.distinction, stages_concluidos: j.stages_done,
    };
    await sb.from("review_help_log").insert({ user_id: u.user.id });
    const t = await gemini({
      systemInstruction: { parts: [{ text: SYS }] },
      contents: [{ role: "user", parts: [{ text: JSON.stringify(facts) }] }],
      generationConfig: { temperature: 0.9, maxOutputTokens: 1500, responseMimeType: "application/json" },
    }, { fn: "review-help", fast: true, timeoutMs: 20000 });
    const o = parseJson(t);
    const text = String(o.text || "").replace(/[—–]/g, ",").slice(0, 400).trim();
    if (!text) throw new Error("empty");
    return out({ text });
  } catch (e) {
    console.error("review-help:", String((e as Error).message).slice(0, 200));
    return out({ error: "ai-failed" }, 502);
  }
});
