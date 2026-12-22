// gcal-book: horarios livres, pedidos de remarcacao/aula nova, cancelamento e decisao do professor.
// Deploy com "Verify JWT" LIGADO. Acoes (POST {action,...}): slots, request (aula avulsa confirma na hora; weekly:true pede aprovacao), withdraw, cancel, decide, end_series.
// v3.3.0: reposicao na aula de um colega do mesmo nivel (mesmo Stage, ate JOIN_PAR paragrafos de diferenca): slots devolve "join", request kind "join" fica pendente e o professor aprova.
import { createClient } from "npm:@supabase/supabase-js@2";
const URL_ = Deno.env.get("SUPABASE_URL")!;
const KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const CID = Deno.env.get("GOOGLE_CLIENT_ID")!;
const SEC = Deno.env.get("GOOGLE_CLIENT_SECRET")!;
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, content-type, apikey, x-client-info", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const db = createClient(URL_, KEY, { auth: { persistSession: false } });
const json = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...cors, "Content-Type": "application/json" } });

// ---- regras (ajuste aqui) ----
const DUR = 50;            // minutos de aula
const GAP = 10;            // folga entre aulas
const STEP = 60;           // horarios oferecidos de hora em hora a partir do inicio da janela
const NOTICE_MIN = 60;     // horarios novos so com mais de 1 h de antecedencia
const CHANGE_MIN = 120;    // aluno remarca / cancela com credito so com mais de 2 h de antecedencia; depois disso o cancelamento conta como aula dada
const HORIZON_DAYS = 30;   // quantos dias a frente oferecer
const SYNC_DAYS = 59;      // reposicao com validade (recesso): vai ate onde a agenda ja foi sincronizada (gcal-sync = 60 dias)
// recesso da escola: ninguem marca aula nestes dias (nao usar availability_blocks: o gcal-sync cancelaria aulas fixas e daria credito)
const RECESS: [string, string][] = [["2026-12-18", "2027-01-10"], ["2027-07-01", "2027-07-11"]];
const HOLD_HOURS = 24;     // pedido pendente reserva o horario por 24 h
const MAX_PENDING_NEW = 3; // pedidos de aula nova pendentes por aluno
const MAX_FUTURE_SINGLE = 8; // aulas avulsas futuras marcadas por aluno (a confirmacao e automatica)
const TZ_OFFSET = "-03:00"; // horario do professor (Brasilia, sem horario de verao)
import { ZOOM } from "./zoom.ts"; // sala fixa do professor: toda aula marcada usa o Zoom
const JOIN_PAR = 5;        // reposicao na aula de colega: no maximo 5 paragrafos de diferenca no livro (mesmo Stage)
const JOIN_CAP_SINGLE = 2; // aula individual recebe no maximo 1 aluno de reposicao
const JOIN_CAP_GROUP = 4;  // turma: no maximo 4 alunos na aula

// ---- titulo, descricao e lembrete dos eventos (bandeira + nome + Stg) ----
const PANEL = "https://www.britlandacademy.co.uk/app/admin.html";
const TZC: Record<string, string> = {"Africa/Johannesburg":"ZA","America/Argentina/Buenos_Aires":"AR","America/Asuncion":"PY","America/Bogota":"CO","America/Chicago":"US","America/Denver":"US","America/Lima":"PE","America/Los_Angeles":"US","America/Mexico_City":"MX","America/Montevideo":"UY","America/New_York":"US","America/Santiago":"CL","America/Sao_Paulo":"BR","America/Toronto":"CA","America/Vancouver":"CA","Asia/Dubai":"AE","Asia/Tokyo":"JP","Atlantic/Azores":"PT","Atlantic/Canary":"ES","Atlantic/Madeira":"PT","Australia/Melbourne":"AU","Australia/Perth":"AU","Australia/Sydney":"AU","Europe/Andorra":"AD","Europe/Astrakhan":"RU","Europe/Athens":"GR","Europe/Belgrade":"RS","Europe/Berlin":"DE","Europe/Brussels":"BE","Europe/Bucharest":"RO","Europe/Budapest":"HU","Europe/Chisinau":"MD","Europe/Dublin":"IE","Europe/Gibraltar":"GI","Europe/Helsinki":"FI","Europe/Istanbul":"TR","Europe/Kaliningrad":"RU","Europe/Kirov":"RU","Europe/Kyiv":"UA","Europe/Lisbon":"PT","Europe/London":"GB","Europe/Madrid":"ES","Europe/Malta":"MT","Europe/Minsk":"BY","Europe/Moscow":"RU","Europe/Paris":"FR","Europe/Prague":"CZ","Europe/Riga":"LV","Europe/Rome":"IT","Europe/Samara":"RU","Europe/Saratov":"RU","Europe/Simferopol":"RU","Europe/Sofia":"BG","Europe/Tallinn":"EE","Europe/Tirane":"AL","Europe/Ulyanovsk":"RU","Europe/Vienna":"AT","Europe/Vilnius":"LT","Europe/Volgograd":"RU","Europe/Warsaw":"PL","Europe/Zurich":"CH","Pacific/Auckland":"NZ","Europe/Kiev":"UA"};
const STG_EN = [12, 27, 44, 63, 82, 101, 120, 138, 156, 174, 190, 206];
const STG_ES = [16, 32, 52, 72, 92, 112];
const PT_COUNTRY: Record<string, string> = { GB: "Reino Unido", IE: "Irlanda", PT: "Portugal", ES: "Espanha", US: "EUA", CA: "Canadá", FR: "França", DE: "Alemanha", IT: "Itália", CH: "Suíça", NL: "Holanda", BE: "Bélgica", LU: "Luxemburgo", AU: "Austrália", NZ: "Nova Zelândia", JP: "Japão", AE: "Emirados", AR: "Argentina", CL: "Chile", MX: "México", PY: "Paraguai", UY: "Uruguai", BR: "Brasil" };
function flagCode(p: any): string {
  let c = String(p?.country || "").toUpperCase();
  if (!c && p?.tz) c = TZC[p.tz] || "";
  if (p?.course === "es") return "ES"; // todo aluno de espanhol: bandeira da Espanha
  return !c || c === "BR" ? "GB" : c;
}
const flagEmoji = (c: string) => c.length === 2 ? String.fromCodePoint(...[...c].map((x) => 127397 + x.charCodeAt(0))) : "";
function stageOf(p: any): number {
  const u = Number(p?.lessons_upto) || 0;
  const cap = (p?.auto_release !== false && p?.lessons_auto != null) ? Math.min(u, Number(p.lessons_auto)) : u;
  const T = p?.course === "es" ? STG_ES : STG_EN;
  if (cap <= 0) return 0;
  const i = T.findIndex((e) => cap <= e);
  return i < 0 ? T.length : i + 1;
}
function evName(p: any): string {
  const w = String(p?.name || "").trim().split(/\s+/).filter(Boolean);
  if (!w.length) return "Aluno";
  return w.length > 1 ? w[0] + " " + w[w.length - 1] : w[0];
}
function evTitle(p: any, kind: string): string {
  const n = stageOf(p);
  const stg = n ? " - " + (p?.course === "es" ? "Etapa " : "Stg ") + n : "";
  return flagEmoji(flagCode(p)) + " " + evName(p) + " VIP" + stg + (kind === "makeup" ? " (reposição)" : "");
}
function evDesc(p: any, kind: string, startIso: string): string {
  const L = ["Aula online pelo Zoom: " + ZOOM];
  if (p?.tz && p.tz !== "America/Sao_Paulo") {
    try {
      const t = new Intl.DateTimeFormat("pt-BR", { timeZone: p.tz, hour: "numeric", minute: "2-digit", hourCycle: "h23" }).format(new Date(startIso));
      const c = String(p.country || TZC[p.tz] || "").toUpperCase();
      L.push("Aluno: " + t.replace(":00", "h").replace(/^(\d+):(\d+)$/, "$1h$2") + (PT_COUNTRY[c] ? " (" + PT_COUNTRY[c] + ")" : " (" + p.tz + ")"));
    } catch (_) { /* fuso invalido */ }
  }
  if (kind === "makeup") L.push("Tipo: reposição");
  if (p?.name) L.push("Painel: " + PANEL + "#students?q=" + encodeURIComponent(p.name));
  return L.join("\n");
}
const REMINDER = { useDefault: false, overrides: [{ method: "popup", minutes: 10 }] };

