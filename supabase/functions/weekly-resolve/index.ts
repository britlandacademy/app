// weekly-resolve: o professor resolve, no painel, as respostas da confirmacao semanal (tabela weekly_confirm).
// Deploy com "Verify JWT" LIGADO. So o professor. Acoes (POST {action,id,...}):
//  confirm {id}        registra a confirmacao e, se as aulas propostas ainda nao existem, cria na agenda
//  ask {id, event?}    tira da agenda a aula que nao vai acontecer, da 1 aula a repor e avisa; sem event (aula ainda nao marcada) so avisa
import { createClient } from "npm:@supabase/supabase-js@2";
const URL_ = Deno.env.get("SUPABASE_URL")!;
const KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const CID = Deno.env.get("GOOGLE_CLIENT_ID")!;
const SEC = Deno.env.get("GOOGLE_CLIENT_SECRET")!;
const ZOOM = "https://us06web.zoom.us/j/2447679341?pwd=U0xuSmU0ek15MGlEd0phWHdoMllUUT09";
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, content-type, apikey, x-client-info", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const db = createClient(URL_, KEY, { auth: { persistSession: false } });
const json = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...cors, "Content-Type": "application/json" } });
const fmtP = (v: string | number) => { const p = new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", weekday: "short", hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit", hourCycle: "h23" }).formatToParts(new Date(v)); const g = (t: string) => p.find((x) => x.type === t)?.value || ""; return g("weekday").replace(".", "") + " " + g("day") + "/" + g("month") + " " + g("hour") + ":" + g("minute"); };
const sNote = async (uid: string, text: string) => { try { await db.from("student_msgs").insert({ user_id: uid, body: text, wa: true }); } catch (_) { /* opcional */ } };

