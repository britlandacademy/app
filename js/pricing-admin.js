/* Britland: aba "Preços" do painel do professor. Edita public.pricing (linha id=1), que alimenta a home do site,
   a tela de planos do app, o contrato e a cobrança. Um gatilho no banco mantem billing_plans em dia. */
(function () {
  'use strict';
  var PL = [['essential', 'Essential'], ['fluency-club', 'Fluency Club (1 pessoa)'], ['vip-intensive', 'VIP Intensive']];
  var st = document.createElement('style');
  st.textContent = '.pr-g{display:grid;grid-template-columns:minmax(110px,1.2fr) repeat(3,minmax(70px,1fr));gap:8px 10px;align-items:center;margin:10px 0}' +
    '.pr-g b.h{font-size:.8rem;color:var(--muted)}.pr-g input{width:100%;min-height:40px;font:inherit;font-size:16px;padding:6px 8px;box-sizing:border-box}' +
    '.pr-g2{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:10px 0}.pr-g2 label{display:flex;flex-direction:column;gap:4px;font-weight:700;font-size:.9rem}' +
    '.pr-g2 input{min-height:40px;font:inherit;font-size:16px;padding:6px 8px}.pr-sub{margin:18px 0 4px;font-size:1.05rem}.pr-x{font-size:.85rem;color:var(--muted)}';
  document.head.appendChild(st);
  function num(v) { var n = parseFloat(String(v).replace(',', '.')); return isFinite(n) && n >= 0 ? n : null; }
  function dayOf(iso) { var t = new Date(Date.parse(iso) - 3 * 3600e3 - 1000); return t.toISOString().slice(0, 10); }
  function untilOf(day) { var t = new Date(day + 'T00:00:00Z'); t.setUTCDate(t.getUTCDate() + 1); return t.toISOString().slice(0, 10) + 'T03:00:00Z'; }
  function mount(box, o) {
    var sb = o.sb, el = o.el;
    box.textContent = '';
    var msg = el('p', { class: 'msg', 'aria-live': 'polite' });
    box.append(el('p', { class: 'hint' }, 'Estes valores alimentam a home do site, a tela de planos do app, o contrato e a cobrança. Mudanças valem para pedidos e contratos novos: quem já assinou não é alterado.'), msg);
    sb.from('pricing').select('data').eq('id', 1).maybeSingle().then(function (r) {
      if (r.error || !r.data) { msg.textContent = 'Não consegui ler a tabela de preços.'; msg.className = 'msg bad'; return; }
      draw(r.data.data);
    });
    function draw(D) {
      var F = {};
      function inp(v, step) { return el('input', { type: 'number', min: '0', step: step || '1', inputmode: 'decimal', value: v == null ? '' : String(v) }); }
      var g = el('div', { class: 'pr-g' });
      ['Plano', 'Reais (R$)', 'Euro, cartão (€)', 'Desconto transferência (€)'].forEach(function (h) { g.append(el('b', { class: 'h' }, h)); });
      PL.forEach(function (p) {
        var v = D.plans[p[0]] || {}, f = F[p[0]] = { BRL: inp(v.BRL), EUR: inp(v.EUR), xfer: inp(v.xfer) };
        var x = el('span', { class: 'pr-x' });
        function upd() { var e = num(f.EUR.value), d = num(f.xfer.value); x.textContent = (e != null && d != null) ? ' = €' + (e - d) + ' por Wise, Revolut ou IBAN' : ''; }
        [f.EUR, f.xfer].forEach(function (i) { i.addEventListener('input', upd); }); upd();
        g.append(el('b', {}, p[1]), f.BRL, f.EUR, el('div', {}, [f.xfer, x]));
      });
      var d = D.disc || {}, pr = D.promo || {};
      var fd = { c6b: inp(d.cartao6_BRL), c6e: inp(d.cartao6_EUR), c12b: inp(d.cartao12_BRL), c12e: inp(d.cartao12_EUR), a6: inp(d.avista6), a12: inp(d.avista12) };
      var dp = D.dupla || {}, fdp = { b: inp(dp.BRL), e: inp(dp.EUR), x: inp(dp.xfer, '0.01') }, dpx = el('span', { class: 'pr-x' });
      function updDp() { var e = num(fdp.e.value), x = num(fdp.x.value); dpx.textContent = (e != null && x != null) ? ' Wise, Revolut ou IBAN: €' + (e - x).toFixed(2).replace('.', ',') + ' por aluno' : ''; }
      [fdp.e, fdp.x].forEach(function (i) { i.addEventListener('input', updDp); }); updDp();
      var fp = { until: el('input', { type: 'date', value: pr.until ? dayOf(pr.until) : '' }), c6b: inp(pr.cartao6_BRL), a6: inp(pr.avista6) };
      function lab(t, i) { return el('label', {}, [t, i]); }
      var save = el('button', { type: 'button' }, 'Salvar preços');
      save.addEventListener('click', function () {
        var out = { plans: {}, disc: {}, promo: {} }, bad = null;
        PL.forEach(function (p) { var f = F[p[0]], b = num(f.BRL.value), e = num(f.EUR.value), x = num(f.xfer.value);
          if (b == null || e == null || x == null || x >= e) bad = 'Confira os valores de ' + p[1] + ': o desconto precisa ser menor que o preço em euro.';
          out.plans[p[0]] = Object.assign({}, D.plans[p[0]] || {}, { nome: p[1].replace(/ \(.*/, ''), BRL: b, EUR: e, xfer: x }); });
        var a = [num(fd.c6b.value), num(fd.c6e.value), num(fd.c12b.value), num(fd.c12e.value), num(fd.a6.value), num(fd.a12.value)];
        if (a.some(function (v) { return v == null || v > 50; })) bad = 'Os descontos precisam estar entre 0 e 50%.';
        out.disc = { cartao6_BRL: a[0], cartao6_EUR: a[1], cartao12_BRL: a[2], cartao12_EUR: a[3], avista3: (D.disc && D.disc.avista3) || 5, avista6: a[4], avista12: a[5] };
        var db = num(fdp.b.value), de = num(fdp.e.value), dx = num(fdp.x.value);
        if (db == null || de == null || dx == null || dx >= de) bad = 'Confira o preço da dupla: o desconto da transferência precisa ser menor que o preço no cartão.';
        out.dupla = { BRL: db, EUR: de, xfer: dx };
        if (D.ref) out.ref = D.ref; if (D.legacy_xfer) out.legacy_xfer = D.legacy_xfer;
        var pb = num(fp.c6b.value), pa = num(fp.a6.value);
        if (fp.until.value) { if (pb == null || pa == null || pb > 50 || pa > 50) bad = 'Confira os percentuais da promoção (0 a 50%).'; out.promo = { until: untilOf(fp.until.value), cartao6_BRL: pb, avista6: pa }; }
        else out.promo = { until: '2000-01-01T03:00:00Z', cartao6_BRL: 0, avista6: 0 };
        if (bad) { msg.textContent = bad; msg.className = 'msg bad'; return; }
        var go = function () {
          save.disabled = true; msg.textContent = 'Salvando...'; msg.className = 'msg';
          sb.from('pricing').update({ data: out }).eq('id', 1).then(function (r) {
            save.disabled = false;
            if (r.error) { msg.textContent = 'Não foi possível salvar: ' + r.error.message; msg.className = 'msg bad'; return; }
            msg.textContent = 'Preços salvos. O site e o app já mostram os valores novos.'; msg.className = 'msg ok';
          });
        };
        if (window.BL_DLG && BL_DLG.confirm) BL_DLG.confirm('Salvar os novos preços? Eles passam a valer para pedidos e contratos novos.').then(function (y) { if (y) go(); }); else go();
      });
      box.append(
        el('h3', { class: 'pr-sub' }, 'Planos mensais'), g,
        el('h3', { class: 'pr-sub' }, 'Descontos por forma de pagamento (%)'),
        el('div', { class: 'pr-g2' }, [lab('Cartão 6 meses, Brasil', fd.c6b), lab('Cartão 6 meses, Europa', fd.c6e), lab('Cartão 12 meses, Brasil', fd.c12b), lab('Cartão 12 meses, Europa', fd.c12e), lab('6 meses à vista', fd.a6), lab('12 meses à vista', fd.a12)]),
        el('h3', { class: 'pr-sub' }, 'Dupla no Fluency Club (preço por aluno)'),
        el('div', { class: 'pr-g2' }, [lab('Reais (R$)', fdp.b), lab('Euro, cartão (€)', fdp.e), lab('Desconto transferência (€)', fdp.x)]), dpx,
        el('h3', { class: 'pr-sub' }, 'Promoção'),
        el('p', { class: 'hint' }, 'Vale até o fim do dia escolhido, no horário de Brasília. Deixe a data em branco para não ter promoção.'),
        el('div', { class: 'pr-g2' }, [lab('Última data', fp.until), lab('Cartão 6 meses, Brasil (%)', fp.c6b), lab('6 meses à vista (%)', fp.a6)]),
        el('div', { class: 'row' }, [save]));
      if (o.after) o.after();
    }
  }
  /* condicao de 2027 para alunos atuais: lista, status e envio do e-mail (funcao offer-2027) */
  function offer(box, sb, el) {
    var sec = el('div', {}); box.append(el('h3', { class: 'pr-sub' }, 'Preço garantido 2027 (alunos atuais)'), sec);
    var msg = el('p', { class: 'msg', 'aria-live': 'polite' });
    var ST = { pending: 'Aguardando', accepted: 'Garantiu o preço', declined: 'Recusou', expired: 'Reajustado' };
    function money(c, v) { return (c === 'BRL' ? 'R$ ' : '€') + Number(v).toLocaleString('pt-BR'); }
    function load() {
      sec.textContent = '';
      sb.from('price_offer_2027').select('*').order('currency').order('current_amount').then(function (r) {
        var L = (r && r.data) || [];
        if (!L.length) { sec.append(el('p', { class: 'hint' }, 'Nenhum aluno na oferta.')); return; }
        var t = el('div', { class: 'pr-g2', style: 'grid-template-columns:1fr' });
        L.forEach(function (x) {
          t.append(el('div', { style: 'display:flex;justify-content:space-between;gap:10px;border-bottom:1px solid var(--line);padding:6px 0' }, [
            el('span', {}, [el('b', {}, x.student_name), ' · ' + money(x.currency, x.current_amount) + ' → ' + money(x.currency, x.new_amount)]),
            el('span', { class: 'pr-x' }, (ST[x.status] || x.status) + (x.mailed_at ? ' · e-mail enviado' : '') + (x.note ? ' · ' + x.note : ''))]));
        });
        var test = el('button', { type: 'button', class: 'ghost' }, 'Enviar e-mail de teste para mim');
        var all = el('button', { type: 'button' }, 'Enviar e-mail para quem ainda não recebeu');
        function send(isTest, btn) {
          btn.disabled = true; msg.textContent = 'Enviando...'; msg.className = 'msg';
          sb.functions.invoke('offer-2027', { body: { action: 'mail', test: isTest } }).then(function (r) {
            btn.disabled = false; var d = r && r.data;
            if (!d || !d.ok) { msg.textContent = 'Não foi possível enviar.'; msg.className = 'msg bad'; return; }
            msg.textContent = (isTest ? 'Teste enviado para o seu e-mail.' : d.sent + ' e-mail(s) enviado(s).') + (d.errs && d.errs.length ? ' Falhas: ' + d.errs.join('; ') : '');
            msg.className = d.errs && d.errs.length ? 'msg bad' : 'msg ok'; if (!isTest) load();
          }, function () { btn.disabled = false; msg.textContent = 'Não foi possível enviar.'; msg.className = 'msg bad'; });
        }
        test.addEventListener('click', function () { send(true, test); });
        all.addEventListener('click', function () {
          var go = function () { send(false, all); };
          if (window.BL_DLG && BL_DLG.confirm) BL_DLG.confirm('Enviar o e-mail da oferta de 2027 para os alunos que ainda não receberam?').then(function (y) { if (y) go(); }); else go();
        });
        sec.append(t, el('div', { class: 'row', style: 'margin-top:10px' }, [test, all]), msg);
      });
    }
    load();
  }
  window.PricingAdmin = { mount: function (box, o) { o.after = function () { offer(box, o.sb, o.el); }; mount(box, o); } };
})();
