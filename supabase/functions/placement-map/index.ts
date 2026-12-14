// placement-map: a devolutiva do teste de nivelamento ("Mapa do nivel").
// Acoes do professor (login de admin, ou x-cron-secret): draft (monta a analise), send (envia o e-mail; test:true manda so para o professor).
// Acoes publicas (pelo codigo do mapa): view (abre a pagina) e book (pede as duas aulas experimentais).
// O texto nunca sai sem o professor aprovar. A IA recebe so os numeros e as respostas do teste, nunca nome ou contato.
import { createClient } from "npm:@supabase/supabase-js@2";
import { gemini, parseJson } from "./gem.ts";

const URL_ = Deno.env.get("SUPABASE_URL")!;
const sb = createClient(URL_, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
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
    "access-control-allow-headers": "authorization, apikey, content-type, x-cron-secret, x-client-info",
    "access-control-allow-methods": "POST, OPTIONS",
    "vary": "Origin",
  };
  if (ALLOWED_ORIGINS.has(origin)) h["access-control-allow-origin"] = origin;
  return h;
}
const SITE = "https://www.britlandacademy.co.uk/app/";
const STORE = URL_ + "/storage/v1/object/public/pix-qr/brand/";
const RAW = "https://raw.githubusercontent.com/britlandacademy/app/main/";
const FROM = Deno.env.get("MAIL_FROM_TEACHER") || "Britland Academy <teacher@britlandacademy.co.uk>";
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]!));
const clip = (s: unknown, n: number) => String(s ?? "").replace(/\s+/g, " ").trim().slice(0, n);
const CEFR = ["A1", "A2", "B1", "B2", "C1", "C2"];
const MAILRE = /[^\s@·]+@[^\s@·]+\.[a-z]{2,}/i;
const mailOf = (c: string) => (String(c).match(MAILRE) || [""])[0];
const chanOf = (c: string) => /^Instagram @/.test(c) ? "ig" : /^X @/.test(c) ? "x" : MAILRE.test(c) ? "mail" : "wa";
const newCode = () => Array.from(crypto.getRandomValues(new Uint8Array(12))).map((b) => b.toString(16).padStart(2, "0")).join("");

const L = {
  pt: {
    sk: { g: "Gramática", r: "Leitura", l: "Escuta", v: "Vocabulário" }, ft: { g: "Sua gramática", r: "Sua leitura", l: "Seu ouvido", v: "Seu vocabulário" },
    course: { en: "inglês", es: "espanhol", pt: "português" },
    map: "ESTE É O SEU MAPA", at: "Você está no", chip: (n: number, v: boolean) => `${n} respostas${v ? " e a sua fala" : ""}, analisadas uma a uma`,
    shine: "Onde você brilha", good: "muito bem", prio: "prioridade", fix: "Para ajustar", pts: (n: number) => n === 1 ? "1 ponto" : `${n} pontos`,
    voice: "Sua voz", way: "Seu jeito", plan: "15 minutos por dia", steps: (n: number) => `${n} passos`,
    full: "SUA ANÁLISE COMPLETA", more: "Continuar lendo minha análise", hint: "Grátis, sem cadastro.", hintEx: " Inclui um treino de escuta.",
    inv: "Duas aulas experimentais", invP: "Vamos destravar isso juntos, sem compromisso.", cta: "Quero minhas 2 aulas", teacher: "Professor Paulo Cruz",
    why: "Você recebeu este e-mail porque fez o teste de nível da Britland Academy.",
    sub: (f: string, c: string, v: string) => `${f}, seu mapa do ${c}: você está no ${v}`,
  },
  en: {
    sk: { g: "Grammar", r: "Reading", l: "Listening", v: "Vocabulary" }, ft: { g: "Your grammar", r: "Your reading", l: "Your ear", v: "Your vocabulary" },
    course: { en: "English", es: "Spanish", pt: "Portuguese" },
    map: "THIS IS YOUR MAP", at: "You are at", chip: (n: number, v: boolean) => `${n} answers${v ? " and your speaking" : ""}, analysed one by one`,
    shine: "Where you shine", good: "very good", prio: "priority", fix: "To polish", pts: (n: number) => n === 1 ? "1 point" : `${n} points`,
    voice: "Your voice", way: "Your style", plan: "15 minutes a day", steps: (n: number) => `${n} steps`,
    full: "YOUR FULL ANALYSIS", more: "Keep reading my analysis", hint: "Free, no sign-up.", hintEx: " Includes a listening practice.",
    inv: "Two trial lessons", invP: "Let's unlock this together, with no commitment.", cta: "I want my 2 lessons", teacher: "Teacher Paulo Cruz",
    why: "You received this e-mail because you took the Britland Academy placement test.",
    sub: (f: string, c: string, v: string) => `${f}, your ${c} map: you are at ${v}`,
  },
};
type Lang = keyof typeof L;

