// Respostas do Leo SEM IA (modo Escola): intencoes pessoais por regras e textos prontos em pt/en/es.
// Funcoes puras: recebem os dados ja carregados em escola() e devolvem a resposta, ou null para seguir para a IA.

export type Lang = "pt" | "en" | "es";
const L = (lang: Lang, pt: string, en: string, es: string) => (lang === "en" ? en : lang === "es" ? es : pt);

export function norm(t: string) {
  return " " + String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim() + " ";
}

// idioma da pergunta por palavras-chave (sem IA)
export function detLang(t: string): Lang {
  if (/[¿¡ñ]/.test(t)) return "es";
  const s = norm(t);
  const es = (s.match(/ (mi|mis|cuando|tengo|clase|clases|puedo|examen|cuanto|cuantas|cuantos|proximo|pago|esta|hay|recuperar|reposicion|que|como|donde|el|la|es) /g) || []).length;
  const pt = (s.match(/ (meu|minha|minhas|quando|tenho|aula|aulas|posso|prova|quanto|quantas|proxima|proximo|pagamento|mensalidade|esta|tem|repor|reposicao|que|como|onde|o|a|e|voce) /g) || []).length;
  const en = (s.match(/ (my|when|what|whats|next|lesson|lessons|class|classes|can|have|how|is|are|the|payment|fee|exam|test|any|do|does|i) /g) || []).length;
  // "do", "e", "a", "o" sao ambiguos: so decide para ingles quando ha mais sinais de ingles
  if (en > pt && en > es) return "en";
  if (es > pt) return "es";
  return "pt";
}

// pedidos de acao (marcar, cancelar...) nunca sao respondidos aqui: vao para a IA
export const ACAO = / (marcar|marca|remarcar|desmarcar|cancelar|cancela|agendar|reagendar|trocar|mudar|book|cancel|reschedule|move|change|reservar|reserva|anular|cambiar) /;

export type Dados = {
  tz: string;
  today: string; // AAAA-MM-DD
  nextRows: { title?: string; start_at: string }[];
  creds: { use_until?: string | null }[];
  sub: { amount: number; currency: string; due_day?: number | null } | null;
  charges: { due_date: string; amount: number; currency: string; paid_on?: string | null }[];
  examStages: (number | string)[];
};

export type Local = { kind: "pessoal"; intent: string; answer: string; go: string | null; mock?: boolean };

