// sheet-push: o professor envia presenca, paragrafo, ultima palavra, leitura, ditado, atraso e insercao de linha de uma aula para a planilha (Apps Script).
import { createClient } from "npm:@supabase/supabase-js@2";
const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, content-type, apikey, x-client-info", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const json = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...cors, "Content-Type": "application/json" } });
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const jwt = (req.headers.get("Authorization") || "").replace("Bearer ", "");
  const { data: usr } = await db.auth.getUser(jwt);
  const uid = usr?.user?.id;
  if (!uid) return json({ error: "login" }, 401);
  const { data: me } = await db.from("profiles").select("is_admin").eq("id", uid).maybeSingle();
  if (!me?.is_admin) return json({ error: "forbidden" }, 403);
  const b = await req.json().catch(() => ({}));
  if (!b.sheetName || !b.lesson) return json({ ok: false, error: "bad_request" }, 400);
  const { data: cfg } = await db.from("teacher_cfg").select("value").eq("key", "sheet_webhook").maybeSingle();
  const c: any = cfg?.value;
  if (!c?.url || !c?.secret) return json({ ok: false, error: "not_configured" });
  try {
    const out: any = {};
    for (const k of Object.keys(b)) if (b[k] !== undefined && b[k] !== null && b[k] !== "") out[k] = b[k];
    if (out.action === "newStudent" && typeof out.start === "string") {
      out.start = out.start.slice(0, 10);
    }
    if (out.sheetName && out.attendance && typeof out.attendance === "object") {
      const { data: pt } = await db.from("plan_tabs").select("students").eq("sheet_name", String(out.sheetName)).maybeSingle();
      if (Array.isArray(pt?.students) && pt.students.length) {
        const cols = pt.students.map((s: unknown) => String(s || "").trim()).filter(Boolean);
        const resolveCol = (k: string) => {
          const kl = k.trim().toLowerCase();
          const ex = cols.find((s) => s.toLowerCase() === kl);
          if (ex) return ex;
          const fw = kl.split(/\s+/)[0];
          const m = cols.filter((s) => s.toLowerCase().split(/\s+/)[0] === fw);
          return m.length === 1 ? m[0] : k;
        };
        const nextAtt: Record<string, unknown> = {};
        for (const k of Object.keys(out.attendance)) nextAtt[resolveCol(k)] = out.attendance[k];
        out.attendance = nextAtt;
        if (out.late && typeof out.late === "object") {
          const nextLate: Record<string, unknown> = {};
          for (const k of Object.keys(out.late)) nextLate[resolveCol(k)] = out.late[k];
          out.late = nextLate;
        }
      }
    }
    out.token = c.secret; out.sheetName = String(b.sheetName); out.lesson = Number(b.lesson);
    const r = await fetch(c.url, { method: "POST", redirect: "follow", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(out) });
    const t = await r.text();
    let j: any; try { j = JSON.parse(t); } catch (_) { return json({ ok: false, error: "resposta_invalida" }); }
    return json(j);
  } catch (err) { return json({ ok: false, error: String(err) }, 500); }
});
