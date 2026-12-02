// pay-ocr: lê o comprovante anexado pelo aluno (Gemini), grava valor/pagador/ID em pay_claims e tenta cruzar com o e-mail.
// Deploy com "Verify JWT" LIGADO. Secrets: GEMINI_API_KEY (e GEMINI_MODEL opcional, igual ao ai-text).
import { createClient } from "npm:@supabase/supabase-js@2";
const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const MODEL = Deno.env.get("GEMINI_MODEL") || "gemini-3.8-flash";
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
const J = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...cors, "Content-Type": "application/json" } });
const b64 = (u: Uint8Array) => { let s = ""; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000)); return btoa(s); };

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const jwt = (req.headers.get("authorization") || "").replace(/^Bearer /i, "");
  const u = await sb.auth.getUser(jwt);
  if (u.error || !u.data.user) return J({ ok: false, error: "auth" }, 401);
  const { claim_id } = await req.json().catch(() => ({}));
  const cl = await sb.from("pay_claims").select("*").eq("id", claim_id).eq("user_id", u.data.user.id).maybeSingle();
  if (!cl.data || !cl.data.proof_path) return J({ ok: true, skipped: "sem comprovante" });
  const key = Deno.env.get("GEMINI_API_KEY");
  if (!key) { await sb.rpc("pay_match_claims"); return J({ ok: false, error: "GEMINI_API_KEY ausente" }, 503); }
  // cada comprovante e lido uma vez, com no maximo 10 leituras por aluno por hora
  if (cl.data.ocr_at) { await sb.rpc("pay_match_claims"); return J({ ok: true, skipped: "ja lido" }); }
  const rc = await sb.from("pay_claims").select("id", { count: "exact", head: true }).eq("user_id", u.data.user.id).gt("ocr_at", new Date(Date.now() - 3600e3).toISOString());
  if ((rc.count || 0) >= 10) return J({ ok: false, error: "limite" }, 429);
  const lock = await sb.from("pay_claims").update({ ocr_at: new Date().toISOString() }).eq("id", cl.data.id).is("ocr_at", null).select("id");
  if (lock.error || !lock.data?.length) return J({ ok: true, skipped: "ja lido" });
  const f = await sb.storage.from("proofs").download(cl.data.proof_path);
  if (f.error) { await sb.from("pay_claims").update({ ocr_at: null }).eq("id", cl.data.id); return J({ ok: false, error: "download" }, 500); }
  if (f.data.size > 8 * 1024 * 1024) return J({ ok: false, error: "arquivo grande" }, 413);
  const mime = f.data.type || (cl.data.proof_path.endsWith(".pdf") ? "application/pdf" : "image/jpeg");
  const data = b64(new Uint8Array(await f.data.arrayBuffer()));
  const prompt = 'Este é um comprovante de transferência (Pix ou Wise). Responda SOMENTE um JSON: {"amount": número do valor transferido, "currency": "BRL"|"EUR"|"USD"|outro código ISO, "payer": nome de quem PAGOU/enviou, "ref": código/ID da transação ou null, "date": "AAAA-MM-DD" ou null}. Use null se não achar. Não invente.';
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
    method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify({ contents: [{ parts: [{ text: prompt }, { inline_data: { mime_type: mime, data } }] }], generationConfig: { responseMimeType: "application/json", temperature: 0 } }),
  });
  if (!r.ok) { console.error("gemini", r.status, (await r.text()).slice(0, 300)); await sb.rpc("pay_match_claims"); return J({ ok: false, error: "gemini " + r.status }, 502); }
  let o: any = {};
  try { o = JSON.parse((await r.json()).candidates[0].content.parts[0].text); } catch (_) {}
  const amt = typeof o.amount === "number" ? o.amount : parseFloat(String(o.amount ?? "").replace(",", "."));
  await sb.from("pay_claims").update({
    ocr_amount: isFinite(amt) ? amt : null, ocr_currency: typeof o.currency === "string" ? o.currency.toUpperCase().slice(0, 3) : null,
    ocr_payer: typeof o.payer === "string" ? o.payer.slice(0, 120) : null, ocr_ref: o.ref ? String(o.ref).slice(0, 80) : null, ocr_at: new Date().toISOString(),
  }).eq("id", cl.data.id);
  const m = await sb.rpc("pay_match_claims");
  return J({ ok: true, matched: m.data || 0 });
});
