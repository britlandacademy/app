/* Britland: subaba "Simulador" da guia Planos do painel do professor.
   Le public.pricing (mesma fonte do checkout) e mostra a mensalidade, a escada de periodos, o preco-alvo e o conflito da dupla.
   Cadastrar grava so subs.amount (e plano/moeda) do aluno escolhido, depois de confirmar. Nao mexe em pricing nem em gateways.
   Cobre BRL e EUR. Pix Automatico e moedas internacionais ainda nao entram. */
(function () {
  'use strict';
  var PL = [['essential', 'Essential'], ['fluency-club', 'Fluency Club'], ['vip-intensive', 'VIP Intensive']];
  var PER = [['mensal', 'Mensal', 1, 0], ['cartao6', 'Cartão 6 meses', 1, 6], ['cartao12', 'Cartão 12 meses', 1, 12],
    ['avista3', 'À vista 3 meses', 3, 0], ['avista6', 'À vista 6 meses', 6, 0], ['avista12', 'À vista 12 meses', 12, 0]];
  var CARD = { mensal: 1, cartao6: 1, cartao12: 1 };
  var st = document.createElement('style');
  st.textContent = '.sm-f{display:flex;flex-direction:column;gap:4px;font-weight:700;font-size:.9rem;flex:1 1 150px;min-width:130px}.sm-f select,.sm-f input{width:100%}' +
    '.sm-big{font-size:2rem;font-weight:700;line-height:1.1;margin:2px 0}.sm-tr-hl td{background:var(--ok-bg);font-weight:700}' +
    '.sm-al{border:1px solid var(--line);border-left:6px solid var(--bad);border-radius:12px;padding:12px 14px;margin:0 0 12px;background:var(--surface)}.sm-al.w{border-left-color:var(--warn)}';
  document.head.appendChild(st);
  function num(v) { var n = parseFloat(String(v).replace(',', '.')); return isFinite(n) && n >= 0 ? n : null; }
  function money(cur, v) { return (cur === 'EUR' ? '€ ' : 'R$ ') + (Math.round(v * 100) / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function r2(v) { return Math.round(v * 100) / 100; }

  function mount(box, o) {
    var sb = o.sb, el = o.el;
    box.textContent = '';
    sb.from('pricing').select('data').eq('id', 1).maybeSingle().then(function (r) {
      if (r.error || !r.data) { box.append(el('p', { class: 'msg bad' }, 'Não consegui ler a tabela de preços.')); return; }
      draw(r.data.data);
    });

    function draw(D) {
      var disc = D.disc || {}, pr = D.promo || {}, du = D.dupla || null;
      var promoOn = !!pr.until && Date.now() < Date.parse(pr.until);
      function off(per, cur) {
        if (per === 'mensal') return 0;
        if (per === 'cartao6') return cur === 'BRL' ? (promoOn && pr.cartao6_BRL != null ? pr.cartao6_BRL : disc.cartao6_BRL) : disc.cartao6_EUR;
        if (per === 'cartao12') return cur === 'BRL' ? disc.cartao12_BRL : disc.cartao12_EUR;
        if (per === 'avista6') return promoOn && pr.avista6 != null ? pr.avista6 : disc.avista6;
        return disc[per];
      }
      /* preco de tabela de um plano: no cartao e o preco cheio; a vista em EUR parte do preco da transferencia (Wise, Revolut, IBAN) */
      function tabela(slug, cur, card) {
        var q = D.plans[slug]; if (!q) return null;
        if (cur === 'BRL') return Number(q.BRL);
        return card ? Number(q.EUR) : r2(Number(q.EUR) - Number(q.xfer));
      }
      function calc(slug, cur, per, card, dupla) {
        var base = tabela(slug, cur, card); if (base == null) return null;
        var o2 = off(per, cur) || 0, m = r2(base * (1 - o2 / 100)), via = o2 ? (PER.filter(function (p) { return p[0] === per; })[0][1]) + ' −' + String(o2).replace('.', ',') + '%' : 'sem desconto';
        var dc = null;
        if (dupla && slug === 'fluency-club' && du) {
          dc = cur === 'BRL' ? Number(du.BRL) : (card ? Number(du.EUR) : r2(Number(du.EUR) - Number(du.xfer || 0)));
          if (dc > 0 && dc < m) { m = dc; via = 'dupla (preço fixo)'; }
        }
        return { base: base, m: m, via: via, off: o2, dupla: dc };
      }

      function sel(label, opts) {
        var s = el('select', {}); opts.forEach(function (x) { s.append(el('option', { value: x[0] }, x[1])); });
        return { s: s, w: el('label', { class: 'sm-f' }, label, s) };
      }
      var fPl = sel('Plano', PL), fCu = sel('Moeda', [['BRL', 'R$'], ['EUR', '€']]), fPe = sel('Período', PER.map(function (p) { return [p[0], p[1]]; })),
        fPg = sel('Pagamento', [['card', 'Cartão']]), fDu = sel('Dupla', [['0', 'Não'], ['1', 'Sim']]);
      fPl.s.value = 'fluency-club'; fPe.s.value = 'cartao12';
      var iAl = el('input', { type: 'text', inputmode: 'decimal', placeholder: '700,00', 'aria-label': 'Preço-alvo' });
      var iVc = el('input', { type: 'text', inputmode: 'decimal', placeholder: 'opcional', 'aria-label': 'Valor combinado' });
      var out = el('div', {}), msg = el('p', { class: 'msg', 'aria-live': 'polite' });

      function payOpts() {
        var cur = fCu.s.value, per = fPe.s.value, o2 = [];
        if (CARD[per]) o2.push(['card', 'Cartão']);
        if (cur === 'BRL' && !CARD[per] || cur === 'BRL' && per === 'mensal') o2.push(['pix', 'Pix']);
        if (cur === 'BRL' && !CARD[per]) o2.push(['wise', 'Wise']);
        if (cur === 'EUR' && (per === 'mensal' || !CARD[per])) o2.push(['xfer', 'Wise, Revolut ou IBAN']);
        return o2;
      }
      function fillPay() {
        var keep = fPg.s.value, ps = payOpts(); fPg.s.textContent = '';
        ps.forEach(function (x) { fPg.s.append(el('option', { value: x[0] }, x[1])); });
        if (ps.some(function (x) { return x[0] === keep; })) fPg.s.value = keep;
      }
      function isCard() { return fPg.s.value === 'card'; }

      function render() {
        out.textContent = '';
        var slug = fPl.s.value, cur = fCu.s.value, per = fPe.s.value, dupla = fDu.s.value === '1', card = isCard();
        var c = calc(slug, cur, per, card, dupla);
        if (!c) { out.append(el('p', { class: 'msg bad' }, 'Plano sem preço na tabela.')); return; }
        var P = PER.filter(function (p) { return p[0] === per; })[0], months = P[2] > 1 ? P[2] : (P[3] || 1);
        var vc = num(iVc.value), final = vc != null && vc > 0 ? vc : c.m;
        var save = r2((c.base - final) * months);
        var head = el('div', { class: 'pc ok' },
          el('div', { class: 'pch' }, el('h3', {}, vc != null && vc > 0 ? 'Valor combinado' : 'Mensalidade'), el('span', { class: 'st approved' }, vc != null && vc > 0 ? 'valor combinado' : c.via)),
          el('div', { class: 'sm-big' }, money(cur, final)),
          el('div', { class: 'meta' }, (P[2] > 1 ? 'Total à vista: ' + money(cur, r2(final * P[2])) : 'Total em ' + months + (months > 1 ? ' meses: ' : ' mês: ') + money(cur, r2(final * months))) + ' · economia de ' + money(cur, Math.max(0, save)) + ' sobre a tabela'));
        out.append(head);

        /* preco-alvo */
        var alvo = num(iAl.value);
        if (alvo != null && alvo > 0) {
          var best = null;
          PER.forEach(function (p) {
            [true, false].forEach(function (cd) {
              if (cd && !CARD[p[0]]) return;
              if (!cd && CARD[p[0]]) return;
              var x = calc(slug, cur, p[0], cd, dupla);
              if (x && (best == null || x.m < best.m)) best = { m: x.m, p: p[1] };
            });
          });
          var tb = tabela(slug, cur, card) || c.base, need = Math.round((1 - alvo / tb) * 1000) / 10;
          if (best && best.m <= alvo) out.append(el('div', { class: 'sm-al w' }, el('b', {}, 'O app já chega a ' + money(cur, alvo) + '. '), 'Menor preço: ' + money(cur, best.m) + ' (' + best.p + ').'));
          else out.append(el('div', { class: 'sm-al w' }, el('b', {}, 'Para chegar a ' + money(cur, alvo) + ' é preciso ' + String(need).replace('.', ',') + '% de desconto sobre a tabela (' + money(cur, tb) + '). '),
            'Menor preço do app: ' + (best ? money(cur, best.m) + ' (' + best.p + ')' : '—') + '. Só cadastrando o valor combinado em Pagamentos.'));
        }

        /* conflito da dupla */
        if (dupla && slug === 'fluency-club' && du) {
          var tier = null; (o.rates || []).forEach(function (x) { if (x.tier === 'fluency' && x.currency === cur) tier = Number(x.amount); });
          if (tier != null) {
            var tbl = Number(D.plans[slug][cur === 'BRL' ? 'BRL' : 'EUR']);
            var pag = r2(tbl - Math.min(tier, r2(tbl * 0.2))), chk = cur === 'BRL' ? Number(du.BRL) : Number(du.EUR);
            if (Math.abs(pag - chk) > 0.01) out.append(el('div', { class: 'sm-al' }, el('b', {}, 'Conflito na dupla. '),
              'Pelo checkout cada um paga ' + money(cur, chk) + '; pelas mensalidades geradas em Pagamentos (desconto de ' + money(cur, Math.min(tier, r2(tbl * 0.2))) + ', teto de 20%) fica ' + money(cur, pag) + '.'));
          }
        }

        /* escada */
        out.append(el('h2', {}, 'Escada de períodos'));
        var tb2 = el('table', {}), tr0 = el('tr', {}); ['Período', 'Mensalidade', 'Desconto'].forEach(function (h) { tr0.append(el('th', {}, h)); }); tb2.append(tr0);
        PER.forEach(function (p) {
          var cd = !!CARD[p[0]], x = calc(slug, cur, p[0], cd, dupla); if (!x) return;
          if (p[0] === 'avista3' && !disc.avista3) return;
          var tr = el('tr', { class: p[0] === per ? 'sm-tr-hl' : '' }, el('td', {}, p[1] + (CARD[p[0]] ? ' (cartão)' : ' (à vista)')), el('td', {}, money(cur, x.m)), el('td', {}, x.via));
          tb2.append(tr);
        });
        out.append(el('div', { class: 'tw' }, tb2));

        /* cadastrar */
        var stu = el('select', { 'aria-label': 'Aluno' }, el('option', { value: '' }, 'Escolha o aluno'));
        ((o.profiles && o.profiles()) || []).filter(function (p) { return !p.is_admin && p.status === 'approved'; })
          .sort(function (a, b) { return String(a.name || a.email).localeCompare(String(b.name || b.email)); })
          .forEach(function (p) { stu.append(el('option', { value: p.id }, p.name || p.email)); });
        var go = el('button', { type: 'button' }, 'Cadastrar em Pagamentos');
        go.addEventListener('click', function () {
          if (!stu.value) { msg.textContent = 'Escolha o aluno.'; msg.className = 'msg bad'; return; }
          var p = (o.profiles() || []).filter(function (x) { return x.id === stu.value; })[0], nm = p ? (p.name || p.email) : 'aluno';
          var plano = PL.filter(function (x) { return x[0] === slug; })[0][1];
          Promise.resolve(window.BL_DLG ? BL_DLG.confirm('Cadastrar ' + money(cur, final) + ' por mês para ' + nm + ' (' + plano + ')? Vale para as próximas mensalidades geradas.', { title: 'Cadastrar valor', ok: 'Cadastrar', cancel: 'Cancelar', danger: false }) : false).then(function (ok) {
            if (!ok) return;
            sb.from('subs').select('id').eq('user_id', stu.value).eq('active', true).limit(1).then(function (q) {
              var row = q && q.data && q.data[0], t = new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 7) + '-01';
              var done = function (e) { msg.textContent = e.error ? e.error.message : 'Valor de ' + nm + ' salvo em Pagamentos: ' + money(cur, final) + '.'; msg.className = 'msg ' + (e.error ? 'bad' : 'ok'); };
              if (row) sb.from('subs').update({ amount: final, currency: cur, plan: plano }).eq('id', row.id).then(done);
              else sb.from('subs').insert({ user_id: stu.value, student_name: nm, plan: plano, currency: cur, amount: final, due_day: 5, start_month: t }).then(done);
            });
          });
        });
        out.append(el('div', { class: 'pc' }, el('div', { class: 'pch' }, el('h3', {}, 'Cadastrar valor')),
          el('div', { class: 'meta' }, 'Grava o valor acima como mensalidade do aluno, em Pagamentos. O dia de vencimento fica como está (ou 5, se for um cadastro novo).'),
          el('div', { class: 'row' }, el('label', { class: 'sm-f' }, 'Aluno', stu), go)));
      }

      [fPl, fCu, fPe, fPg, fDu].forEach(function (f) { f.s.addEventListener('change', function () { if (f === fCu || f === fPe) fillPay(); render(); }); });
      iAl.addEventListener('input', render); iVc.addEventListener('input', render);
      box.append(el('p', { class: 'hint' }, 'Usa a tabela de preços atual. É só uma simulação: nada muda até você cadastrar o valor em um aluno.'),
        el('div', { class: 'row' }, fPl.w, fCu.w, fPe.w, fPg.w),
        el('div', { class: 'row' }, fDu.w, el('label', { class: 'sm-f' }, 'Preço-alvo', iAl), el('label', { class: 'sm-f' }, 'Valor combinado', iVc)), out, msg);
      sb.from('promo_rates').select('tier,currency,amount').then(function (rr) { o.rates = (rr && rr.data) || []; fillPay(); render(); });
    }
  }
  window.PricingSim = { mount: mount };
})();
