/* Britland Academy: no celular 1 secao por vez, no computador todas lado a lado com Check all (Exercises/Workbook) + contexto para o Leo da barra azul */
(function(){
'use strict';
if(document.documentElement.classList.contains('bl-exam')) return;

var IS_GU = /grammar-units/i.test(location.pathname);
var PAGE_NAME = IS_GU ? 'Grammar Units'
  : (/workbook/i.test(location.pathname) ? 'Workbook' : 'Grammar Exercises');

var lastFocusCard = null;
var lastFocusItem = null;

function isGameMode(){
  return document.body && (document.body.classList.contains('bl-mg') || document.body.classList.contains('bl-gm'));
}

function cleanText(s){
  return String(s || '').replace(/\s+/g, ' ').trim();
}

function isVisible(el){
  return !!(el && !el.hidden && el.getAttribute('data-bl-card-hidden') !== '1' && el.offsetParent !== null);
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
  clone.querySelectorAll('.fb,.gu-fb,.lwhy').forEach(function(x){ x.remove(); });
  return cleanText(clone.textContent).slice(0, 220);
}

function trackFocus(e){
  if(!e || !e.target || !e.target.closest) return;
  if(e.target.closest('.lf-wrap,.lf-bub,.lf-toast,.n-bell')) return;
  var it = e.target.closest('.gu-it, ol.items > li.item, .pgrid > .pcell');
  var cd = e.target.closest('form.card, .gu-ex');
  if(cd) lastFocusCard = cd;
  if(it) lastFocusItem = it;
}
document.addEventListener('focusin', trackFocus, true);
document.addEventListener('click', trackFocus, true);
document.addEventListener('change', trackFocus, true);

function getContext(explicitNode){
  var activeCard = null;
  if(explicitNode && explicitNode.closest){
    activeCard = explicitNode.closest('form.card,.gu-ex') || null;
  }
  if(!activeCard && lastFocusCard && document.body.contains(lastFocusCard) && isVisible(lastFocusCard)){
    activeCard = lastFocusCard;
  }
  if(!activeCard){
    var candidates = Array.prototype.slice.call(document.querySelectorAll('form.card,.gu-ex')).filter(isVisible);
    activeCard = candidates[0] || null;
  }

  var lessonTitle = '';
  var panel = activeCard ? activeCard.closest('.panel,section,#guMain') : null;
  var sep = panel ? panel.querySelector('h2.sep,h1,h2') : document.querySelector('h2.sep,h1');
  if(sep) lessonTitle = cleanText(sep.textContent);

  var exTitle = '';
  var exInstr = '';
  var secIdx = 0, secTotal = 0;
  var secItems = [];
  var focusObj = null;

  if(activeCard){
    var h = activeCard.querySelector('h2,.lab');
    if(h) exTitle = cleanText(h.textContent);
    var ins = activeCard.querySelector('.instr');
    if(ins) exInstr = cleanText(ins.textContent);

    var grid = activeCard.parentElement;
    if(grid && grid.classList.contains('grid')){
      var siblings = Array.prototype.slice.call(grid.children).filter(function(el){ return el.classList.contains('card'); });
      if(siblings.length > 1){
        secTotal = siblings.length;
        secIdx = Math.max(0, siblings.indexOf(activeCard)) + 1;
      }
    }

    var nodes = getCardItems(activeCard);
    var focusNode = (explicitNode && activeCard.contains(explicitNode))
      ? explicitNode
      : ((lastFocusItem && activeCard.contains(lastFocusItem)) ? lastFocusItem : null);

    secItems = nodes.map(function(node, i){
      var isOk = node.classList.contains('ok');
      var isBad = node.classList.contains('bad');
      var modelEl = node.querySelector('.model b,.gu-fb');
      return {
        node: node,
        index: i + 1,
        prompt: getItemPrompt(node),
        given: getItemAnswer(node),
        ok: isOk,
        bad: isBad,
        checked: isOk || isBad,
        expected: modelEl ? cleanText(modelEl.textContent) : ''
      };
    });

    if(focusNode){
      focusObj = secItems.find(function(x){ return x.node === focusNode; }) || null;
    }
    if(!focusObj){
      focusObj = secItems.find(function(x){ return x.bad; }) || null;
    }
  }

  var badItems = secItems.filter(function(x){ return x.bad; });
  var okItems = secItems.filter(function(x){ return x.ok; });

  return {
    page: PAGE_NAME,
    lesson: lessonTitle,
    exTitle: exTitle,
    instr: exInstr,
    secIdx: secIdx,
    secTotal: secTotal,
    items: secItems,
    focus: focusObj,
    badItems: badItems,
    okCount: okItems.length,
    total: secItems.length
  };
}

function hasContext(){
  if(isGameMode()) return false;
  var c = getContext();
  return !!(c.total > 0 || c.exTitle);
}

function buildPrompt(userText, ctx){
  var lines = [
    '[Contexto automático da seção atual do aluno]',
    'Área: ' + ctx.page,
    ctx.lesson ? ('Lição/Unidade: ' + ctx.lesson) : '',
    ctx.secTotal ? ('Seção: ' + ctx.secIdx + ' de ' + ctx.secTotal + (ctx.exTitle ? ' (' + ctx.exTitle + ')' : '')) : (ctx.exTitle ? ('Seção/Exercício: ' + ctx.exTitle) : ''),
    ctx.instr ? ('Instrução: ' + ctx.instr) : ''
  ].filter(Boolean);

  if(ctx.focus){
    var f = ctx.focus;
    lines.push('');
    lines.push('Questão em foco (última em que o aluno clicou ou errou): #' + f.index + ' — ' + f.prompt);
    lines.push('Resposta do aluno na questão #' + f.index + ': ' + (f.given || '(em branco)'));
    lines.push('Situação da questão #' + f.index + ': ' + (f.checked ? ((f.ok ? 'Acertou' : 'Errou') + (f.expected ? ' · Gabarito: ' + f.expected : '')) : 'Ainda não verificou'));
  }

  if(ctx.items && ctx.items.length){
    lines.push('');
    lines.push('Todas as questões desta seção (' + ctx.items.length + '):');
    var maxItems = 15;
    ctx.items.slice(0, maxItems).forEach(function(it){
      var st = it.checked ? (it.ok ? ' [ACERTOU]' : ' [ERROU' + (it.expected ? ' | Gabarito: ' + it.expected : '') + ']') : '';
      var ans = it.given ? (' | Aluno: "' + it.given + '"') : ' | Aluno: (em branco)';
      lines.push(it.index + '. ' + it.prompt + ans + st);
    });
    if(ctx.items.length > maxItems){
      lines.push('(... mais ' + (ctx.items.length - maxItems) + ' questões nesta seção)');
    }
    if(ctx.items.some(function(it){ return !it.checked; })){
      lines.push('Obs.: Para questões ainda não verificadas, não entregue a resposta pronta se o aluno pedir apenas uma dica.');
    }
  }

  lines.push('');
  lines.push('Pergunta do aluno: ' + userText);
  return lines.join('\n');
}

window.BL_LEO_CTX = {
  hasContext: hasContext,
  getContext: getContext,
  buildPrompt: buildPrompt
};

/* === 1 secao por vez (Exercises e Workbook; Grammar Units fica como esta) === */
function enhanceGrid(grid){
  if(IS_GU || !grid || grid.dataset.blGridStepped === '1' || isGameMode()) return;
  var cards = Array.prototype.slice.call(grid.children).filter(function(el){ return el.classList.contains('card'); });
  if(cards.length <= 1) return;
  grid.dataset.blGridStepped = '1';

  var curC = 0;
  var tabs = document.createElement('div');
  tabs.className = 'bl-card-tabs';
  tabs.setAttribute('role', 'tablist');
  tabs.setAttribute('aria-label', 'Seções do exercício');
  grid.parentElement.insertBefore(tabs, grid);

  var nav = document.createElement('div');
  nav.className = 'bl-sec-nav';
  var info = document.createElement('span');
  info.className = 'bl-sec-info';
  var navBtns = document.createElement('div');
  navBtns.className = 'bl-sec-btns';
  var prevBtn = document.createElement('button');
  prevBtn.type = 'button';
  prevBtn.className = 'bl-sec-btn';
  prevBtn.textContent = '← Seção anterior';
  var nextBtn = document.createElement('button');
  nextBtn.type = 'button';
  nextBtn.className = 'bl-sec-btn primary';
  nextBtn.textContent = 'Próxima seção →';
  navBtns.append(prevBtn, nextBtn);
  nav.append(info, navBtns);
  grid.parentElement.insertBefore(nav, grid.nextSibling);

  /* computador: todas as secoes na tela + barra com "Check all" */
  var mq = window.matchMedia('(min-width:1024px)');
  var bar = document.createElement('div');
  bar.className = 'bl-all-bar';
  var barInfo = document.createElement('b');
  var barMsg = document.createElement('span');
  barMsg.setAttribute('aria-live', 'polite');
  var DICA = 'Faça tudo e corrija de uma vez, ou use o Check de cada seção.';
  barMsg.textContent = DICA;
  var barBtn = document.createElement('button');
  barBtn.type = 'button';
  barBtn.className = 'btn primary';
  barBtn.textContent = 'Check all';
  bar.append(barInfo, barMsg, barBtn);
  grid.parentElement.insertBefore(bar, nav.nextSibling);
  function cardsNow(){ return Array.prototype.slice.call(grid.children).filter(function(el){ return el.classList.contains('card'); }); }
  function subBtn(c){ return c.querySelector('button[type="submit"]'); }
  function checked(c){ var b = subBtn(c); return !b || b.disabled; }
  function answered(c){
    if(c.querySelector('.area .chip,.tok.on,.cho.on,.pk button.on,.wd.x,input[type="radio"]:checked')) return true;
    return Array.prototype.some.call(c.querySelectorAll('input.txt,textarea,select'), function(i){ return i.value.trim() !== ''; });
  }
  barBtn.addEventListener('click', function(){
    var blank = [], redo = null;
    cardsNow().forEach(function(c){
      if(checked(c)) return;
      if(!answered(c)){ blank.push(c); return; }
      c.requestSubmit();
      if(!checked(c) && !redo) redo = c;
    });
    if(redo) barMsg.textContent = 'Confira os avisos e toque em Check all de novo.';
    else if(blank.length) barMsg.textContent = 'Ainda falta responder: ' + blank.map(function(c){ var l = c.querySelector('.lab'); return l ? cleanText(l.textContent).split('·')[0].trim() : ''; }).filter(Boolean).join(', ') + '.';
    else barMsg.textContent = 'Tudo corrigido. Veja as respostas em cada seção.';
    var go = redo || blank[0];
    if(go) go.scrollIntoView({ behavior: 'smooth', block: 'center' });
    syncGrid();
  });
  function syncDesk(list){
    var desk = mq.matches;
    if(grid.classList.contains('bl-all') !== desk) grid.classList.toggle('bl-all', desk);
    tabs.hidden = nav.hidden = desk;
    bar.hidden = !desk;
    var n = String(Math.min(list.length, 4));
    if(grid.dataset.n !== n) grid.dataset.n = n;
    if(!desk) return false;
    list.forEach(function(c){ c.setAttribute('data-bl-card-hidden', '0'); });
    var done = list.filter(checked).length, t = done + ' of ' + list.length + ' sections checked';
    if(bar.dataset.t !== t){ bar.dataset.t = t; barInfo.textContent = t; }
    barBtn.disabled = done === list.length;
    if(done < list.length && /^Tudo/.test(barMsg.textContent)) barMsg.textContent = DICA;
    return true;
  }
  if(mq.addEventListener) mq.addEventListener('change', function(){ syncGrid(); });

  function goTo(idx, scrollTop){
    var list = Array.prototype.slice.call(grid.children).filter(function(el){ return el.classList.contains('card'); });
    if(!list.length) return;
    curC = Math.max(0, Math.min(list.length - 1, idx));
    lastFocusCard = list[curC];
    lastFocusItem = null;
    syncGrid();
    if(scrollTop){
      try{
        var r = tabs.getBoundingClientRect();
        if(r.top < 0 || r.top > window.innerHeight * 0.65){
          tabs.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }catch(e){}
    }
  }

  function syncGrid(){
    var list = Array.prototype.slice.call(grid.children).filter(function(el){ return el.classList.contains('card'); });
    if(!list.length) return;
    if(curC >= list.length) curC = 0;
    if(syncDesk(list)) return;
    tabs.textContent = '';
    list.forEach(function(c, i){
      c.setAttribute('data-bl-card-hidden', i === curC ? '0' : '1');
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', i === curC ? 'true' : 'false');
      var done = c.classList.contains('done');
      b.className = 'bl-card-tab' + (i === curC ? ' on' : '') + (done ? ' done' : '');
      var lab = c.querySelector('.lab');
      b.textContent = (done ? '✓ ' : '') + (lab ? cleanText(lab.textContent).split('·')[0].trim() : ('Seção ' + (i + 1)));
      b.addEventListener('click', function(){ goTo(i, false); });
      tabs.append(b);
    });
    info.textContent = 'Seção ' + (curC + 1) + ' de ' + list.length;
    prevBtn.disabled = curC === 0;
    nextBtn.disabled = curC === list.length - 1;
    nextBtn.textContent = curC === list.length - 1 ? 'Última seção' : 'Próxima seção →';
  }

  prevBtn.addEventListener('click', function(){ if(curC > 0) goTo(curC - 1, true); });
  nextBtn.addEventListener('click', function(){ goTo(curC + 1, true); });
  grid.addEventListener('submit', function(){ setTimeout(syncGrid, 80); });
  grid.addEventListener('click', function(){ setTimeout(syncGrid, 80); });

  var mo = new MutationObserver(function(){ setTimeout(syncGrid, 30); });
  mo.observe(grid, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  syncGrid();
}

function scan(){
  if(isGameMode() || IS_GU) return;
  document.querySelectorAll('.panel .grid').forEach(enhanceGrid);
}

var obs = new MutationObserver(function(){
  if(isGameMode() || IS_GU) return;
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
