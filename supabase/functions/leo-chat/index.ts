// leo-chat: o Leo, mascote da Britland, como tutor de IA (Gemini) para alunos do plano VIP (ou liberados em leo_access).
// Deploy com "Verify JWT" LIGADO. Secrets: GEMINI_API_KEY (GEMINI_MODEL e GEMINI_MODEL_FALLBACK opcionais, ver gem.ts).
// O limite diario e a elegibilidade sao checados no banco (rpc leo_take); o aluno nao consegue passar por fora.
import { createClient } from "npm:@supabase/supabase-js@2";
import { gemini, parseJson } from "./gem.ts";
import { responder, aceitaFaq, detLang, norm, ACAO } from "./local.ts";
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

const FREE_TUTOR_LIMIT = 5;
const EXPLAIN_LIMIT = 15;
const WARMUP_LIMIT = 12;
const FREE_TUTOR_MODES = new Set(["duvida", "warmup"]);
const CHAT_MODES = ["duvida", "conversa", "corrigir", "objetivo"];
const ES_UNITS: Array<{ unit_number: number; title: string }> = [{"unit_number": 1, "title": "Masculino, femenino (1)"}, {"unit_number": 2, "title": "Masculino, femenino (2)"}, {"unit_number": 3, "title": "Singular, plural"}, {"unit_number": 4, "title": "El artículo indeterminado"}, {"unit_number": 5, "title": "Ausencia de artículo"}, {"unit_number": 6, "title": "El artículo determinado"}, {"unit_number": 7, "title": "Contraste entre el artículo determinado y el indeterminado"}, {"unit_number": 8, "title": "El artículo determinado con nombres propios"}, {"unit_number": 9, "title": "El artículo determinado con expresiones de tiempo y de cantidad"}, {"unit_number": 10, "title": "Otros usos del artículo determinado"}, {"unit_number": 11, "title": "Omisión del nombre"}, {"unit_number": 12, "title": "Demostrativos"}, {"unit_number": 13, "title": "Adjetivos calificativos"}, {"unit_number": 14, "title": "Adjetivos de nacionalidad"}, {"unit_number": 15, "title": "Forma comparativa de los adjetivos (1)"}, {"unit_number": 16, "title": "Forma comparativa de los adjetivos (2)"}, {"unit_number": 17, "title": "Superlativo"}, {"unit_number": 18, "title": "Posesivos (1)"}, {"unit_number": 19, "title": "Posesivos (2)"}, {"unit_number": 20, "title": "Indefinidos (1)"}, {"unit_number": 21, "title": "Indefinidos (2)"}, {"unit_number": 22, "title": "Indefinidos (3)"}, {"unit_number": 23, "title": "Indefinidos (4)"}, {"unit_number": 24, "title": "Comparación con nombres"}, {"unit_number": 25, "title": "Números cardinales (1)"}, {"unit_number": 26, "title": "Números cardinales (2)"}, {"unit_number": 27, "title": "Números ordinales"}, {"unit_number": 28, "title": "Relativos (1)"}, {"unit_number": 29, "title": "Relativos (2)"}, {"unit_number": 30, "title": "Interrogativos (1)"}, {"unit_number": 31, "title": "Interrogativos (2)"}, {"unit_number": 32, "title": "Interrogativos (3)"}, {"unit_number": 33, "title": "Exclamativos"}, {"unit_number": 34, "title": "Pronombres personales de sujeto"}, {"unit_number": 35, "title": "Pronombres personales de complemento directo"}, {"unit_number": 36, "title": "Pronombres personales de complemento indirecto"}, {"unit_number": 37, "title": "Pronombres de complemento indirecto y directo"}, {"unit_number": 38, "title": "lo / la / le"}, {"unit_number": 39, "title": "Pronombres con imperativo, infinitivo y gerundio"}, {"unit_number": 40, "title": "Pronombres reflexivos y con valor recíproco"}, {"unit_number": 41, "title": "Pronombres personales con preposiciones"}, {"unit_number": 42, "title": "Presente de indicativo de ser"}, {"unit_number": 43, "title": "Presente de indicativo de estar"}, {"unit_number": 44, "title": "Contraste entre ser y estar"}, {"unit_number": 45, "title": "Presente de indicativo de tener"}, {"unit_number": 46, "title": "Presente de indicativo de haber impersonal"}, {"unit_number": 47, "title": "Contraste entre haber y estar"}, {"unit_number": 48, "title": "Presente de indicativo: verbos regulares"}, {"unit_number": 49, "title": "Presente de indicativo: verbos irregulares (1)"}, {"unit_number": 50, "title": "Presente de indicativo: verbos irregulares (2)"}, {"unit_number": 51, "title": "Presente de indicativo: otros usos"}, {"unit_number": 52, "title": "Presente para expresar períodos de tiempo"}, {"unit_number": 53, "title": "Verbos con me, te, se... (1)"}, {"unit_number": 54, "title": "Contraste entre verbos con y sin me, te, se..."}, {"unit_number": 55, "title": "Verbos con me, te, le..."}, {"unit_number": 56, "title": "Presente de estar + gerundio"}, {"unit_number": 57, "title": "Contraste entre presente de indicativo y estar + gerundio"}, {"unit_number": 58, "title": "Pretérito indefinido: verbos regulares"}, {"unit_number": 59, "title": "Pretérito indefinido: verbos irregulares"}, {"unit_number": 60, "title": "Pretérito perfecto de indicativo (1)"}, {"unit_number": 61, "title": "Pretérito perfecto de indicativo (2)"}, {"unit_number": 62, "title": "Contraste entre pretérito perfecto y pretérito indefinido"}, {"unit_number": 63, "title": "Pretérito imperfecto"}, {"unit_number": 64, "title": "Contraste entre pretérito indefinido y pretérito imperfecto"}, {"unit_number": 65, "title": "Estaba + gerundio y contraste con el pretérito indefinido"}, {"unit_number": 66, "title": "Pretérito pluscuamperfecto"}, {"unit_number": 67, "title": "Futuro simple: verbos regulares"}, {"unit_number": 68, "title": "Futuro simple: verbos irregulares"}];
function brDayStartIso() {
  const br = new Date(Date.now() - 3 * 3600000).toISOString().slice(0, 10);
  return br + "T03:00:00.000Z";
}
async function freeUsedToday(db: any) {
  const { count } = await db.from("leo_messages").select("id", { count: "exact", head: true }).eq("role", "user").in("mode", CHAT_MODES).gte("created_at", brDayStartIso());
  return Number(count || 0);
}
async function modeUsedToday(adm: any, uid: string, m: string) {
  const { count } = await adm.from("leo_messages").select("id", { count: "exact", head: true }).eq("user_id", uid).eq("role", "user").eq("mode", m).gte("created_at", brDayStartIso());
  return Number(count || 0);
}

