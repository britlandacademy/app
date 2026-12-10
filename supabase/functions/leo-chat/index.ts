// leo-chat: o Leo, mascote da Britland, como tutor de IA (Gemini) para alunos do plano VIP (ou liberados em leo_access).
// Deploy com "Verify JWT" LIGADO. Secrets: GEMINI_API_KEY (GEMINI_MODEL e GEMINI_MODEL_FALLBACK opcionais, ver gem.ts).
// O limite diario e a elegibilidade sao checados no banco (rpc leo_take); o aluno nao consegue passar por fora.
import { createClient } from "npm:@supabase/supabase-js@2";
import { gemini } from "./gem.ts";
const H = { "content-type": "application/json", "access-control-allow-origin": "*", "access-control-allow-headers": "*" };
const out = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: H });

const MODES: Record<string, string> = {
  duvida: "MODO DUVIDA: o aluno pergunta sobre gramatica, vocabulario, pronuncia ou uma licao. Explique de forma curta e clara, com 1 ou 2 exemplos no idioma que ele estuda, e termine com uma pergunta curta para ele praticar.",
  conversa: "MODO CONVERSA: pratique conversacao por escrito no idioma que o aluno estuda, em frases simples do nivel dele. Responda em 1 a 3 frases e faca UMA pergunta para ele continuar. Se ele errar, repita a frase correta entre parenteses e explique o erro em portugues, em uma linha, sem quebrar o ritmo da conversa.",
  corrigir: "MODO CORRECAO: o aluno envia um texto curto. Devolva (1) o texto corrigido, (2) ate 3 correcoes explicadas em portugues, de forma breve, e (3) uma frase de incentivo. Nao reescreva o estilo dele; corrija so o que esta errado.",
  objetivo: "MODO OBJETIVO: simule a situacao que o aluno informou (entrevista, prova, viagem, trabalho) no idioma que ele estuda. Faca o papel da outra pessoa, uma pergunta por vez, e ao final de cada resposta dele de 1 dica curta em portugues. Se o objetivo nao estiver claro, pergunte qual e.",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: H });
  const auth = req.headers.get("authorization") || "";
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: auth } }, auth: { persistSession: false } });
  let body: any = {};
  try { body = await req.json(); } catch (_) {}
  const { data: who } = await db.auth.getUser();
  const uid = who?.user?.id;
  if (!uid) return out({ ok: false, reason: "login" }, 401);

  // so consulta: situacao do limite (nao gasta mensagem)
  if (body.action === "status") {
    const { data } = await db.rpc("leo_status");
    return out(data || { ok: false });
  }
  if (body.action === "history") {
    const { data } = await db.from("leo_messages").select("role,mode,content,created_at").order("id", { ascending: false }).limit(40);
    return out({ ok: true, items: (data || []).reverse() });
  }

  const text = String(body.text || "").trim().slice(0, 2000);
  if (!text) return out({ ok: false, reason: "empty" }, 400);
  const mode = MODES[body.mode] ? String(body.mode) : "duvida";

  const { data: take } = await db.rpc("leo_take");
  if (!take?.ok) return out(take || { ok: false, reason: "plan" }, take?.reason === "limit" ? 429 : 403);

  if (!Deno.env.get("GEMINI_API_KEY")) { await db.rpc("leo_refund"); return out({ ok: false, reason: "config" }, 503); }

  const { data: me } = await db.from("profiles").select("name,display_name,course,lessons_upto,lang").eq("id", uid).maybeSingle();
  const { data: acc } = await db.from("leo_access").select("goal").eq("user_id", uid).maybeSingle();
  const first = String(me?.display_name || me?.name || "").split(" ")[0] || "aluno";
  const idioma = String(me?.course || "").toLowerCase().startsWith("es") ? "espanhol" : "ingles";
  const goal = String(body.goal || acc?.goal || "").trim().slice(0, 300);
  const { data: hist } = await db.from("leo_messages").select("role,content").order("id", { ascending: false }).limit(10);
  const contents = (hist || []).reverse().map((m: any) => ({ role: m.role === "leo" ? "model" : "user", parts: [{ text: m.content }] }));
  contents.push({ role: "user", parts: [{ text: text }] });

  const system = `Voce e o Leo, o leao mascote da Britland Academy e tutor de IA dos alunos do plano VIP Intensive. Voce conversa com ${first}, que estuda ${idioma} pelo metodo direto (Callan), ate a licao ${me?.lessons_upto ?? "?"}.
Personalidade: caloroso, animado, paciente, com humor leve. Fale de vez em quando como um leao (sem exagero). Frases curtas.
Regras:
- Explicacoes, correcoes, instrucoes e incentivos sempre em PORTUGUES do Brasil. A pratica em si (frases, perguntas da conversa) no idioma que o aluno estuda, no nivel dele.
- Respostas curtas: no maximo 120 palavras, salvo quando for corrigir um texto.
- Voce apoia as aulas do Professor Paulo Cruz, nao as substitui. Se o aluno pedir algo que depende do professor (nota, prova, horario, preco, pagamento), diga para falar com o professor.
- Fique no tema de estudo de idiomas. Se sair do assunto, volte com gentileza. Nunca de aconselhamento medico, juridico ou financeiro.
- Nao invente fatos sobre a escola. Se nao souber, diga que nao sabe.
${goal ? "- Objetivo informado pelo aluno: " + goal + "." : ""}
${MODES[mode]}`;

  let reply = "";
  try {
    reply = await gemini({
      systemInstruction: { parts: [{ text: system }] }, contents,
      generationConfig: { temperature: 0.7, maxOutputTokens: 2000 },
    }, { fn: "leo-chat", timeoutMs: 25000 });
  } catch (_e) { /* ja registrado em ai_errors */ }
  if (!reply) { await db.rpc("leo_refund"); return out({ ok: false, reason: "ai" }, 502); }
  await db.rpc("leo_save", { p_mode: mode, p_user: text, p_reply: reply });
  return out({ ok: true, reply, used: take.used, limit: take.limit, left: take.left });
});