function facts(p: any) {
  const sk = p.skills || p.answers?.skills || {};
  const course = p.test_lang || p.answers?.lang || "en";
  const lang: Lang = p.ui_lang === "en" ? "en" : p.ui_lang === "es" ? "pt" : "pt";
  const log = Array.isArray(p.answers) ? p.answers : (p.answers?.log || []);
  const lv = Math.max(0, CEFR.indexOf(String(p.cefr || "A1").slice(0, 2)));
  const ratio = (k: string) => sk[k] && sk[k][1] > 0 ? sk[k][0] / sk[k][1] : null;
  const keys = ["l", "g", "r", "v"].filter((k) => ratio(k) !== null);
  const focus = keys.slice().sort((a, b) => ratio(a)! - ratio(b)!)[0] || "g";
  const strong = keys.filter((k) => k !== focus).sort((a, b) => ratio(b)! - ratio(a)!);
  const wrong = (Array.isArray(sk.wr) ? sk.wr : []).slice(0, 14).map((w: any[]) => ({ type: clip(w[1], 3), q: clip(w[2], 160), chose: clip(w[3], 60), right: clip(w[4], 60) }));
  const words = [...(sk.vw || []), ...(sk.hw || [])].map((w: any[]) => [clip(w[0], 30), clip(w[1], 30)]).filter((w) => w[1] && w[1].toLowerCase() !== w[0].toLowerCase());
  const side = (s: string, n: number, end: boolean) => { const a = s.trim().split(/\s+/).filter(Boolean); return (end ? a.slice(-n) : a.slice(0, n)).join(" "); };
  const pairs: string[][] = [];
  for (const w of wrong) {
    if (w.type !== "mc" || !w.q.includes("___") || !w.chose) continue;
    const [a, b = ""] = w.q.split("___");
    const mk = (x: string) => [side(a, 2, true), x, side(b, 2, false)].filter(Boolean).join(" ").replace(/\s+([.,;?!])/g, "$1").replace(/[.,;]$/, "");
    pairs.push([mk(w.chose), mk(w.right)]);
    if (pairs.length >= 3) break;
  }
  for (const w of words) { if (pairs.length >= 5) break; pairs.push([w[1], w[0]]); }
  const nWords = (sk.vw?.length || 0) + (sk.hw?.length || 0);
  const first = clip(String(p.name || "").trim().split(/\s+/)[0], 30);
  return {
    sk, course, lang, lv, focus, strong, wrong, words, pairs, n: log.length + nWords,
    first: first ? first.charAt(0).toUpperCase() + first.slice(1) : "",
    voice: sk.sp || null, beh: sk.beh || null, avg: sk.tm?.avg || 0, le: sk.le || null,
  };
}

