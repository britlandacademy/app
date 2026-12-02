/* Britland: condição de 2027 para alunos atuais (tabela price_offer_2027, função offer-2027).
   Cartão B na aba Pagamentos: mantém a mensalidade atual com fidelidade de 6 meses e pagamento automático.
   Textos sempre em português (aviso de pagamento). */
(function () {
  'use strict';
  var DEADLINE = Date.UTC(2027, 0, 1, 3, 0, 0);
  var CHK = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  function el(t, a, c) {
    var n = document.createElement(t);
    if (a) Object.keys(a).forEach(function (k) { if (a[k] != null) n.setAttribute(k, a[k]); });
    (Array.isArray(c) ? c : [c]).forEach(function (x) { if (x == null || x === false) return; n.append(x.nodeType ? x : document.createTextNode(String(x))); });
    return n;
  }
  function money(cur, v) {
    var s = Number(v || 0).toFixed(2).split('.'), i = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return (cur === 'BRL' ? 'R$ ' : '€') + i + (s[1] === '00' ? '' : ',' + s[1]);
  }
  function css() {
    if (document.getElementById('of27css')) return;
    var st = document.createElement('style'); st.id = 'of27css';
    st.textContent = '.of27{border:2px solid var(--accent);border-radius:18px;padding:16px;margin:10px 0 14px;background:var(--surface)}' +
      '.of27 .tag{display:inline-block;background:var(--ink);color:var(--accent);border-radius:999px;padding:3px 10px;font-size:.72rem;font-weight:700}' +
      '.of27 h3{margin:10px 0 4px;font-size:1.15rem}.of27 .lead{color:var(--muted);margin:0;line-height:1.5}' +
      '.of27 .cmp{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:12px 0 8px}.of27 .cmp>div{border-radius:12px;padding:10px}' +
      '.of27 .keep{background:var(--ok-bg);color:var(--ok)}.of27 .old{background:var(--card);color:var(--muted)}' +
      '.of27 .cmp small{display:block;font-size:.8rem}.of27 .cmp b{font-size:1.35rem}.of27 .old b{text-decoration:line-through}' +
      '.of27 .sv{color:var(--ok);font-weight:700;font-size:.9rem;margin:0 0 10px}.of27 ul{list-style:none;padding:0;margin:0 0 12px}' +
      '.of27 li{display:flex;gap:8px;align-items:center;color:var(--muted);font-size:.9rem;margin:4px 0}.of27 li svg{color:var(--ok);flex:none}' +
      '.of27 .go{width:100%;min-height:48px;font-weight:700}.of27 .fine{text-align:center;color:var(--muted);font-size:.8rem;margin:8px 0 0}' +
      '.of27d .opt{display:block;width:100%;text-align:left;padding:12px 14px;margin:8px 0 0;border-radius:14px!important;border:2px solid var(--line);background:var(--surface);color:var(--ink);font-weight:400;min-height:0}' +
      '.of27d .opt b{display:block}.of27d .opt small{color:var(--muted)}.of27d .fl{margin:10px 0 0;border:1px solid var(--line);border-radius:12px;padding:4px 12px}' +
      '.of27d .fr{display:flex;justify-content:space-between;gap:10px;padding:8px 0;border-bottom:1px solid var(--line)}.of27d .fr:last-child{border-bottom:0}.of27d .fr span{color:var(--muted)}';
    document.head.appendChild(st);
  }
  function dlg(inner) {
    var ov = el('div', { class: 'g-hov of27d', role: 'dialog', 'aria-modal': 'true', 'data-noi18n': '1' });
    var box = el('div', { class: 'g-hdlg' }); box.append.apply(box, inner); ov.append(box);
    ov.addEventListener('click', function (e) { if (e.target === ov) ov.remove(); });
    document.body.append(ov); return ov;
  }

  function mount(host, o) {
    css();
    var sb = o.sb, prof = o.profile || {};
    return sb.from('price_offer_2027').select('*').maybeSingle().then(function (r) {
      var x = r && r.data; if (!x) return;
      var cur = money(x.currency, x.current_amount), nw = money(x.currency, x.new_amount);
      var w = el('div', { class: 'of27', 'data-noi18n': '1' });
      if (x.status === 'accepted') {
        w.append(el('span', { class: 'tag' }, 'Preço garantido'), el('h3', {}, 'Seus ' + cur + ' estão garantidos'),
          el('p', { class: 'lead' }, 'Você firmou a fidelidade de 6 meses. ' + (x.method === 'standing_order'
            ? 'Lembre de criar a ordem permanente no seu banco, com a referência do seu nome.'
            : 'As mensalidades serão debitadas automaticamente no seu cartão.') + ' O contrato chega por e-mail para você assinar.'));
        host.prepend(w); return;
      }
      if (x.status !== 'pending' || Date.now() >= DEADLINE) return;
      var save = money(x.currency, (x.new_amount - x.current_amount) * 6);
      var cmp = el('div', { class: 'cmp' }, [
        el('div', { class: 'keep' }, [el('small', {}, 'Seu preço garantido'), el('b', {}, cur), el('small', {}, 'por mês')]),
        el('div', { class: 'old' }, [el('small', {}, 'A partir de janeiro'), el('b', {}, nw), el('small', {}, 'por mês')])]);
      var ul = el('ul');
      ['Mesmo professor e mesmos horários', 'App, exercícios e certificados incluídos',
        x.currency === 'EUR' ? 'Pagamento automático: cartão ou ordem permanente' : 'Pagamento automático no cartão'].forEach(function (t) {
        var li = el('li'); li.innerHTML = CHK; li.append(t); ul.append(li);
      });
      var go = el('button', { type: 'button', class: 'go' }, 'Garantir meus ' + cur);
      go.addEventListener('click', function () { choose(x, cur, nw); });
      w.append(el('span', { class: 'tag' }, 'Só para quem já é aluno'), el('h3', {}, 'Continue pagando ' + cur + ' em 2027'),
        el('p', { class: 'lead' }, 'Em janeiro, o seu plano passa a ' + nw + '. Como você já estuda com a gente, pode congelar o seu valor.'),
        cmp, el('p', { class: 'sv' }, 'Você economiza ' + save + ' nos próximos 6 meses'), ul, go,
        el('p', { class: 'fine' }, 'Válido até 31/12 · fidelidade de 6 meses'));
      host.prepend(w);
    }, function () {});

    function choose(x, cur, nw) {
      var msg = el('p', { class: 'msg', 'aria-live': 'polite' });
      var cancel = el('button', { type: 'button', class: 'ghost' }, 'Agora não');
      var opts = [el('button', { type: 'button', class: 'opt' }, [el('b', {}, 'Cartão, com débito automático'), el('small', {}, 'A mensalidade é debitada todo mês no dia do vencimento.')])];
      if (x.currency === 'EUR') opts.push(el('button', { type: 'button', class: 'opt' }, [el('b', {}, 'Ordem permanente no banco'), el('small', {}, 'Você agenda uma transferência mensal para o IBAN da escola. Sem taxa.')]));
      var ov = dlg([el('h2', { style: 'margin:0 0 6px' }, 'Como você quer pagar?'),
        el('p', { style: 'margin:0', class: 'hint' }, 'Você mantém ' + cur + ' por mês durante 6 meses, em vez de ' + nw + '.')].concat(opts, [msg, el('div', { class: 'row', style: 'margin-top:12px' }, cancel)]));
      cancel.addEventListener('click', function () { ov.remove(); });
      opts.forEach(function (b, i) {
        b.addEventListener('click', function () {
          var method = i === 0 ? 'card' : 'standing_order';
          opts.forEach(function (q) { q.disabled = true; }); msg.textContent = 'Garantindo o seu preço...'; msg.className = 'msg';
          sb.functions.invoke('offer-2027', { body: { action: 'accept', method: method } }).then(function (r) {
            var d = r && r.data;
            if (!d || !d.ok) { opts.forEach(function (q) { q.disabled = false; }); msg.textContent = 'Não foi possível concluir agora. Tente de novo em instantes.'; msg.className = 'msg bad'; return; }
            ov.remove(); done(x, method, cur);
          }, function () { opts.forEach(function (q) { q.disabled = false; }); msg.textContent = 'Não foi possível concluir agora. Tente de novo em instantes.'; msg.className = 'msg bad'; });
        });
      });
    }
    function done(x, method, cur) {
      var ok = el('button', { type: 'button' }, 'Combinado');
      var body = [el('h2', { style: 'margin:0 0 6px' }, 'Pronto! Seus ' + cur + ' estão garantidos'),
        el('p', { style: 'margin:0 0 6px' }, 'O contrato de fidelidade chega no seu e-mail para você assinar. Leva cerca de um minuto.')];
      var finish = function (ov) {
        ok.addEventListener('click', function () { ov.remove(); if (o.onDone) o.onDone(); });
      };
      if (method === 'card') {
        body.push(el('p', { class: 'hint', style: 'margin:0' }, 'Na próxima mensalidade, pague pelo cartão aqui no app e deixe marcada a opção de usar o cartão nas próximas mensalidades. Se o seu cartão já está salvo, não precisa fazer nada.'));
        body.push(el('div', { class: 'row', style: 'margin-top:12px' }, ok)); finish(dlg(body)); return;
      }
      sb.from('app_settings').select('value').eq('key', 'eur_bank').maybeSingle().then(function (r) {
        var b = (r && r.data && r.data.value) || {};
        var ref = 'BRIT-' + (String(prof.name || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/[^A-Z ]/g, '').trim().split(/\s+/)[0] || 'ALUNO').slice(0, 10);
        var fl = el('div', { class: 'fl' });
        [['Nome', b.name], ['IBAN', b.iban], ['BIC', b.bic], ['Valor', cur], ['Referência', ref], ['Dia', 'o seu dia de vencimento, todo mês']].forEach(function (p) {
          if (p[1]) fl.append(el('div', { class: 'fr' }, [el('span', {}, p[0]), el('b', {}, p[1])]));
        });
        body.push(el('p', { class: 'hint', style: 'margin:0' }, 'Crie no app do seu banco uma ordem permanente mensal com estes dados:'), fl,
          el('div', { class: 'row', style: 'margin-top:12px' }, ok));
        finish(dlg(body));
      }, function () { body.push(el('div', { class: 'row', style: 'margin-top:12px' }, ok)); finish(dlg(body)); });
    }
  }
  window.Offer2027 = { mount: mount };
})();
