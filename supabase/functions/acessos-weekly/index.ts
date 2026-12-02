// acessos-weekly: orientacao semanal da IA sobre os acessos ao site e ao app.
// Toda segunda 9h (Brasilia) o cron chama; tambem pode ser chamada pelo painel com {force:true}.
// Le public.site_visits, pede ao Gemini um plano curto, grava em public.site_insights e envia e-mail ao professor.
// Deploy com "Verify JWT" DESLIGADO. Segredos: GEMINI_API_KEY, SMTP_USER, SMTP_PASS, MAIL_FROM, WEEKLY_EMAIL (opcional).
import { createClient } from "npm:@supabase/supabase-js@2";
const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const H = { "content-type": "application/json", "access-control-allow-origin": "*", "access-control-allow-headers": "*" };
const out = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: H });
const MAIL_TO = Deno.env.get("WEEKLY_EMAIL") || "britlandacademy@gmail.com";
const top = (m: Record<string, number>, n = 6) => Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, n);
function summarize(rows: any[]) {
  const c = { v: rows.length, dur: 0, scroll50: 0, plano: 0, wa: 0, paises: {} as any, origens: {} as any, aparelhos: {} as any, cliques: {} as any, logados: 0 };
  for (const r of rows) {
    c.dur += r.dur_s || 0; if ((r.max_scroll || 0) >= 50) c.scroll50++; if (r.logged) c.logados++;
    const cl: string[] = r.clicks || [];
    if (cl.some((x) => /^plano/i.test(x))) c.plano++; if (cl.some((x) => /whatsapp/i.test(x))) c.wa++;
    const k = r.country || "desconhecido"; c.paises[k] = (c.paises[k] || 0) + 1;
    const o = r.origin || r.ref_host || "direto"; c.origens[o] = (c.origens[o] || 0) + 1;
    c.aparelhos[r.device || "?"] = (c.aparelhos[r.device || "?"] || 0) + 1;
    for (const x of cl) c.cliques[x] = (c.cliques[x] || 0) + 1;
  }
  return { visitas: c.v, tempo_medio_s: c.v ? Math.round(c.dur / c.v) : 0, rolaram_50: c.scroll50, clicaram_plano: c.plano, clicaram_whatsapp: c.wa, alunos_logados: c.logados, paises: top(c.paises), origens: top(c.origens), aparelhos: top(c.aparelhos), cliques: top(c.cliques, 10) };
}
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: H });
  let force = false; try { force = !!(await req.json()).force; } catch (_) { /* cron sem corpo */ }
  const now = Date.now(), monday = new Date(now - ((new Date(now - 3 * 3600e3).getUTCDay() + 6) % 7) * 864e5 - 3 * 3600e3).toISOString().slice(0, 10);
  if (!force) { const { data } = await db.from("site_insights").select("id").eq("week_start", monday).maybeSingle(); if (data) return out({ skip: "ja gerado" }); }
  const since = new Date(now - 7 * 864e5).toISOString(), before = new Date(now - 14 * 864e5).toISOString();
  const { data: a } = await db.from("site_visits").select("*").gte("created_at", since).limit(5000);
  const { data: b } = await db.from("site_visits").select("*").gte("created_at", before).lt("created_at", since).limit(5000);
  const cur = summarize(a || []), prev = summarize(b || []);
  const key = Deno.env.get("GEMINI_API_KEY");
  let body = "";
  if (!key) body = "Sem chave da IA configurada. Resumo da semana: " + JSON.stringify(cur);
  else {
    const prompt = `Você é consultor de marketing de uma escola online de idiomas (Britland Academy, método direto Callan, alunos no Brasil, Irlanda, Portugal e Reino Unido). Escreva em português do Brasil, tom direto e prático, para o dono (professor Paulo). Dados dos visitantes do site e do app (sem dados pessoais).
Semana atual: ${JSON.stringify(cur)}
Semana anterior: ${JSON.stringify(prev)}
Faça: (1) 2 frases com o que mudou; (2) 3 ações concretas e específicas para aumentar visitas e conversão de leads na próxima semana (use países, origens, cliques e aparelhos dos dados); (3) 1 teste simples para fazer (A/B). Máximo 180 palavras, sem tabelas, sem emojis. Se houver poucos dados, diga isso e dê ações para gerar tráfego.`;
    const r = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=" + key, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }) });
    const j = await r.json().catch(() => ({}));
    body = j?.candidates?.[0]?.content?.parts?.map((x: any) => x.text).join("") || "A IA não respondeu. Resumo: " + JSON.stringify(cur);
  }
  const row = { week_start: monday, body, stats: { atual: cur, anterior: prev } };
  const { error } = await db.from("site_insights").upsert(row, { onConflict: "week_start" });
  if (error) return out({ error: error.message }, 500);
  let mailed = false;
  try {
    const pass = (Deno.env.get("SMTP_PASS") || "").replace(/\s/g, ""), u = Deno.env.get("SMTP_USER");
    if (pass && u) {
      const { SMTPClient } = await import("https://deno.land/x/denomailer@1.6.0/mod.ts");
      const cl = new SMTPClient({ connection: { hostname: "smtp.gmail.com", port: 465, tls: true, auth: { username: u, password: pass } } });
      const html = `<div style="font-family:Arial,sans-serif;max-width:560px;color:#0B2447"><h2>Orientação da semana: acessos</h2><p>${cur.visitas} visitas (semana anterior: ${prev.visitas}), tempo médio ${cur.tempo_medio_s}s, ${cur.clicaram_plano} cliques em planos e ${cur.clicaram_whatsapp} no WhatsApp.</p><p style="white-space:pre-wrap">${body.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</p><p style="color:#5b6b85;font-size:12px">Veja o detalhe em Painel, Mais, Acessos.</p></div>`;
      await cl.send({ from: Deno.env.get("MAIL_FROM") || u, to: MAIL_TO, subject: "Britland: orientação semanal de acessos", content: "auto", html });
      await cl.close(); mailed = true;
      await db.from("site_insights").update({ mailed_at: new Date().toISOString() }).eq("week_start", monday);
    }
  } catch (_) { /* e-mail e opcional */ }
  return out({ ok: true, mailed });
});