async function cal() {
  const { data: link } = await db.from("gcal_link").select("*").eq("id", 1).maybeSingle();
  if (!link?.refresh_token) throw new Error("not_connected");
  const tr = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ client_id: CID, client_secret: SEC, refresh_token: link.refresh_token, grant_type: "refresh_token" }) });
  const t = await tr.json();
  if (!t.access_token) throw new Error("token: " + (t.error || "sem acesso"));
  return { H: { Authorization: "Bearer " + t.access_token, "Content-Type": "application/json" }, url: (p = "") => "https://www.googleapis.com/calendar/v3/calendars/" + encodeURIComponent(link.calendar_id || "primary") + "/events" + p + "?sendUpdates=none" };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const { data: usr } = await db.auth.getUser((req.headers.get("Authorization") || "").replace("Bearer ", ""));
  const uid = usr?.user?.id;
  if (!uid) return json({ error: "login" }, 401);
  const { data: me } = await db.from("profiles").select("is_admin").eq("id", uid).maybeSingle();
  if (!me?.is_admin) return json({ error: "forbidden" }, 403);
  const b = await req.json().catch(() => ({}));
  const { data: c } = await db.from("weekly_confirm").select("*").eq("id", String(b.id || "")).maybeSingle();
  if (!c) return json({ ok: false, error: "not_found" });
  if (c.resolved_at) return json({ ok: false, error: "resolved" });
  const now = new Date().toISOString();
  try {
    if (b.action === "confirm") {
      const made: string[] = [], busyAt: string[] = [];
      const slots = (c.kind === "none" && !c.created_lessons ? c.slots || [] : []).filter((s: any) => Date.parse(s.start) > Date.now());
      if (slots.length) {
        // marca antes de criar: dois toques nao criam aula em dobro
        const { data: lock } = await db.from("weekly_confirm").update({ created_lessons: true }).eq("id", c.id).eq("created_lessons", false).select("id");
        if (!lock?.length) return json({ ok: false, error: "resolved" });
        try {
          const g = await cal();
          const { data: ps } = await db.from("profiles").select("email").in("id", c.uids);
          for (const s of slots) {
            const { data: hit } = await db.from("lessons").select("id").lt("start_at", s.end).gt("end_at", s.start).limit(1);
            if (hit?.length) { busyAt.push(fmtP(s.start)); continue; }
            const r = await fetch(g.url(), { method: "POST", headers: g.H, body: JSON.stringify({ summary: s.title || c.target, start: { dateTime: s.start }, end: { dateTime: s.end }, location: ZOOM, reminders: { useDefault: false, overrides: [{ method: "popup", minutes: 10 }] }, attendees: (ps || []).filter((p: any) => p.email).map((p: any) => ({ email: p.email })) }) });
            if (!r.ok) throw new Error("agenda: " + r.status);
            const e = await r.json();
            for (const u of c.uids) await db.from("lessons").upsert({ id: e.id + ":" + u, user_id: u, title: s.title || c.target, start_at: s.start, end_at: s.end, meet_url: ZOOM, is_group: c.uids.length > 1, updated_at: now });
            made.push(fmtP(s.start));
          }
        } catch (err) { if (!made.length) await db.from("weekly_confirm").update({ created_lessons: false }).eq("id", c.id); throw err; }
      }
      // horario ocupado: continua na lista para o professor decidir
      await db.from("weekly_confirm").update(busyAt.length ? { reply_class: "declined", status: "declined" } : { reply_class: "confirmed", status: "confirmed", resolved_at: now }).eq("id", c.id);
      return json({ ok: true, made, busy: busyAt });
    }
    if (b.action === "ask") {
      const ev = String(b.event || "");
      if (!ev) {
        for (const u of c.uids) await sNote(u, "Tudo bem! Escolha o melhor horário para a sua aula em Minhas aulas, no app.");
        await db.from("weekly_confirm").update({ reply_class: "declined", status: "declined", resolved_at: now }).eq("id", c.id);
        return json({ ok: true });
      }
      if (/[:%]/.test(ev)) return json({ ok: false, error: "bad_request" }, 400);
      const { data: all } = await db.from("lessons").select("id,user_id,title,start_at").like("id", ev.replace(/_/g, "\\_") + ":%").not("user_id", "is", null);
      const ls = all || [];
      if (!ls.length || !ls.some((l: any) => c.uids.includes(l.user_id))) return json({ ok: false, error: "gone" });
      if (Date.parse(ls[0].start_at) <= Date.now()) return json({ ok: false, error: "past" });
      const g = await cal();
      const dr = await fetch(g.url("/" + encodeURIComponent(ev)), { method: "DELETE", headers: g.H });
      if (!dr.ok && dr.status !== 404 && dr.status !== 410) throw new Error("agenda: " + dr.status);
      const ids = ls.map((l: any) => l.id);
      await db.from("lessons").delete().in("id", ids);
      await db.from("lesson_requests").update({ status: "rejected", decided_at: now }).eq("status", "pending").in("lesson_id", ids);
      await db.from("class_credits").insert(ls.map((l: any) => ({ user_id: l.user_id, event_id: ev, title: l.title || "Aula", class_at: l.start_at, note: "remarcação" })));
      for (const l of ls) {
        const { count } = await db.from("class_credits").select("id", { count: "exact", head: true }).eq("user_id", l.user_id).is("made_up_at", null);
        const n = count || 1;
        await sNote(l.user_id, "Tudo bem! Sua aula de " + fmtP(l.start_at) + " saiu da agenda. Você tem " + n + (n > 1 ? " aulas a repor" : " aula a repor") + ". Escolha o novo horário em Minhas aulas, no app.");
      }
      await db.from("weekly_confirm").update({ reply_class: "declined", status: "declined", resolved_at: now }).eq("id", c.id);
      return json({ ok: true, n: ls.length });
    }
    return json({ ok: false, error: "unknown_action" }, 400);
  } catch (err) { return json({ ok: false, error: String((err as Error).message || err) }, 500); }
});
