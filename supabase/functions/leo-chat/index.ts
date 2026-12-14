// leo-chat: o Leo, mascote da Britland, como tutor de IA (Gemini) para alunos do plano VIP (ou liberados em leo_access).
// Deploy com "Verify JWT" LIGADO. Secrets: GEMINI_API_KEY (GEMINI_MODEL e GEMINI_MODEL_FALLBACK opcionais, ver gem.ts).
// O limite diario e a elegibilidade sao checados no banco (rpc leo_take); o aluno nao consegue passar por fora.
import { createClient } from "npm:@supabase/supabase-js@2";
import { gemini, parseJson } from "./gem.ts";
type OutFn = (o: unknown, s?: number) => Response;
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

const MODES: Record<string, string> = {
  duvida: "MODO DUVIDA: o aluno pergunta sobre gramatica, vocabulario, pronuncia ou uma licao. Explique de forma curta e clara, com 1 ou 2 exemplos no idioma que ele estuda, e termine com uma pergunta curta para ele praticar.",
  conversa: "MODO CONVERSA: pratique conversacao por escrito no idioma que o aluno estuda, em frases simples do nivel dele. Responda em 1 a 3 frases e faca UMA pergunta para ele continuar. Se ele errar, repita a frase correta entre parenteses e explique o erro em portugues, em uma linha, sem quebrar o ritmo da conversa.",
  corrigir: "MODO CORRECAO: o aluno envia um texto curto. Devolva (1) o texto corrigido, (2) ate 3 correcoes explicadas em portugues, de forma breve, e (3) uma frase de incentivo. Nao reescreva o estilo dele; corrija so o que esta errado.",
  objetivo: "MODO OBJETIVO: simule a situacao que o aluno informou (entrevista, prova, viagem, trabalho) no idioma que ele estuda. Faca o papel da outra pessoa, uma pergunta por vez, e ao final de cada resposta dele de 1 dica curta em portugues. Se o objetivo nao estiver claro, pergunte qual e.",
};

Deno.serve(async (req) => {
  const H = corsHeaders(req);
  const out: OutFn = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: H });
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: H });
  const auth = req.headers.get("authorization") || "";
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: auth } }, auth: { persistSession: false } });
  let body: any = {};
  try { body = await req.json(); } catch (_) {}
  // script do Gmail (gas/faq_email.gs): busca duvidas novas e grava a resposta do professor. Chave em faq_mail_key.
  if (body.action === "mail_pending" || body.action === "mail_answer") {
    const adm = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
    const { data: k } = await adm.from("faq_mail_key").select("key").eq("id", 1).maybeSingle();
    if (!k?.key || req.headers.get("x-secret") !== k.key) return out({ ok: false, reason: "secret" }, 403);
    return body.action === "mail_pending" ? mailPending(adm, out) : mailAnswer(adm, Number(body.id), String(body.text || ""), out);
  }
  // teste do Modo Escola sem login: token de uso unico em ai_selftest (so o servidor grava), valido por 10 min
  if (body.action === "escola_selftest") {
    const adm = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
    const { data: t } = await adm.from("ai_selftest").delete().eq("token", String(body.token || "")).gt("created_at", new Date(Date.now() - 600000).toISOString()).select("token");
    if (!t?.length || !body.uid) return out({ ok: false, reason: "token" }, 403);
    return escola(null, String(body.uid), String(body.text || "").trim().slice(0, 2000), out);
  }
  const { data: who } = await db.auth.getUser();
  const uid = who?.user?.id;
  if (!uid) return out({ ok: false, reason: "login" }, 401);

  if (body.action === "admin_answer") {
    const adm = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
    const { data: p } = await adm.from("profiles").select("is_admin").eq("id", uid).maybeSingle();
    if (!p?.is_admin) return out({ ok: false, reason: "forbidden" }, 403);
    return mailAnswer(adm, Number(body.id), String(body.text || ""), out);
  }

  // so consulta: situacao do limite (nao gasta mensagem)
  if (body.action === "status") {
    const { data } = await db.rpc("leo_status");
    return out(data || { ok: false });
  }
  if (body.action === "history") {
    const { data } = await db.from("leo_messages").select("role,mode,content,created_at").order("id", { ascending: false }).limit(40);
    return out({ ok: true, items: (data || []).reverse() });
  }

  if (body.action === "escola_history") {
    const { data } = await db.from("faq_questions").select("id,q,a,kind,status,teacher_answer,answered_at,created_at").order("id", { ascending: false }).limit(30);
    return out({ ok: true, items: (data || []).reverse() });
  }

  const text = String(body.text || "").trim().slice(0, 2000);
  if (!text) return out({ ok: false, reason: "empty" }, 400);
  if (body.action === "escola" || body.mode === "escola") return escola(db, uid, text, out);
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

