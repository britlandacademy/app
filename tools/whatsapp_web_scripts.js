/* Scripts JavaScript do fluxo "Enviar convites WhatsApp" (Power Automate Desktop).
   Cada bloco vai em uma acao "Run JavaScript function on web page" (Browser = instancia do Edge com web.whatsapp.com).
   Os trechos %Variavel% sao substituidos pelo proprio Power Automate antes de rodar:
     %Convite['group']%  -> nome do grupo (objeto do JSON)
     %Conteudo%          -> JSON inteiro do arquivo (vira objeto JS: {group, text, ...})
     %SendResult%        -> retorno do script 5
   Variaveis de saida: BuscaRes, SelRes, Result, SendResult, VerifResult.
   Pausas sugeridas: 1,5 s entre cada acao; 2 s antes da verificacao final.
   Aviso: o texto do convite precisa vir como JSON valido (o Power Automate injeta %Conteudo% cru). */

/* 1) Busca o grupo (saida: BuscaRes -> 'OK' ou 'ERRO_BUSCA') */
function ExecuteScript() {
  var s = document.querySelector('#side input[data-tab="3"]') || document.querySelector('#side input[type="text"]') || document.querySelector('#side input');
  if (!s) return 'ERRO_BUSCA';
  s.focus();
  var setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
  setter.call(s, '');
  s.dispatchEvent(new Event('input', { bubbles: true }));
  setter.call(s, '%Convite['group']%');
  s.dispatchEvent(new Event('input', { bubbles: true }));
  return 'OK';
}

/* 2) Abre o chat (saida: SelRes -> 'TENTOU:<titulo>' ou 'SEM_GRUPO:...') */
function ExecuteScript() {
  var g = '%Convite['group']%';
  var els = document.querySelectorAll('#pane-side span[title]');
  var alvo = null;
  for (var i = 0; i < els.length; i++) {
    var t = els[i].getAttribute('title') || '';
    if (t === g || t.indexOf(g) === 0) { alvo = els[i]; break; }
  }
  if (!alvo) return 'SEM_GRUPO:' + els.length;
  var row = alvo.closest('[role="row"]') || alvo.closest('[role="listitem"]') || alvo.parentElement;
  var cands = [row.querySelector('[role="gridcell"]'), row.firstElementChild, row, alvo.parentElement, alvo];
  ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click'].forEach(function (tp) {
    cands.forEach(function (c) {
      if (c) c.dispatchEvent(new MouseEvent(tp, { bubbles: true, cancelable: true, view: window }));
    });
  });
  row.click();
  var s = document.querySelector('#side input[data-tab="3"]') || document.querySelector('#side input');
  if (s) {
    ['keydown', 'keypress', 'keyup'].forEach(function (tp) {
      s.dispatchEvent(new KeyboardEvent(tp, { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true }));
    });
  }
  return 'TENTOU:' + (alvo.getAttribute('title') || '');
}

/* 3) Confere o chat aberto e cola o texto (saida: Result -> 'OK' ou 'ERRO:...') */
function ExecuteScript() {
  var d = %Conteudo%;
  var g = d.group;
  var hd = document.querySelector('#main header');
  if (!hd) return 'ERRO:CHAT:SEM_HEADER';
  var nm = (hd.innerText || '').split('\n').filter(function (x) { return x.trim(); })[0] || '';
  nm = nm.trim();
  if (!(nm === g || nm.indexOf(g) === 0)) return 'ERRO:CHAT:' + nm;
  var box = document.querySelector('#main footer div[contenteditable="true"]');
  if (!box) return 'ERRO:SEM_CAIXA';
  /* Seleciona todo o conteudo da caixa e cola o texto inteiro por cima (colagem simulada).
     Testado no WhatsApp Business Web: substitui qualquer rascunho e mantem as quebras de linha.
     (execCommand selectAll/delete/insertLineBreak nao funcionam nessa caixa.) A caixa atualiza com um pequeno atraso,
     entao a conferencia de caixa vazia fica por conta do script 4, que roda 1,5 s depois. */
  box.focus();
  var sel = window.getSelection(), rg = document.createRange();
  rg.selectNodeContents(box);
  sel.removeAllRanges();
  sel.addRange(rg);
  var dt = new DataTransfer();
  dt.setData('text/plain', String(d.text));
  box.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }));
  return 'OK';
}