// ---- avisos push (gravam em teacher_events / student_msgs; a super-processor envia) ----
const fmtP = (v: string | number) => { const p = new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", weekday: "short", hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit", hourCycle: "h23" }).formatToParts(new Date(v)); const g = (t: string) => p.find((x) => x.type === t)?.value || ""; return g("weekday").replace(".", "") + " " + g("day") + "/" + g("month") + " " + g("hour") + ":" + g("minute"); };
const tNote = async (uid: string, rest: string) => { try { const { data: p } = await db.from("profiles").select("name").eq("id", uid).maybeSingle(); const fn = String(p?.name || "").trim().split(/\s+/)[0] || "Aluno"; await db.from("teacher_events").insert({ student_id: uid, kind: "msg", label: fn + rest }); } catch (_) { /* aviso e opcional */ } };
const sNote = async (uid: string, text: string) => { try { await db.from("student_msgs").insert({ user_id: uid, body: text }); } catch (_) { /* aviso e opcional */ } };

const MIN = 60000;
const dayStr = (ms: number) => new Date(ms - 3 * 3600e3).toISOString().slice(0, 10); // data em Brasilia

type Iv = { s: number; e: number };
// ---- inicio computeSlots ----
function computeSlots(opts: { now: number; windows: { weekday: number; start: string; end: string }[]; blocks: string[]; busy: Iv[]; days?: number }): string[] {
  const { now, windows, blocks, busy, days = HORIZON_DAYS } = opts;
  const out: string[] = [];
  for (let d = 0; d <= days; d++) {
    const day = dayStr(now + d * 86400e3);
    if (blocks.includes(day) || RECESS.some(([a, b]) => day >= a && day <= b)) continue;
    const wd = new Date(day + "T12:00:00Z").getUTCDay();
    for (const w of windows) {
      if (w.weekday !== wd) continue;
      const base = Date.parse(day + "T00:00:00" + TZ_OFFSET);
      const t = (hhmm: string) => { const [h, m] = hhmm.split(":").map(Number); return base + (h * 60 + m) * MIN; };
      const ws = t(w.start), we = t(w.end);
      for (let s = ws; s + DUR * MIN <= we; s += STEP * MIN) {
        if (s < now + NOTICE_MIN * MIN) continue;
        const e = s + DUR * MIN;
        if (busy.some((b) => s < b.e + GAP * MIN && e + GAP * MIN > b.s)) continue;
        out.push(new Date(s).toISOString());
      }
    }
  }
  return out;
}
// ---- fim computeSlots ----

async function accessToken(link: any) {
  const tr = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ client_id: CID, client_secret: SEC, refresh_token: link.refresh_token, grant_type: "refresh_token" }) });
  const t = await tr.json();
  if (!t.access_token) throw new Error("token: " + (t.error || "sem acesso"));
  return t.access_token as string;
}
const calUrl = (link: any, path = "") => "https://www.googleapis.com/calendar/v3/calendars/" + encodeURIComponent(link.calendar_id || "primary") + "/events" + path;

async function loadBusy(excludeRequest?: string): Promise<Iv[]> {
  const from = new Date(Date.now() - 86400e3).toISOString();
  const { data: ls } = await db.from("lessons").select("start_at,end_at").gte("end_at", from);
  const hold = new Date(Date.now() - HOLD_HOURS * 3600e3).toISOString();
  const { data: rq } = await db.from("lesson_requests").select("id,new_start,new_end").eq("status", "pending").neq("kind", "cancel").gte("created_at", hold);
  const busy: Iv[] = (ls || []).map((l: any) => ({ s: Date.parse(l.start_at), e: Date.parse(l.end_at) }));
  for (const r of rq || []) if (r.id !== excludeRequest) busy.push({ s: Date.parse(r.new_start), e: Date.parse(r.new_end) });
  return busy;
}
async function freeSlots(excludeRequest?: string, days = HORIZON_DAYS) {
  const { data: av } = await db.from("availability").select("weekday,start_time,end_time");
  const { data: bl } = await db.from("availability_blocks").select("day");
  return computeSlots({
    now: Date.now(),
    windows: (av || []).map((a: any) => ({ weekday: a.weekday, start: String(a.start_time).slice(0, 5), end: String(a.end_time).slice(0, 5) })),
    blocks: (bl || []).map((b: any) => String(b.day)),
    busy: await loadBusy(excludeRequest),
    days,
  });
}
const eventOf = (lessonId: string) => lessonId.split(":")[0];


