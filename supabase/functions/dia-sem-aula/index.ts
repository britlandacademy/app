// dia-sem-aula: botao "Nao posso dar aula" da Agenda do professor. So admin.
// {acao:"ver", ate, fora?}                 -> aulas de agora ate a data e as mensagens prontas (nao muda nada)
// {acao:"fazer", eventos, textos?, dias?}  -> tira as aulas da agenda, da 1 aula a repor a cada aluno, avisa (app + WhatsApp) e bloqueia os dias
// {acao:"situacao", ref}                   -> quais mensagens do WhatsApp ja sairam
import { createClient } from "npm:@supabase/supabase-js@2";
const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const H = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, content-type, apikey, x-client-info", "Content-Type": "application/json" };
const json = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: H });
const SP = "America/Sao_Paulo", MAXD = 31;
const CID: Record<string, string> = { "America/Sao_Paulo": "Brasília", "America/Fortaleza": "Brasília", "America/Bahia": "Brasília", "America/Recife": "Brasília", "America/Belem": "Brasília", "Europe/Lisbon": "Lisboa", "Europe/London": "Londres", "Europe/Madrid": "Madri", "Europe/Rome": "Roma", "Europe/Berlin": "Berlim", "Europe/Zurich": "Zurique", "Europe/Amsterdam": "Amsterdã", "Europe/Brussels": "Bruxelas", "America/New_York": "Nova York", "Asia/Tokyo": "Tóquio", "America/Los_Angeles": "Los Angeles" };
const cid = (tz: string) => CID[tz] || tz.split("/").pop()!.replace(/_/g, " ");
const dia = (t: number, tz: string) => new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(t));
const hora = (t: number, tz: string) => { const [h, m] = new Intl.DateTimeFormat("en-GB", { timeZone: tz, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date(t)).split(":"); return +h + "h" + (m === "00" ? "" : m); };
const lista = (a: string[]) => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " e " + a[a.length - 1];
const quando = (t: number, tz: string, agora: number) => { const d = dia(t, tz); if (d === dia(agora, tz)) return "de hoje"; if (d === dia(agora + 864e5, tz)) return "de amanhã"; const w = new Intl.DateTimeFormat("pt-BR", { timeZone: tz, weekday: "long" }).format(new Date(t)).replace("-feira", ""); return "de " + w + ", " + d.slice(8) + "/" + d.slice(5, 7); };
type Al = { id: string; nome: string; tz: string; wa: string; fone: string; teste: boolean };
type Au = { k: string; titulo: string; t: number; uids: string[] };
const okTz = (z: string) => { try { new Intl.DateTimeFormat("en", { timeZone: z }); return z; } catch { return SP; } };

// texto aprovado pelo Paulo em 25/12/2026
function texto(nomes: string[], tzs: string[], aulas: Au[], agora: number) {
  const zs = [...new Set(tzs)], tz0 = zs[0];
  const h = (t: number) => { const by = new Map<string, string[]>(); for (const z of zs) { const k = hora(t, z); by.set(k, [...(by.get(k) || []), cid(z)]); }
    const p = [...by].map(([k, c]) => [k, lista([...new Set(c)])]); return p.length === 1 ? `às ${p[0][0]}` : lista(p.map(([k, c]) => `às ${k} em ${c}`)); };
  const mesmo = aulas.every((a) => new Set(zs.map((z) => hora(a.t, z))).size === 1), fuso = mesmo ? ` (horário de ${lista([...new Set(zs.map(cid))])})` : "";
  const varias = aulas.length > 1, plural = nomes.length > 1;
  return `Oi, ${lista(nomes)}! Tive um imprevisto e não vou conseguir dar ${varias ? "as nossas aulas" : "a nossa aula"} ${lista(aulas.map((a) => quando(a.t, tz0, agora) + ", " + h(a.t)))}${fuso}. ${varias ? "Elas ficam como aulas a repor. " : "Ela fica como aula a repor. "}${plural ? "Escolham" : "Escolha"} ${varias ? "os novos horários" : "o novo horário"} no app: Agenda, Marcar reposição.`;
}

async function dados(de: number, ate: number, so?: string[]) {
  const { data: ls, error } = await db.from("lessons").select("id,user_id,title,start_at,is_group").gt("start_at", new Date(de).toISOString()).lte("start_at", new Date(ate).toISOString()).order("start_at").limit(500);
  if (error) throw new Error(error.message);
  const { data: ps } = await db.from("profiles").select("id,name,display_name,tz,wa_group,phone,is_test,is_admin");
  const { data: gs } = await db.from("class_groups").select("id,wa_group"), { data: gm } = await db.from("class_group_members").select("group_id,user_id");
  const al = new Map<string, Al>((ps || []).filter((p: any) => !p.is_admin).map((p: any) => [p.id, { id: p.id, nome: String(p.display_name || p.name || "").trim().split(/\s+/)[0] || "Aluno", tz: okTz(p.tz || SP), wa: p.wa_group || "", fone: String(p.phone || "").replace(/\D/g, ""), teste: !!p.is_test }]));
  const m = new Map<string, Au>(), sem: { titulo: string; t: number }[] = [];
  for (const l of ls || []) {
    const k = String(l.id).split(":")[0]; if (so && !so.includes(k)) continue;
    if (!l.user_id || !al.has(l.user_id) || /\bTN\b/.test(l.title || "")) { if (!so) sem.push({ titulo: l.title || "Compromisso", t: Date.parse(l.start_at) }); continue; }
    const a = m.get(k) || { k, titulo: l.title || "Aula", t: Date.parse(l.start_at), uids: [] }; a.uids.push(l.user_id); m.set(k, a);
  }
  const turma = (u: string[]) => (gs || []).find((g: any) => u.every((x) => (gm || []).some((y: any) => y.group_id === g.id && y.user_id === x)));
  return { al, aulas: [...m.values()], sem, turma };
}
// uma mensagem por destinatario: turma inteira no grupo dela; os outros, um a um
function mensagens(d: Awaited<ReturnType<typeof dados>>, aulas: Au[], agora: number) {
  const m = new Map<string, { id: string; uids: string[]; wa: string; aulas: Au[] }>();
  for (const a of aulas) {
    const g = a.uids.length > 1 ? d.turma(a.uids) : null;
    const dest = g?.wa_group ? [{ id: "g" + g.id, uids: a.uids, wa: g.wa_group }] : a.uids.map((u) => ({ id: u, uids: [u], wa: d.al.get(u)!.wa }));
    for (const x of dest) { const e = m.get(x.id) || { ...x, aulas: [] }; e.uids = [...new Set([...e.uids, ...x.uids])]; e.aulas.push(a); m.set(x.id, e); }
  }
  return [...m.values()].map((e) => { const s = e.uids.map((u) => d.al.get(u)!); return { id: e.id, uids: e.uids, nomes: lista(s.map((x) => x.nome)), wa: e.wa, fone: s.length === 1 ? s[0].fone : "", eventos: e.aulas.map((a) => a.k), texto: texto(s.map((x) => x.nome), s.map((x) => x.tz), e.aulas, agora) }; });
}
async function token(link: any) {
  const r = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ client_id: Deno.env.get("GOOGLE_CLIENT_ID")!, client_secret: Deno.env.get("GOOGLE_CLIENT_SECRET")!, refresh_token: link.refresh_token, grant_type: "refresh_token" }) });
  const t = await r.json(); if (!t.access_token) throw new Error("A ligação com o Google Agenda caiu. Toque em Reconectar na Agenda."); return t.access_token as string;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: H });
  const b = await req.json().catch(() => ({})), agora = Date.now();
  let teste = false;
  if (b.teste) { // teste interno: codigo de uso unico (ai_selftest, 10 min). "fazer" so aceita aulas do aluno de teste
    const { data } = await db.from("ai_selftest").delete().eq("token", String(b.teste)).gte("created_at", new Date(agora - 600e3).toISOString()).select("token");
    if (!data?.length) return json({ ok: false, erro: "Pedido inválido." }, 403); teste = true;
  } else {
    const { data: u } = await db.auth.getUser((req.headers.get("authorization") || "").replace(/^Bearer /i, ""));
    if (!u?.user) return json({ ok: false, erro: "Entre no app de novo." }, 401);
    const { data: p } = await db.from("profiles").select("is_admin").eq("id", u.user.id).maybeSingle();
    if (!p?.is_admin) return json({ ok: false, erro: "Só o professor pode usar." }, 403);
  }
  try {
    if (b.acao === "ver") {
      const ate = Math.min(Date.parse(String(b.ate || "")) || 0, agora + MAXD * 864e5); if (ate <= agora) return json({ ok: true, aulas: [], msgs: [], sem: [] });
      const fora = (Array.isArray(b.fora) ? b.fora : []).map(String), d = await dados(agora, ate);
      return json({ ok: true, sem: d.sem, aulas: d.aulas.map((a) => ({ k: a.k, t: a.t, titulo: a.titulo, nomes: lista(a.uids.map((u) => d.al.get(u)!.nome)), semWa: !(a.uids.length > 1 && d.turma(a.uids)?.wa_group) && a.uids.some((u) => !d.al.get(u)!.wa) })), msgs: mensagens(d, d.aulas.filter((a) => !fora.includes(a.k)), agora) });
    }
    if (b.acao === "situacao") {
      const ref = String(b.ref || ""); if (!/^off-[0-9a-f-]{36}$/.test(ref)) return json({ ok: false, erro: "Pedido inválido." }, 400);
      const { data } = await db.from("wa_outbox").select("ref,status").like("ref", ref + "|%"); return json({ ok: true, wa: Object.fromEntries((data || []).map((x: any) => [x.ref.split("|")[1], x.status])) });
    }
    if (b.acao !== "fazer") return json({ ok: false, erro: "Pedido inválido." }, 400);
    const evs = [...new Set((Array.isArray(b.eventos) ? b.eventos : []).map(String))].filter((k) => /^[A-Za-z0-9_@.-]{5,200}$/.test(k)).slice(0, 80); if (!evs.length) return json({ ok: false, erro: "Escolha ao menos uma aula." }, 400);
    const d = await dados(agora, agora + (MAXD + (teste ? 60 : 0)) * 864e5, evs);
    if (teste && d.aulas.some((a) => a.uids.some((u) => !d.al.get(u)!.teste))) return json({ ok: false, erro: "Teste só com o aluno de teste." }, 403);
    const { data: link } = await db.from("gcal_link").select("*").eq("id", 1).maybeSingle(); if (!link?.refresh_token) return json({ ok: false, erro: "O Google Agenda não está conectado." });
    const tok = await token(link), base = "https://www.googleapis.com/calendar/v3/calendars/" + encodeURIComponent(link.calendar_id || "primary") + "/events/", feitas: Au[] = [], falhas: string[] = [], now = new Date().toISOString();
    for (const a of d.aulas) {
      try {
        const r = await fetch(base + encodeURIComponent(a.k) + "?sendUpdates=none", { method: "DELETE", headers: { Authorization: "Bearer " + tok } });
        if (!r.ok && r.status !== 404 && r.status !== 410) throw new Error("agenda " + r.status);
        const { data: tem } = await db.from("class_credits").select("user_id").eq("event_id", a.k), ja = new Set((tem || []).map((x: any) => x.user_id));
        const cr = a.uids.filter((u) => !ja.has(u)).map((u) => ({ user_id: u, event_id: a.k, title: a.titulo, class_at: new Date(a.t).toISOString(), note: "imprevisto do professor" }));
        if (cr.length) { const { error } = await db.from("class_credits").insert(cr); if (error) throw new Error("credito " + error.message); }
        await db.from("lessons").delete().in("id", a.uids.map((u) => a.k + ":" + u));
        await db.from("lesson_requests").update({ status: "rejected", decided_at: now }).eq("status", "pending").in("lesson_id", a.uids.map((u) => a.k + ":" + u));
        feitas.push(a);
      } catch (e) { console.error("dia-sem-aula", a.k, String(e)); falhas.push(a.titulo + ", " + hora(a.t, SP)); }
    }
    const ref = "off-" + crypto.randomUUID(), okK = new Set(feitas.map((a) => a.k)), tx = b.textos && typeof b.textos === "object" ? b.textos : {}, out: any[] = [];
    for (const m of mensagens(d, feitas, agora)) {
      const todos = mensagens(d, d.aulas, agora).find((x) => x.id === m.id)!.eventos.every((k) => okK.has(k)), ed = String(tx[m.id] || "").trim().slice(0, 900), t = ed && todos ? ed : m.texto;
      for (const u of m.uids) {
        await db.from("student_msgs").insert({ user_id: u, body: t, url: "index.html", skip_list: true, wa: false });
        await db.from("notifications").insert({ user_id: u, kind: "msg", body: t, url: "index.html", crit: true, expires_at: new Date(agora + 14 * 864e5).toISOString() });
      }
      let wa = "sem";
      if (m.wa) { const { error } = await db.rpc("wa_urgente", { p_ref: ref + "|" + m.id, p_user: m.uids[0], p_target: m.wa, p_tz: d.al.get(m.uids[0])!.tz, p_text: t }); wa = error ? "missed" : "queued"; if (error) console.error("wa", error.message); }
      out.push({ id: m.id, nomes: m.nomes, fone: m.fone, turma: m.uids.length > 1, texto: t, wa });
    }
    // bloqueia o dia so se nao sobrou nenhuma aula nele: bloquear um dia com aula fixa faria o gcal-sync cancelar a que ficou
    const bloq: string[] = [];
    for (const x of teste ? [] : (Array.isArray(b.dias) ? b.dias : []).map(String).filter((x: string) => /^\d{4}-\d\d-\d\d$/.test(x)).slice(0, MAXD)) {
      const { count } = await db.from("lessons").select("id", { count: "exact", head: true }).gt("start_at", now).gte("start_at", x + "T00:00:00-03:00").lte("start_at", x + "T23:59:59-03:00").not("user_id", "is", null);
      if (count) continue; const { error } = await db.from("availability_blocks").upsert({ day: x, note: "Imprevisto" }, { onConflict: "day", ignoreDuplicates: true }); if (!error) bloq.push(x);
    }
    return json({ ok: true, ref, n: feitas.length, falhas, msgs: out, bloqueados: bloq });
  } catch (e) { console.error("dia-sem-aula", e); return json({ ok: false, erro: /Reconectar/.test(String(e)) ? (e as Error).message : "Não deu certo agora. Atualize a Agenda, veja o que já saiu e tente de novo." }, 500); }
});
