// audio-daily-report: e-mail diario com os audios gerados nas ultimas 24 h (Listening, vozes do simulado, readings e sotaques) e aviso de fila parada. Sem IA.
// Cron as 8h de Brasilia (11:00 UTC). Segredos reutilizados: SMTP_USER, SMTP_PASS, MAIL_FROM. Destinos: britlandacademy@gmail.com e pscenesp@gmail.com.
// Trava: no maximo 1 envio a cada 20 h (marca em listen_log), entao chamadas externas repetidas nao disparam e-mails.
import { createClient } from "npm:@supabase/supabase-js@2";
const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
// denomailer estraga assunto longo com acento (quebra a linha e perde letras): aqui ele sai do texto original, em palavras codificadas curtas (RFC 2047)
const okSubject = (s: string) => (m: any) => {
  const w: string[] = []; let b: number[] = [];
  const flush = () => { if (b.length) w.push("=?utf-8?B?" + btoa(String.fromCharCode(...b)) + "?="); b = []; };
  for (const c of s) { const e = [...new TextEncoder().encode(c)]; if (b.length + e.length > 42) flush(); b.push(...e); } flush();
  m.subject = w.join("\r\n "); return m;
};
const TO = ["britlandacademy@gmail.com", "pscenesp@gmail.com"];
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const BRT = (d: string) => new Date(new Date(d).getTime() - 3 * 3600e3).toISOString().slice(11, 16);
const DIA = (d: string) => { const x = new Date(new Date(d).getTime() - 3 * 3600e3).toISOString(); return `${x.slice(8, 10)}/${x.slice(5, 7)}`; };
async function count(table: string, status: string) {
  const { count: c } = await db.from(table).select("*", { count: "exact", head: true }).eq("status", status); return c || 0;
}
function groupBy(paths: string[], keyf: (p: string) => string) {
  const m: Record<string, number> = {}; for (const p of paths) { const k = keyf(p); m[k] = (m[k] || 0) + 1; }
  return Object.entries(m).sort((a, b) => a[0].localeCompare(b[0], "en", { numeric: true }));
}
// fila parada: tem pendencias e o agendamento esta desligado, ou nada ficou pronto ha mais de 48 h
function stalled(name: string, pend: number, on: boolean, last: string | null): string {
  if (!pend) return "";
  if (!on) return `${name}: ${pend} pendentes e a geração automática está DESLIGADA.`;
  if (last && Date.now() - Date.parse(last) > 48 * 3600e3) return `${name}: ${pend} pendentes e nenhum áudio novo desde ${DIA(last)}.`;
  return "";
}
Deno.serve(async () => {
  const now = Date.now(), since = new Date(now - 24 * 3600e3).toISOString();
  const { data: last } = await db.from("listen_log").select("at").eq("msg->>report", "true").gte("at", new Date(now - 20 * 3600e3).toISOString()).limit(1);
  if (last && last.length) return new Response(JSON.stringify({ skip: "ja enviado" }), { headers: { "content-type": "application/json" } });
  const { data: st, error: stErr } = await db.rpc("audio_queue_state");

  // Listening (exercicios das licoes 1 a 27)
  const { data: lis } = await db.from("listen_audio").select("path,updated_at").eq("status", "done").gte("updated_at", since).order("path").limit(500);
  const lisNew = lis || [];
  const lisDone = await count("listen_audio", "done"), lisPend = await count("listen_audio", "pending"), lisErr = await count("listen_audio", "error");
  const lisLine = (p: string) => { const m = p.match(/^(Stage \d+)\/Exercises\/Listening Lesson (\d+) (\d+)\.wav$/); return m ? `${m[1]}, lição ${+m[2]}, frase ${m[3]}` : p; };

  // Vozes do simulado (tts_jobs) e textos de leitura (reading_audio)
  const { data: mk } = await db.from("tts_jobs").select("path").eq("status", "done").gte("updated_at", since).limit(2000);
  const mkNew = (mk || []).map((r: any) => r.path as string);
  const mkDone = await count("tts_jobs", "done"), mkPend = await count("tts_jobs", "pending"), mkErr = await count("tts_jobs", "error");
  const { data: rd } = await db.from("reading_audio").select("lesson,sec").eq("status", "done").gte("updated_at", since).order("lesson").limit(2000);
  const rdNew = (rd || []).map((r: any) => `Lição ${r.lesson} (${r.sec})`);
  const rdDone = await count("reading_audio", "done"), rdPend = await count("reading_audio", "pending"), rdErr = await count("reading_audio", "error"), rdHold = await count("reading_audio", "hold");

  // Sotaques Cockney e Texas (accent_jobs)
  const VN: Record<string, string> = { "en-ck": "Cockney (mulher)", "en-ck-m": "Cockney (homem)", "en-tx": "Texas (mulher)", "en-tx-m": "Texas (homem)" };
  const { data: ac } = await db.from("accent_jobs").select("voice").eq("status", "done").gte("updated_at", since).limit(1000);
  const acNew = (ac || []).map((r: any) => VN[r.voice] || r.voice);
  const acDone = await count("accent_jobs", "done"), acPend = await count("accent_jobs", "pending"), acErr = await count("accent_jobs", "error");

  const alerts = stErr || !st ? ["Não foi possível conferir se as filas estão ligadas."] : [
    stalled("Vozes do simulado", mkPend + mkErr, st.mock_on, st.mock_last),
    stalled("Textos de leitura", rdPend + rdErr, st.reading_on, st.reading_last),
    stalled("Exercícios de Listening", lisPend + lisErr, st.listen_on, st.listen_last),
    stalled("Sotaques Cockney e Texas", acPend, st.accent_on, st.accent_last),
  ].filter(Boolean);

  const mkGroups = groupBy(mkNew, (p) => p.split("/").slice(0, -1).join("/") || p);
  const rdGroups = groupBy(rdNew, (p) => p);
  const total = lisNew.length + mkNew.length + rdNew.length + acNew.length;

  const box = (title: string, novos: number, done: number, pend: number, err: number, hold: number, extra: string) =>
    `<h3 style="margin:18px 0 4px">${title}</h3><p style="margin:0"><b>${novos}</b> novos nas últimas 24 h. Prontos: ${done} de ${done + pend + err + hold}. Pendentes: ${pend}${hold ? `. Em espera: ${hold}` : ""}${err ? `. <span style="color:#b00020">Com erro: ${err}</span>` : ""}.</p>${extra}`;
  const list = (items: string[]) => items.length ? `<ul style="margin:6px 0 0;padding-left:18px;font-size:13px">${items.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : "";
  const warn = alerts.length ? `<div style="border:2px solid #b00020;border-radius:8px;padding:10px 12px;margin:10px 0;color:#b00020"><b>Atenção: fila parada</b>${list(alerts as string[])}</div>` : "";
  const pausa = st?.paused ? `<p style="margin:4px 0 0;font-size:13px">Pausados de propósito até terminarem as frases prioritárias de Cockney e Texas.</p>` : "";

  const html = `<div style="font-family:Arial,sans-serif;max-width:600px;color:#0B2447"><h2 style="margin:0 0 6px">Áudios gerados nas últimas 24 h</h2><p style="margin:0 0 4px">Total: <b>${total}</b> áudios novos.</p>${warn}`
    + box("Sotaques Cockney e Texas (frases dos exercícios)", acNew.length, acDone, acPend, acErr, 0, list(groupBy(acNew, (p) => p).map(([k, n]) => `${k}: ${n}`)))
    + box("Textos de leitura (readings)", rdNew.length, rdDone, rdPend, rdErr, rdHold, pausa + list(rdGroups.slice(0, 20).map(([k, n]) => `${k}: ${n}`)) + (rdGroups.length > 20 ? `<p style="font-size:12px;margin:4px 0 0">e mais ${rdGroups.length - 20}</p>` : ""))
    + box("Vozes do simulado", mkNew.length, mkDone, mkPend, mkErr, 0, pausa + list(mkGroups.slice(0, 20).map(([k, n]) => `${k}: ${n}`)) + (mkGroups.length > 20 ? `<p style="font-size:12px;margin:4px 0 0">e mais ${mkGroups.length - 20} grupos</p>` : ""))
    + box("Exercícios de Listening (Stages 1 e 2)", lisNew.length, lisDone, lisPend, lisErr, 0, list(lisNew.map((r: any) => `${lisLine(r.path)} (${BRT(r.updated_at)}h)`)))
    + `<p style="color:#5b6b85;font-size:12px;margin-top:20px">Resumo automático do Supabase, enviado todo dia às 8h (Brasília). Horários em Brasília.</p></div>`;

  let mailed = false, err = "";
  try {
    const pass = (Deno.env.get("SMTP_PASS") || "").replace(/\s/g, ""), u = Deno.env.get("SMTP_USER");
    if (!pass || !u) throw new Error("sem SMTP");
    const { SMTPClient } = await import("https://deno.land/x/denomailer@1.6.0/mod.ts");
    const subject = `Britland: ${alerts.length ? "ATENÇÃO, fila parada. " : ""}${total} áudios gerados nas últimas 24 h`;
    const cl = new SMTPClient({ connection: { hostname: "smtp.gmail.com", port: 465, tls: true, auth: { username: u, password: pass } }, client: { preprocessors: [okSubject(subject)] } });
    await cl.send({ from: Deno.env.get("MAIL_FROM") || u, to: TO, subject, content: "auto", html });
    await cl.close(); mailed = true;
    await db.from("listen_log").insert({ msg: { report: "true", total } });
  } catch (e) { err = String((e as Error).message || e).slice(0, 200); }
  return new Response(JSON.stringify({ mailed, total, err, alerts }), { headers: { "content-type": "application/json" } });
});