// quantas aulas fixas por semana o aluno pode ter: profiles.classes_per_week, ou a media das ultimas 4 semanas (minimo 1)
async function weeklyInfo(uid: string) {
  const { data: p } = await db.from("profiles").select("classes_per_week").eq("id", uid).maybeSingle();
  let limit = Number(p?.classes_per_week) || 0;
  if (!limit) {
    const { count } = await db.from("lessons").select("id", { count: "exact", head: true }).eq("user_id", uid).gte("start_at", new Date(Date.now() - 28 * 86400e3).toISOString()).lt("start_at", new Date().toISOString());
    limit = Math.max(1, Math.round((count || 0) / 4));
  }
  const { count: act } = await db.from("lesson_series").select("id", { count: "exact", head: true }).eq("user_id", uid).eq("status", "active");
  const { count: pen } = await db.from("lesson_requests").select("id", { count: "exact", head: true }).eq("user_id", uid).eq("kind", "weekly").eq("status", "pending").gte("created_at", new Date(Date.now() - HOLD_HOURS * 3600e3).toISOString());
  return { limit, used: (act || 0) + (pen || 0) };
}
// aulas do aluno na semana (segunda a domingo, Brasilia) da data pedida, contando aulas marcadas e pedidos pendentes
async function weekCount(uid: string, startMs: number) {
  const d0 = Date.parse(dayStr(startMs) + "T00:00:00" + TZ_OFFSET), wd = (new Date(dayStr(startMs) + "T12:00:00Z").getUTCDay() + 6) % 7;
  const ws = d0 - wd * 86400e3, we = ws + 7 * 86400e3;
  const { count: a } = await db.from("lessons").select("id", { count: "exact", head: true }).eq("user_id", uid).gte("start_at", new Date(ws).toISOString()).lt("start_at", new Date(we).toISOString());
  const { count: b } = await db.from("lesson_requests").select("id", { count: "exact", head: true }).eq("user_id", uid).eq("status", "pending").in("kind", ["new", "makeup"]).gte("new_start", new Date(ws).toISOString()).lt("new_start", new Date(we).toISOString());
  return (a || 0) + (b || 0);
}
// trava de 1 aula por dia (dia de Brasilia): aulas marcadas + pedidos pendentes; except = aula que esta sendo remarcada
async function takenDays(uid: string, exceptLesson?: string): Promise<Set<string>> {
  const { data: ls, error: le } = await db.from("lessons").select("id,start_at").eq("user_id", uid).gte("start_at", new Date(Date.now() - 86400e3).toISOString()).limit(1000);
  if (le) throw new Error("banco: " + le.message);
  const { data: rq, error: re } = await db.from("lesson_requests").select("lesson_id,new_start").eq("user_id", uid).eq("status", "pending").neq("kind", "cancel").not("new_start", "is", null).gte("created_at", new Date(Date.now() - HOLD_HOURS * 3600e3).toISOString());
  if (re) throw new Error("banco: " + re.message);
  const out = new Set<string>();
  for (const l of ls || []) if (!exceptLesson || eventOf(l.id) !== eventOf(exceptLesson)) out.add(dayStr(Date.parse(l.start_at)));
  for (const q of rq || []) out.add(dayStr(Date.parse(q.new_start)));
  return out;
}
const brDay = (iso: string) => new Date(Date.parse(iso) - 3 * 3600e3);
const WDN = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];

