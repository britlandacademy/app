/* Britland: aba "Mapa" do painel do professor.
   Mostra no mapa (com zoom e arraste) de onde sao: quem fez o teste de nivel, os alunos e os visitantes do site e do app.
   Dados: public.admin_map() (testes, perfis, visitas). Coordenadas: Nominatim (OpenStreetMap), guardadas em public.geo_cache para nao repetir.
   Mapa: Leaflet (BSD) com tiles do OpenStreetMap.
   API: MapaAdmin.mount(box,{sb,el}) monta a aba Mapa; MapaAdmin.show(box,items,{X,mode,days,onPick,onMsg}) desenha o mapa compartilhado (usado tambem em Acessos).
   item = {kind:'t'|'s'|'v', name, n, raw, p:{q,cc,est}} (p = o que procurar no mapa; ver MapaAdmin.place). */
(function () {
  'use strict';
  var X = null, XX = null, BOX = null, D = null, MODE = 'pessoa', DAYS = 30, SHOW = { t: true, s: true, v: true }, MAP = null, LAY = null, LOAD = false, MSG = '';
  var COL = { t: '#d98e04', s: '#1f4fd8', v: '#7b8494' };
  var NAME = { t: 'Fizeram o teste', s: 'Alunos', v: 'Visitantes' };
  var cache = {}, ready = null;

  var st = document.createElement('style');
  st.textContent = '.mp-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:8px 0}.mp-bar button{border-radius:99px;min-height:36px;padding:4px 14px;font:inherit;font-size:.85rem}' +
    '.mp-k{display:inline-flex;align-items:center;gap:7px}.mp-k i{width:12px;height:12px;border-radius:50%;display:inline-block}' +
    '#mpMap{height:62vh;min-height:360px;border-radius:14px;overflow:hidden;border:1px solid var(--line);z-index:0}' +
    '.mp-b{display:flex;align-items:center;justify-content:center;border-radius:50%;color:#fff;font:700 13px Arial,sans-serif;border:2px solid #fff;box-shadow:0 1px 5px rgba(0,0,0,.4);background:#0B1733}' +
    '.mp-pop b{display:block;font-size:1rem}.mp-pop small{display:block;color:#5a6577;margin-top:2px}.mp-pop ul{margin:6px 0 0;padding-left:16px}' +
    '.mp-none{margin-top:12px;font-size:.9rem}.mp-none summary{cursor:pointer;font-weight:700}';
  document.head.appendChild(st);

  function el(t, a) { var c = [].slice.call(arguments, 2); return X.el.apply(null, [t, a || {}].concat(c)); }
  function cn(cc) { try { return new Intl.DisplayNames(['pt-BR'], { type: 'region' }).of(cc); } catch (e) { return cc; } }
  function ago(ts) { var d = Math.floor((Date.now() - Date.parse(ts)) / 864e5); return d < 1 ? 'hoje' : d === 1 ? 'há 1 dia' : 'há ' + d + ' dias'; }
  var UF = { AC: 'Acre', AL: 'Alagoas', AP: 'Amapá', AM: 'Amazonas', BA: 'Bahia', CE: 'Ceará', DF: 'Distrito Federal', ES: 'Espírito Santo', GO: 'Goiás', MA: 'Maranhão', MT: 'Mato Grosso', MS: 'Mato Grosso do Sul', MG: 'Minas Gerais', PA: 'Pará', PB: 'Paraíba', PR: 'Paraná', PE: 'Pernambuco', PI: 'Piauí', RJ: 'Rio de Janeiro', RN: 'Rio Grande do Norte', RS: 'Rio Grande do Sul', RO: 'Rondônia', RR: 'Roraima', SC: 'Santa Catarina', SP: 'São Paulo', SE: 'Sergipe', TO: 'Tocantins' };
  function tzCity(tz) { return tz ? String(tz).split('/').pop().replace(/_/g, ' ') : ''; }

  /* o que procurar no mapa para cada pessoa; quanto mais preciso o dado, melhor o ponto */
  function place(kind, it) {
    var cc = '', q = '', est = false;
    if (kind === 's') {
      cc = (it.country || '').toUpperCase();
      if (it.ref_city) q = it.ref_city; else if (cc) q = cn(cc); else if (it.tz) q = tzCity(it.tz);
    } else if (kind === 't') {
      var g = it.geo || {}; cc = (g.cc || '').toUpperCase(); est = !!g.est;
      if (g.city && cc) q = g.city + ', ' + cn(cc); else if (g.uf) { q = (UF[g.uf] || g.uf) + ', Brasil'; cc = 'BR'; } else if (cc) q = cn(cc); else if (g.tz) q = tzCity(g.tz);
    } else {
      cc = (it.cc || '').toUpperCase();
      if (it.city && cc) q = it.city + ', ' + cn(cc); else if (cc) q = cn(cc); else if (it.tz) q = tzCity(it.tz);
    }
    return { q: q.trim(), cc: cc, est: est };
  }

  function load() {
    LOAD = true; draw();
    X.sb.rpc('admin_map', { days: DAYS }).then(function (r) {
      if (r.error) { LOAD = false; MSG = 'Não consegui carregar os dados.'; draw(); return; }
      D = r.data;
      var items = [];
      (D.students || []).forEach(function (s) { if (s.status !== 'approved') return; var p = place('s', s); items.push({ kind: 's', raw: s, p: p, name: s.name }); });
      (D.tests || []).forEach(function (t) { var p = place('t', t); items.push({ kind: 't', raw: t, p: p, name: t.name }); });
      (D.visits || []).forEach(function (v) { var p = place('v', v); items.push({ kind: 'v', raw: v, p: p, name: '', n: v.n }); });
      D.items = items;
      XX = X; LOAD = false; draw();
    });
  }

  function key(p) { return (p.cc + '|' + p.q).toLowerCase(); }

  function geocode(items, onMsg) {
    var need = {};
    items.forEach(function (i) { if (i.p.q) need[key(i.p)] = i.p; });
    var keys = Object.keys(need);
    if (!keys.length) return Promise.resolve();
    return Promise.resolve(XX.sb.from('geo_cache').select('q,lat,lon').in('q', keys)).then(function (r) {
      (r.data || []).forEach(function (c) { cache[c.q] = c; });
      var miss = keys.filter(function (k) { return !cache[k]; }), i = 0;
      if (!miss.length) return;
      onMsg && onMsg('Procurando ' + miss.length + ' lugar(es) novo(s) no mapa…');
      return new Promise(function (done) {
        (function next() {
          if (i >= miss.length) { onMsg && onMsg(''); return done(); }
          var k = miss[i++], p = need[k];
          var url = 'https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&accept-language=pt&q=' + encodeURIComponent(p.q) + (p.cc ? '&countrycodes=' + p.cc.toLowerCase() : '');
          fetch(url).then(function (x) { return x.json(); }).catch(function () { return null; }).then(function (j) {
            if (j === null) { setTimeout(next, 1100); return; } /* falha de rede: tenta de novo na proxima vez, sem gravar */
            var h = j[0], row = { q: k, lat: h ? +h.lat : null, lon: h ? +h.lon : null, label: h ? String(h.display_name).slice(0, 160) : null };
            cache[k] = row;
            Promise.resolve(XX.sb.from('geo_cache').upsert(row)).catch(function () {});
            setTimeout(next, 1100);
          });
        })();
      });
    });
  }

  function pts(items) {
    var out = [], none = [];
    (items || []).forEach(function (i) {
      if (!SHOW[i.kind]) return;
      var c = i.p.q ? cache[key(i.p)] : null;
      if (!c || c.lat == null) { if (i.kind !== 'v') none.push(i); return; }
      out.push({ i: i, lat: c.lat, lon: c.lon });
    });
    return { out: out, none: none };
  }

  function drawMap(box, items, o) {
    var L = window.L; if (!L || !box) return;
    if (MAP && MAP._container !== box) { MAP.remove(); MAP = null; }
    if (!MAP) {
      MAP = L.map(box, { worldCopyJump: true, minZoom: 2 }).setView([20, 0], 2);
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18, attribution: '&copy; OpenStreetMap' }).addTo(MAP);
    }
    if (LAY) LAY.remove(); LAY = L.layerGroup().addTo(MAP);
    var P = pts(items), b = [];
    if (o.mode === 'cidade') {
      var g = {};
      P.out.forEach(function (p) { var k = p.lat.toFixed(2) + ',' + p.lon.toFixed(2); (g[k] = g[k] || { lat: p.lat, lon: p.lon, l: [] }).l.push(p.i); });
      Object.keys(g).forEach(function (k) {
        var G = g[k], n = G.l.reduce(function (a, i) { return a + (i.n || 1); }, 0), sz = Math.round(26 + Math.sqrt(n) * 6);
        var m = L.marker([G.lat, G.lon], { icon: L.divIcon({ className: '', html: '<div class="mp-b" style="width:' + sz + 'px;height:' + sz + 'px">' + n + '</div>', iconSize: [sz, sz] }) });
        m.bindPopup(popCity(G, o)); m.addTo(LAY); b.push([G.lat, G.lon]);
      });
    } else {
      var seen = {};
      P.out.forEach(function (p) {
        var k = p.lat.toFixed(3) + ',' + p.lon.toFixed(3), n = seen[k] = (seen[k] || 0) + 1, lat = p.lat, lon = p.lon;
        if (n > 1) { var a = n * 2.4, r = 0.012 * Math.sqrt(n); lat += r * Math.sin(a); lon += r * Math.cos(a); } /* separa quem esta na mesma cidade */
        var big = p.i.kind === 'v';
        var m = L.circleMarker([lat, lon], { radius: big ? 6 + Math.min(14, Math.sqrt(p.i.n || 1) * 2) : 9, color: '#fff', weight: 2, fillColor: COL[p.i.kind], fillOpacity: big ? .55 : .95 });
        m.bindPopup(popOne(p.i, o)); m.addTo(LAY); b.push([p.lat, p.lon]);
      });
    }
    if (b.length) { if (b.length === 1) MAP.setView(b[0], 8); else MAP.fitBounds(b, { padding: [40, 40], maxZoom: 9 }); }
    setTimeout(function () { MAP && MAP.invalidateSize(); }, 150);
    return P;
  }

  function popOne(i, o) {
    var c = cache[key(i.p)], d = el('div', { class: 'mp-pop' });
    if (i.kind === 'v') { d.append(el('b', {}, i.n + (i.n === 1 ? ' visitante' : ' visitantes')), el('small', {}, 'Últimos ' + o.days + ' dias · ' + (i.p.q || ''))); pick(d, i, o); return d; }
    d.append(el('b', {}, i.name || '—'));
    if (i.kind === 't') d.append(el('small', {}, 'Fez o teste ' + ago(i.raw.created_at) + ' · nível ' + (i.raw.cefr || '–') + (i.raw.linked ? ' · já é aluno' : '')));
    else d.append(el('small', {}, 'Aluno · curso ' + (i.raw.course === 'es' ? 'de espanhol' : 'de inglês')));
    d.append(el('small', {}, (c && c.label ? c.label.split(',').slice(0, 3).join(',') : i.p.q) + (i.p.est ? ' (estimado pelo DDD)' : '')));
    pick(d, i, o); return d;
  }
  function popCity(G, o) {
    var d = el('div', { class: 'mp-pop' }), by = { t: [], s: [], v: 0 };
    G.l.forEach(function (i) { if (i.kind === 'v') by.v += i.n || 1; else by[i.kind].push(i.name); });
    var c = cache[key(G.l[0].p)];
    d.append(el('b', {}, c && c.label ? c.label.split(',').slice(0, 2).join(',') : G.l[0].p.q));
    var ul = el('ul');
    if (by.t.length) ul.append(el('li', {}, by.t.length + ' fizeram o teste: ' + by.t.join(', ')));
    if (by.s.length) ul.append(el('li', {}, by.s.length + ' aluno(s): ' + by.s.join(', ')));
    if (by.v) ul.append(el('li', {}, by.v + ' visitante(s) nos últimos ' + o.days + ' dias'));
    d.append(ul); pick(d, G.l[0], o); return d;
  }
  function pick(d, i, o) { if (o.onPick) d.append(el('button', { type: 'button', style: 'margin-top:8px;min-height:34px', onclick: function () { o.onPick(i); } }, 'Ver detalhes')); }

  /* mapa compartilhado: procura os lugares novos, desenha e devolve o que ficou sem local */
  function show(box, items, o) {
    XX = o.X; o.days = o.days || 30; o.mode = o.mode || 'pessoa';
    return geocode(items, o.onMsg).then(ensureLeaflet).then(function () {
      if (MAP && MAP._container && !document.body.contains(MAP._container)) { MAP.remove(); MAP = null; }
      var holder = el('div', { id: 'mpMap' }); box.textContent = ''; box.append(holder);
      if (MAP) { MAP.remove(); MAP = null; }
      return drawMap(holder, items, o);
    });
  }

  function pill(t, on, fn) { return el('button', { type: 'button', class: on ? '' : 'ghost', 'aria-pressed': String(on), onclick: fn }, t); }
  function count(k) { return (D.items || []).filter(function (i) { return i.kind === k; }).reduce(function (a, i) { return a + (k === 'v' ? (i.n || 1) : 1); }, 0); }

  function draw() {
    BOX.textContent = '';
    if (!D) { BOX.append(el('p', { class: 'hint' }, MSG || (LOAD ? 'Carregando…' : ''))); return; }
    var bar = el('div', { class: 'mp-bar' });
    ['t', 's', 'v'].forEach(function (k) {
      bar.append(el('button', { type: 'button', class: SHOW[k] ? '' : 'ghost', 'aria-pressed': String(SHOW[k]), onclick: function () { SHOW[k] = !SHOW[k]; draw(); } },
        el('span', { class: 'mp-k' }, el('i', { style: 'background:' + COL[k] }), NAME[k] + ' (' + count(k) + ')')));
    });
    BOX.append(bar);
    var bar2 = el('div', { class: 'mp-bar' });
    bar2.append(pill('Por pessoa', MODE === 'pessoa', function () { MODE = 'pessoa'; draw(); }), pill('Por cidade', MODE === 'cidade', function () { MODE = 'cidade'; draw(); }));
    [7, 30, 90].forEach(function (n) { bar2.append(pill('Visitas: ' + n + ' dias', DAYS === n, function () { DAYS = n; MAP && (MAP.remove(), MAP = null); load(); })); });
    bar2.append(el('button', { type: 'button', class: 'ghost', onclick: function () { MAP && (MAP.remove(), MAP = null); draw(); } }, 'Ver tudo'));
    BOX.append(bar2);
    BOX.append(el('p', { class: 'hint mp-msg' }, MSG));
    var holder = el('div'); BOX.append(holder);
    BOX.append(el('p', { class: 'hint' }, 'Arraste para mover e use os botões + e − (ou os dois dedos) para o zoom. Toque num ponto para ver quem é. Visitantes aparecem agrupados por cidade, porque não são identificados.'));
    var items = (D.items || []).filter(function (i) { return SHOW[i.kind]; });
    show(holder, items, { X: X, mode: MODE, days: DAYS, onMsg: function (m) { MSG = m; var h = BOX.querySelector('.mp-msg'); if (h) h.textContent = m; } }).then(function (P) {
      if (P && P.none.length) {
        var det = el('details', { class: 'mp-none' }, el('summary', {}, P.none.length + ' sem local identificado'));
        det.append(el('p', { class: 'hint' }, 'Deixaram só e-mail ou número sem DDD, e o navegador não informou a região.'));
        var ul = el('ul'); P.none.forEach(function (i) { ul.append(el('li', {}, i.name + (i.kind === 't' ? ' (teste, ' + ago(i.raw.created_at) + ')' : ' (aluno)'))); });
        det.append(ul); BOX.append(det);
      }
    }).catch(function () { BOX.append(el('p', { class: 'hint' }, 'Não consegui carregar o mapa. Verifique a conexão e tente de novo.')); });
  }

  function ensureLeaflet() {
    if (window.L) return Promise.resolve();
    if (ready) return ready;
    ready = new Promise(function (ok, bad) {
      var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.css'; document.head.appendChild(l);
      var s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js'; s.onload = ok; s.onerror = function () { ready = null; bad(); }; document.head.appendChild(s);
    });
    return ready;
  }

  window.MapaAdmin = {
    mount: function (box, o) { X = o; BOX = box; if (MAP) { MAP.remove(); MAP = null; } load(); },
    show: show, place: place,
    reset: function () { if (MAP) { MAP.remove(); MAP = null; } }
  };
})();
