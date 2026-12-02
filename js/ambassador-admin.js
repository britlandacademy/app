/* Britland: aba "Ambassador" do painel do professor. Cadastra indicadores, confirma indicacoes reivindicadas,
   liga o indicado a matricula (para o credito sair quando a 2a mensalidade for paga) e marca o credito como pago.
   Dados: ambassadors, referrals, ambassador_fx (RPCs admin_ambassadors, admin_ambassador_save, admin_ref_set, admin_ambassador_fx). */
(function () {
  'use strict';
  var BOX, X, D = null, SUBS = [], MSG = '';
  var ST = { pending: 'Aguardando você', active: 'Matriculado, aguardando a 2ª mensalidade', credit_ready: 'Crédito liberado', paid: 'Crédito pago', rejected: 'Recusado' };
  function el(t, a, c) { return X.el(t, a || {}, c); }
  function money(v, c) { return v == null ? '' : ({ BRL: 'R$ ', EUR: '€', GBP: '£', USD: 'US$ ' }[c] || '') + (Math.round(v * 100) / 100); }
  function say(t, bad) { MSG = t; var m = BOX.querySelector('.ab-m'); if (m) { m.textContent = t; m.className = 'msg ab-m' + (bad ? ' bad' : ''); } }
  function setRef(id, status, sub) { X.sb.rpc('admin_ref_set', { p_id: id, p_status: status, p_sub: sub || null }).then(function (r) { if (r.error) say('Não consegui salvar.', true); else load('Salvo.'); }); }
  function form(a) {
    a = a || {}; var f = {
      name: el('input', { value: a.name || '', placeholder: 'Nome completo' }), email: el('input', { type: 'email', value: a.email || '', placeholder: 'E-mail do login' }),
      code: el('input', { value: a.code || '', placeholder: 'Deixe vazio para gerar (BRIT-XXXX)' }), since: el('input', { value: a.since || '', placeholder: 'Desde (ex.: 2021)' }),
      relation: el('select', {}, ['aluno', 'ex-aluno', 'amigo'].map(function (v) { return el('option', { value: v, selected: a.relation === v ? 'selected' : null }, v); })),
      currency: el('select', {}, ['EUR', 'BRL', 'GBP', 'USD'].map(function (v) { return el('option', { value: v, selected: a.currency === v ? 'selected' : null }, v); }))
    };
    var save = el('button', { type: 'button' }, a.id ? 'Salvar' : 'Cadastrar embaixador');
    save.onclick = function () {
      var p = { id: a.id || null, name: f.name.value.trim(), email: f.email.value.trim(), relation: f.relation.value, code: f.code.value.trim(), currency: f.currency.value, since: f.since.value.trim() };
      if (!p.name) { say('Preencha o nome.', true); return; }
      X.sb.rpc('admin_ambassador_save', { p: p }).then(function (r) { if (r.error) say(/duplicate|unique/i.test(r.error.message) ? 'Esse código já existe.' : 'Não consegui salvar.', true); else load('Salvo.'); });
    };
    return el('div', { class: 'pr-g2' }, [el('label', {}, ['Nome', f.name]), el('label', {}, ['E-mail', f.email]), el('label', {}, ['Código de convite', f.code]), el('label', {}, ['Relação', f.relation]), el('label', {}, ['Moeda do crédito', f.currency]), el('label', {}, ['Desde', f.since]), save]);
  }
  function refRow(a, r) {
    var row = el('div', { style: 'border-top:1px solid var(--line);padding:8px 0' });
    row.append(el('div', {}, [el('b', {}, r.name), ' · ' + (ST[r.status] || r.status) + (r.credit ? ' · ' + money(r.credit, r.cur) : '')]));
    if (r.note) row.append(el('div', { class: 'hint' }, r.note));
    if (r.status === 'pending') {
      var sel = el('select', {}, [el('option', { value: '' }, 'Ligar à matrícula…')].concat(SUBS.map(function (s) { return el('option', { value: s.id }, s.student_name + ' (' + s.currency + ')'); })));
      row.append(el('div', { style: 'display:flex;gap:6px;flex-wrap:wrap;margin-top:6px' }, [sel,
        el('button', { type: 'button', onclick: function () { if (!sel.value) { say('Escolha a matrícula do aluno indicado.', true); return; } setRef(r.id, 'active', +sel.value); } }, 'Confirmar'),
        el('button', { type: 'button', class: 'ghost', onclick: function () { setRef(r.id, 'rejected'); } }, 'Recusar')]));
    }
    if (r.status === 'credit_ready') row.append(el('button', { type: 'button', style: 'margin-top:6px', onclick: function () { setRef(r.id, 'paid'); } }, 'Marcar como pago'));
    return row;
  }
  function fxBox() {
    var f = {}, g = el('div', { class: 'pr-g2' });
    ['BRL', 'GBP', 'USD'].forEach(function (c) { f[c] = el('input', { type: 'number', step: '0.0001', min: '0', inputmode: 'decimal', value: D.fx[c] || '', placeholder: 'quantos ' + c + ' valem 1 euro' }); g.append(el('label', {}, ['1 € = ? ' + c, f[c]])); });
    g.append(el('button', { type: 'button', onclick: function () { var p = {}; Object.keys(f).forEach(function (k) { if (+f[k].value > 0) p[k] = +f[k].value; }); X.sb.rpc('admin_ambassador_fx', { p: p }).then(function (r) { if (r.error) say('Não consegui salvar a cotação.', true); else load('Cotações salvas.'); }); } }, 'Salvar cotações'));
    return g;
  }
  function render() {
    BOX.textContent = '';
    BOX.append(el('p', { class: 'hint' }, 'Indicadores (alunos, ex-alunos e amigos). O link deles é britlandacademy.co.uk/ambassador. Quem já é aluno entra com o mesmo login do app; os demais precisam de uma conta criada com o mesmo e-mail.'), el('p', { class: 'msg ab-m', 'aria-live': 'polite' }, MSG));
    BOX.append(el('h3', { class: 'pr-sub' }, 'Novo embaixador'), form());
    BOX.append(el('h3', { class: 'pr-sub' }, 'Cotação para converter o crédito'), el('p', { class: 'hint' }, 'O crédito é o valor da 2ª mensalidade do indicado, convertido para a moeda do indicador. Sem cotação, o crédito não é calculado.'), fxBox());
    BOX.append(el('h3', { class: 'pr-sub' }, 'Embaixadores (' + D.list.length + ')'));
    D.list.forEach(function (a) {
      var pend = a.refs.filter(function (r) { return r.status === 'pending'; }).length;
      var d = el('details', { open: pend ? 'open' : null }, [el('summary', {}, a.name + ' · ' + a.code + ' · ' + a.relation + ' · ' + a.currency + (a.has_login ? '' : ' · sem login') + (pend ? ' · ' + pend + ' para confirmar' : ''))]);
      a.refs.forEach(function (r) { d.append(refRow(a, r)); });
      if (!a.refs.length) d.append(el('p', { class: 'hint' }, 'Sem indicações.'));
      var pay = a.payout || {}; d.append(el('p', { class: 'hint' }, pay.account ? 'Conta para receber (' + (pay.method || a.currency) + '): ' + (pay.holder || '') + ' · ' + pay.account + (pay.extra ? ' · ' + pay.extra : '') : 'Ainda não informou onde receber.'));
      BOX.append(d);
    });
    if (!D.list.length) BOX.append(el('p', { class: 'bl-empty' }, 'Nenhum embaixador cadastrado.'));
  }
  function load(m) {
    Promise.all([X.sb.rpc('admin_ambassadors'), X.sb.from('subs').select('id,student_name,currency').eq('active', true).order('student_name')]).then(function (r) {
      if (r[0].error) { BOX.textContent = 'Não foi possível ler os embaixadores: ' + r[0].error.message; return; }
      D = r[0].data; SUBS = r[1].data || []; MSG = m || ''; render();
    });
  }
  window.AmbassadorAdmin = { mount: function (box, ctx) { BOX = box; X = ctx; load(''); } };
})();