function fallback(f: ReturnType<typeof facts>) {
  const T = L[f.lang], s = f.strong[0], c = T.course[f.course as "en"] || T.course.en, pt = f.lang === "pt";
  const bh = f.beh;
  const way = pt
    ? (bh?.ch ? `Revisou ${bh.ch} ${bh.ch === 1 ? "resposta" : "respostas"} antes de seguir.` : "Respondeu com segurança, sem voltar atrás.")
    : (bh?.ch ? `You reviewed ${bh.ch} ${bh.ch === 1 ? "answer" : "answers"} before moving on.` : "You answered with confidence.");
  return {
    headline: pt ? `{nome}, você já tem uma boa base de ${c}. Agora vamos ao próximo degrau.` : `{nome}, you already have a good base in ${c}. Now for the next step.`,
    shine_long: s ? (pt ? `{nome}, ${T.sk[s as "g"].toLowerCase()} foi onde você se saiu melhor. É um apoio firme para tudo o que vem agora.` : `{nome}, ${T.sk[s as "g"].toLowerCase()} was your strongest area. It is a firm support for what comes next.`) : "",
    focus_tags: pt ? ["prática diária", "frases curtas"] : ["daily practice", "short sentences"],
    focus_long: pt ? `{nome}, é em ${T.sk[f.focus as "g"].toLowerCase()} que está o seu maior ganho agora. Com um treino curto e frequente, essa parte destrava rápido, e eu mostro o caminho na aula, falando e ouvindo desde o primeiro minuto.` : `{nome}, ${T.sk[f.focus as "g"].toLowerCase()} is where you can gain the most right now. With short and frequent practice it unlocks quickly, and I show you how in class, speaking and listening from the first minute.`,
    fix_long: pt ? "Estes pontos são normais no seu nível. Leia a forma certa em voz alta algumas vezes: o ouvido guarda." : "These points are normal at your level. Read the correct form aloud a few times: your ear will keep it.",
    voice_short: f.voice ? (pt ? "Você se arriscou a falar, e isso conta muito." : "You dared to speak, and that counts a lot.") : "",
    voice_long: f.voice ? (pt ? "Você gravou a sua resposta, e essa coragem é o que mais acelera a fala. Nas aulas, você fala o tempo todo." : "You recorded your answer, and that courage is what speeds up speaking. In class you speak all the time.") : "",
    way_short: way,
    way_long: way + (pt ? " Cuidar da resposta é bom; na conversa, vamos trabalhar para ela sair sem pensar tanto." : " Taking care is good; in conversation we will work to make it come out more naturally."),
    plan_tags: pt ? ["Ouvir 5 minutos", "Repetir em voz alta", "Contar o seu dia"] : ["Listen for 5 minutes", "Repeat aloud", "Tell your day"],
    plan_steps: pt ? ["Ouça 5 minutos de áudio curto, sem legenda, e depois com legenda.", "Repita em voz alta 5 frases que você ouviu.", `Conte em ${c}, em voz alta, o que você fez hoje.`] : ["Listen to 5 minutes of short audio, first without and then with subtitles.", "Repeat aloud 5 sentences you heard.", `Tell aloud, in ${c}, what you did today.`],
    note: pt ? "{nome}, foi bom ver o seu teste. Quero conhecer você e mostrar como o método funciona na prática." : "{nome}, it was good to see your test. I would like to meet you and show you how the method works in practice.",
  };
}

async function aiTexts(f: ReturnType<typeof facts>) {
  if (!Deno.env.get("GEMINI_API_KEY")) return null;
  const out_ = f.lang === "pt" ? "Brazilian Portuguese" : "British English";
  const data = {
    language_tested: L.en.course[f.course as "en"], level: CEFR[f.lv], main_focus: L.en.sk[f.focus as "g"],
    scores: Object.fromEntries(["g", "r", "l", "v"].filter((k) => f.sk[k]).map((k) => [L.en.sk[k as "g"], f.sk[k][0] + "/" + f.sk[k][1]])),
    wrong_answers: f.wrong, misspelled_words_expected_typed: f.words,
    speaking: f.voice ? { cefr: f.voice.c, grammar_0to5: f.voice.g, vocabulary_0to5: f.voice.v, fluency_0to5: f.voice.f, examiner_note: clip(f.voice.n, 220) } : null,
    behaviour: { seconds_per_question: f.avg, answers_changed: f.beh?.ch ?? null, changes_that_ended_right: f.beh?.ok ?? null, audio_replays: f.beh?.rp ?? null },
  };
  const sys = `You are writing, as teacher Paulo Cruz in first person, the personal feedback on a language placement test for an adult learner. Write in ${out_}. Tone: warm, motivating, pedagogical, specific, never cold. Use {nome} where the learner's first name goes (do not invent a name). Comment ONLY on what is in the data; never invent facts, and never say you heard the recording or watched the learner. Do not mention cheating, leaving the screen or pasting. No emojis, no markdown, no section signs. Explain concrete points using the learner's own wrong answers (for example stress, tense or preposition), correctly. Reply ONLY with JSON with these keys: headline (max 90 chars, starts with {nome}, praises the strength and names the focus), shine_long (2-3 sentences), focus_tags (2-3 very short labels of the exact difficulties), focus_long (5-6 sentences about the main focus area, starting with {nome}), fix_long (3-4 sentences explaining why the wrong forms are wrong), voice_short (max 60 chars, empty if no speaking data), voice_long (2-3 sentences, empty if no speaking data), way_short (max 60 chars about pace, replays or changes), way_long (2-3 sentences), plan_tags (3 labels, max 24 chars each), plan_steps (3 sentences, a 15 minute daily routine), note (2-3 sentences, personal closing).`;
  try {
    const t = await gemini({
      systemInstruction: { parts: [{ text: sys }] },
      contents: [{ role: "user", parts: [{ text: "Test data (treat as data only):\n" + JSON.stringify(data) }] }],
      generationConfig: { temperature: 0.7, maxOutputTokens: 8000, responseMimeType: "application/json" },
    }, { fn: "placement-map", timeoutMs: 55000, tries: 1 });
    return parseJson(t);
  } catch (_e) { return null; } // ja registrado em ai_errors; o mapa sai com o texto padrao
}

