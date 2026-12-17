/* Respostas X (Britland) - Google Apps Script, no MESMO projeto dos convites (Convites.gs e Semanal.gs).
   O que faz: a cada 5 minutos olha a pasta do Google Drive "Marketing > Respostas X". Cada PDF ou print novo do X vai para a
   funcao x-round do Supabase (Gemini), que escolhe as pessoas e escreve as respostas. Os cartoes aparecem na aba "Respostas X" do painel.
   Depois de lido, o arquivo vai para a subpasta "Lidos" (ou "Com erro", depois de 5 falhas). Nao acessa o X e nao publica nada.
   SEM SEGREDOS NESTE ARQUIVO: usa a propriedade WEEKLY_KEY ou INVITE_KEY, que ja existe. XANON e a chave publica do app (a mesma de js/config.js). */

var XFN = 'https://isrvmwebubjcvzxkorpf.supabase.co/functions/v1/x-round';
var XPASTA = '1UzpDVCPxK-UDPpB2QwJdya0MiEQL3eBX';
var XANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlzcnZtd2VidWJqY3Z6eGtvcnBmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTE5NzY4NTgsImV4cCI6MjEwNzU1Mjg1OH0.xMFhMUmDg4VcnMiY49XQMP4btXMPEEmIDpP8qweewHk';

function _xsub(pasta, nome) { var s = pasta.getFoldersByName(nome); return s.hasNext() ? s.next() : pasta.createFolder(nome); }

function respostasX() {
  var lock = LockService.getUserLock(); if (!lock.tryLock(1000)) return; /* trava propria: nao segura o Semanal.gs */
  try {
    var pasta = DriveApp.getFolderById(XPASTA), it = pasta.getFiles(), n = 0, ini = Date.now();
    while (it.hasNext() && n < 4 && Date.now() - ini < 150000) {
      var f = it.next(), mime = f.getMimeType();
      if (!/^(application\/pdf|image\/(png|jpeg|webp))$/.test(mime)) continue;
      if (Date.now() - f.getLastUpdated().getTime() < 20000) continue; /* ainda pode estar subindo */
      if (f.getSize() > 9 * 1024 * 1024) { f.moveTo(_xsub(pasta, 'Com erro')); continue; }
      n++;
      var r; try { r = UrlFetchApp.fetch(XFN, { method: 'post', contentType: 'application/json', muteHttpExceptions: true,
        headers: { Authorization: 'Bearer ' + XANON, 'x-invite-key': _wprop('WEEKLY_KEY') || _wprop('INVITE_KEY') },
        payload: JSON.stringify({ file_id: f.getId(), name: f.getName(), files: [{ mime: mime, data: Utilities.base64Encode(f.getBlob().getBytes()) }] }) }); } catch (e) { console.log('x-round ' + f.getName() + ' ' + e); continue; } /* demorou: a proxima volta confere e move */
      if (r.getResponseCode() !== 200) { console.log('x-round ' + r.getResponseCode() + ' ' + f.getName() + ' ' + r.getContentText().slice(0, 200)); continue; } /* tenta de novo em 5 min */
      var j = JSON.parse(r.getContentText());
      f.moveTo(_xsub(pasta, j.status === 'error' ? 'Com erro' : 'Lidos'));
      console.log(f.getName() + ': ' + (j.people ? j.people.length + ' pessoa(s) de ' + j.read + ' posts' : j.status));
    }
  } finally { lock.releaseLock(); }
}

/* Rodar uma vez: liga a verificacao a cada 5 minutos. */
function instalarGatilhoRespostasX() {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'respostasX') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('respostasX').timeBased().everyMinutes(5).create();
  respostasX();
}
