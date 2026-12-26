/* Britland: aba "Acessos" do painel do professor.
   Resumo (numeros, paises, acessos recentes), Mapa (com zoom, compartilhado com a aba Mapa) e Interessados (js/interessados.js) e Orientacao (funil, origens e IA semanal).
   Dados: public.site_visits (coleta anonima de js/track.js), lidos por admin_visits(); bot = provavel robo, fora das contagens; orientacao em site_insights. */
(function () {
  'use strict';
  var SUB = 'resumo', DAYS = 7, AREA = 'todos', ROWS = [], INS = [], BOX = null, X = null, SEL = null, LOAD = false, ERR = '';
  var st = document.createElement('style');
  st.textContent = '.ac-pills{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}.ac-pills button{border-radius:99px;min-height:36px;padding:4px 14px;font:inherit;font-size:.85rem}' +
    '.ac-g{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:10px 0}.ac-m{background:var(--card);border-radius:12px;padding:10px 12px}' +
    '.ac-m small{display:block;color:var(--muted);font-size:.78rem}.ac-m b{font-size:1.35rem}.ac-r{display:flex;align-items:center;gap:8px;margin:6px 0;font-size:.9rem}' +
    '.ac-r .n{width:96px;flex:none;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ac-r .b{height:8px;border-radius:4px;background:#C9A24B;min-width:3px}.ac-r .v{color:var(--muted);font-size:.85rem}' +
    '.ac-l{border-top:1px solid var(--line);padding:8px 0;display:flex;justify-content:space-between;gap:8px;font-size:.88rem}.ac-l small{color:var(--muted);display:block}' +
    '.ac-map{background:#0B2447;border-radius:12px;padding:6px}.ac-map svg{width:100%;height:auto;display:block}.ac-map text{font:11px sans-serif;fill:#fff}' +
    '.ac-ia{border:1.5px solid #C9A24B;border-radius:12px;padding:12px;margin:10px 0}.ac-ia p{white-space:pre-wrap;margin:6px 0}';
  document.head.appendChild(st);
  function el(t, a, c) { return X.el(t, a || {}, c); }
  function fmtT(s) { s = Math.round(s || 0); return s >= 60 ? Math.floor(s / 60) + 'm ' + String(s % 60).padStart(2, '0') + 's' : s + 's'; }
  function esc(s) { return String(s == null ? '' : s); }
  function inArea(r) { return AREA === 'todos' || r.area === AREA; }
  /* sem bots (padrao) ou so os bots (b = true) */
  function cut(b) { var t = Date.now() - DAYS * 864e5; return ROWS.filter(function (r) { return !!r.bot === !!b && inArea(r) && Date.parse(r.created_at) >= t; }); }
  function count(rows, f) { var m = {}; rows.forEach(function (r) { var k = f(r); if (k) m[k] = (m[k] || 0) + 1; }); return Object.keys(m).map(function (k) { return [k, m[k]]; }).sort(function (a, b) { return b[1] - a[1]; }); }
  /* a cidade gravada quase sempre e so o nome do fuso (America/Sao_Paulo vira Sao Paulo): so vale se vier da rede */
  function city(r) { return r.city && r.city !== String(r.tz || '').split('/').pop().replace(/_/g, ' ') ? r.city : ''; }
  function has(r, re) { return (r.clicks || []).some(function (c) { return re.test(c); }); }
  function pills(list, cur, fn) { var d = el('div', { class: 'ac-pills', role: 'tablist' }); list.forEach(function (o) { d.append(el('button', { type: 'button', class: cur === o[0] ? '' : 'ghost', 'aria-selected': String(cur === o[0]), onclick: function () { fn(o[0]); } }, o[1])); }); return d; }
  function bars(list, tot, onpick) {
    var d = el('div'); var mx = list.length ? list[0][1] : 1;
    list.forEach(function (p) {
      var row = el('div', { class: 'ac-r' }, [el('span', { class: 'n' }, p[0]), el('div', { class: 'b', style: 'width:' + Math.max(3, Math.round(55 * p[1] / mx)) + '%' }), el('span', { class: 'v' }, String(p[1]) + (tot ? ' (' + Math.round(100 * p[1] / tot) + '%)' : ''))]);
      if (onpick) { row.style.cursor = 'pointer'; row.addEventListener('click', function () { onpick(p[0]); }); }
      d.append(row);
    });
    if (!list.length) d.append(el('p', { class: 'hint' }, 'Sem dados neste período.'));
    return d;
  }
  function metrics(rows) {
    var n = rows.length, dur = rows.reduce(function (a, r) { return a + (r.dur_s || 0); }, 0);
    function m(l, v) { return el('div', { class: 'ac-m' }, [el('small', {}, l), el('b', {}, String(v))]); }
    return el('div', { class: 'ac-g' }, [m('Visitas', n), m('Tempo médio', fmtT(n ? dur / n : 0)), m('Cliques em planos', rows.filter(function (r) { return has(r, /^plano/i); }).length), m('Cliques no WhatsApp', rows.filter(function (r) { return has(r, /whatsapp/i); }).length)]);
  }
  function dayLabel(iso) { var d = new Date(Date.parse(iso)), hoje = new Date(); var s = d.toLocaleTimeString('pt-BR', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit' }); return (d.toDateString() === hoje.toDateString() ? 'hoje ' : d.toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit' }) + ' ') + s; }
  function recent(rows, n) {
    var d = el('div'); rows.slice(0, n).forEach(function (r) {
      var cl = (r.clicks || []).slice(0, 3).join(', ');
      d.append(el('div', { class: 'ac-l' }, [
        el('div', {}, [esc((city(r) ? city(r) + ', ' : '') + (r.country || 'país desconhecido')) + ' · ' + esc(r.device) + ' · ' + esc(r.browser), el('small', {}, esc(r.area) + ' ' + esc(r.path) + ' · ' + (r.origin ? 'origem ' + r.origin : r.ref_host ? 'veio de ' + r.ref_host : 'acesso direto') + (r.logged ? ' · aluno logado' : '') + (cl ? ' · cliques: ' + cl : ''))]),
        el('div', { style: 'text-align:right;white-space:nowrap' }, [dayLabel(r.created_at), el('small', {}, fmtT(r.dur_s) + ' · rolou ' + (r.max_scroll || 0) + '%')])]));
    });
    if (!rows.length) d.append(el('p', { class: 'hint' }, 'Nenhum acesso neste período.'));
    return d;
  }
  function resumo() {
    var rows = cut(), n = rows.length, out = [metrics(rows)];
    out.push(el('h3', { class: 'pr-sub' }, 'Países'), bars(count(rows, function (r) { return r.country || 'Desconhecido'; }).slice(0, 8), n, function (c) { SEL = c; SUB = 'mapa'; render(); }));
    out.push(el('h3', { class: 'pr-sub' }, 'Acessos recentes'), recent(rows, 15));
    return out;
  }
  function mapa() {
    var rows = cut(), robots = cut(true), g = {}, MA = window.MapaAdmin;
    rows.concat(MA && MA.bots() ? robots : []).forEach(function (r) { var k = (r.cc || '') + (r.bot ? '|b' : ''); var o = g[k] = g[k] || { sids: {}, kind: r.bot ? 'b' : 'v', raw: { cc: r.cc, country: r.country } }; o.sids[r.sid || r.id] = 1; });
    var items = Object.keys(g).map(function (k) { var o = g[k]; return { kind: o.kind, name: '', n: Object.keys(o.sids).length, raw: o.raw, p: MA ? MA.place('v', o.raw) : {} }; });
    var holder = el('div');
    setTimeout(function () {
      if (!window.MapaAdmin) { holder.append(el('p', { class: 'hint' }, 'Mapa indisponível.')); return; }
      window.MapaAdmin.show(holder, items, { X: X, days: DAYS, onPick: function (i) { SEL = i.raw.country || 'Desconhecido'; render(); } })
        .then(function (P) { holder.after(window.MapaAdmin.note(P)); })
        .catch(function () { holder.append(el('p', { class: 'hint' }, 'Não consegui carregar o mapa. Verifique a conexão.')); });
    }, 0);
    var out = [holder, metrics(rows)];
    if (MA && robots.length) out.unshift(el('div', { class: 'ac-pills' }, MA.botPill(robots.length, render)));
    if (MA && MA.bots() && robots.length) out.push(el('h3', { class: 'pr-sub' }, 'Prováveis robôs'), el('p', { class: 'hint' }, 'Entraram e saíram sem rolar nem clicar. Não entram na contagem.'), recent(robots, 8));
    if (SEL) {
      var sub = rows.filter(function (r) { return (r.country || 'Desconhecido') === SEL; });
      out.push(el('h3', { class: 'pr-sub' }, SEL), el('button', { type: 'button', class: 'ghost', onclick: function () { SEL = null; render(); } }, 'Ver todos os países'),
        el('p', { class: 'hint' }, 'Aparelhos'), bars(count(sub, function (r) { return r.device + ' · ' + r.browser; }).slice(0, 5), sub.length),
        el('p', { class: 'hint' }, 'Horários (Brasília)'), bars(count(sub, function (r) { var h = new Date(Date.parse(r.created_at)).toLocaleTimeString('pt-BR', { timeZone: 'America/Sao_Paulo', hour: '2-digit' }); return h + 'h'; }).slice(0, 6), sub.length),
        recent(sub, 8));
    } else out.push(el('p', { class: 'hint' }, 'Toque num país pintado e em "Ver detalhes", ou num país da lista, para ver aparelhos, horários e cliques.'));
    return out;
  }
  function orient() {
    var rows = cut(), n = rows.length;
    var f = [['Visitaram', n], ['Rolaram 50% ou mais', rows.filter(function (r) { return r.max_scroll >= 50; }).length], ['Clicaram em plano', rows.filter(function (r) { return has(r, /^plano/i); }).length], ['Foram ao WhatsApp', rows.filter(function (r) { return has(r, /whatsapp/i); }).length]];
    var msg = el('p', { class: 'msg', 'aria-live': 'polite' });
    var gen = el('button', { type: 'button' }, 'Gerar orientação agora');
    gen.addEventListener('click', function () { gen.textContent = 'Gerando…'; X.sb.functions.invoke('acessos-weekly', { body: { force: true } }).then(function (r) { if (r.error) { msg.textContent = 'Não consegui gerar agora.'; msg.className = 'msg bad'; gen.textContent = 'Gerar orientação agora'; } else load(true); }); });
    var out = [];
    var last = INS[0];
    out.push(el('div', { class: 'ac-ia' }, [el('b', {}, 'Orientação da semana' + (last ? ' (' + last.week_start.split('-').reverse().join('/') + ')' : '')), last ? el('p', {}, last.body) : el('p', { class: 'hint' }, 'Ainda não há orientação. Ela sai toda segunda-feira às 9h e vai também para o seu e-mail.'), gen, msg]));
    out.push(el('h3', { class: 'pr-sub' }, 'Funil dos visitantes'), bars(f, 0));
    out.push(el('h3', { class: 'pr-sub' }, 'De onde vieram'), bars(count(rows, function (r) { return r.origin || r.ref_host || 'acesso direto'; }).slice(0, 8), n));
    out.push(el('h3', { class: 'pr-sub' }, 'O que mais clicaram'), bars(count(rows.reduce(function (a, r) { return a.concat((r.clicks || []).map(function (c) { return { c: c }; })); }, []), function (x) { return x.c; }).slice(0, 8), 0));
    out.push(el('h3', { class: 'pr-sub' }, 'Links com origem'), el('p', { class: 'hint' }, 'Use estes links na bio do Instagram, no WhatsApp e nos anúncios, para saber de onde vem cada visita:'),
      el('p', {}, ['https://britlandacademy.co.uk/?o=instagram', el('br'), 'https://britlandacademy.co.uk/?o=whatsapp', el('br'), 'https://britlandacademy.co.uk/?o=google', el('br'), 'https://britlandacademy.co.uk/?o=email']));
    if (INS.length > 1) { out.push(el('h3', { class: 'pr-sub' }, 'Semanas anteriores')); INS.slice(1, 5).forEach(function (i) { out.push(el('details', {}, [el('summary', {}, i.week_start.split('-').reverse().join('/')), el('p', { style: 'white-space:pre-wrap' }, i.body)])); }); }
    return out;
  }
  function render() {
    BOX.textContent = '';
    if (SUB !== 'inter') BOX.append(el('p', { class: 'hint' }, 'Acessos anônimos ao site e ao app, sem cookies e sem guardar o IP. O país vem da rede; quando a rede não informa, do fuso do aparelho. A cidade não é conhecida.'));
    BOX.append(pills([['resumo', 'Resumo'], ['mapa', 'Mapa'], ['inter', 'Interessados'], ['orient', 'Orientação']], SUB, function (k) { SUB = k; render(); }));
    BOX.append(pills([[7, '7 dias'], [30, '30 dias'], [90, '90 dias']], DAYS, function (k) { DAYS = k; render(); }));
    if (SUB === 'inter') { if (window.BLInteressados) window.BLInteressados.view(BOX.appendChild(el('div')), X, DAYS); return; }
    BOX.append(pills([['todos', 'Tudo'], ['site', 'Site'], ['app', 'App'], ['espanol', 'Espanhol']], AREA, function (k) { AREA = k; render(); }));
    if (LOAD) { BOX.append(el('p', { class: 'hint' }, 'Carregando…')); return; }
    if (ERR) { BOX.append(el('p', { class: 'msg bad' }, ERR)); return; }
    (SUB === 'mapa' ? mapa() : SUB === 'orient' ? orient() : resumo()).forEach(function (n) { BOX.append(n); });
  }
  function load(force) {
    if (LOAD) return; LOAD = true; ERR = ''; render();
    Promise.all([X.sb.rpc('admin_visits', { days: 90 }), X.sb.rpc('admin_insights')]).then(function (r) {
      LOAD = false;
      if (r[0].error) ERR = 'Não consegui ler os acessos: ' + r[0].error.message; else ROWS = r[0].data || [];
      INS = (r[1] && r[1].data) || [];
      render();
    }, function () { LOAD = false; ERR = 'Sem conexão com o servidor.'; render(); });
  }
  window.AcessosAdmin = { mount: function (box, ctx) { BOX = box; X = ctx; if (window.MapaAdmin) window.MapaAdmin.use(ctx); load(true); } };
})();