// ===================== Modo Escola: duvidas sobre a escola e o app, aberto a todos os alunos =====================
// FAQ na tabela public.faq. Perguntas gerais novas entram sozinhas no FAQ (source 'ia').
// Perguntas pessoais (datas, valores, dados do aluno) sao respondidas com os dados dele e NUNCA vao para o FAQ.
// O que a IA nao sabe, ou depende de decisao do professor, vai para o Paulo (teacher_events -> push) e para o painel.
const RECESSOS = "Recessos: fim de ano de 18/12/2026 a 10/01/2027; meio de ano de 01/07/2027 a 11/07/2027. Reposicao das aulas do recesso so para quem mora fora do Brasil.";
const SETORES: Record<string, string[]> = { // pt, en, es
  financeiro: ["setor financeiro", "finance team", "departamento financiero"],
  pedagogico: ["setor pedagógico", "teaching team", "departamento pedagógico"],
  secretaria: ["secretaria", "school office", "secretaría"],
  suporte: ["suporte técnico", "technical support", "soporte técnico"],
  comercial: ["setor comercial", "sales team", "departamento comercial"],
  marketing: ["setor de marketing", "marketing team", "departamento de marketing"],
  ouvidoria: ["ouvidoria", "feedback team", "defensoría del alumno"],
};
const SETOR_NOME: Record<string, string> = { financeiro: "Financeiro", pedagogico: "Pedagógico", secretaria: "Secretaria", suporte: "Suporte técnico", comercial: "Comercial", marketing: "Marketing", ouvidoria: "Ouvidoria" };
// recessos: [inicio, fim] em data de Brasilia
const RECESS = [["2026-12-18", "2027-01-10"], ["2027-07-01", "2027-07-11"]];
function prazo(lang: string) {
  const br = new Date(Date.now() - 3 * 3600000), h = br.getUTCHours(), d = br.toISOString().slice(0, 10);
  const i = lang === "en" ? 1 : lang === "es" ? 2 : 0;
  if (RECESS.some(([a, b]) => d >= a && d <= b)) return ["Estamos em recesso, então a resposta pode demorar um pouco mais.", "We are on a school break, so the answer may take a little longer.", "Estamos en receso, así que la respuesta puede tardar un poco más."][i];
  if (h >= 9 && h < 19) return ["A equipe responde em até 1 hora.", "The team will answer within 1 hour.", "El equipo responde en un plazo de 1 hora."][i];
  return ["A equipe responde no próximo horário de atendimento, a partir das 9h (horário de Brasília).", "The team will answer during the next office hours, from 9 am (Brasília time).", "El equipo responde en el próximo horario de atención, a partir de las 9 h (hora de Brasilia)."][i];
}
function encaminhada(lang: string, setor: string) {
  const i = lang === "en" ? 1 : lang === "es" ? 2 : 0, nome = (SETORES[setor] || SETORES.secretaria)[i];
  return [`Encaminhei sua dúvida para ${nome === "secretaria" || nome === "ouvidoria" ? "a " + nome : "o " + nome}. `, `I have forwarded your question to the ${nome}. `, `Envié tu duda ${nome === "secretaría" || nome === "defensoría del alumno" ? "a la " + nome : "al " + nome}. `][i] + prazo(lang);
}
const money = (c: number, cur: string) => (cur === "BRL" ? "R$ " : cur === "EUR" ? "€ " : cur + " ") + Number(c).toFixed(2).replace(".", ",");
const APP_GO = new Set(["payments", "home", "class", "lessons", "audio", "exercises", "grammar", "workbook", "exam", "account"]);

