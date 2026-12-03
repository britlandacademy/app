/* Britland: contrato de prestação de serviços (Autentique) no painel do professor.
   Só aparece depois que contract_setup.sql foi rodado (tabela public.contracts). */
(function () {
  var CT = {}, ON = false, CSS = false;
  var OPT = {
    pais: ['Portugal', 'Irlanda', 'Brasil', 'Outro'],
    plano: ['Essential', 'Fluency Club', 'VIP Intensive', 'Business'],
    periodo: [['mensal', 'Mensal, sem permanência'], ['cartao6', 'Cartão, fidelidade de 6 meses'], ['cartao12', 'Cartão, fidelidade de 12 meses'], ['avista6', '6 meses à vista'], ['avista12', '12 meses à vista']],
    moeda: ['EUR', 'BRL', 'USD', 'GBP', 'CAD', 'MXN', 'ARS', 'CLP', 'COP', 'UYU', 'PEN', 'BOB', 'PYG', 'CRC', 'GTQ', 'HNL', 'NIO', 'DOP', 'VES'],
    pagto: ['Pix', 'Cartão', 'Wise', 'Revolut'],
    dia: [10, 15, 25]
  };
  var ERR = {
    template_not_ready: 'O texto do contrato ainda não foi liberado. Os dados ficaram salvos como rascunho.',
    missing_fields: 'Faltam dados no contrato.',
    already_sent: 'Este contrato já foi enviado.', already_signed: 'Este contrato já foi assinado.',
    no_autentique_token: 'A chave do Autentique ainda não foi cadastrada no Supabase.',
    missing_student_name_or_email: 'O aluno está sem nome completo ou e-mail no cadastro.',
    template_has_placeholders: 'O texto do contrato ainda tem campos em branco, como [endereço] ou [CPF].',
    autentique_delete: 'O Autentique não conseguiu cancelar o contrato antigo; nada foi enviado.',
    autentique: 'O Autentique recusou o envio.', forbidden: 'Só o professor pode enviar contratos.'
  };
  function css() {
    if (CSS) return; CSS = true;
    var s = document.createElement('style');
    s.textContent = '.ct-ov{position:fixed;inset:0;z-index:100;background:rgba(0,0,0,.6);display:flex;align-items:flex-start;justify-content:center;padding:5vh 16px;overflow:auto}' +
      '.ct-md{background:var(--surface,#fff);color:var(--ink,#111);border:2px solid var(--accent,#111);border-radius:3px;padding:18px;width:100%;max-width:640px}' +
      '.ct-md h2{margin:0 0 6px}.ct-g{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;margin:12px 0}' +
      '.ct-g label{display:flex;flex-direction:column;gap:4px;font-weight:700;font-size:.9rem}' +
      '.ct-g select,.ct-g input{min-height:42px;padding:6px 8px;font:inherit;font-size:16px;color:var(--ink,#111);background:var(--surface,#fff);border:2px solid var(--line,#b8b8b8);border-radius:3px}' +
      '.ct-m{font-weight:700;min-height:1.4em}.ct-m.bad{color:var(--bad,#9c2a22)}.ct-m.ok{color:var(--ok,#1d5e2e)}';
    document.head.appendChild(s);
  }
  function load(sb) {
    return sb.from('contracts').select('*').then(function (r) {
      CT = {}; if (r.error) { ON = false; return; }
      ON = true; (r.data || []).forEach(function (c) { CT[c.user_id] = c; });
    }, function () { ON = false; CT = {}; });
  }
  function sel(el, name, label, list, val, fmt) {
    var s = el('select', { name: name });
    list.forEach(function (o) { var op = el('option', { value: String(o) }, fmt ? fmt(o) : String(o)); if (String(o) === String(val)) op.selected = true; s.append(op); });
    return el('label', {}, label, s);
  }
  function open(o) {
    css();
    var el = o.el, sb = o.sb, p = o.profile, c = CT[p.id] || {};
    var defCourse = /\/espanol\//.test(location.pathname) ? 'Espanhol' : 'Inglês';
    var start = c.start_date || new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10);
    var g = el('div', { class: 'ct-g' },
      sel(el, 'country', 'País de residência', OPT.pais, c.country || 'Portugal'),
      sel(el, 'course', 'Curso', ['Inglês', 'Espanhol'], c.course || defCourse),
      sel(el, 'plan', 'Plano', OPT.plano, c.plan || 'Fluency Club'),
      sel(el, 'currency', 'Moeda', OPT.moeda, c.currency || 'EUR'),
      sel(el, 'periodo', 'Período de pagamento', OPT.periodo.map(function (x) { return x[0]; }), c.periodo || 'mensal', function (k) { return OPT.periodo.filter(function (x) { return x[0] === k; })[0][1]; }),
      el('label', {}, 'Desconto (%)', el('input', { type: 'number', name: 'desconto', min: '0', max: '50', step: '1', value: String(c.desconto != null ? c.desconto : 0) })),
      sel(el, 'pay_method', 'Meio de pagamento', OPT.pagto, c.pay_method || (c.currency === 'BRL' ? 'Pix' : 'Wise')),
      sel(el, 'due_day', 'Vencimento', OPT.dia, c.due_day || 10, function (d) { return 'Dia ' + d; }),
      el('label', {}, 'Início das aulas', el('input', { type: 'date', name: 'start_date', value: start })));
    var msg = el('p', { class: 'ct-m', 'aria-live': 'polite' }, '');
    var ov = el('div', { class: 'ct-ov', role: 'dialog', 'aria-modal': 'true' });
    function close() { ov.remove(); }
    function val() {
      var v = {}; g.querySelectorAll('select,input').forEach(function (x) { v[x.name] = x.value; });
      v.due_day = parseInt(v.due_day, 10); v.desconto = Math.max(0, Math.min(50, parseInt(v.desconto, 10) || 0)); return v;
    }
    function say(t, cls) { msg.textContent = t; msg.className = 'ct-m' + (cls ? ' ' + cls : ''); }
    function btns(list, on) { list.forEach(function (b) { b.disabled = on; }); }
    function send(withApprove) {
      var all = [bSend, bPlain, bCancel].filter(Boolean); btns(all, true); say('Enviando…');
      var chain = Promise.resolve();
      if (withApprove && o.approve) chain = chain.then(function () { return o.approve(); });
      chain.then(function () {
        var row = Object.assign({ user_id: p.id, status: 'draft', error: null, updated_at: new Date().toISOString() }, val());
        return sb.from('contracts').upsert(row, { onConflict: 'user_id' });
      }).then(function (r) {
        if (r && r.error) throw new Error(r.error.message);
        return sb.functions.invoke('contract-send', { body: { user_id: p.id } });
      }).then(function (r) {
        var d = r && r.data, e = r && r.error;
        if (e && !d) throw new Error(e.message || 'falha ao chamar a função');
        if (d && d.ok) { say('Contrato enviado. O aluno recebe o link por e-mail.', 'ok'); setTimeout(function () { close(); o.reload(); }, 1400); return; }
        var k = d && d.error, t = ERR[k] || ('Erro: ' + (k || 'desconhecido'));
        if (k === 'missing_fields' && d.fields) t += ' (' + d.fields.join(', ') + ')';
        if (d && d.detail) t += ' ' + d.detail;
        say(t, 'bad'); btns(all, false); o.reload();
      }).catch(function (e) { say('Erro: ' + e.message, 'bad'); btns(all, false); });
    }
    var bSend = el('button', { type: 'button', onclick: function () { send(!!o.approve); } }, o.approve ? 'Aprovar e enviar contrato' : 'Enviar contrato');
    var bPlain = o.approve ? el('button', { type: 'button', class: 'ghost', onclick: function () { btns([bSend, bPlain, bCancel], true); o.approve().then(function () { close(); o.reload(); }, function () { btns([bSend, bPlain, bCancel], false); }); } }, 'Aprovar sem contrato') : null;
    var bCancel = el('button', { type: 'button', class: 'ghost', onclick: close }, 'Cancelar');
    var md = el('div', { class: 'ct-md' },
      el('h2', {}, (o.approve ? 'Aprovar ' : 'Contrato de ') + (p.name || p.email)),
      el('p', { class: 'hint' }, 'Nome e e-mail vêm do cadastro. O aluno assina e depois você assina; os e-mails saem do Autentique.'),
      g, msg, el('div', { class: 'row' }, bSend, bPlain, bCancel));
    ov.append(md); document.body.append(ov);
  }
  /* troca um contrato que ainda nao foi assinado: cancela o antigo no Autentique e envia o novo, com o texto atual */
  function replaceDlg(o) {
    css();
    var el = o.el, sb = o.sb, p = o.profile;
    var msg = el('p', { class: 'ct-m', 'aria-live': 'polite' }, '');
    var ov = el('div', { class: 'ct-ov', role: 'dialog', 'aria-modal': 'true' });
    function close() { ov.remove(); }
    function say(t, cls) { msg.textContent = t; msg.className = 'ct-m' + (cls ? ' ' + cls : ''); }
    var bOk = el('button', { type: 'button' }, 'Substituir e reenviar'), bNo = el('button', { type: 'button', class: 'ghost', onclick: close }, 'Cancelar');
    bOk.addEventListener('click', function () {
      bOk.disabled = true; bNo.disabled = true; say('Substituindo…');
      sb.functions.invoke('contract-send', { body: { user_id: p.id, replace: true } }).then(function (r) {
        var d = r && r.data, e = r && r.error;
        if (e && !d) throw new Error(e.message || 'falha ao chamar a função');
        if (d && d.ok) { say('Contrato substituído. O aluno recebe o novo link por e-mail.', 'ok'); setTimeout(function () { close(); o.reload(); }, 1400); return; }
        var k = d && d.error, t = ERR[k] || ('Erro: ' + (k || 'desconhecido'));
        if (d && d.detail) t += ' ' + d.detail;
        say(t, 'bad'); bOk.disabled = false; bNo.disabled = false; o.reload();
      }).catch(function (e) { say('Erro: ' + e.message, 'bad'); bOk.disabled = false; bNo.disabled = false; });
    });
    ov.append(el('div', { class: 'ct-md' },
      el('h2', {}, 'Substituir contrato de ' + (p.name || p.email)),
      el('p', { class: 'hint' }, 'O contrato atual, ainda sem assinatura, é cancelado no Autentique e o link antigo deixa de funcionar. O aluno recebe por e-mail um novo contrato, com o texto atualizado e os mesmos dados.'),
      msg, el('div', { class: 'row' }, bOk, bNo)));
    document.body.append(ov);
  }
  function cell(o) {
    var el = o.el, p = o.profile, c = CT[p.id], st = c ? c.status : 'none', box = el('div', { class: 'row', style: 'margin:0' });
    var chip = function (t, cls) { return el('span', { class: 'st ' + cls }, t); };
    if (st === 'signed') {
      box.append(chip('Assinado', 'approved'));
      if (c.signed_url) box.append(el('a', { class: 'btn ghost', href: c.signed_url, target: '_blank', rel: 'noopener', style: 'background:transparent;color:var(--accent)' }, 'Ver PDF'));
    } else if (st === 'sent') {
      box.append(chip('Aguardando assinatura', 'pending'));
      if (c.sign_link) box.append(el('button', { type: 'button', class: 'ghost', onclick: function (e) { var b = e.currentTarget; try { navigator.clipboard.writeText(c.sign_link); b.textContent = 'Link copiado'; } catch (x) { b.textContent = c.sign_link; } } }, 'Copiar link do aluno'));
      box.append(el('button', { type: 'button', class: 'ghost', onclick: function () { replaceDlg({ el: el, sb: o.sb, profile: p, reload: o.reload }); } }, 'Substituir contrato'));
    } else {
      box.append(chip(st === 'error' ? 'Erro no envio' : (st === 'draft' ? 'Rascunho' : 'Sem contrato'), st === 'error' ? 'blocked' : 'pending'));
      if (st === 'error' && c.error) box.firstChild.title = c.error;
      box.append(el('button', { type: 'button', class: 'ghost', onclick: function () { open({ el: el, sb: o.sb, profile: p, reload: o.reload }); } }, st === 'error' ? 'Tentar de novo' : 'Preparar contrato'));
    }
    return box;
  }
  window.ContractAdmin = { load: load, on: function () { return ON; }, open: open, cell: cell };
})();
