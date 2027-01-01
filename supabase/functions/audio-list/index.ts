import { createClient } from "npm:@supabase/supabase-js@2";
// audio-list: lista ATUAL de palavras e frases que o Game Mode pode falar (licoes, exercicios, workbook e banco de gramatica).
// GET ?k=<token>            -> {en:{words,sentences},es:{words,sentences}} (usada pelo gerar-audios-game.py)
// GET ?k=<token>&stats=1    -> quantas faltam por voz no R2 (cabecalho x-sync-token)
const W = "https://britland-audio.pscenesp.workers.dev";
const BL = /_{2,}/, KEYS = ["opts", "o", "bank", "pics", "words"], TOK = ["shown", "from", "s", "good"];
const clean = (t: any) => String(t).replace(/<[^>]+>/g, "").replace(/\u00a0/g, " ").replace(/^~+/, "").replace(/\s+/g, " ").trim();
const slug = (w: string) => { const q = w.trim().endsWith("?"), b = w.toLowerCase().replace(/^[ ?!.,;:"']+|[ ?!.,;:"']+$/g, "").replace(/[^a-z0-9áéíóúüñ'-]+/g, ""); return b ? (q ? b + "__q" : b) : ""; };
const norm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, " ");
// mesma regra do js/duo.js: pergunta com ___ + resposta certa = frase completa
function filled(q: any, a: any): string {
  q = String(q || "").replace(/\[[^\]]*\]|\([^)]*\)/g, " "); a = String(a || "").replace(/\s+/g, " ").trim();
  const B = /_{2,}/g, n = (q.match(B) || []).length; if (!n || !a || /^ok$/i.test(a)) return "";
  if (n === 1 && /[.?!]$/.test(a) && a.split(" ").length > 2) return "";
  const p = n === 1 ? [a] : a.split(/\s*(?:\.{3}|\u2026|\/)\s*/); if (p.length !== n) return "";
  const t = q.split(/\n|\s[\u2014\u2013]\s/).filter((l: string) => /_{2,}/.test(l)).join(" ")
    .replace(/(^|[\s'"\u2018\u201c])[A-Z]:\s/g, "$1 ").replace(/[\u201c\u201d\u2018"]/g, " ").replace(/(^|\s)['\u2019]+/g, "$1").replace(/([.?!,])['\u2019]+/g, "$1").replace(/['\u2019](?=\s|$)/g, "");
  const s = t.match(/[^.?!]+[.?!]*\s*/g) || [t]; let k = s.filter((x: string) => /_{2,}/.test(x)).join("");
  if (!/[a-z\u00e0-\u00ff]/i.test(k.replace(B, ""))) return "";
  let i = 0; k = k.replace(B, () => " " + p[i++] + " "); if (i !== n || /_{2,}/.test(k)) return "";
  k = k.replace(/\s+/g, " ").replace(/\s+([.,;:!?])/g, "$1").replace(/([.?!])\1+$/, "$1").replace(/^[\s,;:.\-\u2013\u2014]+/, "").trim();
  return k.split(" ").length > 1 && k.length <= 180 ? k.charAt(0).toUpperCase() + k.slice(1) : "";
}
// mesmas regras do js/duo.js (sayFix e whole): se mudar aqui, mude la
const sayFix = (s: any) => String(s || "").replace(/\s*\([^)]*\)/g, "").replace(/\s+\u2014\s+/g, " ").replace(/([a-z])\/([a-z])/gi, "$1 or $2").replace(/\s+/g, " ").replace(/\s+([.,;:!?])/g, "$1").replace(/([.?!])\1+$/, "$1").trim();
function whole(q: any, a: any, opts: any[]): string {
  q = String(q || "").replace(/\s+/g, " ").trim(); a = String(a || "").replace(/\s+/g, " ").trim(); if (!q || !a) return "";
  const n = (q.match(/_{2,}/g) || []).length; let t = ""; if (n && a.includes(" ")) return "";
  if (n === 1) t = /^ok$/i.test(a) ? q.replace(/_{2,}/, " ") : q.replace(/\s[\u2014\u2013]\s(?=_)/, " ").replace(/_{2,}/, () => a).replace(/([.?!])[.]/g, "$1");
  else if (!n) { let best = ""; (opts || []).forEach((o: any) => { o = String(o).replace(/\s+/g, " ").trim(); if (!o || o === a) return; [a + "/" + o, a + " / " + o, o + "/" + a, o + " / " + a].forEach((p) => { const i = q.toLowerCase().indexOf(p.toLowerCase()); if (i >= 0 && p.length > best.length && !/[a-z]/i.test(q.charAt(i - 1)) && !/[a-z]/i.test(q.charAt(i + p.length))) best = p; }); });
    if (best) { const k = q.toLowerCase().indexOf(best.toLowerCase()); t = q.slice(0, k) + a + q.slice(k + best.length); } }
  t = t.replace(/["\u201c\u201d]/g, " ").replace(/(^|\s)['\u2018\u2019]+/g, "$1").replace(/([.?!,])['\u2019]+/g, "$1").replace(/\s+/g, " ").replace(/\s+([.,;:!?])/g, "$1").trim();
  return t.split(" ").length > 1 && t.length <= 180 ? t : "";
}
// frases do Workbook que o app le por inteiro (campo say dos exercicios em workbook.html)
function wbSay(c: Col, s: any, sec: string) {
  const say = (x: any) => c.sent(sayFix(x)), str = (x: any) => typeof x === "string", its = Array.isArray(s.items) ? s.items : [];
  if (Array.isArray(s.left) && Array.isArray(s.right)) s.left.forEach((t: string, i: number) => { const a = s.right.find((r: any) => r[0] === s.ans?.[i]); if (a && (/[.?!]$/.test(t) || /beginning/i.test(s.title || ""))) say(t + " " + a[1]); });
  flat2(s.letters, c); if (Array.isArray(s.heads)) s.heads.forEach((h: any) => str(h) && c.any(h));
  if (s.kind === "dict" || (!s.kind && sec === "J")) its.forEach((t: any) => str(t) && say(t));
  its.forEach((it: any) => { if (!it || typeof it !== "object") return;
    if (s.kind === "mkq") return say(it.q);
    if (s.kind === "kw" || s.kind === "wf") return (it.ok || []).forEach((a: string) => say(String(it.t && s.kind === "kw" ? it.t : it.s).replace("___", () => a)));
    if (typeof it.ans === "boolean" && str(it.s)) return say(it.s);
    if (str(it.s) && it.s.includes("___") && it.ans != null) say(it.s.replace("___", () => String(it.ans))); });
}
const flat2 = (v: any, c: Col) => { if (Array.isArray(v)) v.forEach((x) => Array.isArray(x) && x.length > 1 && c.any(x[1])); };
class Col {
  w = new Map<string, string>(); s = new Map<string, string>();
  word(x: any) { x = clean(x); if (!x || BL.test(x)) return; const k = slug(x); if (k && k.length <= 40 && !this.w.has(k)) this.w.set(k, x.replace(/^[ .,;:!?"'¿¡«»]+|[ .,;:!?"'¿¡«»]+$/g, "") + (x.endsWith("?") ? "?" : "")); }
  toks(x: any) { clean(x).split(" ").forEach((t) => this.word(t)); }
  sent(x: any, tk = true) { x = clean(x); if (x.split(" ").length < 2 || BL.test(x)) return; const k = norm(x); if (!this.s.has(k)) this.s.set(k, x); if (tk) this.toks(x); }
  any(x: any, tk = true) { x = clean(x); if (!x) return; if (x.includes(" ")) this.sent(x, tk); else this.word(x); }
}
const flat = (v: any, f: (y: string) => void) => { if (Array.isArray(v)) v.forEach((x) => typeof x === "string" ? f(x) : Array.isArray(x) ? x.forEach((y) => typeof y === "string" && y.length > 1 && f(y)) : 0); };
function item(c: Col, it: any) {
  if (!it || typeof it !== "object") return;
  const ans = Array.isArray(it.ans) ? it.ans : typeof it.ans === "string" ? [it.ans] : [], opts = Array.isArray(it.opts) ? it.opts.filter((o: any) => typeof o === "string") : [];
  const right = Number.isInteger(it.ci) ? opts[it.ci] : opts[0];
  if (typeof it.tpl === "string" && BL.test(it.tpl)) { const a = (ans.length ? ans : right ? [right] : []).map(clean), n = (it.tpl.match(/_{2,}/g) || []).length; if (a.length === n || (n === 1 && a.length)) { let i = 0; c.sent(clean(it.tpl).replace(/_{2,}/g, () => a[n === 1 ? 0 : i++]).replace(/\s+([.,;:!?])/g, "$1")); } }
  if (typeof it.q === "string" && right) c.sent(filled(it.q, right));
  if ("pre" in it && "post" in it && typeof it.ans === "string") c.sent(`${it.pre} ${it.ans} ${it.post}`.replace(/\s+([.,;:!?])/g, "$1"));
  if (it.k === "yn") c.sent(sayFix(it.q));
  if (it.k === "rw") c.sent(sayFix(it.ok ? it.q : String(it.q).replace(new RegExp("(^|[^\\p{L}'\u2019])" + String(it.from).replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?![\\p{L}'\u2019])", "u"), (_m: string, b: string) => b + it.fix[0])));
  if (typeof it.say === "string") c.any(it.say);
  if (typeof it.good === "string") c.sent(it.good);
  ans.forEach((a: any) => { a = clean(a); if (a.split(" ").length >= 2) c.sent(a); else c.word(a); });
  TOK.forEach((k) => typeof it[k] === "string" && c.toks(it[k])); KEYS.forEach((k) => flat(it[k], (x) => c.any(x))); ["pre", "post"].forEach((k) => typeof it[k] === "string" && c.toks(it[k]));
}
Deno.serve(async (req) => {
  const u = new URL(req.url), sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  if ((await sb.rpc("audio_list_ok", { p: u.searchParams.get("k") || "" })).data !== true) return new Response("forbidden", { status: 403 });
  const { data, error } = await sb.rpc("audio_list_all"); if (error) return Response.json({ error: error.message }, { status: 500 });
  const C: Record<string, Col> = { en: new Col(), es: new Col() }, G = new Col();
  for (const r of data) {
    const c = C[r.course], b = r.body; if (!b) continue;
    if (r.kind === "gram") { const ok = b.o[b.c], f = filled(b.q, ok) || whole(b.q, ok, b.o); for (const t of [c, G]) { if (f) t.sent(f, false); b.o.forEach((o: string) => t.any(o, false)); } continue; }
    (b.ex || []).forEach((e: any) => { KEYS.forEach((k) => flat(e?.[k], (x) => c.any(x))); (e?.items || []).forEach((i: any) => item(c, i)); });
    if (b.lx) (b.lx.items || []).forEach((i: any) => { KEYS.forEach((k) => flat(i[k], (x) => c.any(x))); if (typeof i.say === "string") c.any(i.say); });
    if (b.wb && r.course === "en") Object.entries(b.wb).forEach(([sec, s]: [string, any]) => { if (!s || typeof s !== "object") return; wbSay(c, s, sec); KEYS.forEach((k) => flat(s[k], (x) => c.any(x))); (Array.isArray(s.items) ? s.items : []).forEach((i: any) => item(c, i)); (Array.isArray(s.right) ? s.right : []).forEach((x: any) => Array.isArray(x) && x.length > 1 && c.any(x[1])); });
  }
  const out = (c: Col) => ({ words: [...c.w.values()], sentences: [...c.s.values()] });
  if (!u.searchParams.get("stats")) return Response.json({ en: out(C.en), es: out(C.es) });
  const l = await fetch(W + "/sync", { headers: { "x-sync-token": req.headers.get("x-sync-token") || "" } }); if (!l.ok) return Response.json({ error: "list " + l.status });
  const have = new Set<string>((await l.json()).files.map((f: any) => f.name).filter((n: string) => /^[ws]\//.test(n)));
  const hash = async (s: string) => [...new Uint8Array(await crypto.subtle.digest("SHA-1", new TextEncoder().encode(norm(s))))].map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 10);
  const res: any = { r2: have.size };
  for (const [k, c, vs] of [["en", C.en, "en-gb en-gb-m en-us en-us-m en-au en-au-m en-ie en-ie-m en-ca en-ca-m en-nz en-nz-m en-in en-in-m en-ku en-kb"], ["gram", G, "en-gb"], ["es", C.es, "es-es es-es-m es-mx es-mx-m es-ar es-ar-m es-co es-co-m"]] as any) {
    const hs: [string, string][] = []; for (const s of c.s.values()) hs.push([await hash(s), s]);
    res[k] = { words: c.w.size, sentences: c.s.size, falta: {} };
    for (const v of vs.split(" ")) res[k].falta[v] = [[...c.w.keys()].filter((x) => !have.has(`w/${v}/${x}.mp3`)).length, hs.filter(([h]) => !have.has(`s/${v}/${h}.mp3`)).length];
    const v0 = vs.split(" ")[0]; res[k].ex = hs.filter(([h]) => !have.has(`s/${v0}/${h}.mp3`)).filter((_, i) => i % 97 === 0).slice(0, 22).map((x) => x[1]); res[k].exw = [...c.w.keys()].filter((x) => !have.has(`w/${v0}/${x}.mp3`)).slice(0, 25);
  }
  return Response.json(res);
});