/* 4) Clica em Enviar (saida: SendResult -> 'CLICADO' ou 'NAO_ENVIADO:...') */
function ExecuteScript() {
  var g = '%Convite['group']%';
  var hd = document.querySelector('#main header');
  var nm = hd ? ((hd.innerText || '').split('\n').filter(function (x) { return x.trim(); })[0] || '').trim() : '';
  if (!(nm === g || nm.indexOf(g) === 0)) return 'NAO_ENVIADO:CHAT:' + nm;
  var box = document.querySelector('#main footer div[contenteditable="true"]');
  if (!box || !(box.innerText || '').trim()) return 'NAO_ENVIADO:CAIXA_VAZIA';
  var b = document.querySelector('#main footer button[aria-label="Enviar"]') || document.querySelector('#main footer button[aria-label="Send"]');
  if (!b) {
    var ic = document.querySelector('#main footer span[data-icon="send"]');
    b = ic ? (ic.closest('button') || ic.parentElement) : null;
  }
  if (!b) return 'NAO_ENVIADO:SEM_BOTAO';
  b.click();
  return 'CLICADO';
}

/* 5) Verificacao final (saida: VerifResult -> 'ENVIADO' ou 'ERRO:...') */
function ExecuteScript() {
  if ('%SendResult%' !== 'CLICADO') return 'ERRO:SEND:%SendResult%';
  var g = '%Convite['group']%';
  var hd = document.querySelector('#main header');
  var nm = hd ? ((hd.innerText || '').split('\n').filter(function (x) { return x.trim(); })[0] || '').trim() : '';
  if (!(nm === g || nm.indexOf(g) === 0)) return 'ERRO:CHAT:' + nm;
  var box = document.querySelector('#main footer div[contenteditable="true"]');
  if (box && (box.innerText || '').trim()) return 'ERRO:CAIXA_NAO_ESVAZIOU';
  return 'ENVIADO';
}

/* ===== Confirmacao semanal (pasta Avisos_Semana) =====
   ENVIO: os arquivos de "pendentes" tem {key, group, text}; o fluxo usa os MESMOS scripts 1 a 5 acima (Convite = objeto do arquivo).
   LEITURA: os arquivos de "ler" tem {key, group, marks[]}; o fluxo usa os scripts 1 e 2 (busca e abre o grupo) e depois o 6 abaixo,
   e grava o retorno (texto JSON) em "respostas" com o mesmo nome do arquivo. */

/* 5B) SO NA LEITURA, logo depois do script 2 (saida: SobeRes). Depois dele: WAIT 12.
   O WhatsApp Web so mantem na pagina as ultimas mensagens. Este script sobe a conversa aos poucos (ate 10 s),
   guardando cada mensagem em window.__blw, e para quando acha a confirmacao da semana. */