const MODES: Record<string, string> = {
  duvida: "MODO DUVIDA: o aluno pergunta sobre gramatica, vocabulario, pronuncia ou uma licao. Explique de forma curta e clara, com 1 ou 2 exemplos no idioma que ele estuda, e termine com uma pergunta curta para ele praticar. Se ele perguntar o que revisar ou repetir um padrao da memoria pedagogica abaixo, conecte a explicacao em 1 frase curta.",
  conversa: "MODO CONVERSA: pratique conversacao por escrito no idioma que o aluno estuda, em frases simples do nivel dele. Responda em 1 a 3 frases e faca UMA pergunta para ele continuar. Se ele errar, repita a frase correta entre parenteses e explique o erro em portugues, em uma linha, sem quebrar o ritmo da conversa. Quando houver pontos da memoria pedagogica abaixo, conduza suas perguntas naturalmente para ele praticar essas estruturas e palavras.",
  corrigir: "MODO CORRECAO: o aluno envia um texto curto. Devolva (1) o texto corrigido, (2) ate 3 correcoes explicadas em portugues, de forma breve, e (3) uma frase de incentivo. Nao reescreva o estilo dele; corrija so o que esta errado. Se algum erro repetir um ponto da memoria pedagogica abaixo, conecte em 1 frase curta.",
  objetivo: "MODO OBJETIVO: simule a situacao que o aluno informou (entrevista, prova, viagem, trabalho) no idioma que ele estuda. Faca o papel da outra pessoa, uma pergunta por vez, e ao final de cada resposta dele de 1 dica curta em portugues. Se o objetivo nao estiver claro, pergunte qual e.",
  warmup: "MODO AQUECIMENTO (2 MIN ANTES DA AULA): faca um aquecimento rapido de 3 perguntas curtas no estilo Callan (usando apenas vocabulario e gramatica ate a licao atual do aluno e o trecho de revisao abaixo, se houver), priorizando 1 ou 2 perguntas nos erros ativos, unidades em reforco ou pontos fracos da memoria pedagogica abaixo, UMA pergunta por vez, numerando (1/3, 2/3, 3/3) no idioma que o aluno estuda. Quando o aluno pedir para comecar, faca imediatamente a Pergunta 1/3. Quando ele responder, valide em 1 linha curta (se houver erro ou faltar frase completa, mostre a frase correta entre parenteses e explique em 1 linha em portugues) e faca a proxima pergunta. Depois da resposta da 3/3, elogie em 1 frase curta e deseje uma otima aula.",
};

type PedFocus = { hasMemory: boolean; kind?: "grammar" | "check" | "workbook" | "exercises" | "tips"; unit?: number; unitTitle?: string; lesson?: number };
const ES_UNIT_MAP = new Map<number, string>(ES_UNITS.map((u) => [u.unit_number, u.title]));
const safeQ = <T>(p: Promise<T>, fb: T): Promise<T> => p.then((r) => r, () => fb);

function cleanExLabel(kind: string, lesson: any, ex: any) {
  const exs = String(ex || "");
  if (exs.startsWith("gram:")) return `Gramática Unid. ${lesson || exs.slice(5)}`;
  if (kind === "check") return `Check L${lesson || "?"}`;
  if (exs.startsWith("wb")) return `Workbook L${lesson || "?"}`;
  return `Ex. L${lesson || "?"}`;
}

async function quickPedFocus(adm: any, uid: string): Promise<PedFocus> {
  try {
    const { data: p } = await adm.from("profiles").select("course").eq("id", uid).maybeSingle();
    const isEs = String(p?.course || "").toLowerCase().startsWith("es");
    const sch = isEs ? adm.schema("es") : adm;
    const since21d = new Date(Date.now() - 21 * 86400_000).toISOString();
    const [rfR, errR, attR, tipR] = await Promise.all([
      !isEs ? safeQ(adm.from("grammar_progress").select("unit_number").eq("user_id", uid).eq("in_reinforce", true).order("updated_at", { ascending: false }).limit(1), { data: [] }) : Promise.resolve({ data: [] }),
      safeQ(sch.from("attempt_errors").select("kind,lesson,ex,created_at").eq("user_id", uid).gte("created_at", since21d).order("id", { ascending: false }).limit(10), { data: [] }),
      safeQ(sch.from("attempts").select("kind,lesson,ex,score,total,created_at").eq("user_id", uid).gte("created_at", since21d).order("created_at", { ascending: false }).limit(20), { data: [] }),
      safeQ(sch.from("weekly_tips").select("id").eq("user_id", uid).eq("kind", "ai").gte("week_start", since21d.slice(0, 10)).limit(1), { data: [] }),
    ]);
    const rf0 = rfR?.data?.[0];
    if (rf0?.unit_number) return { hasMemory: true, kind: "grammar", unit: Number(rf0.unit_number) };
    const latestMap = new Map<string, { pct: number | null; at: string }>();
    for (const a of attR?.data || []) {
      const k = `${a.kind}:${a.lesson}:${a.ex}`;
      if (!latestMap.has(k)) {
        const pct = Number(a.total) > 0 ? Math.round((100 * Number(a.score || 0)) / Number(a.total)) : null;
        latestMap.set(k, { pct, at: a.created_at });
      }
    }
    const activeErr = (errR?.data || []).find((e: any) => {
      const m = latestMap.get(`${e.kind}:${e.lesson}:${e.ex}`);
      return !(m && m.pct !== null && m.pct >= 100 && m.at > e.created_at);
    });
    if (activeErr) {
      const exs = String(activeErr.ex || "");
      const l = Number(activeErr.lesson) || undefined;
      if (exs.startsWith("gram:")) return { hasMemory: true, kind: "grammar", unit: l, unitTitle: l ? ES_UNIT_MAP.get(l) : undefined };
      if (activeErr.kind === "check") return { hasMemory: true, kind: "check", lesson: l };
      if (exs.startsWith("wb")) return { hasMemory: true, kind: "workbook", lesson: l };
      return { hasMemory: true, kind: "exercises", lesson: l };
    }
    const weakAtt = (attR?.data || []).find((a: any) => Number(a.total) > 0 && Math.round((100 * Number(a.score || 0)) / Number(a.total)) < 100);
    if (weakAtt) {
      const exs = String(weakAtt.ex || "");
      const l = Number(weakAtt.lesson) || undefined;
      if (exs.startsWith("gram:")) return { hasMemory: true, kind: "grammar", unit: l, unitTitle: l ? ES_UNIT_MAP.get(l) : undefined };
      if (weakAtt.kind === "check") return { hasMemory: true, kind: "check", lesson: l };
      if (exs.startsWith("wb")) return { hasMemory: true, kind: "workbook", lesson: l };
      return { hasMemory: true, kind: "exercises", lesson: l };
    }
    if ((tipR?.data || []).length > 0) return { hasMemory: true, kind: "tips" };
    return { hasMemory: false };
  } catch (_e) {
    return { hasMemory: false };
  }
}

