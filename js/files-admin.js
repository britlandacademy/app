/* Britland: painel do professor > Arquivos (áudios e livros). Computador: pastas à esquerda e lista à direita; celular: lista por pasta.
   Dados e lixeira: função svc-files. Envio: direto para o Supabase (sb.storage) e o Cloudflare (Gate.audioAdmin). Usa o "?" de services-admin.js. */
(function () {
  'use strict';
  var X = null, BOX = null, U = null, D = null, FAIL = '', BUSY = '', MSG = null, DIR = null, SUB = null, Q = '', SEL = {}, PLAY = null, TOK = 0;
  var MQ = window.matchMedia('(max-width:900px)'), BOOKS = 'Livros do professor';
  var CSS = '.fa-top{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin:0 0 12px}.fa-top input{flex:1 1 220px;min-width:0;border-radius:99px;padding:6px 16px}.fa button.fa-p{border-radius:99px;gap:8px}.fa button.fa-s{border-radius:99px;min-height:40px;padding:4px 14px;font-size:.9rem}' +
    '.fa-ex{display:grid;grid-template-columns:232px minmax(0,1fr);gap:18px}.fa-tr{border-right:1px solid var(--line);padding-right:12px}.fa-d{display:flex;align-items:center}.fa .fa-d>button:first-child{flex:1;min-width:0;display:flex;align-items:center;gap:9px;text-align:left;background:transparent;color:var(--ink);border:0;border-radius:10px;font-weight:400;padding:6px 10px;min-height:42px}.fa .fa-d>button[aria-current="true"]{background:var(--chip);font-weight:700}.fa-d span{flex:1;min-width:0}.fa-d small{color:var(--muted)}.fa-d svg{flex:none}.fa-fi{color:var(--v1)}' +
    '.fa-su{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0}.fa-r{display:flex;align-items:center;gap:12px;padding:10px 0;border-top:1px solid var(--line)}.fa-r>div:not(.fa-a){flex:1;min-width:0}.fa-r b{display:block;font-size:.95rem;overflow-wrap:anywhere}.fa-r small{color:var(--muted)}.fa-a{display:flex;gap:6px}.fa .fa-i{width:44px;height:44px;min-height:0;padding:0;justify-content:center;border-radius:50%;border:1px solid var(--line);background:transparent;color:var(--ink)}.fa .fa-i.d{color:var(--bad)}.fa-i:disabled,.fa-p:disabled{opacity:.45;cursor:default}' +
    '@media(max-width:560px){.fa-r{flex-wrap:wrap}.fa-a{width:100%;justify-content:flex-end}}.fa-pl{display:flex;align-items:center;gap:12px;flex-wrap:wrap;padding:10px 14px;border-radius:14px;background:var(--chip);margin:10px 0}.fa-pl b{font-size:.9rem;overflow-wrap:anywhere}.fa-pl audio{flex:1 1 220px;min-width:0;height:40px}.fa-ck{width:22px;height:22px;accent-color:var(--v1);margin:0}.fa tr.on>td{background:var(--chip)}.fa-m{border-radius:12px;padding:10px 14px;margin:0 0 12px;font-size:.93rem}';
  var IC = { folder: 'M3 6.5h6l2 2.5h10v10.5H3z', book: 'M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z', play: 'M8 5l11 7-11 7z', open: 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6', down: 'M12 4v11M7 11l5 5 5-5M5 20h14', swap: 'M4 8h13l-3-3M20 16H7l3 3', trash: 'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13', up: 'M12 20V9M7 13l5-5 5 5M5 4h14', back: 'M4 9h10a5 5 0 0 1 0 10H8M8 5L4 9l4 4', audio: 'M4 10v4M8 7v10M12 4v16M16 8v8M20 10v4', x: 'M6 6l12 12M18 6L6 18' };
  var SN = { '': 'Lições', Exercises: 'Exercícios', Workbook: 'Caderno', Dictations: 'Ditados', Dictados: 'Ditados' };
  var HP = {
    main: 'Aqui ficam os áudios das lições e os livros em PDF do app. Você pode ouvir, baixar, trocar, enviar e apagar, sem entrar no Supabase nem no Cloudflare.\n\nNada some na hora: o que você apaga ou troca fica 30 dias na Lixeira.',
    trash: 'Guarda por 30 dias o que você apagou e a versão antiga do que você trocou. Toque em Restaurar para voltar ao lugar de antes.\n\nDepois de 30 dias, o arquivo é apagado de vez na próxima vez que você abrir esta tela.',
    up: 'Envia áudios MP3 novos. O app descobre a pasta pelo nome do arquivo, por exemplo: "Stage 3 Lesson 30.mp3", "Stage 3 Lesson 30 Dictation 8.mp3" ou "Etapa 3 Lección 33.mp3".\n\nPara os livros em PDF, use "1 e 2.pdf" ou "Etapas 1-2.pdf".',
    acts: 'Ouvir: toca o áudio aqui mesmo (nos livros, abre o PDF).\n\nBaixar: guarda uma cópia no seu aparelho.\n\nTrocar: coloca outro arquivo no lugar, com o mesmo nome. A versão antiga vai para a Lixeira.\n\nApagar: tira do app e manda para a Lixeira por 30 dias.',
    books: 'Os livros em PDF que você usa nas aulas. Só você vê; os alunos não têm acesso.'
  };
  function dhelp(d) { return d === BOOKS ? HP.books : /^Stage/.test(d) ? 'Os áudios do ' + d + ' do inglês: lições, ditados, exercícios e caderno. Cada aluno só ouve os das lições já liberadas para ele.' : /^Etapa/.test(d) ? 'Os áudios da ' + d + ' do espanhol: lições e ditados. Cada aluno só ouve os das lições já liberadas para ele.' : d === 'Business' ? 'Os áudios do curso Business: lições e ditados.' : 'Uma pasta de arquivos do app.'; }
  function ico(k, s, c) { return U.svg(IC[k], s || 18, c); }
  function size(b) { b = +b || 0; return b >= 1e5 && b < 1e7 ? (b / 1e6).toFixed(1).replace('.', ',') + ' MB' : U.size(b); }
  function dt(d) { return d ? new Date(d).toLocaleDateString('pt-BR') : 'sem data'; }
  function dirOf(f) { return f.k === 'teacher-books' ? BOOKS : f.n.indexOf('/') > 0 ? f.n.split('/')[0] : 'Outros'; }
  function subOf(f) { var p = f.n.split('/'); return f.k === 'teacher-books' || p.length < 3 ? '' : p[1]; }
  function base(n) { return n.split('/').pop(); }
  function label(f) { var m = f.k === 'teacher-books' && /^(?:2nd\/stages|etapas)-(\d+)-(\d+)\.pdf$/.exec(f.n); return m ? (/^2nd/.test(f.n) ? 'Stages ' : 'Etapas ') + m[1] + ' e ' + m[2] + '.pdf' : base(f.n); }
  function id(f) { return f.k + ':' + f.n; }
  function ncmp(a, b) { return a.localeCompare(b, 'pt', { numeric: true }); }
  function rank(d) { return d === BOOKS ? 9 : /^Stage/.test(d) ? 1 : /^Etapa/.test(d) ? 2 : 3; }
  function dirs() { var m = {}; D.files.forEach(function (f) { var d = dirOf(f), o = m[d] || (m[d] = { d: d, n: 0, b: 0 }); o.n++; o.b += +f.b || 0; }); return Object.keys(m).map(function (k) { return m[k]; }).sort(function (a, b) { return rank(a.d) - rank(b.d) || ncmp(a.d, b.d); }); }
  function inDir(d) { return D.files.filter(function (f) { return dirOf(f) === d; }); }
  function subs(d) { var m = {}; inDir(d).forEach(function (f) { var s = subOf(f); m[s] = (m[s] || 0) + 1; }); return Object.keys(m).sort(function (a, b) { return a === '' ? -1 : b === '' ? 1 : ncmp(SN[a] || a, SN[b] || b); }).map(function (s) { return [s, m[s]]; }); }
  function norm(s) { return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }
  function shown() {
    var l; if (Q.trim()) { var w = norm(Q).split(/\s+/).filter(Boolean); l = D.files.filter(function (f) { var t = norm(f.n + ' ' + label(f)); return w.every(function (x) { return t.indexOf(x) >= 0; }); }); }
    else l = inDir(DIR).filter(function (f) { return subOf(f) === SUB; });
    return l.sort(function (a, b) { return ncmp(a.n, b.n); });
  }
  function picked() { return D.files.filter(function (f) { return SEL[id(f)]; }); }
  function say(t, c) { MSG = t ? [t, c || 'ok'] : null; }

  function call(body) {
    return X.sb.functions.invoke('svc-files', { body: body }).then(function (r) { if (r.error) throw new Error('o servidor não respondeu'); if (r.data && r.data.error) throw new Error(r.data.error); return r.data; });
  }
  function load(quiet) {
    var t = ++TOK; if (!quiet) { D = null; FAIL = ''; draw(); }
    return call({ action: 'list' }).then(function (d) {
      if (t !== TOK) return; D = d; FAIL = ''; var ds = dirs();
      if (DIR !== '#trash' && DIR !== null && !ds.some(function (x) { return x.d === DIR; })) DIR = null;
      if (DIR === null && !MQ.matches && ds[0]) DIR = ds[0].d;
      fixSub(); Object.keys(SEL).forEach(function (k) { if (!D.files.some(function (f) { return id(f) === k; })) delete SEL[k]; }); draw();
    }, function (e) { if (t !== TOK) return; if (D) say('Não consegui atualizar a lista: ' + e.message + '.', 'bad'); else FAIL = 'Não consegui ler os arquivos agora (' + e.message + ').'; draw(); });
  }
  function fixSub() { if (!DIR || DIR === '#trash') return; var s = subs(DIR); if (!s.some(function (x) { return x[0] === SUB; })) SUB = s.length ? s[0][0] : ''; }
  function work(txt, fn) {
    if (BUSY) return; BUSY = txt; say(''); draw();
    return fn().then(function (m) { BUSY = ''; say(m && m[0], m && m[1]); return load(true); }, function (e) { BUSY = ''; say('Não deu certo: ' + e.message + '.', 'bad'); return load(true); });
  }
  function step(t) { BUSY = t; var e = BOX && BOX.querySelector('.fa-busy'); if (e) e.textContent = t; }

  function confirmBox(title, text, yes, danger) {
    return new Promise(function (ok) {
      var el = X.el, back = document.activeElement, no = el('button', { type: 'button', class: 'ghost', style: 'border-radius:99px', onclick: function () { end(false); } }, 'Cancelar'), go = el('button', { type: 'button', class: danger ? 'danger' : '', style: 'border-radius:99px', onclick: function () { end(true); } }, yes);
      var ov = el('div', { class: 'ovl svc-m', role: 'dialog', 'aria-modal': 'true', 'aria-label': title }, el('div', { class: 'dlg' }, el('h3', {}, title), el('p', {}, text), el('div', { class: 'row' }, go, no)));
      function end(v) { ov.remove(); document.removeEventListener('keydown', key); if (back && back.isConnected) back.focus(); ok(v); }
      function key(e) { if (e.key === 'Escape') end(false); else if (e.key === 'Tab') { e.preventDefault(); (document.activeElement === no ? go : no).focus(); } }
      ov.addEventListener('click', function (e) { if (e.target === ov) end(false); }); document.addEventListener('keydown', key); document.body.append(ov); no.focus();
    });
  }
  function names(l) { return l.slice(0, 5).map(function (f) { return label(f); }).join('\n') + (l.length > 5 ? '\ne mais ' + (l.length - 5) : ''); }
  function url(f, dl) {
    if (f.k === 'audio') return Gate.audioUrl(f.n);
    return X.sb.storage.from(f.k).createSignedUrl(f.n, 3600, dl ? { download: label(f) } : undefined).then(function (r) { if (r.error) throw new Error(r.error.message); return r.data.signedUrl; });
  }
  function listen(f) {
    if (f.k !== 'audio') { var w = window.open('', '_blank'); url(f).then(function (u) { if (w) { w.opener = null; w.location = u; } else location.href = u; }, function (e) { if (w) w.close(); say('Não consegui abrir: ' + e.message + '.', 'bad'); draw(); }); return; }
    PLAY = { f: f, u: '' }; draw();
    url(f).then(function (u) { if (PLAY && PLAY.f === f) { PLAY.u = u; draw(); } }, function () { if (PLAY && PLAY.f === f) { PLAY = null; say('Não consegui tocar ' + label(f) + '.', 'bad'); draw(); } });
  }
  function download(l) {
    return work('Baixando…', function () {
      return l.reduce(function (p, f, i) { return p.then(function () { step('Baixando ' + (i + 1) + ' de ' + l.length + '…'); return url(f, true); }).then(function (u) { var a = document.createElement('a'); a.href = u; a.download = label(f); document.body.append(a); a.click(); a.remove(); return new Promise(function (r) { setTimeout(r, 500); }); }); }, Promise.resolve()).then(function () { return [l.length === 1 ? label(l[0]) + ' baixado.' : l.length + ' arquivos baixados.']; });
    });
  }
  function remove(l) {
    var au = l.some(function (f) { return f.k === 'audio'; });
    confirmBox(l.length === 1 ? 'Apagar este arquivo?' : 'Apagar ' + l.length + ' arquivos?', names(l) + '\n\n' + (au ? 'Os alunos deixam de ouvir na hora. ' : '') + 'Fica 30 dias na Lixeira, e você pode restaurar.', 'Apagar', true).then(function (y) {
      if (!y) return; var done = 0, bad = [];
      work('Apagando…', function () {
        return l.reduce(function (p, f, i) { return p.then(function () { step('Apagando ' + (i + 1) + ' de ' + l.length + '…'); return call({ action: 'trash', bucket: f.k, name: f.n }).then(function () { done++; delete SEL[id(f)]; if (PLAY && id(PLAY.f) === id(f)) PLAY = null; }, function (e) { bad.push(label(f) + ' (' + e.message + ')'); }); }); }, Promise.resolve())
          .then(function () { return [(done ? done + (done === 1 ? ' arquivo foi' : ' arquivos foram') + ' para a Lixeira. ' : '') + (bad.length ? 'Não consegui apagar: ' + bad.join('; ') + '.' : ''), bad.length ? 'bad' : 'ok']; });
      });
    });
  }
  function choose(accept, many, cb) { var i = document.createElement('input'); i.type = 'file'; i.accept = accept; i.multiple = !!many; i.style.display = 'none'; i.addEventListener('change', function () { var l = Array.from(i.files); i.remove(); if (l.length) cb(l); }); document.body.append(i); i.click(); }
  /* grava no Supabase (se já existe lá, ou se é livro) e depois no Cloudflare, para a cópia do Cloudflare ficar a mais nova */
  function store(k, n, file, inSb) {
    var ct = /\.wav$/i.test(n) ? 'audio/wav' : /\.pdf$/i.test(n) ? 'application/pdf' : 'audio/mpeg', p = Promise.resolve();
    if (k !== 'audio' || inSb) p = X.sb.storage.from(k).upload(n, file, { upsert: true, contentType: ct, cacheControl: '3600' }).then(function (r) { if (r.error) throw new Error(r.error.message); });
    return k === 'audio' ? p.then(function () { return Gate.audioAdmin.put(n, file); }) : p;
  }
  function swapTo(f, file) { return call({ action: 'keep', bucket: f.k, name: f.n }).then(function (r) { return store(f.k, f.n, file, r.in_sb); }); }
  function replace(f) {
    var ext = (f.n.match(/\.[a-z0-9]+$/i) || [''])[0].toLowerCase();
    choose(ext, false, function (l) {
      var n = l[0]; if (n.name.toLowerCase().slice(-ext.length) !== ext) { say('Escolha um arquivo ' + ext + ' para trocar ' + label(f) + '.', 'bad'); draw(); return; }
      if (!n.size) { say('O arquivo escolhido está vazio.', 'bad'); draw(); return; }
      confirmBox('Trocar este arquivo?', label(f) + ' (' + size(f.b) + ')\npassa a ser\n' + n.name + ' (' + size(n.size) + ')\n\nO nome no app continua o mesmo. A versão antiga fica 30 dias na Lixeira.', 'Trocar').then(function (y) { if (y) { if (PLAY && id(PLAY.f) === id(f)) PLAY = null; work('Trocando ' + label(f) + '…', function () { return swapTo(f, n).then(function () { return [label(f) + ' foi trocado.']; }); }); } });
    });
  }
  function upload() {
    choose('.mp3,.pdf', true, function (l) {
      var todo = [], skip = [], old = [];
      l.forEach(function (file) { var pdf = /\.pdf$/i.test(file.name), n = pdf ? X.bookPath(file.name) : X.audioPath(file.name), k = pdf ? 'teacher-books' : 'audio'; if (!n || !file.size) { skip.push(file.name); return; } var f = D.files.find(function (z) { return z.k === k && z.n === n; }); todo.push({ k: k, n: n, file: file, f: f }); if (f) old.push(f); });
      var sk = skip.length ? 'Não enviados, porque o nome está fora do padrão ou o arquivo está vazio: ' + skip.join(', ') + '.' : '';
      if (!todo.length) { say(sk, 'bad'); draw(); return; }
      (old.length ? confirmBox(old.length === 1 ? 'Este arquivo já existe' : old.length + ' arquivos já existem', names(old) + '\n\nSe continuar, a versão antiga vai para a Lixeira por 30 dias.', 'Enviar e trocar') : Promise.resolve(true)).then(function (y) {
        if (!y) return; var ok = 0, bad = [];
        work('Enviando…', function () {
          return todo.reduce(function (p, t, i) { return p.then(function () { step('Enviando ' + (i + 1) + ' de ' + todo.length + ': ' + t.file.name); return (t.f ? swapTo(t.f, t.file) : store(t.k, t.n, t.file, false)).then(function () { ok++; DIR = dirOf(t); SUB = subOf(t); Q = ''; }, function (e) { bad.push(t.file.name + ' (' + e.message + ')'); }); }); }, Promise.resolve())
            .then(function () { return [(ok ? ok + (ok === 1 ? ' arquivo enviado. ' : ' arquivos enviados. ') : '') + (bad.length ? 'Falharam: ' + bad.join('; ') + '. ' : '') + sk, bad.length || skip.length ? 'bad' : 'ok']; });
        });
      });
    });
  }
  function tf(t) { return { k: t.bucket, n: t.name, b: t.size }; }
  function doRestore(t) {
    var f = tf(t), has = D.files.some(function (x) { return id(x) === id(f); });
    (has ? confirmBox('Já existe um arquivo com este nome', label(f) + '\n\nSe continuar, a versão atual vai para a Lixeira e esta volta para o lugar.', 'Restaurar') : Promise.resolve(true)).then(function (y) {
      if (y) work('Restaurando ' + label(f) + '…', function () { return call({ action: 'restore', id: t.id, force: has }).then(function (r) { if (r.exists) throw new Error('já existe um arquivo com este nome; tente de novo'); return [label(f) + ' voltou para ' + dirOf(f) + '.']; }); });
    });
  }
  function doPurge(t) { var f = tf(t); confirmBox('Apagar de vez?', label(f) + '\n\nNão dá para desfazer: o arquivo não poderá mais ser recuperado.', 'Apagar de vez', true).then(function (y) { if (y) work('Apagando de vez…', function () { return call({ action: 'purge', id: t.id }).then(function () { return [label(f) + ' foi apagado de vez.']; }); }); }); }

  /* ---------- desenho ---------- */
  function pill(k, t, fn, o) { o = o || {}; return X.el('button', { type: 'button', class: 'fa-p' + (o.main ? '' : o.danger ? ' danger' : ' ghost'), disabled: !!(BUSY || o.off), onclick: fn }, k ? ico(k) : null, t); }
  function ib(k, t, fn, c) { return X.el('button', { type: 'button', class: 'fa-i' + (c || ''), 'aria-label': t, title: t.split(':')[0], disabled: !!BUSY, onclick: fn }, ico(k, 19)); }
  function subBar() { var el = X.el, s = subs(DIR); if (s.length < 2) return null; return el('div', { class: 'fa-su' }, s.map(function (x) { var b = el('button', { type: 'button', class: 'fa-s' + (x[0] === SUB ? '' : ' ghost'), 'aria-pressed': String(x[0] === SUB), onclick: function () { SUB = x[0]; SEL = {}; draw(); } }, (SN[x[0]] || x[0]) + ' (' + x[1] + ')'); return b; })); }
  function player() {
    if (!PLAY) return null; var el = X.el, a = PLAY.u ? PLAY.a || (PLAY.a = el('audio', { controls: true, src: PLAY.u })) : el('small', {}, 'Carregando…');
    if (PLAY.a && !PLAY.s) { PLAY.s = 1; setTimeout(function () { var p = PLAY && PLAY.a && PLAY.a.play(); if (p && p.catch) p.catch(function () { }); }, 0); }
    return el('div', { class: 'fa-pl' }, el('b', {}, label(PLAY.f)), a, ib('x', 'Fechar', function () { if (PLAY && PLAY.a) PLAY.a.pause(); PLAY = null; draw(); }));
  }
  function isPdf(f) { return f.k !== 'audio'; }
  function rowM(f) {
    var el = X.el, n = label(f); return el('div', { class: 'fa-r' }, ico(isPdf(f) ? 'book' : 'audio', 20), el('div', {}, el('b', {}, n), el('small', {}, (Q.trim() ? dirOf(f) + ' · ' : '') + size(f.b) + ' · ' + dt(f.d))),
      el('div', { class: 'fa-a' }, ib(isPdf(f) ? 'open' : 'play', (isPdf(f) ? 'Abrir: ' : 'Ouvir: ') + n, function () { listen(f); }), ib('down', 'Baixar: ' + n, function () { download([f]); }), ib('swap', 'Trocar: ' + n, function () { replace(f); }), ib('trash', 'Apagar: ' + n, function () { remove([f]); }, ' d')));
  }
  function empty() { return X.el('p', { class: 'hint' }, Q.trim() ? 'Nenhum arquivo encontrado com esse nome.' : 'Nenhum arquivo nesta pasta.'); }
  function trashList() {
    var el = X.el, l = D.trash; return el('div', {}, el('div', { class: 'svc-hd' }, el('b', {}, 'Lixeira'), U.qb('Lixeira', HP.trash)), !l.length ? el('p', { class: 'hint' }, 'A Lixeira está vazia.') : l.map(function (t) {
      var f = tf(t), left = Math.max(0, D.days - Math.floor((Date.now() - new Date(t.deleted_at).getTime()) / 864e5)), n = label(f);
      return el('div', { class: 'fa-r' }, ico(isPdf(f) ? 'book' : 'audio', 20), el('div', {}, el('b', {}, n), el('small', {}, dirOf(f) + ' · ' + size(t.size) + ' · ' + (t.why === 'trocado' ? 'versão antiga, trocada em ' : 'apagado em ') + dt(t.deleted_at) + ' · ' + (left > 1 ? 'faltam ' + left + ' dias' : 'último dia'))), el('div', { class: 'fa-a' }, ib('back', 'Restaurar: ' + n, function () { doRestore(t); }), ib('trash', 'Apagar de vez: ' + n, function () { doPurge(t); }, ' d')));
    }));
  }
  function pick(d) { DIR = d; SUB = ''; SEL = {}; Q = ''; if (d) fixSub(); draw(); }
  function tableD(l) {
    var el = X.el, all = l.length && l.every(function (f) { return SEL[id(f)]; }), any = el('input', { type: 'checkbox', class: 'fa-ck', 'aria-label': 'Selecionar todos' }); any.checked = !!all;
    any.addEventListener('change', function () { l.forEach(function (f) { if (any.checked) SEL[id(f)] = 1; else delete SEL[id(f)]; }); draw(); });
    return el('div', { class: 'tw' }, el('table', {}, el('thead', {}, el('tr', {}, el('th', { scope: 'col', style: 'width:46px' }, any), ['Nome', 'Tamanho', 'Data'].map(function (h) { return el('th', { scope: 'col' }, h); }))), el('tbody', {}, l.map(function (f) {
      var c = el('input', { type: 'checkbox', class: 'fa-ck', 'aria-label': 'Selecionar ' + label(f) }); c.checked = !!SEL[id(f)];
      function flip(v) { if (v) SEL[id(f)] = 1; else delete SEL[id(f)]; draw(); } c.addEventListener('change', function () { flip(c.checked); });
      var tr = el('tr', { class: SEL[id(f)] ? 'on' : '', style: 'cursor:pointer' }, el('td', {}, c), el('td', {}, el('span', { style: 'display:flex;gap:9px;align-items:center' }, ico(isPdf(f) ? 'book' : 'audio'), label(f) + (Q.trim() ? ' (' + dirOf(f) + ')' : ''))), el('td', { style: 'white-space:nowrap' }, size(f.b)), el('td', { style: 'white-space:nowrap' }, dt(f.d)));
      tr.addEventListener('click', function (e) { if (e.target !== c) flip(!SEL[id(f)]); }); tr.addEventListener('dblclick', function () { listen(f); }); return tr;
    }))));
  }
  function desktop() {
    var el = X.el, trash = DIR === '#trash' && !Q.trim(), P = picked(), one = P.length === 1, l = trash ? [] : shown();
    var tree = el('nav', { class: 'fa-tr', 'aria-label': 'Pastas' }, dirs().map(function (d) { return el('div', { class: 'fa-d' }, el('button', { type: 'button', 'aria-current': String(!Q.trim() && DIR === d.d), onclick: function () { pick(d.d); } }, ico(d.d === BOOKS ? 'book' : 'folder', 19, 'fa-fi'), el('span', {}, d.d), el('small', {}, String(d.n))), U.qb(d.d, dhelp(d.d))); }),
      el('div', { class: 'fa-d', style: 'border-top:1px solid var(--line);margin-top:6px;padding-top:6px' }, el('button', { type: 'button', 'aria-current': String(trash), onclick: function () { pick('#trash'); } }, ico('trash', 19), el('span', {}, 'Lixeira'), el('small', {}, String(D.trash.length))), U.qb('Lixeira', HP.trash)));
    var d = dirs().find(function (x) { return x.d === DIR; });
    return el('div', { class: 'fa-ex' }, tree, el('div', { style: 'min-width:0' }, trash ? trashList() : [
      el('div', { class: 'svc-hd' }, el('b', {}, Q.trim() ? 'Busca: ' + l.length + ' encontrado(s)' : d ? d.d + ' · ' + size(d.b) : ''), U.qb('Botões', HP.acts)), Q.trim() ? null : subBar(),
      el('div', { class: 'fa-su' }, pill(one && isPdf(P[0]) ? 'open' : 'play', one && isPdf(P[0]) ? 'Abrir' : 'Ouvir', function () { listen(P[0]); }, { off: !one }), pill('down', 'Baixar', function () { download(P); }, { off: !P.length }), pill('swap', 'Trocar', function () { replace(P[0]); }, { off: !one }), pill('trash', 'Apagar' + (P.length > 1 ? ' (' + P.length + ')' : ''), function () { remove(P); }, { off: !P.length, danger: true })),
      player(), l.length ? tableD(l) : empty()]));
  }
  function mobile() {
    var el = X.el; if (Q.trim()) { var l = shown(); return el('div', {}, player(), l.length ? l.map(rowM) : empty()); }
    if (DIR === '#trash') return trashList();
    return el('div', {}, dirs().map(function (d) {
      var det = el('details', {}), on = DIR === d.d; det.open = on;
      var sum = el('summary', { onclick: function (e) { e.preventDefault(); pick(on ? null : d.d); } }, ico(d.d === BOOKS ? 'book' : 'folder', 24, 'fa-fi'), el('div', {}, el('b', {}, d.d), el('small', {}, d.n + ' arquivo(s) · ' + size(d.b))), U.qb(d.d, dhelp(d.d)), U.ico('ch', 18, 'ch'));
      det.append(sum); if (on) { [subBar(), el('div', { class: 'svc-hd' }, el('small', { style: 'color:var(--muted)' }, 'O que faz cada botão'), U.qb('Botões', HP.acts)), player()].forEach(function (n) { if (n) det.append(n); }); shown().forEach(function (f) { det.append(rowM(f)); }); } return det;
    }));
  }
  function draw() {
    if (!BOX || !BOX.isConnected) return; var el = X.el, foc = document.activeElement && document.activeElement.id === 'faQ', pos = foc ? document.activeElement.selectionStart : 0, m = MQ.matches; BOX.textContent = '';
    if (!D) { BOX.append(el('p', { class: 'hint', role: 'status' }, FAIL || 'Lendo os arquivos…')); if (FAIL) BOX.append(pill('', 'Tentar de novo', function () { load(); })); return; }
    var q = el('input', { type: 'text', id: 'faQ', placeholder: 'Buscar arquivo', 'aria-label': 'Buscar arquivo', value: Q }); q.addEventListener('input', function () { Q = q.value; SEL = {}; draw(); });
    var top = el('div', { class: 'fa-top' }, q, pill('up', 'Enviar', upload, { main: true }), U.qb('Enviar', HP.up), m ? pill(DIR === '#trash' ? 'folder' : 'trash', DIR === '#trash' ? 'Ver pastas' : 'Lixeira (' + D.trash.length + ')', function () { pick(DIR === '#trash' ? null : '#trash'); }) : null);
    BOX.append(top); if (BUSY) BOX.append(el('p', { class: 'hint fa-busy', role: 'status' }, BUSY)); else if (MSG) BOX.append(el('div', { class: 'fa-m', role: 'status', style: 'background:var(--' + MSG[1] + '-bg);color:var(--' + MSG[1] + ')' }, MSG[0]));
    if (!D.r2) BOX.append(el('div', { class: 'fa-m', style: 'background:var(--warn-bg);color:var(--warn)' }, 'O Cloudflare não respondeu. A lista mostra só o que está no Supabase; espere antes de trocar ou apagar áudios.'));
    BOX.append(m ? mobile() : desktop()); if (foc) { q.focus(); q.setSelectionRange(pos, pos); }
  }
  window.FilesAdmin = {
    help: HP.main,
    mount: function (box, ctx) { X = ctx; U = ServicesTab.ui(ctx); if (!document.getElementById('faCss')) { var s = document.createElement('style'); s.id = 'faCss'; s.textContent = CSS; document.head.append(s); } if (BOX !== box) { BOX = box; BOX.className = 'svc fa'; var h = document.getElementById('faHelp'); if (h) { h.className = 'svc'; h.append(U.qb('Arquivos', HP.main)); } MQ.addEventListener('change', function () { if (D) { if (!MQ.matches && DIR === null) pick(dirs()[0] && dirs()[0].d); else draw(); } }); } if (!BUSY) load(!!D); }
  };
})();