// aplica um pedido (remarcar, aula nova, reposicao ou aula fixa) na agenda e no banco. Usado pela decisao do professor e pela confirmacao automatica.
// reposicao: reserva o credito mais antigo ANTES de criar a aula (a troca so vale se o credito ainda estiver livre)
// credito com use_until (recesso) vale para aulas ate essa data; sem use_until vale dentro dos 30 dias normais
type Cred = { id: string; use_until: string | null; title?: string | null };
async function freeCredits(uid: string): Promise<Cred[]> {
  const { data, error } = await db.from("class_credits").select("id,use_until,title").eq("user_id", uid).is("made_up_at", null).order("cancelled_at").limit(100);
  if (error) throw new Error("banco: " + error.message);
  const today = dayStr(Date.now());
  return (data || []).filter((c: any) => !c.use_until || c.use_until >= today);
}
const horizonFor = (cc: Cred[]) => cc.reduce((m, c) => c.use_until ? Math.max(m, Math.min(SYNC_DAYS, Math.round((Date.parse(c.use_until) - Date.parse(dayStr(Date.now()))) / 86400e3))) : m, HORIZON_DAYS);
const creditsFor = (cc: Cred[], day: string) => cc.filter((c) => day <= (c.use_until || dayStr(Date.now() + HORIZON_DAYS * 86400e3)));
async function lockCredit(id: string) {
  const { data } = await db.from("class_credits").update({ made_up_at: new Date().toISOString() }).eq("id", id).is("made_up_at", null).select("id");
  return !!data?.length;
}
async function takeCredit(uid: string, day: string): Promise<Cred | null> {
  const all = await freeCredits(uid);
  // primeiro os que vencem (recesso), depois os mais antigos; o professor pode usar qualquer um
  const cc = creditsFor(all, day).sort((a, b) => (a.use_until || "9").localeCompare(b.use_until || "9"));
  for (const c of cc) if (await lockCredit(c.id)) return c;
  return null;
}
// reposicao do recesso marcada em turma (titulo "Turma: ..."): um marca e vale para todos que ainda tem aula a repor
async function takePartners(uid: string, title: string, day: string) {
  const { data } = await db.from("class_credits").select("id,user_id").eq("note", "recesso").eq("title", title).neq("user_id", uid).is("made_up_at", null).gte("use_until", day).limit(100);
  const out: { id: string; user_id: string }[] = [];
  for (const c of data || []) if (!out.some((o) => o.user_id === c.user_id) && await lockCredit(c.id)) out.push(c);
  return out;
}
// ---- reposicao na aula de um colega do mesmo nivel ----
type Pos = { stage: number; par: number | null; course: string };
async function positions(ids: string[]): Promise<Map<string, Pos>> {
  const out = new Map<string, Pos>();
  if (!ids.length) return out;
  const { data: ps } = await db.from("profiles").select("id,course,lessons_upto,lessons_auto,auto_release,status").in("id", ids);
  const en = (ps || []).filter((p: any) => p.course !== "es").map((p: any) => p.id), es = (ps || []).filter((p: any) => p.course === "es").map((p: any) => p.id);
  const pp: any[] = [];
  if (en.length) pp.push(...(((await db.from("plan_progress").select("user_id,stage,data").in("user_id", en)).data) || []));
  if (es.length) pp.push(...(((await db.schema("es").from("plan_progress").select("user_id,stage,data").in("user_id", es)).data) || []));
  for (const p of ps || []) {
    if (p.status !== "approved") continue;
    const g = pp.find((x) => x.user_id === p.id);
    const par = Number(g?.data?.currentPosition?.paragraph);
    out.set(p.id, { stage: Number(g?.stage) || stageOf(p), par: Number.isFinite(par) && par > 0 ? par : null, course: p.course === "es" ? "es" : "en" });
  }
  return out;
}
const firstName = (n: string) => String(n || "").trim().split(/\s+/)[0] || "Aluno";
// aulas futuras de colegas no mesmo Stage e ate JOIN_PAR paragrafos de distancia, com vaga, nos dias em que o aluno tem credito
async function joinOffers(uid: string, cc: Cred[]) {
  const mine = (await positions([uid])).get(uid);
  if (!mine || mine.par == null) return [];
  const now = Date.now(), until = now + horizonFor(cc) * 86400e3;
  const { data: ls } = await db.from("lessons").select("id,user_id,start_at,end_at,is_group").not("user_id", "is", null)
    .gt("start_at", new Date(now + Math.max(NOTICE_MIN, CHANGE_MIN) * MIN).toISOString()).lt("start_at", new Date(until).toISOString()).limit(1000);
  const ev = new Map<string, any[]>();
  for (const l of ls || []) { const k = eventOf(l.id); if (!ev.has(k)) ev.set(k, []); ev.get(k)!.push(l); }
  const ids = [...new Set((ls || []).map((l: any) => l.user_id))].filter((x) => x !== uid);
  const pos = await positions(ids);
  const { data: names } = ids.length ? await db.from("profiles").select("id,name,display_name").in("id", ids) : { data: [] };
  const { data: pj } = await db.from("lesson_requests").select("lesson_id").eq("kind", "join").eq("status", "pending").gte("created_at", new Date(now - HOLD_HOURS * 3600e3).toISOString());
  const pend = new Map<string, number>();
  for (const q of pj || []) { const k = eventOf(String(q.lesson_id || "")); pend.set(k, (pend.get(k) || 0) + 1); }
  const out: any[] = [];
  for (const [k, rows] of ev) {
    const users = [...new Set(rows.map((r: any) => r.user_id))];
    if (users.includes(uid)) continue;
    const day = dayStr(Date.parse(rows[0].start_at));
    if (RECESS.some(([a, b]) => day >= a && day <= b) || !creditsFor(cc, day).length) continue;
    let diff = 0, ok = true;
    for (const u of users) { const p = pos.get(u); if (!p || p.course !== mine.course || p.stage !== mine.stage || p.par == null || Math.abs(p.par - mine.par) > JOIN_PAR) { ok = false; break; } diff = Math.max(diff, Math.abs(p.par - mine.par)); }
    if (!ok) continue;
    const cap = rows.some((r: any) => r.is_group) || users.length > 1 ? JOIN_CAP_GROUP : JOIN_CAP_SINGLE;
    if (users.length + (pend.get(k) || 0) >= cap) continue;
    out.push({ lesson_id: rows[0].id, start: rows[0].start_at, end: rows[0].end_at, diff, stage: mine.stage, group: users.length > 1,
      mates: users.map((u) => { const n = (names || []).find((x: any) => x.id === u); return n?.display_name || firstName(n?.name); }) });
  }
  return out.sort((a, b) => Date.parse(a.start) - Date.parse(b.start));
}
// professor aprovou: o aluno entra na aula do colega (evento do Google Agenda, lesson_assign e lessons), usando 1 credito
async function applyJoin(r: any, link: any): Promise<{ ok: boolean; error?: string; mates?: string[] }> {
  const evId = eventOf(String(r.lesson_id || ""));
  const { data: rows } = await db.from("lessons").select("id,user_id,title,start_at,end_at,is_group").like("id", evId + ":%").not("user_id", "is", null);
  if (!rows?.length || Date.parse(rows[0].start_at) <= Date.now()) return { ok: false, error: "gone" };
  const users = [...new Set(rows.map((x: any) => x.user_id))].filter((u) => u !== r.user_id);
  const cap = rows.some((x: any) => x.is_group) || users.length > 1 ? JOIN_CAP_GROUP : JOIN_CAP_SINGLE;
  if (users.length + 1 > cap) return { ok: false, error: "full" };
  const day = dayStr(Date.parse(rows[0].start_at));
  const credit = await takeCredit(r.user_id, day);
  if (!credit) return { ok: false, error: "no_credit" };
  let done = false;
  try {
    const { data: st } = await db.from("profiles").select("name,email").eq("id", r.user_id).maybeSingle();
    const tok = await accessToken(link);
    const H = { Authorization: "Bearer " + tok, "Content-Type": "application/json" };
    const gr = await fetch(calUrl(link, "/" + encodeURIComponent(evId)), { headers: H });
    if (!gr.ok) return { ok: false, error: "gone" };
    const g = await gr.json();
    const att = (g.attendees || []).map((a: any) => ({ email: a.email }));
    if (st?.email && !att.some((a: any) => String(a.email).toLowerCase() === String(st.email).toLowerCase())) att.push({ email: st.email });
    const summary = String(g.summary || rows[0].title || "Aula") + " + " + firstName(st?.name) + " (reposição)";
    const desc = String(g.description || "") + "\nReposição de " + firstName(st?.name) + " nesta aula";
    const pr = await fetch(calUrl(link, "/" + encodeURIComponent(evId)) + "?sendUpdates=none", { method: "PATCH", headers: H, body: JSON.stringify({ attendees: att, summary, description: desc }) });
    if (!pr.ok) throw new Error("agenda: " + pr.status);
    // lesson_assign tem prioridade no gcal-sync: mantem os alunos da aula (turma achada pelo titulo) e o aluno da reposicao
    await db.from("lesson_assign").upsert({ event_id: evId, user_ids: [...users, r.user_id], updated_at: new Date().toISOString() });
    const now = new Date().toISOString();
    for (const u of [...users, r.user_id]) await db.from("lessons").upsert({ id: evId + ":" + u, user_id: u, title: summary, start_at: rows[0].start_at, end_at: rows[0].end_at, meet_url: ZOOM, is_group: true, updated_at: now });
    await db.from("class_credits").update({ used_event: evId }).eq("id", credit.id);
    done = true;
    const { data: nm } = await db.from("profiles").select("id,name,display_name").in("id", users);
    return { ok: true, mates: (nm || []).map((x: any) => x.display_name || firstName(x.name)) };
  } finally { if (!done) await db.from("class_credits").update({ made_up_at: null }).eq("id", credit.id); }
}

