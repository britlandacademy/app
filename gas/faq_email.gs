// Google Apps Script (script.google.com, logado em pscenesp@gmail.com): dúvidas que o Leo encaminha aos setores.
// O que faz, a cada minuto:
//  1) Busca as dúvidas novas no app e manda um e-mail para você mesmo: "Dúvida #123 · Financeiro · Camila".
//  2) Quando você responde esse e-mail, envia a sua resposta para o app: ela aparece no chat do aluno, com aviso no celular.
//     Comece a resposta com FAQ para guardar no FAQ, ou PESSOAL para não guardar. Sem nada, a IA decide.
// Instalação:
//  1) Projeto > Configurações > Propriedades do script: FAQ_SECRET (a chave que o Claude informou).
//  2) Rode setup() uma vez e autorize. Ele cria só o gatilho deste script (não mexe nos outros).
const FAQ_URL = 'https://isrvmwebubjcvzxkorpf.supabase.co/functions/v1/leo-chat';
const FAQ_ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlzcnZtd2VidWJqY3Z6eGtvcnBmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTE5NzY4NTgsImV4cCI6MjEwNzU1Mjg1OH0.xMFhMUmDg4VcnMiY49XQMP4btXMPEEmIDpP8qweewHk';
const FAQ_PREFIX = 'Dúvida #';

function setup() {
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'faqTick').forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('faqTick').timeBased().everyMinutes(1).create();
}

function faqCall_(body) {
  const secret = PropertiesService.getScriptProperties().getProperty('FAQ_SECRET');
  if (!secret) throw new Error('Falta a propriedade FAQ_SECRET');
  const r = UrlFetchApp.fetch(FAQ_URL, {
    method: 'post', contentType: 'application/json', muteHttpExceptions: true,
    headers: { 'x-secret': secret, 'Authorization': 'Bearer ' + FAQ_ANON, 'apikey': FAQ_ANON },
    payload: JSON.stringify(body),
  });
  const code = r.getResponseCode();
  return code >= 200 && code < 300 ? JSON.parse(r.getContentText()) : null;
}

function faqTick() {
  faqSendNew_();
  faqReadReplies_();
}

const esc_ = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// 1) dúvidas novas -> e-mail para a própria conta
function faqSendNew_() {
  const res = faqCall_({ action: 'mail_pending' });
  if (!res || !res.items) return;
  const me = Session.getEffectiveUser().getEmail();
  const lng = { pt: 'português', en: 'inglês', es: 'espanhol' };
  res.items.forEach(i => {
    const quando = Utilities.formatDate(new Date(i.quando), 'America/Sao_Paulo', 'dd/MM/yyyy HH:mm');
    const linhas = [
      ['Aluno', i.nome + (i.email ? ' (' + i.email + ')' : '')],
      ['Curso', i.curso + (i.pais ? ' · ' + i.pais : '')],
      ['Plano', i.plano],
      ['Aulas a repor', String(i.repor)],
      ['Perguntou em', lng[i.idioma] || i.idioma],
      ['Quando', quando + ' (Brasília)'],
    ];
    const plain = 'Pergunta:\n' + i.pergunta + '\n\n' + linhas.map(l => l[0] + ': ' + l[1]).join('\n') +
      '\n\nResponda este e-mail em português; o Leo traduz para o idioma do aluno.\nComece com FAQ para guardar no FAQ, ou PESSOAL para não guardar.';
    const html = '<div style="font-family:Arial,sans-serif;font-size:14px;color:#10224a">' +
      '<p style="margin:0 0 6px;color:#c9a13b;font-weight:bold">' + esc_(i.setor) + '</p>' +
      '<p style="font-size:16px;margin:0 0 14px;padding:12px;background:#f5f1e4;border-left:4px solid #c9a13b">' + esc_(i.pergunta) + '</p>' +
      '<table style="border-collapse:collapse">' + linhas.map(l => '<tr><td style="padding:2px 12px 2px 0;color:#667">' + esc_(l[0]) + '</td><td>' + esc_(l[1]) + '</td></tr>').join('') + '</table>' +
      '<p style="margin-top:16px;color:#667">Responda este e-mail em português; o Leo traduz para o idioma do aluno.<br>Comece com <b>FAQ</b> para guardar no FAQ, ou <b>PESSOAL</b> para não guardar.</p></div>';
    GmailApp.sendEmail(me, FAQ_PREFIX + i.id + ' · ' + i.setor + ' · ' + i.nome, plain, { htmlBody: html, name: 'Leo · Britland' });
  });
}

// 2) respostas suas -> app
function faqReadReplies_() {
  const done = GmailApp.getUserLabelByName('leo-respondida') || GmailApp.createLabel('leo-respondida');
  GmailApp.search('subject:"' + FAQ_PREFIX + '" -label:leo-respondida newer_than:30d').forEach(th => {
    const m = th.getFirstMessageSubject().match(/Dúvida #(\d+)/);
    const msgs = th.getMessages();
    if (!m || msgs.length < 2) return; // ainda sem resposta
    const text = faqStripQuote_(msgs[msgs.length - 1].getPlainBody());
    if (!text) return;
    const r = faqCall_({ action: 'mail_answer', id: Number(m[1]), text: text });
    if (r && r.ok) th.addLabel(done); // com erro, tenta de novo no próximo minuto
  });
}

// tira o e-mail citado ("Em ... escreveu:", "On ... wrote:", linhas com >) e a assinatura
function faqStripQuote_(body) {
  const out = [];
  const lines = String(body || '').replace(/\r/g, '').split('\n');
  for (let k = 0; k < lines.length; k++) {
    const l = lines[k];
    if (/^\s*>/.test(l)) break;
    if (/^\s*(Em|On|El)\b.*(escreveu|wrote|escribió)\s*:?\s*$/i.test(l)) break;
    if (/^\s*(Em|On|El)\b/.test(l) && k + 1 < lines.length && /(escreveu|wrote|escribió)\s*:?\s*$/i.test(lines[k + 1])) break;
    if (/^-- ?$/.test(l)) break;
    out.push(l);
  }
  return out.join('\n').trim();
}