async function escola(db: any, uid: string, text: string, out: OutFn) {
  const adm = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  const test = !db;
  const take = test ? { ok: true, used: 0, limit: 0, left: 0 } : (await db.rpc("faq_take")).data;
  if (!take?.ok) return out(take || { ok: false, reason: "limit" }, 429);
  const refund = async () => { if (!test) await db.rpc("faq_refund"); };
  if (!Deno.env.get("GEMINI_API_KEY")) { await refund(); return out({ ok: false, reason: "config" }, 503); }

  const { data: me } = await adm.from("profiles").select("name,display_name,course,lang,tz,country,classes_per_week,lessons_upto,status").eq("id", uid).maybeSingle();
  const curso = String(me?.course || "").toLowerCase().startsWith("es") ? "es" : "en";
  const today = new Date().toISOString().slice(0, 10);
  const [faqR, subR, credR, promoR, unitsR] = await Promise.all([
    adm.from("faq").select("id,cat,q,a").eq("status", "ativo").in("course", ["all", curso]).order("id"),
    adm.from("subs").select("id,plan,currency,amount,due_day,pay_method,active").eq("user_id", uid).eq("active", true).order("created_at", { ascending: false }).limit(1),
    adm.from("class_credits").select("title,class_at,use_until").eq("user_id", uid).is("made_up_at", null).is("used_event", null),
    adm.from("promo_credits").select("currency,amount,expires_at").eq("user_id", uid).eq("used", false),
    curso === "en" && db ? db.rpc("grammar_units_list").then((r: any) => r, () => ({ data: [] })) : Promise.resolve({ data: [] }),
  ]);
  const unitsList = Array.isArray(unitsR?.data) ? unitsR.data : [];
  const unitsTxt = unitsList.map((u: any) => `${u.unit_number}: ${u.title}`).join("; ");
  const sub = subR.data?.[0];
  let plano = "", charges: any[] = [];
  if (sub) {
    plano = `${sub.plan || "?"}; mensalidade ${money(sub.amount, sub.currency)}; vencimento todo dia ${sub.due_day || "?"}; forma de pagamento ${sub.pay_method || "?"}`;
    const { data: ch } = await adm.from("charges").select("due_date,currency,amount,paid_on,title").eq("sub_id", sub.id).order("due_date", { ascending: false }).limit(6);
    charges = ch || [];
  }
  const creds = (credR.data || []).filter((c: any) => !c.use_until || c.use_until >= today);
  const pessoal = [
    `Nome: ${String(me?.display_name || me?.name || "").split(" ")[0] || "aluno"}; curso: ${curso === "es" ? "espanhol" : "ingles"}; pais: ${me?.country || "?"}; fuso: ${me?.tz || "?"}; ate a licao ${me?.lessons_upto ?? "?"}.`,
    `Plano: ${plano || "nenhuma assinatura encontrada"}.`,
    `Mensalidades recentes: ${charges.length ? charges.map((c) => `${c.due_date} ${money(c.amount, c.currency)} ${c.paid_on ? "paga em " + c.paid_on : (c.due_date < today ? "EM ATRASO" : "em aberto")}`).join("; ") : "nenhuma"}.`,
    `Aulas a repor (creditos): ${creds.length}${creds.length ? " (" + creds.map((c: any) => (c.use_until ? "usar ate " + c.use_until : "sem prazo")).join(", ") + ")" : ""}.`,
    `Creditos de indicacao: ${(promoR.data || []).map((p: any) => money(p.amount, p.currency)).join(", ") || "nenhum"}.`,
    `Hoje: ${today}. Os horarios das proximas aulas ficam na Agenda do app (voce nao tem acesso a eles).`,
  ].join("\n");
  const faqTxt = (faqR.data || []).map((f: any) => `#${f.id} [${f.cat}] P: ${f.q}\nR: ${f.a}`).join("\n");

  const system = `Voce e o Leo, o leao mascote da Britland Academy (escola de ingles e espanhol do Professor Paulo Cruz, metodo direto). Agora voce responde DUVIDAS SOBRE A ESCOLA E O APP para alunos.
Responda SEMPRE no mesmo idioma em que o aluno escreveu a pergunta (portugues, ingles ou espanhol). Tom caloroso, frases curtas, no maximo 90 palavras. Sem emoji.
Base de conhecimento (FAQ oficial, em portugues; traduza ao responder):
${faqTxt}
${RECESSOS}
Dados deste aluno (use so para perguntas sobre ele mesmo; nunca revele dados de outras pessoas):
${pessoal}
${unitsTxt ? "Unidades de gramatica do app (ingles, cada unidade tem teoria e exercicios): " + unitsTxt : ""}
Classifique a pergunta e responda APENAS com JSON, sem texto fora dele:
{"lang":"idioma da pergunta do aluno: pt, en ou es","kind":"faq|novo|pessoal|professor","setor":"so quando kind=professor: financeiro|pedagogico|secretaria|suporte|comercial|marketing|ouvidoria","faq_id":numero ou null,"go":"tela do app ou null: payments|home|class|lessons|audio|exercises|grammar|workbook|exam|account","unit":numero da unidade de gramatica ou null,"tab":"ex ou th ou null","lesson":numero da licao ou null,"answer":"resposta ao aluno, escrita no idioma de lang","new_q":"","new_a":"","cat":""}
- "faq": a resposta esta no FAQ. Informe o faq_id usado.
- "pessoal": depende dos dados do aluno (datas, valores, mensalidades, creditos, plano dele). Responda com os dados acima. Se o dado nao estiver acima, use "professor".
- "novo": pergunta geral sobre a escola ou o app cuja resposta sai com seguranca do FAQ e dos recessos acima, mas que o FAQ nao traz pronta. Preencha new_q (pergunta geral, em portugues, sem dados pessoais nem valores) e new_a (resposta geral em portugues), e cat (pagamentos, aulas, app, metodo ou outros).
- "professor": voce nao tem certeza, a resposta nao esta acima, ou o aluno pede algo que so o professor decide ou faz (trocar plano, cancelar, reembolso, negociar, reclamar, mudar horario fixo, problema tecnico grave). Escolha o setor: financeiro (reembolso, cobranca, negociacao, desconto especial, nota fiscal), pedagogico (nivel, Stage, prova, material, metodo), secretaria (horario fixo, contrato, cadastro, cancelamento de matricula), suporte (erro no app, login, entrar na aula, notificacoes), comercial (troca de plano, matricula de amigo ou familiar, aulas para empresa), marketing (parcerias, divulgacao, depoimentos, redes sociais), ouvidoria (reclamacoes e elogios). A answer pode ficar vazia: o sistema escreve o aviso de encaminhamento.
- Pedidos para achar exercicios, pratica ou teoria no app sobre um tema de gramatica (ex: can e can't, passado, preposicoes) ou numero de licao: SEMPRE ajude neste modo (aberto a todos os alunos), com kind "faq" e faq_id null. Se bater com uma unidade de gramatica listada acima, use go "grammar", preencha "unit" com o numero exato da unidade e "tab" com "ex" (exercicios/pratica) ou "th" (explicacao/teoria). Se citar numero de licao, use go "exercises" (ou "lessons") e preencha "lesson". So encaminhe para o chat de estudo VIP se o aluno quiser explicacao longa, correcao de texto ou conversacao ao vivo aqui no chat.
- Nunca invente regras, precos, datas ou prazos. Na duvida, "professor".
- "go": se levar o aluno a uma tela do app ajudar a resolver a duvida, informe a chave certa (payments=mensalidade/fatura/pagamento, home=agenda/proximas aulas/progresso, class=entrar na aula ao vivo, lessons=licoes/livro, audio=audios, exercises=exercicios, grammar=gramatica, workbook=workbook, exam=provas/exames, account=conta/perfil/idioma/senha/notificacoes). Caso contrario, use null.
IMPORTANTE: o FAQ esta em portugues, mas a answer tem de estar no idioma da pergunta. Pergunta em ingles: answer em ingles. Pergunta em espanhol: answer em espanhol. new_q e new_a sempre em portugues.`;

  let raw = "", res: any = null;
  try {
    raw = await gemini({
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ role: "user", parts: [{ text }] }],
      generationConfig: { temperature: 0.2, maxOutputTokens: 1500, responseMimeType: "application/json" },
    }, { fn: "leo-chat", timeoutMs: 25000 });
    res = parseJson(raw);
  } catch (_e) { /* ja registrado em ai_errors */ }
  if (!res || (!res.answer && res.kind !== "professor")) { await refund(); return out({ ok: false, reason: "ai" }, 502); }
  const qlang = ["pt", "en", "es"].includes(res.lang) ? res.lang : "pt";
  const kind = ["faq", "novo", "pessoal", "professor"].includes(res.kind) ? res.kind : "professor";
  let faqId: number | null = Number(res.faq_id) || null;
  if (kind === "faq" && faqId) {
    const { data: f } = await adm.from("faq").select("hits").eq("id", faqId).maybeSingle();
    if (f) await adm.from("faq").update({ hits: (f.hits || 0) + 1 }).eq("id", faqId); else faqId = null;
  }
  if (kind === "novo" && res.new_q && res.new_a) {
    const nq = String(res.new_q).trim().slice(0, 300), na = String(res.new_a).trim().slice(0, 1500);
    const { data: dup } = await adm.from("faq").select("id").ilike("q", nq).limit(1);
    if (dup?.length) faqId = dup[0].id;
    else {
      const cat = ["pagamentos", "aulas", "app", "metodo", "outros"].includes(res.cat) ? res.cat : "outros";
      const { data: ins } = await adm.from("faq").insert({ cat, q: nq, a: na, course: "all", source: "ia" }).select("id").single();
      faqId = ins?.id ?? null;
    }
  }
  const setor = kind === "professor" ? (SETORES[res.setor] ? res.setor : "secretaria") : null;
  const go = typeof res.go === "string" && APP_GO.has(res.go) ? res.go : null;
  const uNum = Number(res.unit);
  const uObj = Number.isInteger(uNum) ? unitsList.find((u: any) => u.unit_number === uNum) : null;
  const unit = uObj ? uObj.unit_number : null;
  const unitTitle = uObj ? String(uObj.title || "") : null;
  const tab = res.tab === "th" ? "th" : (res.tab === "ex" ? "ex" : null);
  const lNum = Number(res.lesson);
  const lesson = Number.isInteger(lNum) && lNum > 0 && lNum <= 300 ? lNum : null;
  const answer = kind === "professor" ? encaminhada(qlang, setor!) : String(res.answer).trim();
  const { data: row } = await adm.from("faq_questions").insert({ user_id: uid, q: text, a: answer, kind, faq_id: kind === "pessoal" || kind === "professor" ? null : faqId, lang: me?.lang || null, q_lang: qlang, sector: setor, status: kind === "professor" ? "aberta" : "ok" }).select("id").single();
  if (kind === "professor") {
    const { data: a1 } = await adm.from("profiles").select("id").eq("is_admin", true).limit(1).maybeSingle();
    const nome = String(me?.display_name || me?.name || "Aluno").split(" ")[0];
    if (a1) await adm.from("teacher_events").insert({ student_id: a1.id, kind: "msg", label: `${SETOR_NOME[setor!]}: dúvida de ${nome} (#${row?.id ?? "?"}): ${text.slice(0, 140)}` });
  }
  return out({ ok: true, reply: answer, kind, sector: setor, go, unit, unitTitle, tab, lesson, course: curso, id: row?.id ?? null, used: take.used, limit: take.limit, left: take.left });
}

