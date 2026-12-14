// ambassador-letter: carta heroica e personalizada para a area Ambassador (gerada pelo Gemini a cada visita).
// Usa so os fatos da historia abaixo; se a IA falhar, devolve um texto fixo. Verify JWT ligado (o ambassador esta logado).
import { createClient } from "npm:@supabase/supabase-js@2";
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
const HIST = `Fatos reais da Britland Academy (nao invente nada alem disto):
- Em marco de 2020 a pandemia de COVID-19 chegou ao Brasil, fechou salas de aula e mudou a vida de todos.
- O Professor Paulo Cruz, de Franca (SP), ja ensinava idiomas ha mais de 10 anos e tem Letras (Unifran), Cambridge CAE (C1) e DELE C1 (Instituto Cervantes); ja viveu na Europa.
- Desde novembro de 2021 ele ensina 100% online com o metodo direto (Callan), sem traduzir, so ingles falando ingles.
- Nasceu a Britland Academy, com ingles e espanhol, aprendendo falando desde a primeira aula.
- A maioria dos alunos mora fora do Brasil (Irlanda, Portugal, Reino Unido e outros), gente que precisa do idioma para trabalhar e viver.
- A escola cresceu de boca em boca: indicacoes de alunos, ex-alunos e amigos, que acreditaram desde o inicio.
- Hoje tem app proprio, turmas e aulas individuais.`;
Deno.serve(async (req) => {
  const H = corsHeaders(req);
  const out = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: H });
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: H });
  const auth = req.headers.get("authorization") || "";
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: auth } }, auth: { persistSession: false } });
  const { data: me } = await db.rpc("ambassador_me");
  if (!me?.ok) return out({ error: "forbidden" }, 403);
  const first = String(me.name || "").split(" ")[0];
  const rel = ({ aluno: "aluno atual da escola", "ex-aluno": "ex-aluno da escola", amigo: "amigo pessoal do Professor Paulo" } as any)[me.relation] || "amigo da escola";
  const n = me.n_total || 0, ativos = me.n_active || 0;
  const nivel = n >= 5 ? "Ouro" : n >= 2 ? "Prata" : n >= 1 ? "Embaixador" : "Fundador da comunidade";
  const fallback = `${first}, quando a pandemia chegou ao Brasil em março de 2020 e fechou as salas de aula, o Professor Paulo acreditou que ensinar idiomas podia continuar, só que de outro jeito. Em novembro de 2021 nasceu a Britland Academy: aulas online, método direto, falando desde o primeiro dia. Foram pessoas como você, ${rel}, que acreditaram antes de todo mundo e fizeram a escola crescer de boca em boca. ${n ? `Você já indicou ${n} ${n > 1 ? "pessoas" : "pessoa"}, e cada uma delas carrega um pouco da sua confiança.` : "Cada pessoa que você trouxer carrega um pouco da sua confiança."} Você é a razão de a Britland existir. Obrigado por estar conosco desde o início.`;
  const key = Deno.env.get("GEMINI_API_KEY");
  if (!key) return out({ text: fallback, level: nivel });
  const prompt = `${HIST}

Escreva uma carta curta (110 a 150 palavras), em portugues do Brasil, na voz do Professor Paulo Cruz, para ${first}. Tom heroico, caloroso e de marketing: conte a jornada da Britland desde o inicio da pandemia no Brasil, faca ${first} se identificar com a escola e deixe claro que pessoas como ele sao a causa do sucesso da escola e estao com o professor desde o inicio. Personalize: relacao dele com a escola = ${rel}; numero de indicacoes ate agora = ${n} (${ativos} com aluno matriculado); nivel = ${nivel}. Mencione o numero de indicacoes de forma natural (se for zero, convide a comecar). Termine com uma frase curta de agradecimento e assine 'Prof. Paulo Cruz'. Sem emojis, sem listas, sem inventar fatos, numeros ou nomes alem dos dados.`;
  try {
    const r = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=" + key, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }) });
    const j = await r.json();
    const t = j?.candidates?.[0]?.content?.parts?.map((x: any) => x.text).join("")?.trim();
    return out({ text: t || fallback, level: nivel });
  } catch (_) { return out({ text: fallback, level: nivel }); }
});
