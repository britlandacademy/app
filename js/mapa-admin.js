/* Britland: aba "Mapa" do painel do professor.
   Mostra no mapa (com zoom e arraste) de onde sao: quem fez o teste de nivel, os alunos e os visitantes do site e do app.
   Dados: public.admin_map() (testes, perfis, visitas). Coordenadas: Nominatim (OpenStreetMap), guardadas em public.geo_cache para nao repetir.
   Mapa: Leaflet (BSD) com tiles do OpenStreetMap.
   Visitantes: so o pais e conhecido (a cidade gravada e so o nome do fuso), entao o pais inteiro e pintado: dourado = visitas, cinza tracejado = provavel robo (site_visits.bot), fora da contagem.
   Contornos: js/countries.json (Natural Earth, dominio publico), { CC: [poligonos], maior primeiro }.
   API: MapaAdmin.mount(box,{sb,el}) monta a aba Mapa; MapaAdmin.show(box,items,{X,mode,days,onPick,onMsg}) desenha o mapa compartilhado (usado tambem em Acessos).
   item = {kind:'t'|'s'|'v'|'b' (b = robo), name, n, raw, p:{q,cc,est}} (p = o que procurar no mapa; ver MapaAdmin.place). */
(function () {
  'use strict';
  var X = null, XX = null, BOX = null, D = null, MODE = 'pessoa', DAYS = 30, SHOW = { t: true, s: true, v: true }, MAP = null, LAY = null, LOAD = false, MSG = '', BOTS = false;
  var COL = { t: '#d98e04', s: '#1f4fd8', v: '#C9A24B' };
  var NAME = { t: 'Fizeram o teste', s: 'Alunos', v: 'Visitantes' };
  var cache = {}, ready = null;

  var st = document.createElement('style');
  st.textContent = '.mp-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:8px 0}.mp-bar button{border-radius:99px;min-height:36px;padding:4px 14px;font:inherit;font-size:.85rem}' +
    '.mp-k{display:inline-flex;align-items:center;gap:7px}.mp-k i{width:12px;height:12px;border-radius:50%;display:inline-block}' +
    '#mpMap{height:62vh;min-height:360px;border-radius:14px;overflow:hidden;border:1px solid var(--line);z-index:0}' +
    '.mp-b{display:flex;align-items:center;justify-content:center;border-radius:50%;color:#fff;font:700 13px Arial,sans-serif;border:2px solid #fff;box-shadow:0 1px 5px rgba(0,0,0,.4);background:#0B1733}' +
    '.mp-pop b{display:block;font-size:1rem}.mp-pop small{display:block;color:#5a6577;margin-top:2px}.mp-pop ul{margin:6px 0 0;padding-left:16px}' +
    '.mp-k i.a{border-radius:3px;border:1.5px solid #0B1733}.mp-ic{width:18px;height:18px;flex:none;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}' +
    '.mp-n{display:flex;align-items:center;justify-content:center;height:30px;border-radius:99px;background:#0B1733;color:#fff;border:2px solid #C9A24B;font:700 13px Arial,sans-serif;white-space:nowrap;box-shadow:0 1px 5px rgba(0,0,0,.35)}.mp-n.r{background:#5a6577;border-color:#cfd5de}' +
    '.mp-w{display:flex;gap:8px;align-items:flex-start;color:#5a6577;font-size:.8rem;margin-top:6px}.mp-w .mp-ic{width:16px;height:16px}' +
    '.mp-note{display:flex;gap:10px;align-items:center;background:var(--chip);border-radius:12px;padding:10px 14px;margin:10px 0;font-size:.9rem}.mp-note .mp-ic{width:20px;height:20px;color:var(--accent)}' +
    '.mp-none{margin-top:12px;font-size:.9rem}.mp-none summary{cursor:pointer;font-weight:700}';
  document.head.appendChild(st);

  function el(t, a) { var c = [].slice.call(arguments, 2); return (X || XX).el.apply(null, [t, a || {}].concat(c)); }
  function icon(d) { var s = document.createElement('span'); s.innerHTML = '<svg class="mp-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>'; return s.firstChild; }
  var I_INFO = 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 11v5M12 8h.01', I_BOT = 'M5 9h14v10H5zM12 9V5M9 13.5h.01M15 13.5h.01M9.5 16.5h5';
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
      (D.bots || []).forEach(function (v) { items.push({ kind: 'b', raw: v, p: place('v', v), name: '', n: v.n }); });
      D.items = items;
      XX = X; LOAD = false; draw();
    });
  }

  function key(p) { return (p.cc + '|' + p.q).toLowerCase(); }

  function geocode(items, onMsg) {
    var need = {};
    items.forEach(function (i) { if (i.p.q && i.kind !== 'v' && i.kind !== 'b') need[key(i.p)] = i.p; });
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
      if (i.kind === 'v' || i.kind === 'b' || !SHOW[i.kind]) return;
      var c = i.p.q ? cache[key(i.p)] : null;
      if (!c || c.lat == null) { none.push(i); return; }
      out.push({ i: i, lat: c.lat, lon: c.lon });
    });
    return { out: out, none: none };
  }

  /* paises pintados: soma as visitas por pais; robo so aparece em cinza onde nao houve visita real */
  var SHAPES = null, shaping = null;
  function shapes() {
    if (SHAPES) return Promise.resolve();
    if (shaping) return shaping;
    shaping = fetch('js/countries.json').then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { SHAPES = j; }).catch(function () { shaping = null; });
    return shaping;
  }
  function byCountry(items) {
    var g = {}, unk = { v: 0, b: 0 };
    (items || []).forEach(function (i) {
      if (i.kind !== 'v' && i.kind !== 'b') return;
      var cc = i.p.cc, n = i.n || 1;
      if (!cc || !SHAPES || !SHAPES[cc]) { unk[i.kind] += n; return; }
      var o = g[cc] = g[cc] || { cc: cc, name: cn(cc), v: 0, b: 0, i: i };
      o[i.kind] += n; if (i.kind === 'v') o.i = i;
    });
    return { list: Object.keys(g).map(function (k) { return g[k]; }).sort(function (a, b) { return b.v - a.v || b.b - a.b; }), unk: unk };
  }
  function paint(L, list, o) {
    var b = [];
    list.forEach(function (c) {
      var bot = !c.v, P = SHAPES[c.cc];
      c.main = L.latLngBounds(P[0][0].map(function (q) { return [q[1], q[0]]; }));
      c.shape = L.geoJSON({ type: 'MultiPolygon', coordinates: P }, { style: { color: bot ? '#3b4454' : '#0B1733', weight: 1.5, dashArray: bot ? '4 4' : null, fillColor: bot ? '#5a6577' : COL.v, fillOpacity: bot ? .5 : .65 } });
      c.shape.bindPopup(popCountry(c, o)); c.shape.addTo(LAY); b.push(c.main.getSouthWest(), c.main.getNorthEast());
      c.text = bot ? c.b + (c.b === 1 ? ' robô' : ' robôs') : c.v + ' · ' + c.name;
      c.w = Math.round(c.text.length * 7.6 + 30);
    });
    var tags = L.layerGroup().addTo(LAY);
    /* o rotulo fica no centro se couber no pais; senao ao lado, sem cobrir outro pais pintado nem outro rotulo */
    LABEL = function () {
      tags.clearLayers(); var used = [];
      var box = list.map(function (c) { var a = MAP.latLngToLayerPoint(c.main.getNorthWest()), z = MAP.latLngToLayerPoint(c.main.getSouthEast()); return [a.x, a.y, z.x, z.y]; });
      function hit(r, s) { return r[0] < s[2] && r[2] > s[0] && r[1] < s[3] && r[3] > s[1]; }
      var o0 = MAP.containerPointToLayerPoint([0, 0]), sz = MAP.getSize();
      list.forEach(function (c, k) {
        var B = box[k], cx = (B[0] + B[2]) / 2, cy = (B[1] + B[3]) / 2, w = c.w, h = 30, g = 6;
        var opt = [[B[0] - g - w / 2, cy], [B[2] + g + w / 2, cy], [cx, B[1] - g - h / 2], [cx, B[3] + g + h / 2]];
        if (B[2] - B[0] > w * .6 && B[3] - B[1] > h * 1.5) opt.unshift([cx, cy]);
        var p = opt.filter(function (q) {
          var r = [q[0] - w / 2, q[1] - h / 2, q[0] + w / 2, q[1] + h / 2];
          return !used.some(function (u) { return hit(r, u); }) && !box.some(function (u, j) { return j !== k && hit(r, u); });
        });
        /* de preferencia inteiro dentro da tela (celular) */
        p = p.filter(function (q) { return q[0] - w / 2 > o0.x && q[0] + w / 2 < o0.x + sz.x && q[1] - h / 2 > o0.y && q[1] + h / 2 < o0.y + sz.y; })[0] || p[0] || opt[0];
        used.push([p[0] - w / 2, p[1] - h / 2, p[0] + w / 2, p[1] + h / 2]);
        var d = document.createElement('div'); d.className = 'mp-n' + (c.v ? '' : ' r'); d.textContent = c.text;
        var m = L.marker(MAP.layerPointToLatLng(p), { icon: L.divIcon({ className: '', html: d, iconSize: [w, h] }), zIndexOffset: 500, title: c.name });
        m.bindPopup(function () { return popCountry(c, o); }, { offset: [0, -8] }); m.addTo(tags);
      });
    };
    return b;
  }
  var LABEL = null;

  function drawMap(box, items, o) {
    var L = window.L; if (!L || !box) return;
    if (MAP && MAP._container !== box) { MAP.remove(); MAP = null; }
    if (!MAP) {
      MAP = L.map(box, { worldCopyJump: true, minZoom: 2 }).setView([20, 0], 2);
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18, attribution: '&copy; OpenStreetMap' }).addTo(MAP);
      MAP.on('zoomend', function () { if (LABEL) LABEL(); });
    }
    if (LAY) LAY.remove(); LAY = L.layerGroup().addTo(MAP);
    LABEL = null;
    var P = pts(items), C = byCountry(items), b = paint(L, C.list, o); P.unk = C.unk;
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
        var m = L.circleMarker([lat, lon], { radius: 9, color: '#fff', weight: 2, fillColor: COL[p.i.kind], fillOpacity: .95 });
        m.bindPopup(popOne(p.i, o)); m.addTo(LAY); b.push([p.lat, p.lon]);
      });
    }
    if (b.length) { if (b.length === 1) MAP.setView(b[0], 8); else MAP.fitBounds(b, { padding: [40, 40], maxZoom: 9 }); }
    if (LABEL) LABEL();
    setTimeout(function () { MAP && MAP.invalidateSize(); }, 150);
    return P;
  }

  function popOne(i, o) {
    var c = cache[key(i.p)], d = el('div', { class: 'mp-pop' });
    d.append(el('b', {}, i.name || '—'));
    if (i.kind === 't') d.append(el('small', {}, 'Fez o teste ' + ago(i.raw.created_at) + ' · nível ' + (i.raw.cefr || '–') + (i.raw.linked ? ' · já é aluno' : '')));
    else d.append(el('small', {}, 'Aluno · curso ' + (i.raw.course === 'es' ? 'de espanhol' : 'de inglês')));
    d.append(el('small', {}, (c && c.label ? c.label.split(',').slice(0, 3).join(',') : i.p.q) + (i.p.est ? ' (estimado pelo DDD)' : '')));
    pick(d, i, o); return d;
  }
  function popCountry(c, o) {
    var d = el('div', { class: 'mp-pop' });
    d.append(el('b', {}, c.v ? c.v + (c.v === 1 ? ' visitante' : ' visitantes') : c.b + (c.b === 1 ? ' provável robô' : ' prováveis robôs')), el('small', {}, 'Últimos ' + o.days + ' dias · ' + c.name));
    if (c.b) d.append(el('small', {}, c.v ? 'Mais ' + c.b + (c.b === 1 ? ' provável robô, fora da contagem.' : ' prováveis robôs, fora da contagem.') : 'Sem rolar nem clicar. Fora da contagem.'));
    d.append(el('div', { class: 'mp-w' }, icon(I_INFO), el('span', {}, 'Localização aproximada: sabemos o país, não a cidade nem o endereço.')));
    if (c.v) pick(d, c.i, o); return d;
  }
  function note(P) {
    var u = (P && P.unk) || { v: 0, b: 0 }, t = 'Localização aproximada dos visitantes. O país inteiro fica pintado porque só o país é conhecido.';
    if (BOTS) t += ' Cinza = provável robô, fora da contagem.';
    if (u.v) t += ' Sem país identificado: ' + u.v + (u.v === 1 ? ' visitante.' : ' visitantes.');
    if (BOTS && u.b) t += ' Sem país identificado: ' + u.b + (u.b === 1 ? ' provável robô.' : ' prováveis robôs.');
    return el('div', { class: 'mp-note' }, icon(I_INFO), el('span', {}, t));
  }
  function botPill(n, fn) {
    return el('button', { type: 'button', class: BOTS ? '' : 'ghost', 'aria-pressed': String(BOTS), onclick: function () { BOTS = !BOTS; fn(); } }, el('span', { class: 'mp-k' }, icon(I_BOT), (BOTS ? 'Ocultar' : 'Mostrar') + ' prováveis robôs (' + n + ')'));
  }
  function popCity(G, o) {
    var d = el('div', { class: 'mp-pop' }), by = { t: [], s: [] };
    G.l.forEach(function (i) { by[i.kind].push(i.name); });
    var c = cache[key(G.l[0].p)];
    d.append(el('b', {}, c && c.label ? c.label.split(',').slice(0, 2).join(',') : G.l[0].p.q));
    var ul = el('ul');
    if (by.t.length) ul.append(el('li', {}, by.t.length + ' fizeram o teste: ' + by.t.join(', ')));
    if (by.s.length) ul.append(el('li', {}, by.s.length + ' aluno(s): ' + by.s.join(', ')));
    d.append(ul); pick(d, G.l[0], o); return d;
  }
  function pick(d, i, o) { if (o.onPick) d.append(el('button', { type: 'button', style: 'margin-top:8px;min-height:34px', onclick: function () { o.onPick(i); } }, 'Ver detalhes')); }

  /* mapa compartilhado: procura os lugares novos, desenha e devolve o que ficou sem local */
  function show(box, items, o) {
    XX = o.X; o.days = o.days || 30; o.mode = o.mode || 'pessoa';
    return Promise.all([geocode(items, o.onMsg), shapes()]).then(ensureLeaflet).then(function () {
      if (MAP && MAP._container && !document.body.contains(MAP._container)) { MAP.remove(); MAP = null; }
      var holder = el('div', { id: 'mpMap' }); box.textContent = ''; box.append(holder);
      if (MAP) { MAP.remove(); MAP = null; }
      return drawMap(holder, items, o);
    });
  }

  function pill(t, on, fn) { return el('button', { type: 'button', class: on ? '' : 'ghost', 'aria-pressed': String(on), onclick: fn }, t); }
  function count(k) { return (D.items || []).filter(function (i) { return i.kind === k; }).reduce(function (a, i) { return a + (i.n || 1); }, 0); }

  function draw() {
    BOX.textContent = '';
    if (!D) { BOX.append(el('p', { class: 'hint' }, MSG || (LOAD ? 'Carregando…' : ''))); return; }
    var bar = el('div', { class: 'mp-bar' });
    ['t', 's', 'v'].forEach(function (k) {
      bar.append(el('button', { type: 'button', class: SHOW[k] ? '' : 'ghost', 'aria-pressed': String(SHOW[k]), onclick: function () { SHOW[k] = !SHOW[k]; draw(); } },
        el('span', { class: 'mp-k' }, el('i', { class: k === 'v' ? 'a' : '', style: 'background:' + COL[k] }), NAME[k] + ' (' + count(k) + ')')));
    });
    BOX.append(bar);
    var bar2 = el('div', { class: 'mp-bar' });
    bar2.append(pill('Por pessoa', MODE === 'pessoa', function () { MODE = 'pessoa'; draw(); }), pill('Por cidade', MODE === 'cidade', function () { MODE = 'cidade'; draw(); }));
    [7, 30, 90].forEach(function (n) { bar2.append(pill('Visitas: ' + n + ' dias', DAYS === n, function () { DAYS = n; MAP && (MAP.remove(), MAP = null); load(); })); });
    bar2.append(el('button', { type: 'button', class: 'ghost', onclick: function () { MAP && (MAP.remove(), MAP = null); draw(); } }, 'Ver tudo'));
    if (count('b')) bar2.append(botPill(count('b'), draw));
    BOX.append(bar2);
    BOX.append(el('p', { class: 'hint mp-msg' }, MSG));
    var holder = el('div'); BOX.append(holder);
    BOX.append(el('p', { class: 'hint' }, 'Arraste para mover e use os botões + e − (ou os dois dedos) para o zoom. Toque num ponto para ver quem é. Visitantes aparecem por país, porque não são identificados.'));
    var items = (D.items || []).filter(function (i) { return i.kind === 'b' ? BOTS : SHOW[i.kind]; });
    show(holder, items, { X: X, mode: MODE, days: DAYS, onMsg: function (m) { MSG = m; var h = BOX.querySelector('.mp-msg'); if (h) h.textContent = m; } }).then(function (P) {
      if (SHOW.v || BOTS) holder.after(note(P));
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
    use: function (o) { XX = o; },
    show: show, place: place, note: note, botPill: botPill, bots: function () { return BOTS; }, tzCity: tzCity,
    reset: function () { if (MAP) { MAP.remove(); MAP = null; } }
  };
})();