const loc = (lang: Lang) => (lang === "en" ? "en-GB" : lang === "es" ? "es-ES" : "pt-BR");
function quando(iso: string, tz: string, lang: Lang) {
  try {
    return new Intl.DateTimeFormat(loc(lang), { timeZone: tz, weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
  } catch (_e) { return iso.slice(0, 16).replace("T", " "); }
}
function dia(d: string, lang: Lang) {
  const [y, m, dd] = d.slice(0, 10).split("-");
  return lang === "en" ? `${dd}/${m}/${y}` : `${dd}/${m}/${y}`;
}
function money(c: number, cur: string, lang: Lang) {
  const v = Number(c).toFixed(2);
  const n = lang === "en" ? v : v.replace(".", ",");
  return (cur === "BRL" ? "R$ " : cur === "EUR" ? "€" : cur + " ") + n;
}

export function intent(text: string): string | null {
  const s = norm(text);
  if (ACAO.test(s)) return null;
  if (s.length > 140) return null; // mensagens longas costumam ter mais de um pedido: IA
  // creditos de reposicao (nao confundir com credito de indicacao)
  if (!/ indica| referral| ambassador| recomenda/.test(s) &&
    (/ (tenho|quantas|quantos|alguma|algum|ha) .*(repor|reposicao|reposicoes|credito|creditos)/.test(s) ||
      /(repor|reposicao|reposicoes|credito|creditos) .*(tenho|sobrando|disponive)/.test(s) ||
      / (have|how many|any) .*(make up|makeup|make-up|credit|credits)/.test(s) ||
      / (tengo|cuantas|cuantos|alguna|algun|hay) .*(recuperar|reposicion|reposiciones|credito|creditos)/.test(s))) return "creditos";
  // proxima aula (nao confundir com "o que estudar para a proxima aula")
  if (!/ (estudar|estudo|revisar|revisao|preparar|study|review|prepare|estudiar|repasar) /.test(s) && (/ proxima aula | proximas aulas | next (lesson|class|lessons|classes) | proxima clase | proximas clases /.test(s) ||
    / (quando|que dia|que horas) (e|sera|vai ser|tenho) (a )?(minha )?aula/.test(s) ||
    / when (is|s|s my|is my|do i have) .*(lesson|class)/.test(s) ||
    / cuando (es|tengo|sera) (mi )?clase/.test(s))) return "aula";
  // proximo vencimento / mensalidade
  if (/ (quando|que dia) .*(vence|vencimento|pagar|pago|mensalidade)/.test(s) ||
    / (proxima|proximo) (mensalidade|pagamento|vencimento|fatura|cobranca) /.test(s) ||
    / (mensalidade|pagamento|fatura) .*(vence|vencimento|quando )/.test(s) ||
    / (tenho|estou com) .*(mensalidade|pagamento|fatura)s? .*(atras|aberto|pendente)/.test(s) ||
    / (when|next) .*(payment|fee|bill|invoice)s? (is )?(due)?/.test(s) && / (payment|fee|bill|invoice)/.test(s) && !/ (method|methods|how)/.test(s) ||
    / (cuando|que dia) .*(vence|vencimiento|pagar|mensualidad)/.test(s) ||
    / (proxima|proximo) (mensualidad|pago|vencimiento|factura) /.test(s)) return "pagamento";
  // prova liberada
  if (/ (posso|ja posso|tenho como) fazer (a )?(minha )?(prova|exame)/.test(s) ||
    / (prova|exame) .*(liberad|disponive|aberta)/.test(s) ||
    / (minha|tenho) prova /.test(s) && / (quando|liberad|ja) /.test(s) ||
    / can i (take|do|sit) (the |my )?(exam|test)/.test(s) ||
    / (is|has) my (exam|test) .*(open|available|released|ready)/.test(s) ||
    / puedo (hacer|presentar|dar) (el |mi )?examen/.test(s) ||
    / examen .*(liberado|disponible|abierto)/.test(s)) return "prova";
  return null;
}

export function responder(text: string, d: Dados, lang?: Lang): Local | null {
  const it = intent(text);
  if (!it) return null;
  const lg = lang || detLang(text);
  if (it === "aula") {
    const rows = d.nextRows || [];
    if (!rows.length) return { kind: "pessoal", intent: it, go: "home", answer: L(lg,
      "Você não tem nenhuma aula marcada no momento. Para marcar, abra a Agenda na tela inicial.",
      "You don't have any lessons booked right now. To book one, open the Schedule on the home screen.",
      "No tienes ninguna clase reservada en este momento. Para reservar, abre la Agenda en la pantalla de inicio.") };
    const a = quando(rows[0].start_at, d.tz, lg);
    const b = rows[1] ? quando(rows[1].start_at, d.tz, lg) : "";
    return { kind: "pessoal", intent: it, go: "home", answer: L(lg,
      `Sua próxima aula é ${a}.${b ? ` Depois dela, ${b}.` : ""} O horário está no seu fuso.`,
      `Your next lesson is on ${a}.${b ? ` After that, ${b}.` : ""} The time is in your time zone.`,
      `Tu próxima clase es el ${a}.${b ? ` Después, el ${b}.` : ""} La hora está en tu huso horario.`) };
  }
  if (it === "creditos") {
    const n = (d.creds || []).length;
    if (!n) return { kind: "pessoal", intent: it, go: "home", answer: L(lg,
      "Você não tem aulas a repor no momento.",
      "You have no lessons to make up right now.",
      "No tienes clases por recuperar en este momento.") };
    const prazos = d.creds.map((c) => c.use_until).filter(Boolean).sort() as string[];
    const ate = prazos.length ? dia(prazos[0], lg) : "";
    return { kind: "pessoal", intent: it, go: "home", answer: L(lg,
      `Você tem ${n} ${n === 1 ? "aula" : "aulas"} a repor.${ate ? ` A primeira deve ser usada até ${ate}.` : ""} Para marcar, abra a Agenda na tela inicial.`,
      `You have ${n} ${n === 1 ? "lesson" : "lessons"} to make up.${ate ? ` The first one must be used by ${ate}.` : ""} To book it, open the Schedule on the home screen.`,
      `Tienes ${n} ${n === 1 ? "clase" : "clases"} por recuperar.${ate ? ` La primera debe usarse antes del ${ate}.` : ""} Para reservar, abre la Agenda en la pantalla de inicio.`) };
  }
  if (it === "pagamento") {
    if (!d.sub) return null; // sem assinatura: a IA ou o professor decidem
    const abertas = (d.charges || []).filter((c) => !c.paid_on).sort((x, y) => x.due_date.localeCompare(y.due_date));
    const atraso = abertas.filter((c) => c.due_date < d.today);
    if (atraso.length) {
      const c = atraso[0];
      return { kind: "pessoal", intent: it, go: "payments", answer: L(lg,
        `Você tem ${atraso.length === 1 ? "uma mensalidade em atraso" : atraso.length + " mensalidades em atraso"}: a de ${dia(c.due_date, lg)}, de ${money(c.amount, c.currency, lg)}. Você pode pagar e enviar o comprovante na tela Pagamentos.`,
        `You have ${atraso.length === 1 ? "one overdue monthly fee" : atraso.length + " overdue monthly fees"}: the one due on ${dia(c.due_date, lg)}, for ${money(c.amount, c.currency, lg)}. You can pay and send the receipt on the Payments screen.`,
        `Tienes ${atraso.length === 1 ? "una mensualidad atrasada" : atraso.length + " mensualidades atrasadas"}: la del ${dia(c.due_date, lg)}, de ${money(c.amount, c.currency, lg)}. Puedes pagar y enviar el comprobante en la pantalla Pagos.`) };
    }
    if (abertas.length) {
      const c = abertas[0];
      return { kind: "pessoal", intent: it, go: "payments", answer: L(lg,
        `Sua próxima mensalidade vence em ${dia(c.due_date, lg)}, no valor de ${money(c.amount, c.currency, lg)}.`,
        `Your next monthly fee is due on ${dia(c.due_date, lg)}, for ${money(c.amount, c.currency, lg)}.`,
        `Tu próxima mensualidad vence el ${dia(c.due_date, lg)}, por ${money(c.amount, c.currency, lg)}.`) };
    }
    if (!d.sub.due_day) return null;
    return { kind: "pessoal", intent: it, go: "payments", answer: L(lg,
      `Suas mensalidades estão em dia. A próxima vence no dia ${d.sub.due_day}, no valor de ${money(d.sub.amount, d.sub.currency, lg)}.`,
      `Your monthly fees are up to date. The next one is due on day ${d.sub.due_day}, for ${money(d.sub.amount, d.sub.currency, lg)}.`,
      `Tus mensualidades están al día. La próxima vence el día ${d.sub.due_day}, por ${money(d.sub.amount, d.sub.currency, lg)}.`) };
  }
  if (it === "prova") {
    const st = d.examStages || [];
    if (st.length) return { kind: "pessoal", intent: it, go: "exam", mock: false, answer: L(lg,
      `Sim! A prova da Stage ${st.join(", ")} está liberada. Faça quando se sentir pronto.`,
      `Yes! The Stage ${st.join(", ")} exam is open. Take it when you feel ready.`,
      `¡Sí! El examen de la Etapa ${st.join(", ")} está liberado. Hazlo cuando te sientas listo.`) };
    return { kind: "pessoal", intent: it, go: "exam", mock: true, answer: L(lg,
      "Ainda não há prova liberada para você. O professor libera quando você chega ao fim da Stage. Enquanto isso, você pode treinar nos simulados.",
      "There is no exam open for you yet. The teacher opens it when you reach the end of the Stage. In the meantime, you can practise with the mock tests.",
      "Todavía no hay ningún examen liberado para ti. El profesor lo libera cuando llegas al final de la Etapa. Mientras tanto, puedes practicar con los simulacros.") };
  }
  return null;
}

// aceita o resultado do faq_match? (limiares calibrados com as perguntas reais de dez/2026)
export function aceitaFaq(text: string, m: { score: number; src: string } | null) {
  if (!m) return false;
  const s = norm(text);
  const palavras = s.trim().split(" ").filter(Boolean).length;
  if (m.src === "alias") return m.score >= 0.8 && palavras >= 2;
  return m.score >= 0.6 && palavras >= 2;
}
