/* Britland: aba "Respostas X" do painel do professor (so admin; montada por admin.html depois do Gate).
   Prepara respostas para o X e abre o post ou a caixa de resposta. NUNCA publica, curte, segue nem envia DM:
   todo envio e feito pelo professor, dentro do X. Nada vai para o banco: a fila fica neste aparelho (localStorage). */
(function () {
  'use strict';
  var KEY = 'bl-xreplies', MAXQ = 3, LIMIT = 280, URLN = 23;
  var URL_TEST = 'https://www.britlandacademy.co.uk/app/placement.html?origem=x', URL_SITE = 'https://www.britlandacademy.co.uk', WA = 'WhatsApp (11) 91488-1274';
  var ACCS = ['@britlandonline', '@MrPaulCrox'], LANGS = [['en', 'inglês'], ['es', 'espanhol'], ['pt', 'português']], PLACES = [['out', 'Fora do Brasil'], ['br', 'Brasil']];
  var WINS = [[24, '24 horas'], [48, '48 horas'], [168, '7 dias'], [240, '10 dias']];
  var SEARCH = [
    ['Inglês: pedido', 'Quem procura professor, aula ou curso', '("professor de inglês" OR "professora de inglês" OR "aula de inglês" OR "aulas de inglês" OR "curso de inglês") (indica OR indicam OR indicação OR recomenda OR procuro OR procurando OR preciso) lang:pt -filter:replies'],
    ['Inglês: entrevista ou nível', 'Entrevista, prova ou dúvida sobre o próprio nível', '("entrevista em inglês" OR "meu nível de inglês" OR "nível do meu inglês" OR "melhorar meu inglês" OR "destravar meu inglês" OR "prova de inglês") lang:pt -filter:replies'],
    ['Espanhol', 'Quem quer aprender ou procura professor', '("curso de espanhol" OR "aula de espanhol" OR "aulas de espanhol" OR "professor de espanhol" OR "aprender espanhol") (indica OR indicação OR procuro OR procurando OR preciso OR quero) lang:pt -filter:replies'],
    ['Português para estrangeiros (em inglês)', 'Posts em inglês de quem quer aprender português', '("learn Portuguese" OR "learning Portuguese" OR "Portuguese teacher" OR "Portuguese tutor" OR "Portuguese lessons" OR "Portuguese classes") lang:en -filter:replies'],
    ['Português para estrangeiros (em espanhol)', 'Posts em espanhol de quem quer aprender português', '("aprender portugués" OR "aprendiendo portugués" OR "clases de portugués" OR "curso de portugués" OR "profesor de portugués" OR "profesora de portugués") lang:es -filter:replies'],
    ['Frustração com o método', 'Quem estuda há tempo e não consegue falar', '("anos de inglês" OR "anos estudando inglês" OR "curso de inglês" OR "aula de inglês" OR duolingo) ("não consigo falar" OR "não aprendi" OR "não sei falar" OR travo OR desisti) lang:pt -filter:replies']
  ];
  var BOX = null, X = null, S = null, SUB = 'fila', PASTE = false, NOTE = null, SAVE_OK = true, WARN = null;

  /* ---------- estado ---------- */
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function norm(c) {
    c = c || {}; var n = parseInt(c.score, 10);
    return { key: String(c.key || uid()), user: handle(c.user), link: String(c.link || ''), score: n >= 4 && n <= 10 ? n : null,
      lang: /^(en|es|pt)$/.test(c.lang) ? c.lang : 'en', place: c.place === 'br' ? 'br' : 'out', acc: c.acc === ACCS[1] ? ACCS[1] : ACCS[0],
      text: String(c.text || ''), sent: /^\d\d\/\d\d\/\d{4}$/.test(c.sent) ? c.sent : '' };
  }
  function load() {
    var d = null; try { d = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { }
    S = { q: d && Array.isArray(d.q) ? d.q.map(norm) : [], win: d && WINS.some(function (w) { return w[0] === d.win; }) ? d.win : 48, paste: d && typeof d.paste === 'string' ? d.paste : '' };
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(S)); SAVE_OK = true; } catch (e) { SAVE_OK = false; }
    if (WARN) WARN.hidden = SAVE_OK;
  }
  function pending() { return S.q.filter(function (c) { return !c.sent; }); }
  function sentList() { return S.q.filter(function (c) { return c.sent; }); }

  /* ---------- regras puras ---------- */
  function handle(u) { var m = /^\s*@?([A-Za-z0-9_]{1,15})\s*$/.exec(String(u || '')); return m ? '@' + m[1] : ''; }
  var LINK = /(?:https?:\/\/)?(?:www\.|mobile\.|m\.)?(?:x|twitter)\.com\/([A-Za-z0-9_]{1,15}|i\/web|i)\/status(?:es)?\/(\d{5,25})[^\s)>\]"'|]*/i;
  function post(s) {
    var m = LINK.exec(String(s || '')); if (!m) return null;
    var u = /^i(\/web)?$/i.test(m[1]) ? '' : '@' + m[1];
    return { id: m[2], user: u, link: 'https://x.com/' + (u ? u.slice(1) : 'i') + '/status/' + m[2] };
  }
  /* contagem do X: link = 23; latinos e pontuacao comum = 1; demais (emoji, japones...) = 2; emoji composto conta uma vez */
  var WEB = /https?:\/\/[^\s]+|(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+(?:com|org|net|info|app|dev|io|co|me|br|uk|pt|es|us|eu|tv|edu|gov)(?![a-z0-9-])(?:\/[^\s]*)?/gi;
  function webs(t) {
    var out = [], m; WEB.lastIndex = 0;
    while ((m = WEB.exec(t))) {
      if (t.charAt(m.index - 1) === '@') continue;
      var u = m[0].replace(/[.,;:!?'")\]}…]+$/, ''); out.push([m.index, m.index + u.length]); WEB.lastIndex = m.index + u.length;
    }
    return out;
  }
  function noWebs(t) { var o = '', p = 0; webs(t).forEach(function (r) { o += t.slice(p, r[0]) + ' '; p = r[1]; }); return o + t.slice(p); }
  function count(t) {
    t = String(t || ''); try { t = t.normalize('NFC'); } catch (e) { }
    var n = 0, p = 0;
    function w(s) {
      s = s.replace(/(?:[\u{1F1E6}-\u{1F1FF}]{2}|[0-9#*]\uFE0F?\u20E3|\p{Extended_Pictographic}(?:\uFE0F|[\u{1F3FB}-\u{1F3FF}])?(?:\u200D\p{Extended_Pictographic}(?:\uFE0F|[\u{1F3FB}-\u{1F3FF}])?)*)/gu, function (e) { return /^[\u00A9\u00AE]$/.test(e) ? e : '\u3042'; });
      for (var ch of s) { var c = ch.codePointAt(0); n += c <= 4351 || (c >= 8192 && c <= 8205) || (c >= 8208 && c <= 8223) || (c >= 8242 && c <= 8247) ? 1 : 2; }
    }
    webs(t).forEach(function (r) { w(t.slice(p, r[0])); n += URLN; p = r[1]; }); w(t.slice(p));
    return n;
  }
  function phone(t) {
    if (/whats\s*app|\bzap(?:zap)?\b|\bwpp\b|wa\.me\b/i.test(t)) return true;
    return (noWebs(t).match(/\+?\(?\d(?:[\s().-]{0,3}\d){7,}/g) || []).some(function (x) { return x.replace(/\D/g, '').length >= 9 || /\d{4}[-.\s]\d{4}$/.test(x) && !/^(19|20)\d\d\D+(19|20)\d\d$/.test(x); });
  }
  function issues(c) {
    var t = c.text, a = [], n = count(t);
    if (!post(c.link)) a.push('Falta o link do post (x.com/usuario/status/número).');
    if (!t.trim()) a.push('Escreva o texto da resposta.');
    if (n > LIMIT) a.push('Texto longo demais: passou ' + (n - LIMIT) + ' do limite de ' + LIMIT + '.');
    if (/callan/i.test(t)) a.push('Tire a palavra "Callan" do texto.');
    if (t.indexOf('\u2014') >= 0) a.push('Tire o travessão longo (\u2014) do texto.');
    if (c.place === 'out' && phone(t)) a.push('Fora do Brasil, a resposta não pode ter telefone nem WhatsApp.');
    return a;
  }
  function intent(c) {
    var p = post(c.link), t = c.text.trim(); if (!p) return '';
    try { t = encodeURIComponent(t); } catch (e) { t = encodeURIComponent(t.replace(/[\uD800-\uDFFF]/g, '')); }
    return 'https://x.com/intent/post?in_reply_to=' + p.id + '&text=' + t;
  }
  function langName(k) { return LANGS.filter(function (l) { return l[0] === k; })[0][1]; }
  function line(c) {
    var p = post(c.link);
    return [c.sent, c.acc, c.user, langName(c.lang), p ? p.link : c.link, c.text.replace(/\s*\r?\n\s*/g, ' ').replace(/\|/g, '/').trim()].join(' | ');
  }
  function today() { var p = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' }).split('-'); return p[2] + '/' + p[1] + '/' + p[0]; }
  function since(h) { return new Date(Date.now() - h * 36e5).toISOString().slice(0, 10); } /* o X usa a data em UTC */
  function searchUrl(q) { return 'https://x.com/search?q=' + encodeURIComponent(q + ' since:' + since(S.win)) + '&f=live'; }

  /* ---------- Colar rodada ---------- */
  var LB_TEXT = /^(?:texto|resposta|reply|mensagem|sugest[ãa]o)(?:\s+(?:sugerid[oa]|pront[oa]|da resposta|de resposta|para (?:colar|enviar|copiar)))?(?:\s*\([^)]*\))?\s*:\s*/i;
  var LB_META = /^(?:@?usu[áa]rio|perfil|link(?: do post)?|url|nota|idioma(?:\/tipo)?|tipo|l[íi]ngua|local|pa[íi]s|onde|conta)(?:\s*\([^)]*\))?\s*:\s*/i;
  var LB_SKIP = /^(?:post(?: original)?|original|motivo|por qu[eê]|porqu[eê]|raz[ãa]o|contexto|quando|data|caracteres|contagem|obs(?:erva[çc][ãa]o)?|status|badge)(?:\s*\([^)]*\))?\s*:/i;
  function bare(l) { return l.replace(/^\s*(?:#{1,6}\s+|[-*•]\s+)?/, '').replace(/\*\*|__/g, '').trim(); }
  function userIn(s) {
    var re = /(^|[^A-Za-z0-9_@.\/])@([A-Za-z0-9_]{1,15})(?![A-Za-z0-9_])/g, m;
    while ((m = re.exec(s))) if (!ACCS.some(function (a) { return a.toLowerCase() === '@' + m[2].toLowerCase(); })) return '@' + m[2];
    return '';
  }
  function langIn(s) {
    if (/portugu[êeé]s|portuguese|\bPLE\b/i.test(s)) return 'pt';
    if (/espanhol|espa[ñn]ol|spanish/i.test(s) || /\bES\b/.test(s) || /^es$/i.test(s.trim())) return 'es';
    if (/ingl[êe]s|english/i.test(s) || /\bEN\b/.test(s) || /^en$/i.test(s.trim())) return 'en';
    return '';
  }
  function placeIn(s) { return /fora do brasil|exterior|\bfora\b/i.test(s) ? 'out' : /\bbrasil\b|\bbrazil\b/i.test(s) ? 'br' : ''; }
  function scoreIn(s) {
    var m = /nota\D{0,8}?(\d{1,2})(?:[.,]\d+)?/i.exec(s) || /(?:^|[^\d\/])(\d{1,2})(?:[.,]\d+)?\s*\/\s*10(?![\d\/])/.exec(s);
    return m && +m[1] <= 10 ? +m[1] : null;
  }
  function unq(s) {
    s = s.replace(/\s*\(\s*\d{1,3}\s*(?:\/\s*280)?\s*(?:caracteres|chars?)?\s*\)\s*$/i, '').trim();
    var m = /^(?:"([\s\S]*)"|\u201c([\s\S]*)\u201d|`([\s\S]*)`|\u00ab([\s\S]*)\u00bb)$/.exec(s);
    return m ? (m[1] || m[2] || m[3] || m[4] || '').trim() : s;
  }
  function parse(src) {
    var blocks = [], b = null, inFence = false;
    function open() { b = { user: '', p: null, meta: [], text: [], quote: [], fence: [], rest: [], mode: '' }; blocks.push(b); }
    function cells(l) {
      var c = l.replace(/^\s*\|/, '').replace(/\|\s*$/, '').split('|').map(function (x) { return x.trim(); }); open();
      var free = [];
      c.forEach(function (x) {
        var p = post(x), d = bare(x);
        if (p && d.replace(LINK, '').replace(/[\[\]()<>\s]/g, '').length < 12) b.p = b.p || p;
        else if (/^@\w{1,15}$/.test(d)) { b.user = b.user || userIn(d); b.meta.push(d); }
        else if (/^\d{1,2}([.,]\d)?(\s*\/\s*10)?$/.test(d)) { if (!/^\d{1,2}$/.test(d) || +d >= 4) b.meta.push('nota ' + d); else if (b.p || b.user) b.meta.push('nota ' + d); }
        else if (/^\d{1,4}[\/-]\d{1,2}([\/-]\d{1,4})?$/.test(d) || !d) return;
        else if (d.length <= 45 && (langIn(d) || placeIn(d) || /^(nota|enviar|opcional|conta|idioma|local|tipo)\b/i.test(d)) && !/[.!?]$/.test(d)) b.meta.push(d);
        else free.push(x);
      });
      free.sort(function (a, z) { return z.length - a.length; }); if (free[0]) b.text.push(free[0].replace(LB_TEXT, '').replace(/<br\s*\/?>/gi, '\n'));
      b = null;
    }
    String(src || '').replace(/\r\n?/g, '\n').split('\n').forEach(function (raw) {
      if (/^\s*```/.test(raw)) { inFence = !inFence; return; }
      if (inFence) { if (!b) open(); var fp = post(raw); if (fp && !b.p && !b.user) b.p = fp; else b.fence.push(raw); return; }
      if ((raw.match(/\|/g) || []).length >= 4 && post(raw)) { cells(raw); return; }
      var l = bare(raw), p = post(l), quoted = /^\s*>/.test(raw);
      if (/^\s*(?:[-_*=]\s*){3,}$/.test(raw)) { if (b && (b.p || b.user)) b = null; return; }
      if (!l) { if (b && b.mode === 'text' && b.text.length) b.text.push(''); return; }
      var head = quoted ? null : /^(?:(?:candidat[oa]\s*)?\d{1,2}\s*[.):ºª-]*\s*|candidat[oa]\s*:?\s*|@?usu[áa]rio\s*:\s*|perfil\s*:\s*)?(@[A-Za-z0-9_]{1,15})(?![A-Za-z0-9_])/i.exec(l);
      var hu = head ? userIn(head[0]) : '', num = !quoted && /^candidat[oa]\s*\d/i.test(l);
      if (hu && b && b.mode === 'text' && l.indexOf('@') === 0 && l.length > 60 && !p && scoreIn(l) == null) hu = ''; /* a propria resposta comeca com @alguem */
      if (b && ((p && b.p && b.p.id !== p.id && b.mode !== 'text') || (p && b.p && b.p.id !== p.id && l.replace(LINK, '').replace(LB_META, '').length < 4) ||
        (hu && b.user && hu.toLowerCase() !== b.user.toLowerCase()) || (num && (b.p || b.user)))) b = null;
      if (!b) open();
      if (hu) { b.user = b.user || hu; b.mode = ''; }
      if (p && !b.p && b.mode !== 'text') { b.p = p; if (!b.user) b.user = p.user; }
      else if (p && !b.p) { b.p = p; if (!b.user) b.user = p.user; b.mode = ''; }
      if (quoted) { b.quote.push(raw.replace(/^\s*>\s?/, '')); return; }
      if (LB_TEXT.test(l)) { b.mode = 'text'; var r = l.replace(LB_TEXT, ''); if (r) b.text.push(r); return; }
      if (LB_SKIP.test(l)) { b.mode = 'skip'; return; }
      if (LB_META.test(l) || hu || num || p) { b.mode = ''; b.meta.push(l.replace(LINK, ' ')); return; }
      if (b.mode === 'text') { b.text.push(raw.trim()); return; }
      if (scoreIn(l) != null && l.length < 90) { b.meta.push(l); return; }
      if (l.length < 60 && !/[.!?]$/.test(l) && /^(enviar|opcional|ingl[êe]s|espanhol|portugu[êe]s|brasil|fora do brasil|conta)\b/i.test(l)) { b.meta.push(l); return; }
      if (b.mode === 'skip' || /^["\u201c]/.test(l)) return;
      b.rest.push(raw.trim());
    });
    var seen = {}, out = [];
    blocks.forEach(function (k) {
      if (!k.p) return; if (seen[k.p.id]) return; seen[k.p.id] = 1;
      var m = k.meta.join(' \n ').replace(/"[^"\n]*"|\u201c[^\u201d\n]*\u201d/g, ' '), u = k.p.user || k.user || userIn(m);
      var lab = function (re) { var f = k.meta.filter(function (x) { return re.test(x); })[0]; return f ? f.replace(LB_META, '') : ''; };
      var t = [k.text, k.fence, k.quote, k.rest].map(function (x) { return unq(x.join('\n').replace(/\n{3,}/g, '\n\n').trim()); }).filter(Boolean)[0] || '';
      var lg = langIn(lab(/^(idioma|tipo|l[íi]ngua)/i)) || langIn(m), pl = placeIn(lab(/^(local|pa[íi]s|onde)/i)) || placeIn(m);
      out.push({ user: u, link: k.p.user ? k.p.link : 'https://x.com/' + (u ? u.slice(1) : 'i') + '/status/' + k.p.id, id: k.p.id, score: scoreIn(m), lang: lg, place: pl, acc: /@MrPaulCrox\b/i.test(m) ? ACCS[1] : ACCS[0], text: t });
    });
    return out;
  }
  function importRound(src) {
    var f = parse(src), ids = {}, dup = 0, low = 0, miss = [], left = 0;
    if (!f.length) return { ok: false, t: 'Não achei nenhum link de post (x.com/usuario/status/número) no texto colado.' };
    S.q.forEach(function (c) { var p = post(c.link); if (p) ids[p.id] = 1; });
    f = f.filter(function (c) { if (ids[c.id]) { dup++; return false; } if (c.score != null && c.score < 4) { low++; return false; } return true; });
    f.sort(function (a, b) { return (b.score || 0) - (a.score || 0); });
    var room = Math.max(0, MAXQ - pending().length), take = f.slice(0, room); left = f.length - take.length;
    take.forEach(function (c) {
      var no = []; if (c.score == null) no.push('nota'); if (!c.lang) no.push('idioma'); if (!c.place) no.push('local'); if (!c.text) no.push('texto');
      if (no.length) miss.push((c.user || 'post ' + c.id) + ' (' + no.join(', ') + ')');
      S.q.push(norm(c));
    });
    var t = take.length + (take.length === 1 ? ' candidato importado.' : ' candidatos importados.');
    if (left) t += ' ' + left + (left === 1 ? ' ficou' : ' ficaram') + ' de fora porque a fila aceita ' + MAXQ + '. O texto colado continua aqui.';
    if (dup) t += ' ' + dup + ' já estava na fila ou nas enviadas.';
    if (low) t += ' ' + low + ' com nota abaixo de 4 não entrou.';
    if (miss.length) t += ' Confira o que não veio no texto: ' + miss.join('; ') + '.';
    if (!left) { S.paste = ''; PASTE = false; }
    save(); return { ok: take.length > 0, t: t };
  }

  /* ---------- copiar ---------- */
  function legacyCopy(t) {
    var a = document.activeElement, s = null, e = null, ta = document.createElement('textarea'), ok = false;
    try { s = a.selectionStart; e = a.selectionEnd; } catch (x) { }
    ta.value = t; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;left:0;top:0;width:1px;height:1px;opacity:0;font-size:16px';
    document.body.appendChild(ta); ta.focus({ preventScroll: true }); ta.setSelectionRange(0, t.length);
    try { ok = document.execCommand('copy'); } catch (x) { }
    ta.remove(); try { if (a && a.focus) { a.focus({ preventScroll: true }); if (s != null) a.setSelectionRange(s, e); } } catch (x) { }
    return ok;
  }
  function copy(t, leaving) { /* leaving: o toque tambem abre outra aba, entao a copia reserva roda ja, antes de a pagina perder o foco */
    var p = null; try { if (navigator.clipboard && navigator.clipboard.writeText) p = navigator.clipboard.writeText(t); } catch (e) { }
    if (!p) return Promise.resolve(legacyCopy(t));
    var early = leaving ? legacyCopy(t) : false;
    return p.then(function () { return true; }, function () { return early || legacyCopy(t); });
  }
  function ask(m, o) { return window.BL_DLG ? window.BL_DLG.confirm(m, o) : Promise.resolve(true); }

  /* ---------- interface ---------- */
  function css() {
    if (document.getElementById('xr-css')) return;
    var s = document.createElement('style'); s.id = 'xr-css';
    s.textContent = '.xr{min-width:0}.xr *{box-sizing:border-box}.xr [hidden]{display:none!important}' +
      '.xr .msg:empty{display:none}html.bl-admin .wrap .xr select{padding:8px 12px 8px 8px!important}html.bl-admin .wrap .xr button{border-radius:999px!important}' +
      '@media(max-width:560px){.xr-w.hm-tabs{display:grid;grid-template-columns:1fr 1fr}}' +
      '.xr button,.xr a.btn{min-height:44px;justify-content:center;text-align:center;max-width:100%}' +
      '.xr-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 0 12px}.xr-bar b{margin-right:auto}' +
      '.xr-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr));gap:14px;align-items:start}' +
      '.xr-c{min-width:0;background:var(--surface);border:1px solid var(--line);border-top:4px solid var(--accent);border-radius:14px;padding:14px;display:grid;gap:10px}' +
      '.xr-h{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.xr-h b{font-size:1.1rem;overflow-wrap:anywhere;margin-right:auto}' +
      '.wrap .xr .st.ok{background:var(--ok-bg);color:var(--ok)}.wrap .xr .st.opt{background:var(--warn-bg);color:var(--warn)}.wrap .xr .st.na{background:var(--chip);color:var(--muted)}' +
      '.xr-f{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:8px 10px}.xr-f .w{grid-column:1/-1}' +
      '.xr label.f{display:grid;gap:4px;font-size:.85rem;font-weight:700;color:var(--muted);min-width:0}' +
      '.xr input[type=text],.xr select,.xr textarea{width:100%;min-width:0;min-height:44px;font:inherit;font-size:16px;font-weight:400;color:var(--ink);background:var(--card);border:2px solid var(--line);border-radius:12px;padding:8px 12px}' +
      '.xr textarea{display:block;line-height:1.45;resize:vertical;overflow-wrap:anywhere}' +
      '.xr-n{display:flex;justify-content:space-between;gap:8px;font-size:.88rem;color:var(--muted);font-variant-numeric:tabular-nums}.xr-n b.bad{color:var(--bad)}' +
      '.xr-al{margin:0;padding:10px 12px 10px 28px;border-radius:12px;background:var(--bad-bg);color:var(--bad);font-size:.9rem;font-weight:700}' +
      '.xr-ins{display:flex;flex-wrap:wrap;gap:8px}.xr-ins button{flex:1 1 auto;font-size:.88rem;padding:6px 12px}' +
      '.xr-go{display:grid;gap:8px}.xr-go a.btn.off{opacity:.5;cursor:not-allowed;filter:grayscale(.5)}' +
      'html.bl-admin:not(.bl-exam) body:not(.bl-mg):not(.bl-gm) .wrap .xr a.btn.xr-two{background:var(--band1,#10224a)!important;border:2px solid var(--accent)!important;color:#fff!important;box-shadow:none!important}' +
      '.xr-ft{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between}' +
      '.xr-ck{display:inline-flex;gap:10px;align-items:center;min-height:44px;font-weight:700;cursor:pointer;min-width:0;overflow-wrap:anywhere}.xr-ck input{width:22px;height:22px;flex:none;margin:0;accent-color:var(--accent)}' +
      '.xr-paste,.xr-sent{border:1px solid var(--line);border-radius:14px;padding:14px;margin:0 0 14px;display:grid;gap:10px;background:var(--surface);min-width:0}.xr-sent{margin:16px 0 0}.xr-sent h3{margin:0}' +
      '.xr-s{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr));gap:10px;margin:12px 0 18px}' +
      '.xr a.xr-t{display:grid;align-content:center;gap:2px;min-height:64px;padding:12px 16px;border:1px solid var(--line);border-left:4px solid var(--accent);border-radius:14px;background:var(--surface);color:var(--ink);text-decoration:none;min-width:0}.xr a.xr-t:hover{border-color:var(--accent)}.xr a.xr-t small{color:var(--muted)}' +
      '.xr-q{display:grid;grid-template-columns:minmax(0,1fr);gap:10px}@media(min-width:700px){.xr-q{grid-template-columns:minmax(0,1fr) 190px auto;align-items:end}.xr-go{grid-template-columns:1fr}}';
    document.head.appendChild(s);
  }
  function el(t, a, c) { return X.el(t, a || {}, c); }
  function sel(list, v, label, fn) {
    var s = el('select', {}, list.map(function (o) { return el('option', { value: String(o[0]) }, o[1]); })); s.value = String(v);
    s.addEventListener('change', function () { fn(s.value); }); return el('label', { class: 'f' }, [label, s]);
  }
  function focusCard(k) { var c = BOX.querySelector('[data-k="' + k + '"] input,[data-k="' + k + '"] textarea'); if (c) c.focus(); }
  function badge(c) { return c.score == null ? ['na', 'SEM NOTA'] : c.score >= 6 ? ['ok', 'ENVIAR'] : ['opt', 'OPCIONAL']; }

  function card(c) {
    var name = el('b'), bd = el('span'), num = el('b'), al = el('ul', { class: 'xr-al', role: 'status' }), msg = el('p', { class: 'msg', 'aria-live': 'polite', style: 'margin:0' });
    var ta = el('textarea', { rows: '6', placeholder: 'Texto da resposta' }); ta.value = c.text;
    var iu = el('input', { type: 'text', value: c.user, placeholder: '@usuário', autocapitalize: 'none', autocomplete: 'off', spellcheck: 'false' });
    var il = el('input', { type: 'text', inputmode: 'url', value: c.link, placeholder: 'https://x.com/usuario/status/123…', autocapitalize: 'none', autocomplete: 'off', spellcheck: 'false' });
    var wa = el('button', { type: 'button', class: 'ghost', onclick: function () { ins(WA); } }, 'WhatsApp BR');
    var a1 = el('a', { class: 'btn', target: '_blank', rel: 'noopener noreferrer', role: 'button' }, 'Copiar texto + Abrir post');
    var a2 = el('a', { class: 'btn xr-two', target: '_blank', rel: 'noopener noreferrer', role: 'button' }, 'Responder direto no X');
    var hint = el('p', { class: 'hint', style: 'margin:0' }), ck = el('input', { type: 'checkbox' });
    function say(t, bad) { msg.textContent = t; msg.className = 'msg' + (bad ? ' bad' : ' ok'); }
    function ins(t) {
      var i = ta.selectionStart, j = ta.selectionEnd, v = ta.value, a = v.slice(0, i), z = v.slice(j), x = (a && !/\s$/.test(a) ? ' ' : '') + t + (z && !/^\s/.test(z) ? ' ' : '');
      ta.value = a + x + z; c.text = ta.value; ta.focus(); ta.setSelectionRange(a.length + x.length, a.length + x.length); upd();
    }
    function setHref(a, u) { if (u) { a.setAttribute('href', u); a.removeAttribute('aria-disabled'); a.removeAttribute('tabindex'); } else { a.removeAttribute('href'); a.setAttribute('aria-disabled', 'true'); a.setAttribute('tabindex', '0'); } a.classList.toggle('off', !u); }
    function upd() {
      var p = post(c.link), is = issues(c), n = count(c.text), b = badge(c);
      name.textContent = c.user || 'Novo candidato'; bd.className = 'st ' + b[0]; bd.textContent = (c.score == null ? '' : c.score + ' · ') + b[1];
      num.textContent = n + ' / ' + LIMIT; num.className = n > LIMIT ? 'bad' : '';
      al.textContent = ''; is.forEach(function (x) { al.append(el('li', {}, x)); }); al.hidden = !is.length;
      wa.disabled = c.place !== 'br'; wa.title = wa.disabled ? 'Só para quem mora no Brasil' : '';
      setHref(a1, is.length ? '' : p.link); setHref(a2, is.length ? '' : intent(c));
      hint.textContent = 'O X responde com a conta que estiver aberta nele. Confira se é ' + c.acc + '.';
      save();
    }
    ta.addEventListener('input', function () { c.text = ta.value; upd(); });
    iu.addEventListener('input', function () { c.user = handle(iu.value); upd(); });
    il.addEventListener('input', function () { var p = post(il.value); c.link = p ? p.link : il.value.trim(); if (p && p.user) { c.user = p.user; iu.value = p.user; } upd(); });
    function stop(e, a) { if (a.hasAttribute('href')) return false; e.preventDefault(); say('Resolva os avisos acima primeiro.', true); return true; }
    a1.addEventListener('click', function (e) {
      if (stop(e, a1)) return;
      copy(c.text.trim(), true).then(function (ok) { say(ok ? 'Texto copiado. Cole na resposta do post.' : 'Não consegui copiar. Selecione o texto e copie à mão.', !ok); });
    });
    a2.addEventListener('click', function (e) { if (!stop(e, a2)) say('Confira no X e toque em Responder lá.'); });
    ck.addEventListener('change', function () {
      var p = post(c.link); if (!p || !c.user) { ck.checked = false; say('Preencha o @usuário e o link do post antes de marcar como enviada.', true); return; }
      c.sent = today(); NOTE = null; save(); render();
    });
    var scores = [['', 'Sem nota']]; for (var i = 10; i >= 4; i--) scores.push([i, String(i)]);
    var box = el('article', { class: 'xr-c', 'data-k': c.key }, [
      el('div', { class: 'xr-h' }, [name, bd]),
      el('div', { class: 'xr-f' }, [el('label', { class: 'f' }, ['@usuário', iu]), sel(scores, c.score == null ? '' : c.score, 'Nota', function (v) { c.score = v ? +v : null; upd(); }),
        el('label', { class: 'f w' }, ['Link do post', il]),
        el('div', { class: 'w' }, sel(ACCS.map(function (a) { return [a, a]; }), c.acc, 'Conta', function (v) { c.acc = v; upd(); })),
        sel(PLACES, c.place, 'Local', function (v) { c.place = v; upd(); }),
        sel(LANGS, c.lang, 'Idioma/tipo', function (v) { c.lang = v; upd(); })]),
      el('label', { class: 'f' }, ['Resposta', ta]),
      el('div', { class: 'xr-n' }, [el('span', {}, 'Cada link conta 23'), num]), al,
      el('div', { class: 'xr-ins', role: 'group', 'aria-label': 'Inserir no texto' }, [
        el('button', { type: 'button', class: 'ghost', onclick: function () { ins(URL_TEST); } }, 'Teste EN/ES'),
        el('button', { type: 'button', class: 'ghost', onclick: function () { ins(URL_SITE); } }, 'Site PLE'), wa]),
      el('div', { class: 'xr-go' }, [a1, a2]), hint, msg,
      el('div', { class: 'xr-ft' }, [el('label', { class: 'xr-ck' }, [ck, 'Enviada']),
        el('button', { type: 'button', class: 'danger', 'aria-label': 'Remover ' + (c.user || 'candidato'), onclick: function () {
          var go = function () { S.q = S.q.filter(function (x) { return x !== c; }); NOTE = null; save(); render(); };
          if (!c.text.trim() && !c.link) go(); else ask('Remover ' + (c.user || 'este candidato') + ' da fila? O texto será perdido.', { title: 'Remover candidato', ok: 'Remover', danger: true }).then(function (y) { if (y) go(); });
        } }, 'Remover')])]);
    upd(); return box;
  }

  function fila() {
    var pd = pending(), sn = sentList(), full = pd.length >= MAXQ, out = [];
    var add = el('button', { type: 'button', disabled: full, onclick: function () { var c = norm({}); S.q.push(c); NOTE = null; save(); render(); focusCard(c.key); } }, '+ Novo candidato');
    var pb = el('button', { type: 'button', class: 'ghost', 'aria-expanded': String(PASTE), onclick: function () { PASTE = !PASTE; render(); if (PASTE) { var t = BOX.querySelector('.xr-paste textarea'); if (t) t.focus(); } } }, 'Colar rodada');
    out.push(el('div', { class: 'xr-bar' }, [el('b', {}, 'Na fila: ' + pd.length + ' de ' + MAXQ), add, pb]));
    if (PASTE) {
      var ta = el('textarea', { rows: '8', placeholder: '1. @usuario, nota 8, inglês, Fora do Brasil\nhttps://x.com/usuario/status/123…\nTexto: a resposta pronta' }); ta.value = S.paste;
      ta.addEventListener('input', function () { S.paste = ta.value; save(); });
      out.push(el('div', { class: 'xr-paste' }, [el('label', { class: 'f' }, ['Cole aqui a rodada inteira', ta]),
        el('p', { class: 'hint', style: 'margin:0' }, 'Cada candidato precisa do link do post. Sem local no texto, entra como Fora do Brasil.'),
        el('div', { class: 'xr-ins' }, [el('button', { type: 'button', onclick: function () { NOTE = importRound(ta.value); render(); } }, 'Importar'), el('button', { type: 'button', class: 'ghost', onclick: function () { PASTE = false; render(); } }, 'Fechar')])]));
    }
    if (NOTE) out.push(el('p', { class: 'msg ' + (NOTE.ok ? 'ok' : 'bad'), role: 'status' }, NOTE.t));
    out.push(pd.length ? el('div', { class: 'xr-grid' }, pd.map(card)) : el('p', { class: 'bl-empty' }, 'Nenhum candidato na fila. Cole uma rodada ou cadastre um candidato.'));
    if (sn.length) {
      var ot = el('textarea', { rows: String(Math.min(8, sn.length * 3)), readonly: true, 'aria-label': 'Linhas prontas para o Drive' }); ot.value = sn.map(line).join('\n');
      var m = el('p', { class: 'msg', 'aria-live': 'polite', style: 'margin:0' });
      out.push(el('section', { class: 'xr-sent' }, [el('h3', {}, 'Linhas prontas para o Drive'),
        el('div', {}, sn.map(function (c) {
          var k = el('input', { type: 'checkbox', checked: true }); k.checked = true;
          k.addEventListener('change', function () {
            if (pending().length >= MAXQ) { k.checked = true; m.textContent = 'A fila já tem ' + MAXQ + ' candidatos. Termine um deles antes de devolver este.'; m.className = 'msg bad'; return; }
            c.sent = ''; NOTE = null; save(); render();
          });
          return el('label', { class: 'xr-ck', style: 'display:flex' }, [k, 'Enviada: ' + c.user + ' (' + c.sent + ')']);
        })), ot,
        el('div', { class: 'xr-ins' }, [el('button', { type: 'button', onclick: function () { copy(ot.value).then(function (ok) { m.textContent = ok ? 'Linhas copiadas.' : 'Não consegui copiar. Selecione as linhas e copie à mão.'; m.className = 'msg ' + (ok ? 'ok' : 'bad'); }); } }, 'Copiar linhas'),
          el('button', { type: 'button', class: 'danger', onclick: function () { ask('Já colou as linhas no Drive? Elas saem deste aparelho.', { title: 'Limpar enviadas', ok: 'Limpar', danger: true }).then(function (y) { if (y) { S.q = pending(); NOTE = null; save(); render(); } }); } }, 'Limpar enviadas')]), m]));
    }
    return out;
  }

  function busca() {
    var lbl = el('p', { class: 'hint', role: 'status' }), tabs = el('div', { class: 'hm-tabs xr-w', role: 'group', 'aria-label': 'Período da busca' }), links = [];
    function upd() { lbl.textContent = 'Posts desde ' + since(S.win).split('-').reverse().join('/') + ' (since:' + since(S.win) + ').'; links.forEach(function (f) { f(); }); }
    WINS.forEach(function (w) {
      var b = el('button', { type: 'button', class: S.win === w[0] ? 'on' : '', 'aria-pressed': String(S.win === w[0]), onclick: function () {
        S.win = w[0]; save(); tabs.querySelectorAll('button').forEach(function (x) { var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', String(on)); }); upd();
      } }, w[1]); tabs.append(b);
    });
    var grid = el('div', { class: 'xr-s' }, SEARCH.map(function (s) {
      var a = el('a', { class: 'xr-t', target: '_blank', rel: 'noopener noreferrer' }, [el('b', {}, s[0]), el('small', {}, s[1])]), f = function () { a.href = searchUrl(s[2]); };
      links.push(f); a.addEventListener('click', f); return a;
    }));
    var q = el('input', { type: 'text', placeholder: 'Ex.: "aula de conversação"', enterkeyhint: 'search', autocomplete: 'off' }), lg = sel([['', 'Qualquer idioma'], ['pt', 'Português'], ['en', 'Inglês'], ['es', 'Espanhol']], '', 'Idioma do post', function () { });
    var m = el('p', { class: 'msg bad', 'aria-live': 'polite' });
    var fm = el('form', { class: 'xr-q' }, [el('label', { class: 'f' }, ['Palavras da busca', q]), lg, el('button', { type: 'submit' }, 'Buscar no X')]);
    fm.addEventListener('submit', function (e) {
      e.preventDefault(); var t = q.value.trim(), l = lg.querySelector('select').value; if (!t) { m.textContent = 'Escreva o que você quer buscar.'; q.focus(); return; }
      m.textContent = ''; window.open(searchUrl(t + (l ? ' lang:' + l : '')), '_blank', 'noopener');
    });
    upd();
    return [tabs, lbl, grid, el('h3', { class: 'pr-sub' }, 'Busca personalizada'), fm, m];
  }

  function render() {
    BOX.textContent = '';
    var tabs = el('div', { class: 'hm-tabs', role: 'tablist', 'aria-label': 'Respostas X' }, [['fila', 'Respostas (1 toque)'], ['busca', 'Buscar no X']].map(function (t) {
      return el('button', { type: 'button', role: 'tab', class: SUB === t[0] ? 'on' : '', 'aria-selected': String(SUB === t[0]), onclick: function () { SUB = t[0]; NOTE = null; render(); } }, t[1]);
    }));
    WARN = el('p', { class: 'msg bad', role: 'alert' }, 'Este aparelho não deixou salvar a fila. Copie o que precisa antes de fechar a página.'); WARN.hidden = SAVE_OK;
    var root = el('div', { class: 'xr' }, [tabs, el('p', { class: 'hint' }, 'O app só prepara o texto e abre o X. Publicar, curtir, seguir e mandar DM é sempre com você.'), WARN]);
    BOX.append(root); (SUB === 'busca' ? busca() : fila()).forEach(function (n) { root.append(n); });
  }
  window.XRepliesAdmin = {
    mount: function (box, ctx) { BOX = box; X = ctx; css(); load(); render(); },
    _t: { parse: parse, count: count, issues: issues, intent: intent, line: line, phone: phone, post: post, since: since }
  };
})();
