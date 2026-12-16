// cal-feed: agenda pessoal do aluno em formato iCalendar (.ics), para assinar no Google Agenda, Apple Calendario ou Outlook.
// GET ?t=<codigo de public.cal_feed_tokens>. Deploy com "Verify JWT" DESLIGADO (o calendario do aluno busca o link sem login; o codigo e o segredo).
// v3.3.0. Aulas de 30 dias atras ate 90 dias a frente (public.lessons no ingles, es.lessons no espanhol).
import { createClient } from "npm:@supabase/supabase-js@2";
const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const ics = (d: string) => new Date(d).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const esc = (s: string) => String(s || "").replace(/\\/g, "\\\\").replace(/;/g, "\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
// linhas do iCalendar com no maximo 75 octetos (dobra com espaco)
function fold(line: string) {
  const b = new TextEncoder().encode(line);
  if (b.length <= 75) return line;
  const out: string[] = []; let cur = "", n = 0;
  for (const ch of line) { const l = new TextEncoder().encode(ch).length; if (n + l > (out.length ? 74 : 75)) { out.push(cur); cur = ""; n = 0; } cur += ch; n += l; }
  out.push(cur);
  return out.join("\r\n ");
}
Deno.serve(async (req) => {
  const t = new URL(req.url).searchParams.get("t") || "";
  if (!/^[0-9a-f]{20,64}$/.test(t)) return new Response("not found", { status: 404 });
  const { data: tk } = await db.from("cal_feed_tokens").select("user_id").eq("token", t).maybeSingle();
  if (!tk) return new Response("not found", { status: 404 });
  const { data: p } = await db.from("profiles").select("course,status").eq("id", tk.user_id).maybeSingle();
  if (!p || p.status !== "approved") return new Response("not found", { status: 404 });
  const es = p.course === "es";
  const sch = es ? db.schema("es") : db;
  const from = new Date(Date.now() - 30 * 86400e3).toISOString(), to = new Date(Date.now() + 90 * 86400e3).toISOString();
  const { data: ls } = await sch.from("lessons").select("id,title,start_at,end_at,meet_url,updated_at").eq("user_id", tk.user_id).gte("start_at", from).lte("start_at", to).order("start_at").limit(500);
  db.from("cal_feed_tokens").update({ last_hit: new Date().toISOString() }).eq("token", t).then(() => {}, () => {});
  const name = es ? "Britland Academy · Español" : "Britland Academy · English";
  const sum = es ? "Clase de español · Britland Academy" : "English lesson · Britland Academy";
  const L = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Britland Academy//Agenda//PT", "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
    "X-WR-CALNAME:" + esc(name), "X-WR-TIMEZONE:UTC", "REFRESH-INTERVAL;VALUE=DURATION:PT1H", "X-PUBLISHED-TTL:PT1H"];
  const now = ics(new Date().toISOString());
  for (const l of ls || []) {
    const url = l.meet_url || "";
    const mk = /reposi/i.test(l.title || "");
    L.push("BEGIN:VEVENT", "UID:" + esc(String(l.id).split(":")[0]) + "@britlandacademy.co.uk", "DTSTAMP:" + now,
      "DTSTART:" + ics(l.start_at), "DTEND:" + ics(l.end_at), "SUMMARY:" + esc(sum + (mk ? (es ? " (recuperación)" : " (make-up)") : "")),
      ...(url ? ["LOCATION:" + esc(url), "URL:" + esc(url)] : []),
      "DESCRIPTION:" + esc((url ? (es ? "Entrar a la clase: " : "Join the lesson: ") + url + "\n" : "") + "https://www.britlandacademy.co.uk/app/" + (es ? "espanol/" : "")),
      "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:" + esc(sum), "TRIGGER:-PT15M", "END:VALARM", "END:VEVENT");
  }
  L.push("END:VCALENDAR");
  return new Response(L.map(fold).join("\r\n") + "\r\n", { headers: { "Content-Type": "text/calendar; charset=utf-8", "Cache-Control": "public, max-age=900", "Content-Disposition": 'inline; filename="britland.ics"' } });
});