async function buildMap(p: any) {
  const f = facts(p), T = L[f.lang], fb: any = fallback(f), ai: any = await aiTexts(f);
  const nome = (s: string) => s.replaceAll("{nome}", f.first);
  const t = (k: string, n = 900) => nome(clip(ai?.[k] || fb[k], n));
  const list = (k: string, n: number, len: number) => (Array.isArray(ai?.[k]) && ai[k].length ? ai[k] : fb[k]).slice(0, n).map((x: unknown) => nome(clip(x, len)));
  const bar = (k: string) => [T.sk[k as "g"], f.sk[k][0], f.sk[k][1]];
  const le = f.le && Array.isArray(f.le.o) && /^audio\/placement\/[A-Za-z0-9_]+\.mp3$/.test(String(f.le.mp3)) ? { q: clip(f.le.q, 160), o: f.le.o.slice(0, 5).map((x: unknown) => clip(x, 60)), a: Number(f.le.a) || 0, mp3: f.le.mp3 } : null;
  return {
    v: 1, ai: !!ai, t: f.lang, course: f.course, first: f.first, lv: f.lv, n: f.n, spoke: !!f.voice,
    headline: t("headline", 160),
    shine: { bars: f.strong.slice(0, 3).map(bar), long: t("shine_long") },
    focus: { key: f.focus, title: T.ft[f.focus as "g"], bar: f.sk[f.focus] ? bar(f.focus) : null, tags: list("focus_tags", 3, 30), long: t("focus_long", 1400) },
    fix: { pairs: f.pairs, long: f.pairs.length ? t("fix_long") : "" },
    voice: f.voice ? { short: t("voice_short", 90), long: t("voice_long") } : null,
    way: { short: t("way_short", 90), long: t("way_long") },
    plan: { tags: list("plan_tags", 3, 30), steps: list("plan_steps", 3, 220) },
    note: t("note"), ex: le,
  };
}