async function loadPedagogicalMemory(adm: any, uid: string, idioma: string, meLessonsUpto?: number | null, preloadedProg?: any) {
  const isEs = idioma === "espanhol";
  const sch = isEs ? adm.schema("es") : adm;
  const since21d = new Date(Date.now() - 21 * 86400_000).toISOString();
  const since14d = new Date(Date.now() - 14 * 86400_000).toISOString();
  const [progR, attR, errR, tipR, expR, rfR, glogR] = await Promise.all([
    preloadedProg !== undefined
      ? Promise.resolve({ data: preloadedProg })
      : safeQ(sch.from("plan_progress").select("stage,lesson,last_word,data").eq("user_id", uid).maybeSingle(), { data: null }),
    safeQ(sch.from("attempts").select("kind,lesson,ex,score,total,created_at").eq("user_id", uid).gte("created_at", since21d).order("created_at", { ascending: false }).limit(50), { data: [] }),
    safeQ(sch.from("attempt_errors").select("kind,lesson,ex,item,given,expected,created_at").eq("user_id", uid).gte("created_at", since21d).order("id", { ascending: false }).limit(25), { data: [] }),
    safeQ(sch.from("weekly_tips").select("week_start,kind,body,stats").eq("user_id", uid).eq("kind", "ai").gte("week_start", since21d.slice(0, 10)).order("week_start", { ascending: false }).limit(1).maybeSingle(), { data: null }),
    safeQ(adm.from("leo_messages").select("content,created_at").eq("user_id", uid).eq("role", "user").eq("mode", "explain").gte("created_at", since14d).order("id", { ascending: false }).limit(5), { data: [] }),
    !isEs ? safeQ(adm.from("grammar_progress").select("unit_number,level,times_entered").eq("user_id", uid).eq("in_reinforce", true).order("updated_at", { ascending: false }).limit(4), { data: [] }) : Promise.resolve({ data: [] }),
    !isEs ? safeQ(adm.from("grammar_log").select("unit_number,item_id,ok,created_at").eq("user_id", uid).gte("created_at", since21d).order("id", { ascending: false }).limit(30), { data: [] }) : Promise.resolve({ data: [] }),
  ]);

  // 1. Mastery map from latest attempts (so mastered/100% redone exercises fade out)
  const mastery = new Map<string, { kind: string; lesson: number; ex: string; pct: number | null; latestAt: string; masteredAt: string | null }>();
  for (const a of attR?.data || []) {
    const k = `${a.kind}:${a.lesson}:${a.ex}`;
    if (mastery.has(k)) continue;
    const pct = Number(a.total) > 0 ? Math.round((100 * Number(a.score || 0)) / Number(a.total)) : null;
    mastery.set(k, {
      kind: String(a.kind || "ex"),
      lesson: Number(a.lesson || 0),
      ex: String(a.ex || ""),
      pct,
      latestAt: a.created_at,
      masteredAt: pct !== null && pct >= 100 ? a.created_at : null,
    });
  }
  const weakEx = [...mastery.values()].filter((m) => m.pct !== null && m.pct < 100).sort((a, b) => (a.pct ?? 100) - (b.pct ?? 100)).slice(0, 3);

  // 2. Active unmastered attempt_errors (max 6)
  const activeErrs: any[] = [];
  const seenErr = new Set<string>();
  for (const e of errR?.data || []) {
    const k = `${e.kind}:${e.lesson}:${e.ex}`;
    const m = mastery.get(k);
    if (m?.masteredAt && m.masteredAt > e.created_at) continue;
    const dk = `${e.ex}::${e.expected}`;
    if (seenErr.has(dk)) continue;
    seenErr.add(dk);
    activeErrs.push(e);
    if (activeErrs.length >= 6) break;
  }

  // 3. Lesson grammar topics lookup (up to 5 distinct non-grammar-unit lessons)
  const lessonIds = [...new Set([
    ...weakEx.filter((w) => !w.ex.startsWith("gram:") && w.lesson > 0 && w.lesson <= 1000).map((w) => w.lesson),
    ...activeErrs.filter((e) => !String(e.ex || "").startsWith("gram:") && Number(e.lesson) > 0 && Number(e.lesson) <= 1000).map((e) => Number(e.lesson)),
  ])].slice(0, 5);
  const topics = new Map<number, string>();
  if (lessonIds.length) {
    const cR = await safeQ(sch.from("content").select("lesson,body").eq("kind", "ex").in("lesson", lessonIds), { data: [] });
    for (const x of cR?.data || []) {
      const gt = x.body?.gram?.title;
      if (gt) topics.set(Number(x.lesson), String(gt).slice(0, 80));
    }
  }

  // 4. English grammar reinforcement + missed grammar_log items
  const rfUnits = Array.isArray(rfR?.data) ? rfR.data : [];
  const gLogs = Array.isArray(glogR?.data) ? glogR.data : [];
  const seenItem = new Set<string>();
  const missedGram: Array<{ item_id: string; unit_number: number }> = [];
  for (const g of gLogs) {
    if (!g.item_id || seenItem.has(g.item_id)) continue;
    seenItem.add(g.item_id);
    if (!g.ok && missedGram.length < 4) missedGram.push({ item_id: g.item_id, unit_number: Number(g.unit_number) });
  }
  const unitTitleMap = new Map<number, string>();
  const gramMistakes: string[] = [];
  if (!isEs) {
    const unitNums = [...new Set([...rfUnits.map((r: any) => Number(r.unit_number)), ...missedGram.map((m) => m.unit_number)].filter((n) => n > 0))];
    const missedIds = missedGram.map((m) => m.item_id);
    const [uR, qR] = await Promise.all([
      unitNums.length ? safeQ(adm.from("grammar_units").select("unit_number,title").in("unit_number", unitNums), { data: [] }) : Promise.resolve({ data: [] }),
      missedIds.length ? safeQ(adm.from("grammar_game_questions").select("id,unit_number,prompt,options,correct_index").in("id", missedIds), { data: [] }) : Promise.resolve({ data: [] }),
    ]);
    for (const u of uR?.data || []) unitTitleMap.set(Number(u.unit_number), String(u.title || ""));
    for (const q of qR?.data || []) {
      const opts = Array.isArray(q.options) ? q.options : [];
      const ans = q.correct_index != null && opts[q.correct_index] != null ? String(opts[q.correct_index]) : "";
      const uTitle = unitTitleMap.get(Number(q.unit_number));
      const pr = String(q.prompt || "").replace(/\s+/g, " ").trim().slice(0, 90);
      if (pr && ans) gramMistakes.push(`Unid. ${q.unit_number}${uTitle ? " (" + uTitle + ")" : ""}: "${pr}" -> correto "${ans.slice(0, 60)}"`);
    }
  }

  const reinforceLabels: string[] = !isEs
    ? rfUnits.map((r: any) => {
        const t = unitTitleMap.get(Number(r.unit_number));
        return `Unidade ${r.unit_number}${t ? " (" + t + ")" : ""} [nível ${r.level || 1}/3]`;
      })
    : weakEx.filter((w) => w.ex.startsWith("gram:")).map((w) => `Unidade ${w.lesson} (${ES_UNIT_MAP.get(w.lesson) || "Gramática"}): ${w.pct}%`);

  const errLines = activeErrs.map((e) => {
    const lbl = cleanExLabel(String(e.kind || "ex"), e.lesson, e.ex);
    const tp = topics.get(Number(e.lesson));
    const item = String(e.item || "").replace(/^A,\s*B\s*(OU|OR|O)\s*C\s*/i, "").replace(/\s+/g, " ").trim().slice(0, 95);
    const gRaw = String(e.given || "").replace(/\s+/g, " ").trim();
    const gTxt = !gRaw || /^[0-9]$/.test(gRaw) ? "alternativa incorreta" : `"${gRaw.slice(0, 55)}"`;
    const exp = String(e.expected || "").replace(/\s+/g, " ").trim().slice(0, 75);
    return `${lbl}${tp ? " [" + tp + "]" : ""}: ${item ? `"${item}" ` : ""}respondeu ${gTxt}, esperado "${exp}"`;
  });

  const weakLines = weakEx.map((w) => {
    const lbl = cleanExLabel(w.kind, w.lesson, w.ex);
    const tp = w.ex.startsWith("gram:") ? (isEs ? ES_UNIT_MAP.get(w.lesson) : unitTitleMap.get(w.lesson)) : topics.get(w.lesson);
    return `${lbl}${tp ? " (" + tp + ")" : ""}: ${w.pct}%`;
  });

  // 5. Weekly AI tips & explain history & plan_progress
  const tip = tipR?.data;
  const fixes = Array.isArray(tip?.body?.fixes) ? tip.body.fixes.slice(0, 3) : [];
  const tipFixesTxt = fixes.map((f: any) => `${String(f.t || "").slice(0, 60)}${f.e ? " (" + String(f.e).slice(0, 80) + ")" : ""}`).filter(Boolean).join("; ");
  const expItems = [...new Set((expR?.data || []).map((x: any) => String(x.content || "").replace(/\s+/g, " ").trim().slice(0, 90)).filter(Boolean))].slice(0, 3);

  const pp = progR?.data;
  const cp = pp?.data?.currentPosition;
  const nc = pp?.data?.nextClass;
  const rev = nc?.review;
  const missedWords = Array.isArray(pp?.data?.me?.missed) ? pp.data.me.missed.filter(Boolean).slice(0, 6) : [];
  const pendParts: string[] = [];
  if (nc?.pendDict && nc.pendDict !== "—") pendParts.push(`ditado pendente: ${String(nc.pendDict).slice(0, 50)}`);
  if (nc?.pendRead && nc.pendRead !== "—") pendParts.push(`leitura pendente: ${String(nc.pendRead).slice(0, 50)}`);
  if (nc?.lessonCheck && nc.lessonCheck !== "—") pendParts.push(`lesson check: ${String(nc.lessonCheck).slice(0, 50)}`);
  const planLine = pp
    ? `Stage ${pp.stage ?? "?"}, Licao ${pp.lesson ?? meLessonsUpto ?? "?"}${cp?.paragraph ? `, parou no paragrafo ${cp.paragraph}` : ""}${pp.last_word || cp?.lastWord ? ` ("${pp.last_word || cp.lastWord}")` : ""}${rev?.from != null ? `; revisao da proxima aula: par. ${rev.from}-${rev.to}` : ""}${pendParts.length ? `; ${pendParts.join(", ")}` : ""}${missedWords.length ? `; palavras com dificuldade em aula: ${missedWords.join(", ")}` : ""}`
    : "";

  // 6. Structured memory blocks + focus recommendation
  const escolaLines: string[] = [];
  if (reinforceLabels.length) escolaLines.push(`Unidades de gramatica para reforco/atencao: ${reinforceLabels.join("; ")}.`);
  if (weakLines.length) escolaLines.push(`Exercicios recentes abaixo de 100% (ainda nao gabaritados): ${weakLines.join("; ")}.`);
  if (errLines.length) escolaLines.push(`Erros recentes ativos do aluno: ${errLines.join(" | ")}.`);
  if (gramMistakes.length) escolaLines.push(`Erros recentes em gramatica: ${gramMistakes.join(" | ")}.`);
  if (tipFixesTxt) escolaLines.push(`Focos do ultimo feedback semanal (${tip.week_start}): ${tipFixesTxt}.`);
  if (expItems.length) escolaLines.push(`Duvidas recentes marcadas com "Perguntar ao Leo": ${expItems.join("; ")}.`);
  if (pendParts.length || missedWords.length) escolaLines.push(`Pendencias/dificuldades da planilha do professor: ${[...pendParts, missedWords.length ? "palavras: " + missedWords.join(", ") : ""].filter(Boolean).join("; ")}.`);

  const tutorParts: string[] = [];
  if (planLine) tutorParts.push(`- Posicao na planilha: ${planLine}.`);
  if (reinforceLabels.length) tutorParts.push(`- Gramatica em reforco/atencao: ${reinforceLabels.join("; ")}.`);
  if (weakLines.length) tutorParts.push(`- Exercicios recentes abaixo de 100%: ${weakLines.join("; ")}.`);
  if (errLines.length) tutorParts.push(`- Erros ativos recentes (ultimos 21 dias, ainda nao dominados): ${errLines.join(" | ")}.`);
  if (gramMistakes.length) tutorParts.push(`- Questoes de gramatica erradas recentemente: ${gramMistakes.join(" | ")}.`);
  if (tipFixesTxt) tutorParts.push(`- Pontos do feedback semanal: ${tipFixesTxt}.`);
  if (expItems.length) tutorParts.push(`- Duvidas recentes que o aluno pediu explicacao ("Perguntar ao Leo"): ${expItems.join("; ")}.`);
  const tutorBlock = tutorParts.length
    ? `\nMEMORIA PEDAGOGICA REAL DESTE ALUNO (use naturalmente para personalizar perguntas e revisoes; NAO despeje esse historico sem o aluno pedir e NUNCA invente erros fora desta lista):\n${tutorParts.join("\n")}`
    : "";

  let focus: PedFocus = { hasMemory: false };
  if (!isEs && rfUnits.length) {
    const u = Number(rfUnits[0].unit_number);
    focus = { hasMemory: true, kind: "grammar", unit: u, unitTitle: unitTitleMap.get(u) };
  } else if (activeErrs.length) {
    const e0 = activeErrs[0];
    const exs = String(e0.ex || "");
    const l = Number(e0.lesson) || undefined;
    if (exs.startsWith("gram:")) focus = { hasMemory: true, kind: "grammar", unit: l, unitTitle: l ? ES_UNIT_MAP.get(l) : undefined };
    else if (e0.kind === "check") focus = { hasMemory: true, kind: "check", lesson: l };
    else if (exs.startsWith("wb")) focus = { hasMemory: true, kind: "workbook", lesson: l };
    else focus = { hasMemory: true, kind: "exercises", lesson: l };
  } else if (weakEx.length) {
    const w0 = weakEx[0];
    const l = w0.lesson || undefined;
    if (w0.ex.startsWith("gram:")) focus = { hasMemory: true, kind: "grammar", unit: l, unitTitle: l ? ES_UNIT_MAP.get(l) : undefined };
    else if (w0.kind === "check") focus = { hasMemory: true, kind: "check", lesson: l };
    else if (w0.ex.startsWith("wb")) focus = { hasMemory: true, kind: "workbook", lesson: l };
    else focus = { hasMemory: true, kind: "exercises", lesson: l };
  } else if (tipFixesTxt) {
    focus = { hasMemory: true, kind: "tips", lesson: Number(pp?.lesson || meLessonsUpto || 0) || undefined };
  }

  return { pp, tutorBlock, escolaLines, focus };
}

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

  if (body.action === "explain") {
    const adm = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
    const { data: p } = await adm.from("profiles").select("status,is_admin,course").eq("id", uid).maybeSingle();
    if (!p || (p.status !== "approved" && !p.is_admin)) return out({ ok: false, reason: "forbidden" }, 403);
    const used = await modeUsedToday(adm, uid, "explain");
    if (used >= EXPLAIN_LIMIT) return out({ ok: false, reason: "limit", left: 0 }, 429);
    const expected = String(body.expected || "").trim().slice(0, 300);
    if (!expected) return out({ ok: false, reason: "empty" }, 400);
    const prompt = String(body.prompt || "").trim().slice(0, 500);
    const given = String(body.given || "").trim().slice(0, 300);
    const lesson = Number(body.lesson) || null;
    const lg = ["pt", "en", "es"].includes(body.lang) ? body.lang : "pt";
    const lgNome = lg === "en" ? "inglês" : lg === "es" ? "espanhol" : "português do Brasil";
    const curso = String(p.course || "").toLowerCase().startsWith("es") ? "espanhol" : "inglês";
    if (!Deno.env.get("GEMINI_API_KEY")) return out({ ok: false, reason: "config" }, 503);
    const schEx = curso === "espanhol" ? adm.schema("es") : adm;
    const since14d = new Date(Date.now() - 14 * 86400_000).toISOString();
    const { data: recentErrs } = await safeQ(schEx.from("attempt_errors").select("lesson,ex,given,expected").eq("user_id", uid).gte("created_at", since14d).order("id", { ascending: false }).limit(5), { data: [] });
    const recList = (recentErrs || []).filter((e: any) => String(e.expected || "").trim() && String(e.expected).trim() !== expected).slice(0, 4)
      .map((e: any) => `L${e.lesson || "?"}: "${String(e.given || "").slice(0, 40)}" -> "${String(e.expected || "").slice(0, 50)}"`);
    const recCtx = recList.length ? `\nErros recentes do aluno (se o erro atual repetir o mesmo padrao gramatical, aponte a ligacao em 1 clausula breve; senao, ignore): ${recList.join("; ")}` : "";
    let reply = "";
    try {
      reply = await gemini({
        systemInstruction: { parts: [{ text: `Voce e o Leo, tutor de ${curso} (metodo direto/Callan). Explique de forma calorosa, direta e objetiva em 1 a 3 frases curtas, em ${lgNome}, por que a resposta esperada esta certa e qual foi o erro do aluno (gramatica, contracao, ordem, vocabulario ou frase completa do metodo Callan). Sem emojis e sem titulos em markdown.` }] },
        contents: [{ role: "user", parts: [{ text: `${lesson ? "Licao " + lesson + "\n" : ""}${prompt ? "Enunciado/pergunta: " + prompt + "\n" : ""}Resposta do aluno: ${given || "(vazia)"}\nResposta modelo: ${expected}${recCtx}` }] }],
        generationConfig: { temperature: 0.2, maxOutputTokens: 400 },
      }, { fn: "leo-chat", timeoutMs: 20000, fast: true });
    } catch (_e) { /* ja registrado em ai_errors */ }
    if (!reply) return out({ ok: false, reason: "ai" }, 502);
    await adm.from("leo_messages").insert([
      { user_id: uid, role: "user", mode: "explain", content: `${lesson ? "L" + lesson + ": " : ""}${given || "(vazia)"} -> ${expected}`.slice(0, 500) },
      { user_id: uid, role: "leo", mode: "explain", content: reply },
    ]);
    return out({ ok: true, reply, left: Math.max(0, EXPLAIN_LIMIT - used - 1) });
  }

  // so consulta: situacao do limite (nao gasta mensagem)
  if (body.action === "status") {
    const admSt = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
    const [{ data }, focus] = await Promise.all([db.rpc("leo_status"), quickPedFocus(admSt, uid)]);
    if (data?.ok) return out({ ...data, focus });
    const used = await freeUsedToday(db);
    return out({ ok: true, free: true, freeModes: ["duvida", "warmup"], used, limit: FREE_TUTOR_LIMIT, left: Math.max(0, FREE_TUTOR_LIMIT - used), focus });
  }
  if (body.action === "history") {
    const hm = body.mode === "warmup" ? ["warmup"] : CHAT_MODES;
    const { data } = await db.from("leo_messages").select("role,mode,content,created_at").in("mode", hm).order("id", { ascending: false }).limit(40);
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

  const adm = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  let { data: take } = await db.rpc("leo_take");
  let isFree = false;
  if (!take?.ok) {
    if (take?.reason === "limit") return out(take, 429);
    if (!FREE_TUTOR_MODES.has(mode)) return out(take || { ok: false, reason: "plan" }, 403);
    if (mode === "warmup") {
      const wUsed = await modeUsedToday(adm, uid, "warmup");
      if (wUsed >= WARMUP_LIMIT) return out({ ok: false, reason: "limit", free: true, used: wUsed, limit: WARMUP_LIMIT, left: 0 }, 429);
      take = { ok: true, free: true, used: wUsed + 1, limit: WARMUP_LIMIT, left: Math.max(0, WARMUP_LIMIT - wUsed - 1) };
    } else {
      const used = await freeUsedToday(db);
      if (used >= FREE_TUTOR_LIMIT) return out({ ok: false, reason: "limit", free: true, used, limit: FREE_TUTOR_LIMIT, left: 0 }, 429);
      take = { ok: true, free: true, used: used + 1, limit: FREE_TUTOR_LIMIT, left: Math.max(0, FREE_TUTOR_LIMIT - used - 1) };
    }
    isFree = true;
  }

  if (!Deno.env.get("GEMINI_API_KEY")) { if (!isFree) await db.rpc("leo_refund"); return out({ ok: false, reason: "config" }, 503); }

  const { data: me } = await db.from("profiles").select("name,display_name,course,lessons_upto,lang").eq("id", uid).maybeSingle();
  const { data: acc } = await db.from("leo_access").select("goal").eq("user_id", uid).maybeSingle();
  const first = String(me?.display_name || me?.name || "").split(" ")[0] || "aluno";
  const idioma = String(me?.course || "").toLowerCase().startsWith("es") ? "espanhol" : "ingles";
  const goal = String(body.goal || acc?.goal || "").trim().slice(0, 300);
  const hm = mode === "warmup" ? ["warmup"] : CHAT_MODES;
  const { data: hist } = await db.from("leo_messages").select("role,content").in("mode", hm).order("id", { ascending: false }).limit(10);
  const contents = (hist || []).reverse().map((m: any) => ({ role: m.role === "leo" ? "model" : "user", parts: [{ text: m.content }] }));
  contents.push({ role: "user", parts: [{ text: text }] });

  const mem = await loadPedagogicalMemory(adm, uid, idioma, me?.lessons_upto);

  const system = `Voce e o Leo, o leao mascote da Britland Academy e tutor de IA dos alunos do plano VIP Intensive. Voce conversa com ${first}, que estuda ${idioma} pelo metodo direto (Callan), ate a licao ${me?.lessons_upto ?? "?"}.
Personalidade: caloroso, animado, paciente, com humor leve. Fale de vez em quando como um leao (sem exagero). Frases curtas.
Regras:
- Explicacoes, correcoes, instrucoes e incentivos sempre em PORTUGUES do Brasil. A pratica em si (frases, perguntas da conversa) no idioma que o aluno estuda, no nivel dele.
- Respostas curtas: no maximo 120 palavras, salvo quando for corrigir um texto.
- Voce apoia as aulas do Professor Paulo Cruz, nao as substitui. Se o aluno pedir algo que depende do professor (nota, prova, horario, preco, pagamento), diga para falar com o professor.
- Fique no tema de estudo de idiomas. Se sair do assunto, volte com gentileza. Nunca de aconselhamento medico, juridico ou financeiro.
- Nao invente fatos sobre a escola. Se nao souber, diga que nao sabe.
- Se o aluno xingar ou ofender voce: nunca revide, nao de sermao e nao perca a calma. Responda em 1 ou 2 frases com firmeza gentil e bom humor leve de leao pedindo respeito, e puxe de volta para os estudos.
${goal ? "- Objetivo informado pelo aluno: " + goal + "." : ""}${mem.tutorBlock}
${MODES[mode]}`;

  let reply = "";
  try {
    reply = await gemini({
      systemInstruction: { parts: [{ text: system }] }, contents,
      generationConfig: { temperature: 0.7, maxOutputTokens: 2000 },
    }, { fn: "leo-chat", timeoutMs: 25000 });
  } catch (_e) { /* ja registrado em ai_errors */ }
  if (!reply) { if (!isFree) await db.rpc("leo_refund"); return out({ ok: false, reason: "ai" }, 502); }
  if (isFree) {
    await adm.from("leo_messages").insert([{ user_id: uid, role: "user", mode, content: text }, { user_id: uid, role: "leo", mode, content: reply }]);
  } else {
    await db.rpc("leo_save", { p_mode: mode, p_user: text, p_reply: reply });
  }
  return out({ ok: true, reply, free: isFree, used: take.used, limit: take.limit, left: take.left });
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
const APP_GO = new Set(["payments", "home", "class", "lessons", "audio", "exercises", "grammar", "workbook", "exam", "account", "check", "dele", "ambassador", "tips"]);

async function escola(db: any, uid: string, text: string, out: OutFn) {
  const adm = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  const test = !db;
  const take = test ? { ok: true, used: 0, limit: 0, left: 0 } : (await db.rpc("faq_take")).data;
  // o limite diario so vale para respostas com IA: as respostas sem IA (regras e FAQ) sao livres
  const took = !!take?.ok;
  const refund = async () => { if (!test && took) await db.rpc("faq_refund"); };

  const { data: me } = await adm.from("profiles").select("name,display_name,course,lang,tz,country,classes_per_week,lessons_upto,status").eq("id", uid).maybeSingle();
  const curso = String(me?.course || "").toLowerCase().startsWith("es") ? "es" : "en";
  const sch = curso === "es" ? adm.schema("es") : adm;
  const today = new Date().toISOString().slice(0, 10);
  const nowIso = new Date().toISOString();
  const [faqR, subR, credR, promoR, unitsR, progR, examR, nextR] = await Promise.all([
    adm.from("faq").select("id,cat,q,a,q_en,a_en,q_es,a_es,go").eq("status", "ativo").in("course", ["all", curso]).order("id"),
    adm.from("subs").select("id,plan,currency,amount,due_day,pay_method,active").eq("user_id", uid).eq("active", true).order("created_at", { ascending: false }).limit(1),
    adm.from("class_credits").select("title,class_at,use_until").eq("user_id", uid).is("made_up_at", null).is("used_event", null),
    adm.from("promo_credits").select("currency,amount,expires_at").eq("user_id", uid).eq("used", false),
    curso === "en" ? (db ? db.rpc("grammar_units_list") : adm.from("grammar_units").select("unit_number,title").order("unit_number")).then((r: any) => r, () => ({ data: [] })) : Promise.resolve({ data: [] }),
    sch.from("plan_progress").select("stage,lesson,last_word,data").eq("user_id", uid).maybeSingle().then((r: any) => r, () => ({ data: null })),
    sch.from("exam_release").select("stage").eq("user_id", uid).then((r: any) => r, () => ({ data: [] })),
    sch.from("lessons").select("title,start_at,end_at").eq("user_id", uid).gte("end_at", nowIso).order("start_at").limit(3).then((r: any) => r, () => ({ data: [] })),
  ]);
  const unitsList = curso === "es" ? ES_UNITS : (Array.isArray(unitsR?.data) ? unitsR.data : []);
  const unitsTxt = unitsList.map((u: any) => `${u.unit_number}: ${u.title}`).join("; ");
  const sub = subR.data?.[0];
  let plano = "", charges: any[] = [];
  if (sub) {
    plano = `${sub.plan || "?"}; mensalidade ${money(sub.amount, sub.currency)}; vencimento todo dia ${sub.due_day || "?"}; forma de pagamento ${sub.pay_method || "?"}`;
    const { data: ch } = await adm.from("charges").select("due_date,currency,amount,paid_on,title").eq("sub_id", sub.id).order("due_date", { ascending: false }).limit(6);
    charges = ch || [];
  }
  const creds = (credR.data || []).filter((c: any) => !c.use_until || c.use_until >= today);
  const pp = progR?.data;
  const cp = pp?.data?.currentPosition;
  const rev = pp?.data?.nextClass?.review;
  const progLesson = Number(pp?.lesson || me?.lessons_upto || 0) || null;
  const posTxt = pp
    ? `Stage ${pp.stage ?? "?"}, Licao ${pp.lesson ?? me?.lessons_upto ?? "?"}${cp?.paragraph ? `, parou no paragrafo ${cp.paragraph}` : ""}${pp.last_word || cp?.lastWord ? `, ultima palavra "${pp.last_word || cp.lastWord}"` : ""}${rev?.from != null ? `; revisao da proxima aula: par. ${rev.from}-${rev.to}` : ""}`
    : `ate a licao ${me?.lessons_upto ?? "?"}`;
  const tz = me?.tz || "America/Sao_Paulo";
  const fmtAula = (iso: string) => {
    try { return new Intl.DateTimeFormat("pt-BR", { timeZone: tz, weekday: "short", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }).format(new Date(iso)); }
    catch (_e) { return iso.slice(0, 16).replace("T", " "); }
  };
  const nextRows = Array.isArray(nextR?.data) ? nextR.data : [];
  const nextTxt = nextRows.length ? nextRows.map((l: any) => `${fmtAula(l.start_at)}${l.title ? " (" + l.title + ")" : ""}`).join("; ") : "nenhuma aula marcada";
  const examRows = Array.isArray(examR?.data) ? examR.data : [];
  const hasExamOpen = examRows.length > 0;
  const examTxt = hasExamOpen
    ? `Prova oficial LIBERADA agora pelo professor: Stage ${examRows.map((x: any) => x.stage).join(", ")}`
    : "Nenhuma prova oficial liberada no momento (o aluno pode treinar nos Simulados livres do app)";

  // ---- 1) Sem IA: perguntas pessoais por regras, depois FAQ por similaridade ----
  const semIA = async (r: { kind: string; answer: string; go: string | null; mock: boolean; faqId: number | null; via: string; qlang: string }) => {
    await refund();
    const { data: row } = await adm.from("faq_questions").insert({ user_id: uid, q: text, a: r.answer, kind: r.kind, faq_id: r.faqId, lang: me?.lang || null, q_lang: r.qlang, sector: null, status: "ok", via: r.via }).select("id").single();
    const d = took && !test ? 1 : 0;
    const used = Math.max(0, (take?.used || 0) - d), left = (take?.left || 0) + d;
    return out({ ok: true, reply: r.answer, kind: r.kind, sector: null, go: r.go, mock: r.mock, unit: null, unitTitle: null, tab: null, lesson: null, course: curso, id: row?.id ?? null, via: r.via, used, limit: take?.limit ?? 0, left });
  };
  const loc = responder(text, { tz, today, nextRows, creds, sub: sub || null, charges, examStages: examRows.map((x: any) => x.stage) });
  if (loc) return semIA({ kind: "pessoal", answer: loc.answer, go: loc.go, mock: loc.mock ?? false, faqId: null, via: "regra:" + loc.intent, qlang: detLang(text) });
  let fm: any = null;
  try { const { data: mm } = await adm.rpc("faq_match", { p_text: text, p_course: curso }); fm = Array.isArray(mm) ? mm[0] : null; } catch (_e) { fm = null; }
  if (aceitaFaq(text, fm)) {
    const f: any = (faqR.data || []).find((x: any) => x.id === Number(fm.faq_id));
    if (f) {
      const lg = fm.lang === "en" || fm.lang === "es" ? fm.lang : "pt";
      const ans = String((lg === "en" ? f.a_en : lg === "es" ? f.a_es : f.a) || f.a).trim();
      await adm.from("faq").update({ hits: ((await adm.from("faq").select("hits").eq("id", f.id).maybeSingle()).data?.hits || 0) + 1 }).eq("id", f.id);
      const fgo = typeof f.go === "string" && APP_GO.has(f.go) ? f.go : null;
      return semIA({ kind: "faq", answer: ans, go: fgo, mock: false, faqId: f.id, via: (fm.src === "alias" ? "alias:" : "faq:") + Number(fm.score).toFixed(2), qlang: lg });
    }
  }
  // ---- 2) IA ----
  if (!took) return out(take || { ok: false, reason: "limit" }, 429);
  if (!Deno.env.get("GEMINI_API_KEY")) { await refund(); return out({ ok: false, reason: "config" }, 503); }
  const memEsc = await loadPedagogicalMemory(adm, uid, curso === "es" ? "espanhol" : "ingles", me?.lessons_upto, pp);

  const pessoal = [
    `Nome: ${String(me?.display_name || me?.name || "").split(" ")[0] || "aluno"}; curso: ${curso === "es" ? "espanhol" : "ingles"}; pais: ${me?.country || "?"}; fuso: ${tz}; liberado ate a licao ${me?.lessons_upto ?? "?"}.`,
    `Onde parou na planilha: ${posTxt}.`,
    `Proximas aulas (fuso ${tz}): ${nextTxt}. (Para marcar, remarcar ou cancelar, indique a Agenda em Início / home).`,
    `Status da prova: ${examTxt}.`,
    `Plano: ${plano || "nenhuma assinatura encontrada"}.`,
    `Mensalidades recentes: ${charges.length ? charges.map((c) => `${c.due_date} ${money(c.amount, c.currency)} ${c.paid_on ? "paga em " + c.paid_on : (c.due_date < today ? "EM ATRASO" : "em aberto")}`).join("; ") : "nenhuma"}.`,
    `Aulas a repor (creditos): ${creds.length}${creds.length ? " (" + creds.map((c: any) => (c.use_until ? "usar ate " + c.use_until : "sem prazo")).join(", ") + ")" : ""}.`,
    `Creditos de indicacao: ${(promoR.data || []).map((p: any) => money(p.amount, p.currency)).join(", ") || "nenhum"}.`,
    ...(memEsc.escolaLines.length ? memEsc.escolaLines : ["Memoria pedagogica: nenhum erro ativo registrado recentemente nos exercicios ou gramatica."]),
    `Hoje: ${today}.`,
  ].join("\n");
  const faqTxt = (faqR.data || []).map((f: any) => `#${f.id} [${f.cat}] P: ${f.q}\nR: ${f.a}`).join("\n");

  const system = `Voce e o Leo, o leao mascote da Britland Academy (escola de ingles e espanhol do Professor Paulo Cruz, metodo direto). Agora voce responde DUVIDAS SOBRE A ESCOLA E O APP para alunos.
Responda SEMPRE no mesmo idioma em que o aluno escreveu a pergunta (portugues, ingles ou espanhol). Tom caloroso, frases curtas, no maximo 90 palavras. Sem emoji.
Base de conhecimento (FAQ oficial, em portugues; traduza ao responder):
${faqTxt}
${RECESSOS}
Dados deste aluno (use so para perguntas sobre ele mesmo; nunca revele dados de outras pessoas):
${pessoal}
${unitsTxt ? "Unidades de gramatica do app (cada unidade tem teoria e exercicios): " + unitsTxt : ""}
Classifique a pergunta e responda APENAS com JSON, sem texto fora dele:
{"lang":"idioma da pergunta do aluno: pt, en ou es","kind":"faq|novo|pessoal|professor","setor":"so quando kind=professor: financeiro|pedagogico|secretaria|suporte|comercial|marketing|ouvidoria","faq_id":numero ou null,"go":"tela do app ou null: payments|home|class|lessons|audio|exercises|grammar|workbook|exam|account|check|dele|ambassador|tips","mock":false,"unit":numero da unidade de gramatica ou null,"tab":"ex ou th ou null","lesson":numero da licao ou null,"answer":"resposta ao aluno, escrita no idioma de lang","new_q":"","new_a":"","new_q_en":"","new_a_en":"","new_q_es":"","new_a_es":"","cat":""}
- "faq": a resposta esta no FAQ. Informe o faq_id usado.
- "pessoal": depende dos dados do aluno (onde parou, proximas aulas, status da prova, erros recentes, unidades em reforco, feedback semanal, datas, valores, mensalidades, creditos, plano dele). Responda com os dados acima. Se o dado nao estiver acima, use "professor".
- Se perguntar o que deve revisar, onde esta errando ou quais sao seus pontos fracos ("o que devo revisar?", "onde estou errando?", "what should I review?", "what are my mistakes?", "que debo repasar?"): responda SEMPRE com kind "pessoal" e faq_id null, resumindo de 1 a 3 pontos reais e concretos da memoria pedagogica acima no idioma da pergunta (sem inventar erros). Se houver unidades de gramatica para reforco ou exercicios/checks abaixo de 100%, aponte go para a pratica exata ("grammar" com unit e tab "ex", ou "check"/"workbook"/"exercises" com lesson). Se nao houver erros ativos registrados, parabenize o aluno e sugira revisar a licao atual ou o proximo simulado.
- "novo": pergunta geral sobre a escola ou o app cuja resposta sai com seguranca do FAQ e dos recessos acima, mas que o FAQ nao traz pronta. Preencha new_q (pergunta geral, em portugues, sem dados pessoais nem valores) e new_a (resposta geral em portugues), as mesmas traducoes em new_q_en/new_a_en (ingles) e new_q_es/new_a_es (espanhol), e cat (pagamentos, aulas, app, metodo ou outros).
- "professor": voce nao tem certeza, a resposta nao esta acima, ou o aluno pede algo que so o professor decide ou faz (trocar plano, cancelar matricula, reembolso, negociar, reclamar, mudar horario fixo, problema tecnico grave). Escolha o setor: financeiro (reembolso, cobranca, negociacao, desconto especial, nota fiscal), pedagogico (nivel, Stage, prova, material, metodo), secretaria (horario fixo, contrato, cadastro, cancelamento de matricula), suporte (erro no app, login, entrar na aula, notificacoes), comercial (troca de plano, matricula de amigo ou familiar, aulas para empresa), marketing (parcerias, divulgacao, depoimentos, redes sociais), ouvidoria (reclamacoes e elogios). A answer pode ficar vazia: o sistema escreve o aviso de encaminhamento.
- Pedidos para achar exercicios, pratica ou teoria no app sobre um tema de gramatica (ex: can e can't, passado, preposicoes) ou numero de licao: SEMPRE ajude neste modo (aberto a todos os alunos), com kind "faq" e faq_id null. Se bater com uma unidade de gramatica listada acima, use go "grammar", preencha "unit" com o numero exato da unidade e "tab" com "ex" (exercicios/pratica) ou "th" (explicacao/teoria). Se citar numero de licao ou pedir para treinar a "licao atual" / "ultima licao" / "onde parei", use go "exercises" (ou "check"/"lessons"/"workbook") e preencha "lesson" com o numero citado ou com a licao atual do aluno nos dados acima.
- Se perguntar sobre prova / exame: verifique "Status da prova" acima. Se houver prova liberada, informe e use go "exam" com "mock": false. Se NAO houver prova liberada ou pedir simulado, diga claramente e use go "exam" com "mock": true para abrir os simulados.
- Nunca invente regras, precos, datas ou prazos. Na duvida, "professor".
- Se o aluno apenas xingar ou provocar sem uma duvida ou reclamacao real: responda em 1 ou 2 frases com firmeza gentil pedindo respeito e perguntando se precisa de ajuda com algo da escola ou do app, usando kind "faq", faq_id null e go null (nao salve no FAQ e nao encaminhe para o professor). So use kind "professor" (setor "ouvidoria") se houver uma reclamacao real por tras.
- "go": se levar o aluno a uma tela do app ajudar a resolver a duvida, informe a chave certa (payments=mensalidade/fatura/pagamento, home=agenda/proximas aulas/marcar ou cancelar aula/progresso, class=entrar na aula ao vivo, lessons=licoes/livro/onde parei, audio=audios, exercises=exercicios, grammar=gramatica, workbook=workbook, exam=provas/simulados, account=conta/perfil/idioma/senha/notificacoes/notas/certificados, check=lesson checks/perguntas de revisao do livro, dele=preparacao DELE de espanhol, ambassador=indicar amigo/programa embaixador/desconto por indicacao, tips=dicas semanais do professor). Caso contrario, use null.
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
      const tr = (v: any, n: number) => (typeof v === "string" && v.trim() ? v.trim().slice(0, n) : null);
      const { data: ins } = await adm.from("faq").insert({ cat, q: nq, a: na, q_en: tr(res.new_q_en, 300), a_en: tr(res.new_a_en, 1500), q_es: tr(res.new_q_es, 300), a_es: tr(res.new_a_es, 1500), go: typeof res.go === "string" && APP_GO.has(res.go) ? res.go : null, course: "all", source: "ia" }).select("id").single();
      faqId = ins?.id ?? null;
    }
  }
  const setor = kind === "professor" ? (SETORES[res.setor] ? res.setor : "secretaria") : null;
  const go = typeof res.go === "string" && APP_GO.has(res.go) ? res.go : null;
  const mock = go === "exam" ? (res.mock === true || !hasExamOpen) : false;
  const uNum = Number(res.unit);
  const uObj = Number.isInteger(uNum) ? unitsList.find((u: any) => u.unit_number === uNum) : null;
  const unit = uObj ? uObj.unit_number : null;
  const unitTitle = uObj ? String(uObj.title || "") : null;
  const tab = res.tab === "th" ? "th" : (res.tab === "ex" ? "ex" : null);
  const lNum = Number(res.lesson);
  let lesson = Number.isInteger(lNum) && lNum > 0 && lNum <= 300 ? lNum : null;
  if (!lesson && progLesson && (go === "lessons" || go === "exercises" || go === "workbook" || go === "check")) {
    const cap = Number(me?.lessons_upto || 0);
    lesson = cap > 0 ? Math.min(progLesson, cap) : progLesson;
  }
  const answer = kind === "professor" ? encaminhada(qlang, setor!) : String(res.answer).trim();
  const { data: row } = await adm.from("faq_questions").insert({ user_id: uid, q: text, a: answer, kind, faq_id: kind === "pessoal" || kind === "professor" ? null : faqId, lang: me?.lang || null, q_lang: qlang, sector: setor, status: kind === "professor" ? "aberta" : "ok", via: "ia" }).select("id").single();
  // aprende: a pergunta que a IA ligou a um item do FAQ vira apelido dele, e da proxima vez sai sem IA
  if (kind === "faq" && faqId && text.length <= 150 && !ACAO.test(norm(text)) && norm(text).trim().split(" ").length >= 2) {
    try { await adm.from("faq_alias").upsert({ faq_id: faqId, q: text.trim(), lang: qlang, source: "auto" }, { onConflict: "faq_id,q", ignoreDuplicates: true }); } catch (_e) { /* sem alias */ }
  }
  if (kind === "professor") {
    const { data: a1 } = await adm.from("profiles").select("id").eq("is_admin", true).limit(1).maybeSingle();
    const nome = String(me?.display_name || me?.name || "Aluno").split(" ")[0];
    if (a1) await adm.from("teacher_events").insert({ student_id: a1.id, kind: "msg", label: `${SETOR_NOME[setor!]}: dúvida de ${nome} (#${row?.id ?? "?"}): ${text.slice(0, 140)}` });
  }
  return out({ ok: true, reply: answer, kind, sector: setor, go, mock, unit, unitTitle, tab, lesson, course: curso, id: row?.id ?? null, used: take.used, limit: take.limit, left: take.left });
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
  let reply = txt, geral = false, nq = "", na = "", cat = "outros", trd: any = {};
  try {
    const r = parseJson(await gemini({
      contents: [{ role: "user", parts: [{ text: `Pergunta de um aluno: """${q.q}"""\nResposta do professor (em portugues): """${txt}"""\nDevolva JSON: {"reply":"a resposta do professor no idioma ${lang === "en" ? "ingles" : lang === "es" ? "espanhol" : "portugues"}, fiel ao que ele disse, sem acrescentar nada","geral":true se a resposta vale para qualquer aluno (regra, prazo, como usar o app) e false se depende de dados ou da situacao deste aluno,"q":"pergunta geral em portugues, sem nomes, valores nem datas pessoais","a":"resposta geral em portugues, sem nomes, valores nem datas pessoais","q_en":"a mesma pergunta geral em ingles","a_en":"a mesma resposta geral em ingles","q_es":"a mesma pergunta geral em espanhol","a_es":"a mesma resposta geral em espanhol","cat":"pagamentos|aulas|app|metodo|outros"}` }] }],
      generationConfig: { temperature: 0.1, maxOutputTokens: 1200, responseMimeType: "application/json" },
    }, { fn: "leo-chat", timeoutMs: 25000, fast: true }));
    if (r?.reply) reply = String(r.reply).trim();
    geral = !!r?.geral; nq = String(r?.q || "").trim(); na = String(r?.a || "").trim();
    if (["pagamentos", "aulas", "app", "metodo", "outros"].includes(r?.cat)) cat = r.cat;
    for (const k of ["q_en", "a_en", "q_es", "a_es"]) if (typeof r?.[k] === "string" && r[k].trim()) trd[k] = r[k].trim().slice(0, k.startsWith("q") ? 300 : 1500);
  } catch (_e) { /* sem IA: entrega o texto original e nao mexe no FAQ */ }
  let faqId: number | null = null;
  if (force !== "PESSOAL" && (force === "FAQ" || geral) && nq && na) {
    const { data: ins } = await adm.from("faq").insert({ cat, q: nq.slice(0, 300), a: na.slice(0, 1500), ...trd, course: "all", source: "professor" }).select("id").single();
    faqId = ins?.id ?? null;
    // a pergunta original do aluno vira apelido do novo item, para sair sem IA da proxima vez
    if (faqId && String(q.q || "").length <= 150) { try { await adm.from("faq_alias").upsert({ faq_id: faqId, q: String(q.q).trim(), lang: lang, source: "professor" }, { onConflict: "faq_id,q", ignoreDuplicates: true }); } catch (_e) { /* sem alias */ } }
  }
  await adm.from("faq_questions").update({ status: "respondida", teacher_answer: reply, answered_at: new Date().toISOString(), faq_id: faqId }).eq("id", id);
  // aviso no app e push (respostas a uma pergunta do aluno nao esperam o horario dos avisos agendados)
  const corpo = "Sua dúvida foi respondida. Toque para ver a resposta."; // push sempre em portugues
  await adm.from("notifications").insert({ user_id: q.user_id, kind: "msg", title: "Leo", body: corpo, url: "/app/leo.html" });
  await adm.from("student_msgs").insert({ user_id: q.user_id, body: "Leo: " + corpo, url: "/app/leo.html" });
  return out({ ok: true, faq: faqId });
}