function ExecuteScript() {
  var d = %Conteudo%;
  var norm = function (s) { return String(s || '').replace(/\s+/g, ' ').trim().toLowerCase(); };
  var m0 = norm((d.marks || [])[0]).slice(0, 25), main = document.querySelector('#main');
  if (!main) return 'ERRO:SEM_CONVERSA';
  var S = window.__blw = { key: d.key, items: [], seen: {}, found: false, done: false };
  var mr = main.getBoundingClientRect();
  function out(c) {
    var di = c.closest('[data-id]'), id = di ? di.getAttribute('data-id') || '' : '';
    if (/^true_/.test(id)) return true;
    if (/^false_/.test(id)) return false;
    if (c.closest('.message-out')) return true;
    if (c.closest('.message-in')) return false;
    var row = c.closest('[role="row"]') || di || c.parentElement;
    if (row && row.querySelector('[data-icon^="msg-"],[data-icon*="check"],[data-icon="msg-time"]')) return true;
    var r = c.getBoundingClientRect(); return (r.left - mr.left) > (mr.right - r.right);
  }
  function take() {
    var cs = main.querySelectorAll('[data-pre-plain-text]'), page = [];
    for (var i = 0; i < cs.length; i++) {
      var c = cs[i];
      if (c.parentElement && c.parentElement.closest('[data-pre-plain-text]')) continue;
      var pre = c.getAttribute('data-pre-plain-text') || '', tx = c.querySelector('.selectable-text'), text = tx ? tx.innerText : c.innerText;
      var di = c.closest('[data-id]'), k = di ? di.getAttribute('data-id') : pre + '|' + norm(text);
      if (!text) { var im = c.querySelectorAll('img[alt]'); for (var j = 0; j < im.length; j++) text += im[j].getAttribute('alt') || ''; }
      var all = norm(c.innerText), mark = !!m0 && all.indexOf(m0) >= 0;
      if (mark) S.found = true;
      if (S.seen[k]) continue;
      S.seen[k] = 1;
      page.push({ dir: out(c) ? 'out' : 'in', who: pre.replace(/^\[[^\]]*\]\s*/, '').replace(/:\s*$/, ''), at: (pre.match(/^\[([^\]]*)\]/) || [])[1] || '', text: text || '', mark: mark });
      /* reacao (joinha etc.) na propria mensagem de confirmacao */
      if (mark) {
        var row = c.closest('[role="row"]') || di, bt = row ? row.querySelectorAll('button[aria-label]') : [];
        for (var b = 0; b < bt.length; b++) if (/rea[cç]|reaction/i.test(bt[b].getAttribute('aria-label'))) {
          var e = bt[b].querySelector('img[alt]'), em = e ? e.getAttribute('alt') : (bt[b].innerText || '').trim();
          if (em) page.push({ dir: 'in', who: 'reação', at: '', text: em, mark: false });
        }
      }
    }
    S.items = page.concat(S.items); /* o que aparece ao subir e mais antigo */
  }
  function scroller() {
    var e = main.querySelector('[data-pre-plain-text]') || main.querySelector('[role="row"]');
    while (e && e !== main) { if (e.scrollHeight > e.clientHeight + 40 && /(auto|scroll)/.test(getComputedStyle(e).overflowY)) return e; e = e.parentElement; }
    return null;
  }
  var t0 = Date.now(), sc = scroller();
  take();
  (function up() {
    if (S.found || !sc || Date.now() - t0 > 10000) { S.done = true; if (sc) sc.scrollTop = sc.scrollHeight; return; }
    sc.scrollTop = Math.max(0, sc.scrollTop - sc.clientHeight * 0.8);
    setTimeout(function () { take(); up(); }, 450);
  })();
  return 'OK';
}

/* 6) Devolve as mensagens depois da confirmacao da semana (saida: Lidas -> JSON). Usa o que o 5B guardou.
   Se a confirmacao nao apareceu, manda o que achou com partial:true; o servidor descarta o que for anterior ao envio. */
function ExecuteScript() {
  var d = %Conteudo%, g = d.group, main = document.querySelector('#main');
  var hd = main ? main.querySelector('header') : null;
  var ls = hd ? (hd.innerText || '').split(/\r?\n/).map(function (s) { return s.trim(); }).filter(function (s) { return s; }) : [];
  var nm = ls[0] || '';
  if (!(nm === g || nm.indexOf(g) === 0)) return JSON.stringify({ key: d.key, ok: false, error: 'CHAT:' + nm.slice(0, 40) });
  var S = window.__blw;
  if (!S || S.key !== d.key) return JSON.stringify({ key: d.key, ok: false, error: 'SEM_COLETA' });
  var last = -1;
  for (var j = S.items.length - 1; j >= 0; j--) if (S.items[j].mark) { last = j; break; }
  if (last < 0 && !S.items.length) return JSON.stringify({ key: d.key, ok: false, error: 'SEM_MENSAGENS' });
  var res = S.items.slice(last + 1).filter(function (x) { return x.text; }).map(function (x) { return { dir: x.dir, who: x.who, at: x.at, text: x.text }; });
  return JSON.stringify({ key: d.key, ok: true, partial: last < 0, msgs: res });
}