// ---------- E-mail das duvidas encaminhadas (script do Gmail) ----------
// Lista as duvidas abertas ainda sem e-mail, com o contexto do aluno, e marca como enviadas.
async function mailPending(adm: any, out: OutFn) {
  const { data: qs } = await adm.from("faq_questions").select("id,user_id,q,sector,created_at,q_lang").eq("status", "aberta").is("emailed_at", null).order("id").limit(20);
  const items = [];
  for (const x of qs || []) {
    const [{ data: p }, { data: sub }, { data: cr }] = await Promise.all([
      adm.from("profiles").select("name,display_name,email,course,country").eq("id", x.user_id).maybeSingle(),
      adm.from("subs").select("plan,currency,amount,due_day,pay_method").eq("user_id", x.user_id).eq("active", true).limit(1),
      adm.from("class_credits").select("id").eq("user_id", x.user_id).is("made_up_at", null).is("used_event", null),
    ]);
    const s0 = sub?.[0];
    items.push({
      id: x.id, setor: SETOR_NOME[x.sector] || "Secretaria", nome: p?.display_name || p?.name || "Aluno", email: p?.email || "",
      curso: String(p?.course || "").startsWith("es") ? "Espanhol" : "Inglês", pais: p?.country || "", pergunta: x.q,
      idioma: x.q_lang || "pt", quando: x.created_at,
      plano: s0 ? `${s0.plan}, ${money(s0.amount, s0.currency)}, vence dia ${s0.due_day}, ${s0.pay_method || ""}` : "sem mensalidade ativa",
      repor: (cr || []).length,
    });
  }
  if (items.length) await adm.from("faq_questions").update({ emailed_at: new Date().toISOString() }).in("id", items.map((i) => i.id));
  return out({ ok: true, items });
}

