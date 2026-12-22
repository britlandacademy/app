// gcal-trial: "Virou aluno" da aula experimental (TN). Cria as aulas fixas semanais no Google Agenda. Deploy com "Verify JWT" LIGADO. So o professor.
// POST {id, stage, plan, vip, slots:[{wd:0-6, hm:"HH:MM"}] (horario de Brasilia), start:"AAAA-MM-DD", force}
import { createClient } from "npm:@supabase/supabase-js@2";
const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const CID = Deno.env.get("GOOGLE_CLIENT_ID")!, SEC = Deno.env.get("GOOGLE_CLIENT_SECRET")!;
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, content-type, apikey, x-client-info", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const json = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...cors, "Content-Type": "application/json" } });
const ZOOM = "https://us06web.zoom.us/j/2447679341?pwd=U0xuSmU0ek15MGlEd0phWHdoMllUUT09";
const RECESS: [string, string][] = [["2026-12-18", "2027-01-10"], ["2027-07-01", "2027-07-11"]]; // manter igual a gcal-book e js/trial.js
const DAY = 86400e3, DUR = 50 * 60e3;
const inRecess = (d: string) => RECESS.some(([a, b]) => d >= a && d <= b);
const addDay = (d: string, n: number) => new Date(Date.parse(d + "T12:00:00Z") + n * DAY).toISOString().slice(0, 10);
const wdOf = (d: string) => new Date(d + "T12:00:00Z").getUTCDay();

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const { data: usr } = await db.auth.getUser((req.headers.get("Authorization") || "").replace("Bearer ", ""));
  if (!usr?.user) return json({ error: "login" }, 401);
  const { data: me } = await db.from("profiles").select("is_admin").eq("id", usr.user.id).maybeSingle();
  if (!me?.is_admin) return json({ error: "forbidden" }, 403);
  const b = await req.json().catch(() => ({}));
  const slots = (Array.isArray(b.slots) ? b.slots : []).filter((s: any) => Number.isInteger(s?.wd) && s.wd >= 0 && s.wd <= 6 && /^([01]\d|2[0-3]):[0-5]\d$/.test(s?.hm));
  const stage = Number(b.stage), start = String(b.start || "");
  if (!slots.length || slots.length > 6 || !(stage >= 1 && stage <= 12) || !/^\d{4}-\d\d-\d\d$/.test(start)) return json({ ok: false, error: "bad_request" });
  const { data: t } = await db.from("trials").select("*").eq("id", String(b.id || "")).maybeSingle();
  if (!t) return json({ ok: false, error: "not_found" });
  if (t.status === "won") return json({ ok: false, error: "already" });
  const { data: link } = await db.from("gcal_link").select("*").eq("id", 1).maybeSingle();
  if (!link?.refresh_token) return json({ ok: false, error: "not_connected" });

  // primeira aula de cada horario: a partir da data escolhida, fora do recesso e no futuro
  const list = slots.map((s: any) => {
    let d = start;
    for (let i = 0; i < 90; i++, d = addDay(d, 1)) if (wdOf(d) === s.wd && !inRecess(d) && Date.parse(d + "T" + s.hm + ":00-03:00") > Date.now()) break;
    return { wd: s.wd, hm: s.hm, at: Date.parse(d + "T" + s.hm + ":00-03:00") };
  });
  for (const x of list) for (const y of list) if (x !== y && x.wd === y.wd && Math.abs(x.at - y.at) < DUR) return json({ ok: false, error: "same_slot" });
  if (!b.force) {
    const { data: ls } = await db.from("lessons").select("title,start_at,end_at").gte("end_at", new Date().toISOString()).limit(2000);
    const hits: any[] = [];
    for (const x of list) for (let k = 0; k < 8; k++) {
      const s = x.at + k * 7 * DAY, o = (ls || []).find((l: any) => s < Date.parse(l.end_at) && s + DUR > Date.parse(l.start_at));
      if (o) { hits.push({ wd: x.wd, hm: x.hm, at: o.start_at, title: o.title }); break; }
    }
    if (hits.length) return json({ ok: false, error: "conflict", hits });
  }

  // reserva: dois toques no botao nao criam as aulas duas vezes
  const { data: got } = await db.from("trials").update({ status: "won", updated_at: new Date().toISOString() }).eq("id", t.id).neq("status", "won").select("id");
  if (!got?.length) return json({ ok: false, error: "already" });
  const made: any[] = [];
  let H: Record<string, string> = {};
  const url = "https://www.googleapis.com/calendar/v3/calendars/" + encodeURIComponent(link.calendar_id || "primary") + "/events";
  try {
    const tr = await (await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ client_id: CID, client_secret: SEC, refresh_token: link.refresh_token, grant_type: "refresh_token" }) })).json();
    if (!tr.access_token) throw new Error("token");
    H = { Authorization: "Bearer " + tr.access_token, "Content-Type": "application/json" };
    const { data: p } = t.user_id ? await db.from("profiles").select("name,email,tz").eq("id", t.user_id).maybeSingle() : { data: null };
    const { data: pl } = t.placement_id ? await db.from("placement").select("geo").eq("id", t.placement_id).maybeSingle() : { data: null };
    let tz = String((p as any)?.tz || (pl as any)?.geo?.tz || "America/Sao_Paulo");
    try { new Intl.DateTimeFormat("en", { timeZone: tz }); } catch (_) { tz = "America/Sao_Paulo"; }
    const base = String(t.title).replace(/\s*[-–]?\s*\bTN\b.*$/i, "").replace(/\s+/g, " ").trim();
    const title = base + (b.vip ? " VIP" : "") + " - " + (t.course === "es" ? "Etapa " : "Stg ") + stage;
    for (const x of list) {
      const ev: any = { summary: title, location: ZOOM, description: "Aula online pelo Zoom: " + ZOOM, recurrence: ["RRULE:FREQ=WEEKLY"], reminders: { useDefault: false, overrides: [{ method: "popup", minutes: 10 }] },
        start: { dateTime: new Date(x.at).toISOString(), timeZone: tz }, end: { dateTime: new Date(x.at + DUR).toISOString(), timeZone: tz } };
      if ((p as any)?.email) ev.attendees = [{ email: (p as any).email }];
      const r = await fetch(url + "?sendUpdates=none", { method: "POST", headers: H, body: JSON.stringify(ev) });
      if (!r.ok) throw new Error("agenda: " + r.status);
      made.push({ id: (await r.json()).id, wd: x.wd, hm: x.hm });
    }
    const { error } = await db.from("trials").update({ stage, plan: b.plan || null, slots, start_on: start, events: made, follow_at: null, due_at: null, updated_at: new Date().toISOString() }).eq("id", t.id);
    if (error) throw new Error("banco");
    return json({ ok: true, title, first: new Date(Math.min(...list.map((x: any) => x.at))).toISOString(), n: made.length });
  } catch (err) { // desfaz o que ja tinha sido criado
    for (const m of made) await fetch(url + "/" + encodeURIComponent(m.id) + "?sendUpdates=none", { method: "DELETE", headers: H }).catch(() => {});
    await db.from("trials").update({ status: t.status }).eq("id", t.id);
    return json({ ok: false, error: String(err) });
  }
});