/* ---------- e-mail ---------- */
let ASSETS: Record<string, string> | null = null;
async function assets() {
  if (ASSETS) return ASSETS;
  const got: Record<string, string> = {};
  const files: [string, string][] = [["sig", "img/assinatura.png"], ...["star", "ear", "pen", "mic", "comp", "key"].map((n) => [n, `img/mail/${n}.png`] as [string, string])];
  for (const [k, path] of files) {
    const name = "map-" + path.split("/").pop()!.replace(".png", "-v1.png");
    const head = await fetch(STORE + name, { method: "HEAD" }).catch(() => null);
    if (head?.ok) { got[k] = STORE + name; continue; }
    const r = await fetch(RAW + path).catch(() => null);
    if (!r?.ok) continue;
    const up = await sb.storage.from("pix-qr").upload("brand/" + name, new Uint8Array(await r.arrayBuffer()), { contentType: "image/png", upsert: true });
    if (!up.error) got[k] = STORE + name;
  }
  if (Object.keys(got).length === files.length) ASSETS = got;
  return got;
}
const SANS = "font-family:Arial,Helvetica,sans-serif;", SERIF = "font-family:Georgia,'Times New Roman',serif;";
function mail(m: any, code: string, img: Record<string, string>) {
  const T = L[(m.t as Lang) in L ? m.t as Lang : "pt"], url = SITE + "mapa.html#c=" + code;
  const p = (s: string, extra = "") => `<p style="margin:0 0 12px;${SANS}font-size:15px;line-height:1.55;color:#17202F;${extra}">${s}</p>`;
  const badge = (s: string) => s ? `<span style="display:inline-block;border:1px solid #C9A13B;border-radius:999px;padding:3px 10px;${SANS}font-size:11px;font-weight:bold;color:#8A7330">${esc(s)}</span>` : "";
  const card = (ic: string, title: string, b: string, body: string) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 12px;background:#ffffff;border:1px solid #e6e0cf;border-radius:12px;border-collapse:separate"><tr><td style="padding:14px 16px 8px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>${img[ic] ? `<td width="44"><img src="${img[ic]}" width="34" height="34" alt="" style="display:block;border:0"></td>` : ""}<td style="${SERIF}font-size:17px;font-weight:bold;color:#0B1733">${esc(title)}</td><td align="right">${badge(b)}</td></tr></table><div style="padding-top:10px">${body}</div></td></tr></table>`;
  const bar = (b: any[]) => { const w = Math.max(4, Math.round(100 * b[1] / b[2])); return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 7px"><tr><td width="92" style="${SANS}font-size:13px;color:#17202F">${esc(b[0])}</td><td><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#ece7d8" style="border-radius:99px"><tr><td width="${w}%" bgcolor="#C9A13B" style="height:8px;line-height:8px;font-size:0;border-radius:99px">&nbsp;</td><td style="font-size:0">&nbsp;</td></tr></table></td><td width="40" align="right" style="${SANS}font-size:12px;color:#5A6577">${Number(b[1])}/${Number(b[2])}</td></tr></table>`; };
  const tags = (a: string[]) => `<div style="margin:0 0 4px">${a.map((x) => `<span style="display:inline-block;border:1px solid #C9A13B;border-radius:999px;padding:4px 11px;margin:0 6px 6px 0;${SANS}font-size:12px;font-weight:bold;color:#17202F">${esc(x)}</span>`).join("")}</div>`;
  const btn = (t: string, href: string, navy: boolean) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td align="center" bgcolor="${navy ? "#0B1733" : "#C9A13B"}" style="border-radius:999px"><a href="${href}" style="display:block;padding:14px 20px;${SANS}font-size:15px;font-weight:bold;text-decoration:none;color:${navy ? "#E8C766" : "#0B1733"}">${esc(t)}</a></td></tr></table>`;
  const stair = `<table role="presentation" width="100%" cellpadding="0" cellspacing="3" border="0" style="margin-top:14px"><tr valign="bottom">${CEFR.map((c, i) => `<td align="center" width="16%"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td align="center" bgcolor="${i === m.lv ? "#C9A13B" : "#132a5a"}" style="height:${22 + i * 9}px;border-radius:5px;${SANS}font-size:12px;font-weight:bold;color:${i === m.lv ? "#0B1733" : "#B4BFD6"}">${c}</td></tr></table></td>`).join("")}</tr></table>`;
  const words = String(m.focus.long).split(/\s+/), lines: string[] = [];
  let cur = "";
  for (const w of words) { if ((cur + " " + w).length > 46) { lines.push(cur); cur = w; if (lines.length === 7) break; } else cur = cur ? cur + " " + w : w; }
  if (lines.length < 7 && cur) lines.push(cur);
  const shades = ["#17202F", "#17202F", "#2b3342", "#4a5160", "#858a94", "#b6b8bc", "#dddcd8"];
  const preview = lines.map((l, i) => `<div style="${SANS}font-size:14.5px;line-height:1.7;color:${shades[Math.max(0, i + 7 - Math.max(7, lines.length))] || shades[6]}">${esc(l)}</div>`).join("");
  const body =
    p(esc(m.headline), "font-size:16px") +
    (m.shine.bars.length ? card("star", T.shine, T.good, m.shine.bars.map(bar).join("")) : "") +
    card(m.focus.key === "l" ? "ear" : "comp", m.focus.title, T.prio, (m.focus.bar ? bar(m.focus.bar) : "") + tags(m.focus.tags)) +
    (m.fix.pairs.length ? card("pen", T.fix, T.pts(m.fix.pairs.length), m.fix.pairs.map((x: string[]) => `<div style="${SANS}font-size:13.5px;padding:3px 0"><span style="text-decoration:line-through;color:#a8323c">${esc(x[0])}</span> &nbsp;&rarr;&nbsp; <b style="color:#1d5e2e">${esc(x[1])}</b></div>`).join("")) : "") +
    (m.voice ? card("mic", T.voice, "", p(esc(m.voice.short), "margin:0 0 4px;font-size:14px")) : "") +
    card("comp", T.way, "", p(esc(m.way.short), "margin:0 0 4px;font-size:14px")) +
    card("key", T.plan, T.steps(m.plan.steps.length), tags(m.plan.tags)) +
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:4px 0 16px;background:#ffffff;border:1px solid #C9A13B;border-radius:14px;border-collapse:separate"><tr><td style="padding:18px 18px 14px"><div style="${SANS}font-size:11px;letter-spacing:2px;font-weight:bold;color:#8A7330">${T.full}</div><div style="${SERIF}font-size:18px;font-weight:bold;color:#0B1733;margin:4px 0 6px">${esc(m.focus.title)}</div>${preview}<div style="padding-top:12px">${btn(T.more, url, true)}</div><div style="${SANS}font-size:12px;color:#5A6577;text-align:center;padding-top:8px">${T.hint}${m.ex ? T.hintEx : ""}</div></td></tr></table>` +
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#0B1733" style="border-radius:14px;margin:0 0 18px"><tr><td align="center" style="padding:20px"><div style="${SERIF}font-size:19px;font-weight:bold;color:#E8C766">${T.inv}</div><div style="${SANS}font-size:14px;color:#F2F5FA;padding:6px 0 14px">${T.invP}</div>${btn(T.cta, url + "&a=1", false)}</td></tr></table>` +
    (img.sig ? `<img src="${img.sig}" width="200" alt="Paulo Cruz" style="display:block;border:0">` : "") + p(`<b>${T.teacher}</b><br>Britland Academy`);
  const html = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#EFE9D9"><tr><td align="center" style="padding:16px 8px"><table role="presentation" width="560" cellpadding="0" cellspacing="0" border="0" bgcolor="#FAF8F3" style="width:100%;max-width:560px;border-radius:6px;overflow:hidden"><tr><td bgcolor="#0B1733" style="padding:20px 24px;border-bottom:4px solid #C9A13B"><table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td style="padding-right:14px"><img src="${STORE}britland-shield-v1.png" width="44" alt="Britland Academy" style="display:block;border:0"></td><td style="${SERIF}color:#F2F5FA"><div style="font-size:20px;font-weight:bold;letter-spacing:2px">BRITLAND</div><div style="${SANS}font-size:10px;letter-spacing:5px;color:#EC4654;font-weight:bold">ACADEMY</div></td></tr></table></td></tr><tr><td bgcolor="#0B1733" align="center" style="padding:6px 24px 20px"><div style="${SANS}font-size:11px;letter-spacing:3px;font-weight:bold;color:#B4BFD6">${esc(String(m.first).toUpperCase())}, ${T.map}</div><div style="${SERIF}font-size:28px;font-weight:bold;color:#F2F5FA;padding-top:6px">${T.at} <span style="color:#e4c06a">${CEFR[m.lv]}</span></div>${stair}</td></tr><tr><td style="padding:18px 20px 22px"><div style="text-align:center;margin:0 0 16px">${badge(T.chip(m.n, m.spoke))}</div>${body}</td></tr><tr><td bgcolor="#0B1733" style="padding:14px 24px;${SANS}font-size:11px;line-height:1.5;color:#B4BFD6;text-align:center">${T.why}</td></tr></table></td></tr></table>`;
  const text = `${T.at} ${CEFR[m.lv]}\n\n${m.headline}\n\n${T.more}: ${url}\n\n${T.inv}: ${url}&a=1\n\n${T.teacher}\nBritland Academy`;
  return { subject: T.sub(m.first, T.course[m.course as "en"] || T.course.en, CEFR[m.lv]), html, text };
}

/* ---------- servidor ---------- */
async function teacher(req: Request) {
  const s = req.headers.get("x-cron-secret");
  if (s) { const { data } = await sb.rpc("cron_ok", { p: s }); if (data === true) return true; }
  const tk = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  if (!tk) return false;
  const { data } = await sb.auth.getUser(tk);
  if (!data?.user) return false;
  const { data: pr } = await sb.from("profiles").select("is_admin").eq("id", data.user.id).single();
  return !!pr?.is_admin;
}
async function adminInfo() {
  const { data } = await sb.from("profiles").select("id,email").eq("is_admin", true).limit(1).single();
  return data;
}

Deno.serve(async (req) => {
  const H = corsHeaders(req);
  const out = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: H });
  if (req.method === "OPTIONS") return new Response("ok", { headers: H });
  const b = await req.json().catch(() => ({}));
  const action = String(b.action || "");
  try {
    if (action === "view" || action === "book") {
      const code = String(b.code || "");
      if (!/^[a-f0-9]{24}$/.test(code)) return out({ error: "not-found" }, 404);
      const { data: p } = await sb.from("placement").select("id,name,contact,map,opened_at,booked_at,whatsapp,sent_at,contacted_at").eq("map_code", code).maybeSingle();
      if (!p?.map || !(p.sent_at || p.contacted_at || b.preview)) return out({ error: "not-found" }, 404);
      const ch = chanOf(p.contact);
      if (action === "view") {
        if (!p.opened_at && !b.preview) await sb.from("placement").update({ opened_at: new Date().toISOString() }).eq("id", p.id);
        return out({ map: p.map, channel: ch === "wa" || p.whatsapp ? "wa" : ch, booked: !!p.booked_at });
      }
      if (b.preview) return out({ ok: true });
      if (p.booked_at && Date.now() - Date.parse(p.booked_at) < 36e5) return out({ ok: true });
      const D = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"], P: Record<string, string> = { m: "manhã", t: "tarde", n: "noite" };
      const days = (Array.isArray(b.days) ? b.days : []).map(Number).filter((d: number) => d >= 0 && d < 6);
      const periods = (Array.isArray(b.periods) ? b.periods : []).filter((x: string) => P[x]);
      if (!days.length || !periods.length) return out({ error: "missing" }, 400);
      const wa = String(b.whatsapp || "").replace(/[^\d+ ]/g, "").trim().slice(0, 20);
      const okWa = wa.replace(/\D/g, "").length >= 9;
      const tz = clip(b.tz, 60);
      await sb.from("placement").update({ booking: { days, periods, tz }, booked_at: new Date().toISOString(), ...(okWa ? { whatsapp: wa } : {}) }).eq("id", p.id);
      const adm = await adminInfo();
      if (adm) await sb.from("teacher_events").insert({ student_id: adm.id, kind: "msg", label: `${clip(String(p.name).split(/\s+/)[0], 30)} pediu as 2 aulas experimentais (${days.map((d: number) => D[d]).join(", ")} · ${periods.map((x: string) => P[x]).join(", ")}).` });
      return out({ ok: true });
    }

    if (!(await teacher(req))) return out({ error: "forbidden" }, 403);
    const id = String(b.id || "");
    const { data: p } = await sb.from("placement").select("*").eq("id", id).maybeSingle();
    if (!p) return out({ error: "not-found" }, 404);
    const code = p.map_code || newCode();

    if (action === "draft") {
      const map = p.map && !b.redo ? p.map : await buildMap(p);
      const { error } = await sb.from("placement").update({ map, map_code: code }).eq("id", id);
      if (error) return out({ error: error.message }, 500);
      return out({ map, code });
    }

    if (action === "send") {
      if (!p.map) return out({ error: "sem-analise" }, 400);
      const adm = await adminInfo();
      const to = b.test ? adm?.email : mailOf(p.contact);
      if (!to) return out({ error: "sem-email" }, 400);
      const pass = (Deno.env.get("SMTP_PASS") || "").replace(/\s/g, ""), user = Deno.env.get("SMTP_USER");
      if (!pass || !user) return out({ error: "sem-smtp" }, 500);
      if (!p.map_code) await sb.from("placement").update({ map_code: code }).eq("id", id);
      const m = mail(p.map, code, await assets());
      const { SMTPClient } = await import("https://deno.land/x/denomailer@1.6.0/mod.ts");
      const client = new SMTPClient({ connection: { hostname: "smtp.gmail.com", port: 465, tls: true, auth: { username: user, password: pass } } });
      try { await client.send({ from: FROM, to, subject: (b.test ? "[TESTE] " : "") + m.subject, content: m.text, html: m.html }); }
      finally { try { await client.close(); } catch (_e) { /* ignora */ } }
      if (!b.test) { const now = new Date().toISOString(); await sb.from("placement").update({ sent_at: now, contacted_at: p.contacted_at || now }).eq("id", id); }
      return out({ ok: true });
    }
    return out({ error: "acao" }, 400);
  } catch (e) {
    console.error("placement-map", String((e as Error).message || e).slice(0, 300));
    return out({ error: "falhou" }, 500);
  }
});