// Grava a resposta do professor, avisa o aluno e decide se entra no FAQ.
// Comecar a resposta com "FAQ" salva sempre; com "PESSOAL" nao salva.
async function mailAnswer(adm: any, id: number, raw: string, out: OutFn) {
  let txt = raw.trim();
  if (!id || !txt) return out({ ok: false, reason: "empty" }, 400);
  const { data: q } = await adm.from("faq_questions").select("id,user_id,q,q_lang,status").eq("id", id).maybeSingle();
  if (!q) return out({ ok: false, reason: "id" }, 404);
  if (q.status === "respondida") return out({ ok: true, dup: true });
  let force: string | null = null;
  const m = txt.match(/^\s*(FAQ|PESSOAL)\b[\s:.-]*/i);
  if (m) { force = m[1].toUpperCase(); txt = txt.slice(m[0].length).trim(); }
  const lang = q.q_lang || "pt";
  // traduz para o idioma da pergunta e decide se e geral
  let reply = txt, geral = false, nq = "", na = "", cat = "outros";
  try {
    const r = parseJson(await gemini({
      contents: [{ role: "user", parts: [{ text: `Pergunta de um aluno: """${q.q}"""\nResposta do professor (em portugues): """${txt}"""\nDevolva JSON: {"reply":"a resposta do professor no idioma ${lang === "en" ? "ingles" : lang === "es" ? "espanhol" : "portugues"}, fiel ao que ele disse, sem acrescentar nada","geral":true se a resposta vale para qualquer aluno (regra, prazo, como usar o app) e false se depende de dados ou da situacao deste aluno,"q":"pergunta geral em portugues, sem nomes, valores nem datas pessoais","a":"resposta geral em portugues, sem nomes, valores nem datas pessoais","cat":"pagamentos|aulas|app|metodo|outros"}` }] }],
      generationConfig: { temperature: 0.1, maxOutputTokens: 1200, responseMimeType: "application/json" },
    }, { fn: "leo-chat", timeoutMs: 25000, fast: true }));
    if (r?.reply) reply = String(r.reply).trim();
    geral = !!r?.geral; nq = String(r?.q || "").trim(); na = String(r?.a || "").trim();
    if (["pagamentos", "aulas", "app", "metodo", "outros"].includes(r?.cat)) cat = r.cat;
  } catch (_e) { /* sem IA: entrega o texto original e nao mexe no FAQ */ }
  let faqId: number | null = null;
  if (force !== "PESSOAL" && (force === "FAQ" || geral) && nq && na) {
    const { data: ins } = await adm.from("faq").insert({ cat, q: nq.slice(0, 300), a: na.slice(0, 1500), course: "all", source: "professor" }).select("id").single();
    faqId = ins?.id ?? null;
  }
  await adm.from("faq_questions").update({ status: "respondida", teacher_answer: reply, answered_at: new Date().toISOString(), faq_id: faqId }).eq("id", id);
  // aviso no app e push (respostas a uma pergunta do aluno nao esperam o horario dos avisos agendados)
  const corpo = "Sua dúvida foi respondida. Toque para ver a resposta."; // push sempre em portugues
  await adm.from("notifications").insert({ user_id: q.user_id, kind: "msg", title: "Leo", body: corpo, url: "/app/leo.html" });
  await adm.from("student_msgs").insert({ user_id: q.user_id, body: "Leo: " + corpo, url: "/app/leo.html" });
  return out({ ok: true, faq: faqId });
}