async function applyRequest(r: any, link: any, reqId?: string, needCredit = false, dayLock = false): Promise<{ ok: boolean; error?: string; event?: string; partners?: string[] }> {
  if (r.kind !== "makeup") return await doApply(r, link, reqId);
  const day = dayStr(Date.parse(r.new_start));
  const credit = await takeCredit(r.user_id, day);
  if (!credit && needCredit) return { ok: false, error: "no_credit" };
  let done = false;
  let others: { id: string; user_id: string }[] = [];
  const group = credit?.title?.startsWith("Turma: ") ? credit.title.slice(7) : "";
  try {
    if (group) others = await takePartners(r.user_id, credit!.title!, day);
    const partners = others.map((o) => o.user_id);
    if (dayLock) for (const u of partners) if ((await takenDays(u)).has(day)) return { ok: false, error: "day_full" };
    const res = await doApply(r, link, reqId, partners.length ? { name: group, ids: partners } : undefined); done = res.ok;
    if (res.ok && credit && res.event) await db.from("class_credits").update({ used_event: res.event }).in("id", [credit.id, ...others.map((o) => o.id)]);
    return { ...res, partners };
  }
  finally { if (!done && credit) await db.from("class_credits").update({ made_up_at: null }).in("id", [credit.id, ...others.map((o) => o.id)]); }
}
async function doApply(r: any, link: any, reqId?: string, group?: { name: string; ids: string[] }): Promise<{ ok: boolean; error?: string; event?: string }> {
  const now = new Date().toISOString();
  const s = Date.parse(r.new_start), e = Date.parse(r.new_end);
  const busy = await loadBusy(reqId);
  const own = r.kind === "reschedule" ? (await db.from("lessons").select("start_at,end_at").eq("id", r.lesson_id).maybeSingle()).data : null;
  const others = busy.filter((b) => !(own && b.s === Date.parse(own.start_at) && b.e === Date.parse(own.end_at)));
  if (others.some((b) => s < b.e + GAP * MIN && e + GAP * MIN > b.s)) return { ok: false, error: "conflict" };
  const tok = await accessToken(link);
  const H = { Authorization: "Bearer " + tok, "Content-Type": "application/json" };
  if (r.kind === "reschedule") {
    const { data: ls } = await db.from("lessons").select("id").like("id", eventOf(r.lesson_id) + ":%");
    const pr = await fetch(calUrl(link, "/" + encodeURIComponent(eventOf(r.lesson_id))) + "?sendUpdates=none", { method: "PATCH", headers: H, body: JSON.stringify({ start: { dateTime: r.new_start }, end: { dateTime: r.new_end } }) });
    if (!pr.ok) throw new Error("agenda: " + pr.status);
    for (const l of ls || []) await db.from("lessons").update({ start_at: r.new_start, end_at: r.new_end, updated_at: now }).eq("id", l.id);
    return { ok: true };
  }
  const { data: st } = await db.from("profiles").select("name,email,country,tz,course,lessons_upto,lessons_auto,auto_release").eq("id", r.user_id).maybeSingle();
  const ev: any = { summary: st ? evTitle(st, r.kind) : "Aula", start: { dateTime: r.new_start }, end: { dateTime: r.new_end }, location: ZOOM, description: evDesc(st, r.kind, r.new_start), reminders: REMINDER };
  if (st?.email) ev.attendees = [{ email: st.email }];
  if (group) {
    const { data: ps } = await db.from("profiles").select("email").in("id", group.ids);
    ev.attendees = [...(ev.attendees || []), ...(ps || []).filter((p: any) => p.email).map((p: any) => ({ email: p.email }))];
    ev.summary = flagEmoji(flagCode(st)) + " " + group.name + " (reposição)";
  }
  // o evento fica no fuso do aluno (em turma, de quem marcou); na agenda do professor o momento e o mesmo
  let tz = String(st?.tz || "America/Sao_Paulo");
  try { new Intl.DateTimeFormat("en", { timeZone: tz }); } catch (_) { tz = "America/Sao_Paulo"; }
  ev.start.timeZone = tz; ev.end.timeZone = tz;
  if (r.kind === "weekly") ev.recurrence = ["RRULE:FREQ=WEEKLY"];
  const cr = await fetch(calUrl(link) + "?sendUpdates=none", { method: "POST", headers: H, body: JSON.stringify(ev) });
  if (!cr.ok) throw new Error("agenda: " + cr.status);
  const c = await cr.json();
  if (r.kind === "weekly") {
    const bd = brDay(r.new_start);
    await db.from("lesson_series").insert({ user_id: r.user_id, gcal_event_id: c.id, weekday: bd.getUTCDay(), start_time: bd.toISOString().slice(11, 19), status: "active", decided_at: now });
    const iq = new URLSearchParams({ timeMin: new Date().toISOString(), timeMax: new Date(Date.now() + 60 * 86400e3).toISOString(), maxResults: "100" });
    const ir = await fetch(calUrl(link, "/" + encodeURIComponent(c.id) + "/instances") + "?" + iq, { headers: H });
    const inst = ir.ok ? ((await ir.json()).items || []) : [];
    for (const i of inst) if (i.status !== "cancelled" && i.start?.dateTime) await db.from("lessons").upsert({ id: i.id + ":" + r.user_id, user_id: r.user_id, title: ev.summary, start_at: i.start.dateTime, end_at: i.end.dateTime, meet_url: ZOOM, is_group: false, updated_at: now });
    return { ok: true };
  }
  for (const u of [r.user_id, ...(group?.ids || [])]) await db.from("lessons").upsert({ id: c.id + ":" + u, user_id: u, title: ev.summary, start_at: r.new_start, end_at: r.new_end, meet_url: ZOOM, is_group: !!group, updated_at: now });
  return { ok: true, event: c.id };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const jwt = (req.headers.get("Authorization") || "").replace("Bearer ", "");
  const { data: usr } = await db.auth.getUser(jwt);
  const uid = usr?.user?.id;
  if (!uid) return json({ error: "login" }, 401);
  const body = await req.json().catch(() => ({}));
  const action = String(body.action || "");
  const { data: me } = await db.from("profiles").select("id,name,email,is_admin,status").eq("id", uid).maybeSingle();
  // ver horarios e marcar aula: so aluno aprovado (ou o professor)
  if ((action === "slots" || action === "request") && !me?.is_admin && me?.status !== "approved") return json({ ok: false, error: "not_approved" });
  const { data: link } = await db.from("gcal_link").select("*").eq("id", 1).maybeSingle();
  if (!link?.refresh_token) return json({ ok: false, error: "not_connected" });

  // pedidos pendentes antigos viram expirados (o horario volta a ficar livre)
  await db.from("lesson_requests").update({ status: "expired" }).eq("status", "pending").lt("created_at", new Date(Date.now() - HOLD_HOURS * 3600e3).toISOString());

  try {
    if (action === "slots") {
      const wk = await weeklyInfo(uid);
      // o aluno so ve dias em que ainda nao tem aula; em remarcacao sem lesson_id (apps antigos) a trava fica no pedido
      const taken = me?.is_admin || (body.kind === "reschedule" && !body.lesson_id) ? new Set<string>() : await takenDays(uid, body.kind === "reschedule" ? String(body.lesson_id) : undefined);
      const dayFree = (iso: string) => !taken.has(dayStr(Date.parse(iso)));
      let slots: string[];
      if (body.kind === "makeup") {
        const cc = await freeCredits(uid);
        slots = (await freeSlots(undefined, horizonFor(cc))).filter((s) => me?.is_admin || creditsFor(cc, dayStr(Date.parse(s))).length);
        let join: any[] = [];
        try { join = (await joinOffers(uid, cc)).filter((o) => dayFree(o.start)); } catch (_) { join = []; }
        return json({ ok: true, slots: slots.filter(dayFree), join, dur: DUR, weekly_limit: wk.limit, weekly_used: wk.used });
      } else slots = await freeSlots();
      return json({ ok: true, slots: slots.filter(dayFree), dur: DUR, weekly_limit: wk.limit, weekly_used: wk.used });
    }

    if (action === "request" && body.kind === "join") { // reposicao na aula de um colega: fica pendente ate o professor aprovar
      const cc = await freeCredits(uid);
      const offer = (await joinOffers(uid, cc)).find((o) => eventOf(o.lesson_id) === eventOf(String(body.lesson_id || "")));
      if (!offer) return json({ ok: false, error: "slot_taken" });
      if (!me?.is_admin && (await takenDays(uid)).has(dayStr(Date.parse(offer.start)))) return json({ ok: false, error: "day_full" });
      const { count: pn } = await db.from("lesson_requests").select("id", { count: "exact", head: true }).eq("status", "pending").in("kind", ["makeup", "join"]).eq("user_id", uid);
      if (creditsFor(cc, dayStr(Date.parse(offer.start))).length <= (pn || 0)) return json({ ok: false, error: "no_credit" });
      const { count: pt } = await db.from("lesson_requests").select("id", { count: "exact", head: true }).eq("status", "pending").neq("kind", "reschedule").eq("user_id", uid);
      if ((pt || 0) >= MAX_PENDING_NEW) return json({ ok: false, error: "too_many" });
      const { data: ins, error } = await db.from("lesson_requests").insert({ user_id: uid, kind: "join", lesson_id: offer.lesson_id, new_start: offer.start, new_end: offer.end }).select("id").single();
      if (error) throw new Error("banco: " + error.message);
      await tNote(uid, " pediu reposição na aula de " + offer.mates.join(", ") + " (" + fmtP(offer.start) + ", " + offer.diff + " parágrafo(s) de diferença)");
      return json({ ok: true, id: ins.id, auto: false, join: true });
    }

    if (action === "request") {
      let kind = String(body.kind || "");
      const weekly = !!body.weekly && kind === "new";
      const start = Date.parse(String(body.start || ""));
      if (!["reschedule", "new", "makeup"].includes(kind) || !start) return json({ ok: false, error: "bad_request" }, 400);
      const cc = kind === "new" ? [] : await freeCredits(uid);
      const slots = await freeSlots(undefined, kind === "new" ? HORIZON_DAYS : horizonFor(cc));
      if (kind === "reschedule" && start > Date.now() + (HORIZON_DAYS + 1) * 86400e3) {
        // alem dos 30 dias so uma reposicao com validade pode ser remarcada
        const { data: u } = await db.from("class_credits").select("use_until").eq("user_id", uid).eq("used_event", eventOf(String(body.lesson_id || ""))).not("use_until", "is", null).limit(1);
        if (!u?.length) return json({ ok: false, error: "slot_taken" });
      }
      if (!slots.some((s) => Date.parse(s) === start)) return json({ ok: false, error: "slot_taken" });
      if (!me?.is_admin && (await takenDays(uid, kind === "reschedule" ? String(body.lesson_id || "") : undefined)).has(dayStr(start))) return json({ ok: false, error: "day_full" });
      let old_start: string | null = null, lesson_id: string | null = null;
      if (kind === "reschedule") {
        const { data: l } = await db.from("lessons").select("id,user_id,start_at,is_group").eq("id", String(body.lesson_id || "")).maybeSingle();
        if (!l || l.user_id !== uid) return json({ ok: false, error: "not_yours" });
        if (l.is_group) return json({ ok: false, error: "group" });
        if (Date.parse(l.start_at) - Date.now() <= CHANGE_MIN * MIN) return json({ ok: false, error: "too_late" });
        const { count } = await db.from("lesson_requests").select("id", { count: "exact", head: true }).eq("status", "pending").eq("lesson_id", l.id);
        if (count) return json({ ok: false, error: "already_pending" });
        const { data: u } = await db.from("class_credits").select("use_until").eq("user_id", uid).eq("used_event", eventOf(l.id)).not("use_until", "is", null).limit(1);
        if (u?.length && dayStr(start) > u[0].use_until) return json({ ok: false, error: "after_limit" });
        old_start = l.start_at; lesson_id = l.id;
      } else {
        const { count } = await db.from("lesson_requests").select("id", { count: "exact", head: true }).eq("status", "pending").neq("kind", "reschedule").eq("user_id", uid);
        if ((count || 0) >= MAX_PENDING_NEW) return json({ ok: false, error: "too_many" });
        if (kind === "new" && !weekly && !me?.is_admin) { // reposicoes sao limitadas pelos creditos; instancias de aula fixa tem "_" no id e nao contam
          const { data: fl, error: fe } = await db.from("lessons").select("id").eq("user_id", uid).eq("is_group", false).gt("start_at", new Date().toISOString()).limit(500);
          if (fe) throw new Error("banco: " + fe.message);
          if ((fl || []).filter((x: any) => !eventOf(x.id).includes("_")).length >= MAX_FUTURE_SINGLE) return json({ ok: false, error: "max_booked" });
        }
        if (kind === "new" && !weekly && !me?.is_admin) { // alem das aulas da semana so com aula a repor (credito)
          const wk = await weeklyInfo(uid);
          if (await weekCount(uid, start) >= wk.limit) return json({ ok: false, error: "week_full", limit: wk.limit });
        }
        if (kind === "makeup") { // reposicao: precisa de credito livre (aulas a repor)
          const { count: pn } = await db.from("lesson_requests").select("id", { count: "exact", head: true }).eq("status", "pending").in("kind", ["makeup", "join"]).eq("user_id", uid);
          if (creditsFor(cc, dayStr(start)).length <= (pn || 0) && !me?.is_admin) return json({ ok: false, error: "no_credit" });
        }
      }
      const row: any = { user_id: uid, kind, lesson_id, old_start, new_start: new Date(start).toISOString(), new_end: new Date(start + DUR * MIN).toISOString() };
      const bd = brDay(row.new_start), hh = bd.toISOString().slice(11, 16);
      if (weekly) { // aula fixa toda semana: precisa da aprovacao do professor
        const wk = await weeklyInfo(uid);
        if (wk.used >= wk.limit) return json({ ok: false, error: "weekly_limit", limit: wk.limit });
        const { data: ins, error } = await db.from("lesson_requests").insert({ ...row, kind: "weekly" }).select("id").single();
        if (error) throw new Error("banco: " + error.message);
        await tNote(uid, " pediu uma aula fixa toda " + WDN[bd.getUTCDay()] + " às " + hh + " (a partir de " + fmtP(start) + ")");
        return json({ ok: true, id: ins.id, auto: false, weekly: true });
      }
      // aula avulsa: confirma na hora se o horario estiver livre
      const res = await applyRequest(row, link, undefined, !me?.is_admin, !me?.is_admin);
      if (!res.ok) return json({ ok: false, error: res.error === "no_credit" || res.error === "day_full" ? res.error : "slot_taken" });
      await db.from("lesson_requests").insert({ ...row, status: "approved", decided_at: new Date().toISOString() });
      for (const u of res.partners || []) await sNote(u, String(me?.name || "Seu colega").trim().split(/\s+/)[0] + " marcou a reposição da turma: " + fmtP(start) + ". Ela já está na sua agenda.");
      await tNote(uid, kind === "reschedule" ? " remarcou a aula de " + fmtP(old_start!) + " para " + fmtP(start) : kind === "makeup" ? " marcou uma reposição" + (res.partners?.length ? " da turma" : "") + ": " + fmtP(start) : " marcou uma aula nova: " + fmtP(start));
      return json({ ok: true, auto: true });
    }

    if (action === "teacher_makeup") { // professor marca a reposicao pela ficha do aluno: entra na agenda com "(reposição)" e usa 1 aula a repor
      if (!me?.is_admin) return json({ error: "forbidden" }, 403);
      const sid = String(body.user_id || "");
      const start = Date.parse(String(body.start || ""));
      if (!sid || !start) return json({ ok: false, error: "bad_request" }, 400);
      if (start <= Date.now()) return json({ ok: false, error: "past" });
      const cc = await freeCredits(sid);
      if (!creditsFor(cc, dayStr(start)).length) return json({ ok: false, error: cc.length ? "too_far" : "no_credit" });
      const row: any = { user_id: sid, kind: "makeup", lesson_id: null, old_start: null, new_start: new Date(start).toISOString(), new_end: new Date(start + DUR * MIN).toISOString() };
      const res = await applyRequest(row, link, undefined, true);
      if (!res.ok) return json({ ok: false, error: res.error === "no_credit" ? "no_credit" : "conflict" });
      await db.from("lesson_requests").insert({ ...row, status: "approved", decided_at: new Date().toISOString() });
      await sNote(sid, "Sua reposição foi marcada: " + fmtP(start) + ". Ela já está na sua agenda.");
      for (const u of res.partners || []) await sNote(u, "A reposição da turma foi marcada: " + fmtP(start) + ". Ela já está na sua agenda.");
      return json({ ok: true });
    }

    if (action === "withdraw") { // aluno desiste de um pedido pendente (libera o horario)
      await db.from("lesson_requests").update({ status: "expired", decided_at: new Date().toISOString() }).eq("id", String(body.id || "")).eq("user_id", uid).eq("status", "pending");
      return json({ ok: true });
    }

    if (action === "cancel") {
      const { data: l } = await db.from("lessons").select("id,user_id,title,start_at,end_at,is_group").eq("id", String(body.lesson_id || "")).maybeSingle();
      if (!l || l.user_id !== uid) return json({ ok: false, error: "not_yours" });
      if (l.is_group) return json({ ok: false, error: "group" });
      if (Date.parse(l.start_at) <= Date.now()) return json({ ok: false, error: "too_late" });
      const late = Date.parse(l.start_at) - Date.now() <= CHANGE_MIN * MIN; // fora do prazo: a aula fica na agenda e conta como dada, sem credito
      const { count: dup } = await db.from("lesson_requests").select("id", { count: "exact", head: true }).eq("kind", "cancel").eq("lesson_id", l.id).eq("user_id", uid);
      if (dup) return json({ ok: true, credit: false, late });
      if (!late) {
        const tok = await accessToken(link);
        const dr = await fetch(calUrl(link, "/" + encodeURIComponent(eventOf(l.id))) + "?sendUpdates=none", { method: "DELETE", headers: { Authorization: "Bearer " + tok } });
        if (!dr.ok && dr.status !== 404 && dr.status !== 410) throw new Error("agenda: " + dr.status);
        await db.from("lessons").delete().eq("id", l.id);
        // se a aula cancelada era uma reposicao com validade (recesso), o mesmo credito volta, com a mesma validade
        const { data: back } = await db.from("class_credits").update({ made_up_at: null, used_event: null }).eq("user_id", uid).eq("used_event", eventOf(l.id)).not("use_until", "is", null).select("id");
        if (!back?.length) await db.from("class_credits").insert({ user_id: uid, event_id: eventOf(l.id), title: l.title, class_at: l.start_at, note: "aluno" });
      }
      await db.from("lesson_requests").update({ status: "rejected", decided_at: new Date().toISOString() }).eq("status", "pending").eq("lesson_id", l.id);
      await db.from("lesson_requests").insert({ user_id: uid, kind: "cancel", lesson_id: l.id, old_start: l.start_at, new_start: l.start_at, new_end: l.end_at, status: "approved", decided_at: new Date().toISOString() });
      await tNote(uid, " cancelou a aula de " + fmtP(l.start_at) + (late ? " (fora do prazo de 2 h: conta como dada)" : " (ganhou uma aula a repor)"));
      return json({ ok: true, credit: !late, late });
    }

    if (action === "decide") {
      if (!me?.is_admin) return json({ error: "forbidden" }, 403);
      const { data: r } = await db.from("lesson_requests").select("*").eq("id", String(body.id || "")).maybeSingle();
      if (!r || r.status !== "pending") return json({ ok: false, error: "not_pending" });
      const now = new Date().toISOString();
      if (!body.approve) { await db.from("lesson_requests").update({ status: "rejected", decided_at: now }).eq("id", r.id); await sNote(r.user_id, "Seu pedido não pôde ser aprovado. Escolha outro horário."); return json({ ok: true }); }
      if (r.kind === "join") {
        const aj = await applyJoin(r, link);
        if (!aj.ok) return json({ ok: false, error: aj.error });
        await db.from("lesson_requests").update({ status: "approved", decided_at: now }).eq("id", r.id);
        await sNote(r.user_id, "Sua reposição foi aprovada ✅ " + fmtP(r.new_start) + ", na aula de " + (aj.mates || []).join(", ") + ".");
        const { data: me2 } = await db.from("profiles").select("name,display_name").eq("id", r.user_id).maybeSingle();
        const { data: hs } = await db.from("lessons").select("user_id").like("id", eventOf(r.lesson_id) + ":%").neq("user_id", r.user_id);
        for (const h of [...new Set((hs || []).map((x: any) => x.user_id))]) await sNote(h as string, (me2?.display_name || firstName(me2?.name)) + " vai fazer a aula de " + fmtP(r.new_start) + " com você, como reposição.");
        return json({ ok: true });
      }
      const ar = await applyRequest(r, link, r.id);
      if (!ar.ok) return json({ ok: false, error: ar.error });
      await db.from("lesson_requests").update({ status: "approved", decided_at: now }).eq("id", r.id);
      await sNote(r.user_id, r.kind === "reschedule" ? "Seu pedido foi aprovado ✅ Novo horário: " + fmtP(r.new_start) : r.kind === "weekly" ? "Sua aula fixa foi aprovada ✅ Toda semana, a partir de " + fmtP(r.new_start) : "Sua aula foi marcada ✅ " + fmtP(r.new_start));
      return json({ ok: true });
    }

    if (action === "end_series") { // o aluno para a repeticao semanal (a aula que comeca em menos de 2 h continua)
      const { data: se } = await db.from("lesson_series").select("*").eq("id", String(body.id || "")).maybeSingle();
      if (!se || se.user_id !== uid) return json({ ok: false, error: "not_yours" });
      if (se.status === "pending") { await db.from("lesson_series").update({ status: "ended", ended_at: new Date().toISOString() }).eq("id", se.id); return json({ ok: true }); }
      if (se.status !== "active") return json({ ok: true });
      const tok = await accessToken(link);
      const H = { Authorization: "Bearer " + tok, "Content-Type": "application/json" };
      const until = new Date(Date.now() + CHANGE_MIN * MIN);
      const u = until.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
      const pr = await fetch(calUrl(link, "/" + encodeURIComponent(se.gcal_event_id)) + "?sendUpdates=none", { method: "PATCH", headers: H, body: JSON.stringify({ recurrence: ["RRULE:FREQ=WEEKLY;UNTIL=" + u] }) });
      if (!pr.ok && pr.status !== 404 && pr.status !== 410) throw new Error("agenda: " + pr.status);
      await db.from("lesson_series").update({ status: "ended", ended_at: new Date().toISOString() }).eq("id", se.id);
      await db.from("lessons").delete().like("id", se.gcal_event_id + "_%").gt("start_at", until.toISOString());
      await tNote(uid, " encerrou a aula fixa de toda " + WDN[se.weekday]);
      return json({ ok: true });
    }

    return json({ ok: false, error: "unknown_action" }, 400);
  } catch (err) {
    return json({ ok: false, error: String(err) }, 500);
  }
});
