/* Britland Academy v3.0.7m: Exercicios 1 por vez + Bichinho do Leo contextual */
(function(){
'use strict';
if(document.documentElement.classList.contains('bl-exam')) return;

var IS_ES = /\/espanol\//.test(location.pathname);
var IMG = IS_ES ? '../img/leo/' : 'img/leo/';
var PAGE_NAME = /grammar-units/i.test(location.pathname) ? 'Grammar Units'
  : (/workbook/i.test(location.pathname) ? 'Workbook' : 'Grammar Exercises');

function isGameMode(){
  return document.body && (document.body.classList.contains('bl-mg') || document.body.classList.contains('bl-gm'));
}

function getSb(){
  if(window.Gate && Gate.sb) return Gate.sb;
  if(window.sb && window.sb.functions) return window.sb;
  return null;
}

function cleanText(s){
  return String(s || '').replace(/\s+/g, ' ').trim();
}

function getItemAnswer(node){
  if(!node) return '';
  var rad = node.querySelector('input[type="radio"]:checked');
  if(rad){
    var lab = rad.closest('label');
    return lab ? cleanText(lab.textContent) : cleanText(rad.value);
  }
  var sel = node.querySelector('select');
  if(sel && sel.value) return cleanText(sel.options[sel.selectedIndex] ? sel.options[sel.selectedIndex].textContent : sel.value);
  var inp = node.querySelector('input[type="text"],input:not([type]),textarea');
  if(inp && inp.value.trim()) return cleanText(inp.value);
  var onBtn = node.querySelector('button.on,button.sel,button[aria-pressed="true"],.chip.on,.cho.on,.tok.on');
  if(onBtn) return cleanText(onBtn.textContent);
  return '';
}

function getItemPrompt(node){
  if(!node) return '';
  var clone = node.cloneNode(true);
  clone.querySelectorAll('.fb,.gu-fb,.bl-step-bar,.bl-step-nav,button.bl-ask-leo-btn').forEach(function(x){ x.remove(); });
  return cleanText(clone.textContent).slice(0, 320);
}

function getActiveContext(explicitNode){
  var activeCard = null;
  if(explicitNode){
    activeCard = explicitNode.closest('form.card,.gu-ex') || null;
  }
  if(!activeCard){
    var candidates = Array.prototype.slice.call(document.querySelectorAll('form.card,.gu-ex')).filter(function(c){
      return !c.hidden && c.getAttribute('data-bl-card-hidden') !== '1' && c.offsetParent !== null;
    });
    activeCard = candidates[0] || null;
  }
  var lessonTitle = '';
  var panel = activeCard ? activeCard.closest('.panel,section,#guMain') : null;
  var sep = panel ? panel.querySelector('h2.sep,h1,h2') : document.querySelector('h2.sep,h1');
  if(sep) lessonTitle = cleanText(sep.textContent);

  var exTitle = '';
  var exInstr = '';
  var itemNode = explicitNode || null;
  var itemIdx = 0;
  var itemTotal = 0;

  if(activeCard){
    var h = activeCard.querySelector('h2,.lab');
    if(h) exTitle = cleanText(h.textContent);
    var ins = activeCard.querySelector('.instr');
    if(ins) exInstr = cleanText(ins.textContent);
    var items = getCardItems(activeCard);
    itemTotal = items.length;
    if(!itemNode && items.length){
      itemNode = items.find(function(x){ return x.getAttribute('data-bl-step-hidden') !== '1'; }) || items[0];
    }
    if(itemNode) itemIdx = Math.max(0, items.indexOf(itemNode));
  }

  var prompt = getItemPrompt(itemNode);
  var given = getItemAnswer(itemNode);
  var isOk = !!(itemNode && itemNode.classList.contains('ok'));
  var isBad = !!(itemNode && itemNode.classList.contains('bad'));
  var checked = isOk || isBad;
  var modelEl = itemNode ? itemNode.querySelector('.model b,.gu-fb') : null;
  var expected = modelEl ? cleanText(modelEl.textContent) : '';

  return {
    page: PAGE_NAME,
    lesson: lessonTitle,
    exTitle: exTitle,
    instr: exInstr,
    index: itemIdx + 1,
    total: itemTotal,
    prompt: prompt,
    given: given,
    checked: checked,
    ok: isOk,
    bad: isBad,
    expected: expected
  };
}

function getCardItems(card){
  if(!card) return [];
  if(card.classList.contains('gu-ex')){
    return Array.prototype.slice.call(card.querySelectorAll('.gu-it'));
  }
  var lis = card.querySelectorAll('ol.items > li.item');
  if(lis.length) return Array.prototype.slice.call(lis);
  var cells = card.querySelectorAll('.pgrid > .pcell');
  if(cells.length) return Array.prototype.slice.call(cells);
  return [];
}

function enhanceCard(card){
  if(!card || card.dataset.blStepped === '1' || isGameMode()) return;
  var items = getCardItems(card);
  if(items.length <= 1) return;
  card.dataset.blStepped = '1';

  var cur = 0;
  var bar = document.createElement('div');
  bar.className = 'bl-step-bar';
  var top = document.createElement('div');
  top.className = 'bl-step-top';
  var countLbl = document.createElement('span');
  var statusLbl = document.createElement('span');
  top.append(countLbl, statusLbl);
  var dots = document.createElement('div');
  dots.className = 'bl-step-dots';
  var pbar = document.createElement('div');
  pbar.className = 'bl-step-pbar';
  var pfill = document.createElement('i');
  pbar.append(pfill);
  bar.append(top, dots, pbar);

  var listEl = items[0].parentElement;
  listEl.parentElement.insertBefore(bar, listEl);

  var nav = document.createElement('div');
  nav.className = 'bl-step-nav';
  var askBtn = document.createElement('button');
  askBtn.type = 'button';
  askBtn.className = 'bl-ask-leo-btn';
  askBtn.innerHTML = '<img src="' + IMG + 'icon.png" alt=""><span>Perguntar ao Leo</span>';
  askBtn.addEventListener('click', function(){ LeoWidget.open(items[cur]); });

  var navR = document.createElement('div');
  navR.className = 'bl-step-nav-r';
  var prevBtn = document.createElement('button');
  prevBtn.type = 'button';
  prevBtn.className = 'bl-step-btn';
  prevBtn.textContent = '← Anterior';
  var nextBtn = document.createElement('button');
  nextBtn.type = 'button';
  nextBtn.className = 'bl-step-btn primary';
  nextBtn.textContent = 'Próxima →';
  navR.append(prevBtn, nextBtn);
  nav.append(askBtn, navR);
  listEl.parentElement.insertBefore(nav, listEl.nextSibling);

  function sync(){
    var ansCount = 0;
    dots.textContent = '';
    items.forEach(function(it, i){
      it.setAttribute('data-bl-step-hidden', i === cur ? '0' : '1');
      var hasAns = !!getItemAnswer(it);
      if(hasAns) ansCount++;
      var b = document.createElement('button');
      b.type = 'button';
      var isOk = it.classList.contains('ok'), isBad = it.classList.contains('bad');
      b.className = 'bl-step-dot' + (i === cur ? ' cur' : '') + (isOk ? ' ok' : (isBad ? ' bad' : (hasAns ? ' ans' : '')));
      b.textContent = isOk ? '✓' : (isBad ? '✗' : String(i + 1));
      b.title = 'Questão ' + (i + 1);
      b.addEventListener('click', function(){ cur = i; sync(); });
      dots.append(b);
    });
    countLbl.textContent = 'Questão ' + (cur + 1) + ' de ' + items.length;
    statusLbl.textContent = ansCount + '/' + items.length + ' respondida' + (ansCount === 1 ? '' : 's');
    pfill.style.width = Math.round(((cur + 1) / items.length) * 100) + '%';
    prevBtn.disabled = cur === 0;
    nextBtn.disabled = cur === items.length - 1;
    nextBtn.textContent = cur === items.length - 1 ? 'Última questão' : 'Próxima →';
  }

  prevBtn.addEventListener('click', function(){ if(cur > 0){ cur--; sync(); } });
  nextBtn.addEventListener('click', function(){ if(cur < items.length - 1){ cur++; sync(); } });
  card.addEventListener('change', sync);
  card.addEventListener('input', sync);
  card.addEventListener('click', function(e){
    if(e.target && e.target.closest('button:not(.bl-step-btn):not(.bl-step-dot):not(.bl-ask-leo-btn)')){
      setTimeout(sync, 40);
    }
  });
  card.addEventListener('submit', function(){ setTimeout(sync, 80); });
  sync();
}

function enhanceGrid(grid){
  if(!grid || grid.dataset.blGridStepped === '1' || isGameMode()) return;
  var cards = Array.prototype.slice.call(grid.children).filter(function(el){ return el.classList.contains('card'); });
  if(cards.length <= 1) return;
  grid.dataset.blGridStepped = '1';

  var curC = 0;
  var tabs = document.createElement('div');
  tabs.className = 'bl-card-tabs';
  grid.parentElement.insertBefore(tabs, grid);

  function syncGrid(){
    var list = Array.prototype.slice.call(grid.children).filter(function(el){ return el.classList.contains('card'); });
    if(curC >= list.length) curC = 0;
    tabs.textContent = '';
    list.forEach(function(c, i){
      c.setAttribute('data-bl-card-hidden', i === curC ? '0' : '1');
      var b = document.createElement('button');
      b.type = 'button';
      var done = c.classList.contains('done');
      b.className = 'bl-card-tab' + (i === curC ? ' on' : '') + (done ? ' done' : '');
      var lab = c.querySelector('.lab');
      b.textContent = (done ? '✓ ' : '') + (lab ? cleanText(lab.textContent).split('·')[0].trim() : ('Exercício ' + (i + 1)));
      b.addEventListener('click', function(){ curC = i; syncGrid(); });
      tabs.append(b);
    });
  }
  var mo = new MutationObserver(function(){ setTimeout(syncGrid, 30); });
  mo.observe(grid, { childList: true });
  syncGrid();
}

/* === Widget do Bichinho do Leo com balao de fala === */
var LeoWidget = (function(){
  var stage, balloon, ctxLbl, msgsBox, chipsBox, form, inp, mascotBtn, mascotImg, sendBtn;
  var isOpen = false, busy = false, lastCtx = null;

  function setPose(name){
    if(!mascotImg) return;
    mascotImg.src = IMG + name + '.webp';
  }

  function addMsg(who, text){
    var d = document.createElement('div');
    d.className = 'bl-bmsg ' + who;
    d.textContent = text;
    msgsBox.append(d);
    msgsBox.scrollTop = msgsBox.scrollHeight;
    return d;
  }

  function mount(){
    if(stage || isGameMode()) return;
    stage = document.createElement('div');
    stage.className = 'bl-leo-stage';
    stage.innerHTML =
      '<div class="bl-leo-balloon" role="dialog" aria-label="Leo falando com você">' +
        '<div class="bl-leo-btop">' +
          '<span class="bl-leo-ctx"></span>' +
          '<button type="button" class="bl-leo-close" aria-label="Fechar">✕</button>' +
        '</div>' +
        '<div class="bl-leo-msgs"></div>' +
        '<div class="bl-leo-chips"></div>' +
        '<form class="bl-leo-form">' +
          '<input type="text" placeholder="Pergunte ao Leo…" autocomplete="off">' +
          '<button type="submit">Enviar</button>' +
        '</form>' +
      '</div>' +
      '<button type="button" class="bl-leo-mascot" aria-label="Chamar o Leo">' +
        '<img src="' + IMG + 'c-wave.webp" alt="Leo">' +
        '<span class="bl-leo-tag">Chamar o Leo</span>' +
      '</button>';

    document.body.append(stage);
    balloon = stage.querySelector('.bl-leo-balloon');
    ctxLbl = stage.querySelector('.bl-leo-ctx');
    msgsBox = stage.querySelector('.bl-leo-msgs');
    chipsBox = stage.querySelector('.bl-leo-chips');
    form = stage.querySelector('.bl-leo-form');
    inp = form.querySelector('input');
    sendBtn = form.querySelector('button');
    mascotBtn = stage.querySelector('.bl-leo-mascot');
    mascotImg = mascotBtn.querySelector('img');

    stage.querySelector('.bl-leo-close').addEventListener('click', close);
    mascotBtn.addEventListener('click', function(){ if(isOpen) close(); else open(); });
    form.addEventListener('submit', function(e){
      e.preventDefault();
      var t = inp.value.trim();
      if(!t || busy) return;
      inp.value = '';
      ask(t);
    });
  }

  function renderChips(ctx){
    chipsBox.textContent = '';
    var list = ctx.bad
      ? ['Por que errei essa?', 'Me dê outro exemplo parecido', 'Qual é a regra aqui?']
      : ['Me dê uma dica sem dar a resposta', 'Qual regra se aplica aqui?', 'Me dê um exemplo'];
    list.forEach(function(label){
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'bl-qchip';
      b.textContent = label;
      b.addEventListener('click', function(){ ask(label); });
      chipsBox.append(b);
    });
  }

  function open(explicitNode){
    mount();
    if(!stage) return;
    lastCtx = getActiveContext(explicitNode);
    isOpen = true;
    stage.classList.add('open');

    var tag = [lastCtx.page, lastCtx.lesson, lastCtx.total ? ('Questão ' + lastCtx.index + '/' + lastCtx.total) : '']
      .filter(Boolean).join(' · ');
    ctxLbl.textContent = tag || 'Leo · Tutor Britland';
    msgsBox.textContent = '';

    if(lastCtx.bad){
      setPose('c-worry');
      addMsg('leo', 'Vi que você errou a questão ' + lastCtx.index + (lastCtx.given ? ' (respondeu "' + lastCtx.given + '")' : '') + '. Quer que eu explique por quê ou prefere outro exemplo?');
    } else if(lastCtx.ok){
      setPose('c-thumb');
      addMsg('leo', 'Você acertou a questão ' + lastCtx.index + '! Quer revisar a regra ou tirar alguma dúvida sobre essa frase?');
    } else if(lastCtx.prompt){
      setPose('c-book');
      addMsg('leo', 'Estou vendo a questão ' + lastCtx.index + ' com você' + (lastCtx.given ? ' (você colocou "' + lastCtx.given + '")' : '') + '. Como posso ajudar?');
    } else {
      setPose('c-wave');
      addMsg('leo', 'Oi! Estou acompanhando seu estudo aqui. Qual é a sua dúvida?');
    }
    renderChips(lastCtx);
    setTimeout(function(){ if(inp) inp.focus(); }, 60);
  }

  function close(){
    if(!stage) return;
    isOpen = false;
    stage.classList.remove('open');
    setPose('c-wave');
  }

  function buildPrompt(userText, ctx){
    var parts = [
      '[Contexto automático do exercício atual do aluno]',
      'Área: ' + ctx.page,
      ctx.lesson ? ('Lição/Unidade: ' + ctx.lesson) : '',
      ctx.exTitle ? ('Exercício: ' + ctx.exTitle) : '',
      ctx.instr ? ('Instrução: ' + ctx.instr) : '',
      ctx.prompt ? ('Questão atual (' + ctx.index + '/' + ctx.total + '): ' + ctx.prompt) : '',
      ctx.given ? ('Resposta do aluno: ' + ctx.given) : 'Resposta do aluno: (ainda não respondeu)',
      ctx.checked ? ('Situação: ' + (ctx.ok ? 'Acertou' : 'Errou') + (ctx.expected ? ' · Gabarito: ' + ctx.expected : '')) : 'Situação: Ainda não verificou (não entregue a resposta pronta se o aluno pediu apenas uma dica)',
      '',
      'Pergunta do aluno: ' + userText
    ].filter(Boolean);
    return parts.join('\n');
  }

  function ask(userText){
    if(busy) return;
    var ctx = getActiveContext();
    if(ctx.prompt) lastCtx = ctx;
    addMsg('me', userText);
    var sb = getSb();
    if(!sb || !sb.functions){
      addMsg('leo', 'Não consegui conectar ao Leo agora. Tente novamente em instantes.');
      return;
    }
    busy = true;
    sendBtn.disabled = true;
    setPose('c-think');
    var waitEl = addMsg('leo', 'Leo está pensando…');

    sb.functions.invoke('leo-chat', {
      body: { text: buildPrompt(userText, lastCtx || ctx), mode: 'duvida' }
    }).then(function(r){
      waitEl.remove();
      var d = r && r.data;
      if(d && d.ok && d.reply){
        addMsg('leo', d.reply);
        setPose('c-book');
      } else {
        addMsg('leo', 'Não consegui responder agora. Tente novamente em instantes.');
        setPose('c-worry');
      }
    }).catch(function(){
      waitEl.remove();
      addMsg('leo', 'Não consegui responder agora. Tente novamente em instantes.');
      setPose('c-worry');
    }).then(function(){
      busy = false;
      sendBtn.disabled = false;
    });
  }

  return { mount: mount, open: open, close: close };
})();

function scan(){
  if(isGameMode()) return;
  LeoWidget.mount();
  document.querySelectorAll('.panel .grid').forEach(enhanceGrid);
  document.querySelectorAll('form.card, .gu-ex').forEach(enhanceCard);
}

var obs = new MutationObserver(function(){
  if(isGameMode()) return;
  clearTimeout(obs._t);
  obs._t = setTimeout(scan, 60);
});

if(document.readyState === 'loading'){
  document.addEventListener('DOMContentLoaded', function(){
    scan();
    obs.observe(document.body, { childList: true, subtree: true });
  });
} else {
  scan();
  obs.observe(document.body, { childList: true, subtree: true });
}
})();
