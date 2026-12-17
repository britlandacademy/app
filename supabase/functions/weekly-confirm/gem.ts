// gem.ts: chamada unica ao Gemini usada por todas as funcoes de IA da Britland.
// Modelo principal: GEMINI_MODEL (padrao gemini-3.8-flash). Reserva: GEMINI_MODEL_FALLBACK (padrao gemini-3.5-flash-lite).
// "Pensamento" em nivel baixo (sobra espaco para a resposta), nova tentativa em sobrecarga ou tempo esgotado,
// troca para o modelo reserva e registro de cada falha na tabela public.ai_errors.
const BASE = "https://generativelanguage.googleapis.com/v1beta/models/";
export const MODELS = [...new Set([Deno.env.get("GEMINI_MODEL") || "gemini-3.8-flash", Deno.env.get("GEMINI_MODEL_FALLBACK") || "gemini-3.5-flash-lite"])];
const sleep = (ms: number) => new Promise((z) => setTimeout(z, ms));

export async function logAiError(fn: string, msg: string) {
  try {
    const url = Deno.env.get("SUPABASE_URL"), key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!url || !key) return;
    await fetch(url + "/rest/v1/ai_errors", {
      method: "POST",
      headers: { apikey: key, authorization: "Bearer " + key, "content-type": "application/json", prefer: "return=minimal" },
      body: JSON.stringify({ fn, msg: String(msg).slice(0, 500) }),
    });
  } catch (_) { /* o registro nunca derruba a funcao */ }
}

// fast: true = tarefa simples, usa primeiro o modelo rapido (reserva) e depois o principal
type Opts = { fn: string; timeoutMs?: number; tries?: number; thinking?: string | null; models?: string[]; fast?: boolean };

// payload: o mesmo corpo do generateContent (contents, systemInstruction, generationConfig...). Devolve so o texto final.
export async function gemini(payload: any, o: Opts): Promise<string> {
  const key = Deno.env.get("GEMINI_API_KEY");
  if (!key) { await logAiError(o.fn, "no-key"); throw new Error("no-key"); }
  const tries = o.tries ?? 2, timeout = o.timeoutMs ?? 30000;
  let last = "";
  for (const model of (o.models || (o.fast ? [...MODELS].reverse() : MODELS))) {
    let thinking: string | null = o.thinking === undefined ? "low" : o.thinking;
    for (let i = 0; i < tries; i++) {
      const gc: any = { ...(payload.generationConfig || {}) };
      if (thinking) gc.thinkingConfig = { thinkingLevel: thinking };
      try {
        const r = await fetch(BASE + model + ":generateContent", {
          method: "POST",
          headers: { "content-type": "application/json", "x-goog-api-key": key },
          body: JSON.stringify({ ...payload, generationConfig: gc }),
          signal: AbortSignal.timeout(timeout),
        });
        if (r.ok) {
          const j = await r.json();
          const c = j?.candidates?.[0];
          const text = (c?.content?.parts || []).filter((p: any) => !p.thought).map((p: any) => p.text || "").join("").trim();
          if (text) return text;
          last = `${model} resposta vazia (${c?.finishReason || j?.promptFeedback?.blockReason || "?"})`;
        } else {
          const t = (await r.text()).replace(/\s+/g, " ").slice(0, 300);
          last = `${model} ${r.status} ${t}`;
          // modelo nao aceita o nivel de pensamento: repete sem ele
          if (r.status === 400 && thinking && /thinking/i.test(t)) { thinking = null; i--; continue; }
          // erro que nao melhora com nova tentativa: passa para o modelo reserva
          if (r.status === 400 || r.status === 401 || r.status === 403 || r.status === 404) break;
        }
      } catch (e) {
        last = `${model} ${(e as Error).name === "TimeoutError" ? "tempo esgotado" : String((e as Error).message).slice(0, 120)}`;
      }
      if (i < tries - 1) await sleep(1500 * (i + 1));
    }
  }
  console.error("gemini", o.fn, last);
  await logAiError(o.fn, last);
  throw new Error("gemini: " + last);
}

// le JSON mesmo quando vem dentro de ```json ... ``` ou com texto em volta
export function parseJson(t: string): any {
  const s = String(t || "").replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/, "").trim();
  try { return JSON.parse(s); } catch (_) { /* tenta achar o objeto */ }
  const a = s.indexOf("{"), b = s.lastIndexOf("}");
  if (a >= 0 && b > a) return JSON.parse(s.slice(a, b + 1));
  throw new Error("json invalido");
}
