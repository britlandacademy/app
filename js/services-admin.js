/* Britland: Estatísticas > Serviços (Supabase e Cloudflare). Roscas com o uso de cada limite; tocar abre o detalhe.
   Dados: função svc-stats; histórico: tabela svc_snaps (uma medição por dia). */
(function () {
  'use strict';
  var X = null, D = null, H = [], OPEN = null, BUSY = false, FAIL = '', BOX = null;
  var GB = 1e9, MB = 1e6, LIM = { files: GB, db: 500 * MB, r2: 10 * GB, read: 1e7, write: 1e6, req: 1e5 };
  var CSS = '.svc{--v1:#c9a13b;--v2:#1f3a68;--v3:#2e7d4a;--v4:#b3562c;--v5:#7a5c9e;--v0:#e4dfd2}' +
    ':root:not([data-theme="light"]) .svc{--v1:#e4c06a;--v2:#7fa6e0;--v3:#6cc08b;--v4:#e08a5c;--v5:#b79bd8;--v0:#34425c}' +
    '.svc-st{display:flex;gap:14px;align-items:center;padding:14px 16px;border-radius:14px;margin:0 0 12px}.svc-st b{display:block;font-size:1.08rem}.svc-st span{font-size:.92rem}' +
    '.svc svg{flex:none}.svc-g{display:grid;grid-template-columns:repeat(auto-fit,minmax(138px,1fr));gap:12px;margin:0 0 12px}' +
    '.svc .svc-c{display:block;text-align:center;padding:14px 8px;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:14px;font-weight:400;min-width:0}' +
    '.svc .svc-c[aria-expanded="true"]{border-color:var(--accent);box-shadow:inset 0 0 0 1px var(--accent)}.svc-c svg{display:block;margin:0 auto 8px;max-width:100%}.svc-c b{display:block}.svc-c small{display:block;color:var(--muted)}' +
    '.svc-f{display:flex;gap:18px;align-items:center;justify-content:center;flex-wrap:wrap}.svc-l{flex:1 1 220px;min-width:0}.svc-l div{display:flex;align-items:center;gap:9px;padding:5px 0;font-size:.92rem}.svc-l i{width:14px;height:14px;border-radius:4px;flex:none}.svc-l span{flex:1;min-width:0;overflow-wrap:anywhere}.svc-l b{white-space:nowrap}' +
    '.svc-w{position:relative;min-width:0}.svc-w .svc-c{width:100%;height:100%}.svc-w .svc-q{position:absolute;top:2px;right:2px}.svc .svc-q{display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;min-height:0;padding:0;border:0;border-radius:50%;background:transparent;color:var(--muted);flex:none;cursor:pointer}.svc .svc-q:hover{color:var(--accent);background:var(--chip)}.svc-l .svc-q{width:34px;height:34px;margin:-6px -4px -6px -2px}.svc-n{display:flex;align-items:center;gap:2px;justify-content:space-between}.svc-hd{display:flex;align-items:center;justify-content:space-between;gap:8px}.svc-m p{margin:10px 0 16px;line-height:1.55;white-space:pre-line}' +
    '.svc details{margin:8px 0;background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:12px 14px}.svc summary{display:flex;align-items:center;gap:12px;cursor:pointer;list-style:none}.svc summary::-webkit-details-marker{display:none}.svc summary>div{flex:1;min-width:0}.svc summary b{display:block}.svc summary small{color:var(--muted)}.svc summary .ch{transition:transform .2s}.svc details[open] summary .ch{transform:rotate(180deg)}html.fx-off .svc summary .ch{transition:none}' +
    '.svc dl{display:grid;grid-template-columns:150px 1fr;gap:6px 12px;margin:12px 0 4px;font-size:.93rem}.svc dt{font-weight:700;color:var(--muted);text-transform:uppercase;font-size:.75rem;letter-spacing:.05em;padding-top:2px}.svc dd{margin:0;align-self:center}@media(max-width:560px){.svc dl{grid-template-columns:1fr;gap:2px}.svc dt{margin-top:8px}}';
  CSS += '.svc-bk td:last-child{text-align:right;width:1%}.svc-bk button{border-radius:99px;display:inline-flex;align-items:center;justify-content:center;gap:8px;white-space:nowrap}@media(max-width:560px){.svc .svc-bk button{width:44px;height:44px;padding:0}.svc-bk button span{display:none}}';
  var IC = { alert: 'M12 4l9 16H3zM12 10v4M12 17v.5', ok: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM8 12l3 3 5-6', shield: 'M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z', clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2', audio: 'M4 10v4M8 7v10M12 4v16M16 8v8M20 10v4', down: 'M12 4v11M7 11l5 5 5-5M5 20h14', ch: 'M6 9l6 6 6-6', q: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM9.3 9.4a2.8 2.8 0 0 1 5.4 1c0 1.9-2.7 2.3-2.7 3.9M12 17.2v.2' };
  function svg(html, vb, w, h, lab) { var d = document.createElement('div'); d.innerHTML = '<svg viewBox="' + vb + '" width="' + w + '" height="' + h + '" ' + (lab ? 'role="img" aria-label="' + lab + '"' : 'aria-hidden="true"') + '>' + html + '</svg>'; return d.firstChild; }
  function ico(k, s, c) { var v = svg('<path d="' + IC[k] + '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>', '0 0 24 24', s || 22, s || 22); if (c) v.setAttribute('class', c); return v; }
  function size(b) { b = +b || 0; if (b >= GB) return (b / GB).toFixed(1).replace('.', ',') + ' GB'; if (b >= MB) return Math.round(b / MB) + ' MB'; return b ? Math.max(1, Math.round(b / 1e3)) + ' KB' : '0 MB'; }
  function num(n) { return (+n || 0).toLocaleString('pt-BR'); }
  function pc(v, t) { return t ? 100 * v / t : 0; }
  function ptxt(p) { return p > 0 && p < 1 ? '<1%' : Math.floor(p) + '%'; }
  function lvl(p) { return p >= 90 ? 'bad' : p >= 70 ? 'wt' : 'ok'; }
  function badge(t, c) { return X.el('span', { style: 'display:inline-block;white-space:nowrap;padding:2px 9px;border-radius:99px;font-size:.8rem;font-weight:700;background:var(--' + (c === 'ok' ? 'ok-bg' : c === 'bad' ? 'bad-bg' : 'warn-bg') + ');color:var(--' + (c === 'ok' ? 'ok' : c === 'bad' ? 'bad' : 'warn') + ')' }, t); }
  function note(t) { return X.el('p', { class: 'hint' }, t); }
  /* ---------- "?" : explicação em linguagem simples ---------- */
  function ask(title, text) {
    var el = X.el, back = document.activeElement, ov = el('div', { class: 'ovl svc-m', role: 'dialog', 'aria-modal': 'true', 'aria-label': title }), ok = el('button', { type: 'button', style: 'border-radius:99px', onclick: close }, 'Entendi');
    function close() { ov.remove(); document.removeEventListener('keydown', key); if (back && back.focus) back.focus(); }
    function key(e) { if (e.key === 'Escape') close(); else if (e.key === 'Tab') { e.preventDefault(); ok.focus(); } }
    ov.append(el('div', { class: 'dlg' }, el('h3', {}, title), el('p', {}, text), ok)); ov.addEventListener('click', function (e) { if (e.target === ov) close(); }); document.addEventListener('keydown', key); document.body.append(ov); ok.focus();
  }
  function qb(title, text) { return text ? X.el('button', { type: 'button', class: 'svc-q', 'aria-label': 'O que é: ' + title, title: 'O que é isto?', onclick: function (e) { e.preventDefault(); e.stopPropagation(); ask(title, text); } }, ico('q', 20)) : null; }
  var HP = {
    files: 'É o "HD" do seu app no Supabase. Guarda os arquivos: áudios das lições, vozes dos simulados, livros em PDF e fotos dos alunos.\n\nO plano grátis dá 1 GB. Se encher, o app não consegue guardar arquivos novos.',
    en: 'É a "planilha gigante" do app de inglês. Guarda textos, não arquivos: alunos, notas, aulas, pagamentos e o conteúdo das lições.\n\nO limite é de 500 MB. Se encher, o app pode parar de salvar o progresso dos alunos.',
    es: 'É a mesma coisa que o banco de inglês, mas do app de espanhol. Os dois são separados, e cada um tem seus próprios 500 MB.',
    con: 'Cada vez que o app ou uma tarefa automática conversa com o banco, ocupa uma "linha telefônica". Este número mostra quantas linhas estão ocupadas agora.\n\nÉ normal subir e descer ao longo do dia.',
    r2: 'O Cloudflare é outro "HD" na internet, separado do Supabase. É dele que os alunos ouvem os áudios das lições e as vozes do Game Mode.\n\nO plano grátis dá 10 GB, dez vezes mais que o espaço de arquivos do Supabase.',
    backup: 'É uma cópia de segurança dos dados do app: alunos, notas, pagamentos e lições. Serve para recuperar tudo se algo for apagado ou se perder.\n\nO app faz uma cópia por dia, às 4h20, e guarda no Cloudflare, fora do Supabase: os últimos 14 dias, 8 semanas e 12 meses. As senhas dos alunos não entram.\n\nSe um dia a cópia falhar, você recebe um aviso no celular.',
    jobs: 'São os "funcionários invisíveis" do app: trabalhos que o sistema faz sozinho, na hora marcada, sem ninguém clicar. Exemplos: lembrar o aluno da aula, gerar as mensalidades e copiar áudios.\n\n"OK" quer dizer que a tarefa começou sem erro nos últimos 7 dias. Abra a linha e toque no ? de cada tarefa para saber o que ela faz.',
    audio: 'Mostra se os áudios das lições já foram copiados do Supabase para o Cloudflare, de onde os alunos ouvem.\n\n"Todos copiados" quer dizer que está tudo certo. Se houver algum a copiar, o app toca a cópia do Supabase enquanto isso.',
    calls: 'Várias tarefas "telefonam" para outra parte do sistema e esperam a resposta. Chamada lenta é a que demorou mais do que o tempo de espera; com erro é a que recebeu uma recusa ou falha.\n\nAlgumas lentas por dia são normais.',
    hist: 'Mostra como o uso mudou dia a dia. Se a linha sobe, o espaço está enchendo. A linha vermelha tracejada (90%) é o ponto em que convém agir.',
    free: 'É o espaço que ainda sobra antes de chegar ao limite do plano grátis.',
    read: 'Cada vez que um arquivo do Cloudflare é aberto, como um aluno ouvindo um áudio, conta uma leitura. São 10 milhões grátis por mês.',
    write: 'Cada arquivo novo enviado ao Cloudflare, ou cada vez que o app pede a lista de arquivos, conta aqui. É 1 milhão grátis por mês.',
    req: 'Quantas vezes o app pediu algo aos programas da escola no Cloudflare, desde as 21h de ontem (o dia do Cloudflare vira nesse horário). São 100 mil grátis por dia.',
    err: 'Quantos desses pedidos falharam dentro do Cloudflare hoje. O normal é zero ou bem poucos.'
  };
  var LH = { 'Áudios das lições': 'Os áudios das lições e dos ditados. No Supabase fica uma cópia de reserva; os alunos ouvem a do Cloudflare.', 'Vozes dos simulados': 'As vozes usadas nas provas simuladas.', 'Livros do professor': 'Os livros em PDF que você enviou para usar nas aulas.', 'Fotos, Pix e amostras de voz': 'As fotos de perfil dos alunos, as imagens de QR Code do Pix e os testes de voz.', 'Vozes do Game Mode': 'A voz de cada palavra e de cada frase do Game Mode. São muitos arquivos, mas bem pequenos.',
    'Cópias de segurança': 'As cópias diárias do banco e dos arquivos que só existem no Supabase.',
    'Lixeira': 'O que você apagou ou trocou no gerenciador de arquivos. Fica 30 dias e depois sai sozinho.',
    'Histórico das tarefas automáticas': 'O "diário" das tarefas automáticas: a que horas cada uma rodou e se deu certo. O que tem mais de 7 dias é apagado sozinho.', 'Conteúdo das lições': 'Os textos e exercícios das lições.', 'Gramática do Game Mode': 'As perguntas de gramática que aparecem no Game Mode.', 'Exercícios de gramática': 'As perguntas da seção de Gramática.', 'Lista de arquivos': 'O "índice" dos arquivos: nome, tamanho e data de cada um. Os arquivos em si ficam em Arquivos.', 'Tentativas dos alunos': 'Cada exercício feito por um aluno, com a nota.', 'Respostas das chamadas automáticas': 'As últimas respostas recebidas pelas tarefas automáticas. Esvazia sozinho.', 'Avisos do professor': 'Os avisos que o app gerou para você.', 'Outras tabelas e sistema': 'Todo o resto: alunos, aulas, pagamentos e o que o próprio Supabase precisa para funcionar.', 'Livre': HP.free };
  function lhelp(n) { var k = n.replace(/ \([\d.]+\)$/, ''); return LH[k] || (/^Cópia antiga/.test(k) ? 'Uma cópia de segurança antiga, guardada dentro do próprio banco.' : 'Uma das tabelas (listas de dados) que o app usa.'); }
  var JH = {
    'svc-backup-weekly': 'Todo dia às 4h20, guarda no Cloudflare uma cópia do banco e dos arquivos novos.', 'cron-watch': 'De hora em hora, confere se alguma tarefa falhou e avisa você no celular.', 'accent-drive': 'Grava aos poucos as frases com os sotaques Cockney e do Texas.',
    'acessos-weekly': 'Toda segunda às 9h, a IA lê as visitas ao site e manda a você um e-mail com orientações.', 'asaas-keepalive': 'A cada 15 dias, faz uma consulta simples ao Asaas para a chave de acesso não ser desativada por falta de uso. Não mexe em dinheiro.', 'audio-daily-report': 'Todo dia às 8h, manda a você um e-mail com os áudios gerados nas últimas 24 horas e avisa se a fila parou.', 'audio-sync-r2': 'A cada 10 minutos, copia para o Cloudflare os áudios novos ou regravados no Supabase.', 'autopay-daily': 'Uma vez por dia, cobra no cartão a mensalidade dos alunos que autorizaram o débito automático.', 'commit-notices-daily': 'Avisa o aluno, 30 dias antes, que o compromisso de 6 ou 12 meses está terminando.', 'cron-history-cleanup': 'Todo dia às 3h45, apaga o histórico das tarefas com mais de 7 dias, para o banco não encher.', 'fidelity-revert-daily': 'Confere quem terminou a fidelidade de 6 ou 12 meses, para a assinatura voltar ao preço de tabela. Em modo de teste, só anota o que faria.', 'fx-update': 'Todo dia, atualiza a cotação do euro e das outras moedas, usada nos preços internacionais e no Ambassador.', 'gen-monthly-charges': 'No dia 1 de cada mês, cria as mensalidades dos alunos ativos. Como roda uma vez por mês, é normal aparecer sem data.', 'keepalive-espanol': 'Uma vez por dia, faz uma visita rápida ao banco de espanhol, porque o plano grátis desliga projetos parados por uma semana.', 'notif-deliver': 'A cada 5 minutos, entrega os avisos que já chegaram na hora marcada.', 'notify-student-events': 'A cada 10 minutos, envia ao celular dos alunos os avisos programados.', 'notify-teacher-gen': 'De hora em hora, entre 9h e 19h, vê se há algo para avisar a você, como um aluno parado há dias.', 'notify-unclosed-class': 'A cada 10 minutos, procura aulas que já terminaram e você ainda não fechou, para lembrar você.', 'offer-2027-close': 'Roda uma única vez, em 1º de janeiro de 2027: encerra a oferta e aplica o reajuste de quem não respondeu. Até lá, é normal aparecer sem data.', 'pay-claims-overdue': 'Nos dias úteis, avisa você quando um pagamento informado pelo aluno espera confirmação há mais de 2 dias úteis.', 'pay-mail-hourly': 'Durante o dia, envia o e-mail da mensalidade 5 dias antes do vencimento e o recibo depois do pagamento.', 'pay-mail-late-hourly': 'Durante o dia, envia os e-mails sobre mensalidades em atraso.', 'placement-autoadjust-daily': 'Uma vez por dia, confere se o nível dado pelo teste combina com o desempenho dos alunos novos.', 'placement-remind': 'Duas vezes por dia, lembra você de quem fez o teste de nivelamento há mais de 2 dias e ainda não foi chamado.', 'price-steps-daily': 'Uma vez por dia, aplica os reajustes de 2027 que têm data marcada e avisa você.', 'reading-drive': 'A cada 3 minutos, pede à IA os áudios dos textos de leitura que faltam. Quando a fila acaba, ela se desliga sozinha.', 'ref-release': 'Uma vez por dia, libera o crédito de quem indicou um aluno, depois que o indicado paga a segunda mensalidade.', 'send-reminders-hourly': 'De hora em hora, envia os lembretes ao celular dos alunos.', 'svc-stats-daily': 'Todo dia às 6h20, guarda os números desta tela para montar os gráficos de evolução.', 'teacher-events-minutely': 'A cada minuto, envia ao seu celular os avisos do painel e as mensagens avulsas.', 'tts-drive': 'A cada 2 minutos, pede à IA as vozes dos simulados que faltam.', 'weekly-tips-saturday': 'Aos sábados, prepara as dicas da semana de cada aluno.'
  };
  function pie(sl, px, mid, lab) {
    var t = sl.reduce(function (a, x) { return a + x[0]; }, 0) || 1, a = -Math.PI / 2, o = '', live = sl.filter(function (x) { return x[0] > 0; });
    live.forEach(function (x) {
      if (live.length === 1) { o += '<circle cx="50" cy="50" r="48" fill="' + x[1] + '"/>'; return; }
      var d = 2 * Math.PI * x[0] / t, e = a + d, f = function (n) { return n.toFixed(2); };
      o += '<path d="M50 50L' + f(50 + 48 * Math.cos(a)) + ' ' + f(50 + 48 * Math.sin(a)) + 'A48 48 0 ' + (d > Math.PI ? 1 : 0) + ' 1 ' + f(50 + 48 * Math.cos(e)) + ' ' + f(50 + 48 * Math.sin(e)) + 'Z" fill="' + x[1] + '" stroke="var(--card)" stroke-width="1.2" stroke-linejoin="round"/>'; a = e;
    });
    if (mid) o += '<circle cx="50" cy="50" r="33" fill="var(--card)"/><text x="50" y="54" text-anchor="middle" font-size="18" font-weight="700" fill="var(--ink)">' + mid.replace('<', '&lt;') + '</text><text x="50" y="66" text-anchor="middle" font-size="8.5" fill="var(--muted)">usado</text>';
    return svg(o, '0 0 100 100', px, px, lab);
  }
  function pieLeg(rows, px, lab) { var el = X.el; return el('div', { class: 'svc-f' }, pie(rows.map(function (r) { return [r[1], r[2]]; }), px, '', lab), el('div', { class: 'svc-l' }, rows.map(function (r) { return el('div', {}, el('i', { style: 'background:' + r[2] }), el('span', {}, r[0]), el('b', {}, r[3]), qb(r[0], lhelp(r[0]))); }))); }
  function el0b(t, h) { return X.el('span', { class: 'svc-n' }, X.el('span', {}, t), qb(t, h)); }
  function el0(t, h) { return X.el('div', { class: 'svc-hd', style: 'margin-top:14px' }, X.el('b', {}, t), qb(t, h)); }
  function history(get, lim) {
    var p = H.map(function (h) { var v = get(h.data || {}); return v === null || v === undefined ? null : [h.day, Math.min(100, pc(v, lim))]; }).filter(Boolean);
    if (p.length < 3) return note('O gráfico de evolução aparece aqui depois de 3 dias de medição.');
    var t0 = new Date(p[0][0]).getTime(), t1 = new Date(p[p.length - 1][0]).getTime(), x = function (d) { return 34 + (new Date(d).getTime() - t0) / (t1 - t0) * 280; }, y = function (v) { return 96 - v * .84; }, o = '';
    [0, 50, 100].forEach(function (v) { o += '<line x1="34" x2="314" y1="' + y(v) + '" y2="' + y(v) + '" stroke="var(--line)"/><text x="29" y="' + (y(v) + 3.5) + '" text-anchor="end" font-size="10" fill="var(--muted)">' + v + '%</text>'; });
    o += '<line x1="34" x2="314" y1="' + y(90) + '" y2="' + y(90) + '" stroke="var(--bad)" stroke-dasharray="4 3"/><polyline fill="none" stroke="var(--v1)" stroke-width="2.2" stroke-linejoin="round" points="' + p.map(function (q) { return x(q[0]).toFixed(1) + ',' + y(q[1]).toFixed(1); }).join(' ') + '"/>';
    var dm = function (d) { return d.slice(8) + '/' + d.slice(5, 7); };
    o += '<text x="34" y="114" font-size="10" fill="var(--muted)">' + dm(p[0][0]) + '</text><text x="314" y="114" text-anchor="end" font-size="10" fill="var(--muted)">' + dm(p[p.length - 1][0]) + '</text>';
    var v = svg(o, '0 0 320 118', '100%', 'auto', 'Evolução do uso'); v.style.maxWidth = '620px'; v.style.display = 'block'; v.style.margin = '12px auto 0';
    var days = (t1 - t0) / 864e5, g = (p[p.length - 1][1] - p[0][1]) / days, left = g > .01 ? (100 - p[p.length - 1][1]) / g : 0;
    return [el0('Evolução', HP.hist), v, note('A linha vermelha marca 90%. ' + (days >= 7 && left && left < 730 ? 'Neste ritmo, o limite chega em cerca de ' + (left > 60 ? Math.round(left / 30) + ' meses.' : Math.round(left) + ' dias.') : 'Sem risco de encher no ritmo atual.'))];
  }
  function dl(rows) { var el = X.el, d = el('dl', {}); rows.forEach(function (r) { d.append(el('dt', {}, r[0]), el('dd', {}, r[1])); }); return d; }
  function sumB(b) { return (b || []).reduce(function (a, x) { return a + (+x.b || 0); }, 0); }
  var BK = { 'audio': 'Áudios das lições', 'simulado-voice': 'Vozes dos simulados', 'teacher-books': 'Livros do professor' }, COL = ['var(--v1)', 'var(--v2)', 'var(--v3)', 'var(--v4)', 'var(--v5)'];
  var TB = { 'cron.job_run_details': 'Histórico das tarefas automáticas', 'public.content': 'Conteúdo das lições', 'public.grammar_game_questions': 'Gramática do Game Mode', 'public.grammar_questions': 'Exercícios de gramática', 'storage.objects': 'Lista de arquivos', 'public.attempts': 'Tentativas dos alunos', 'net._http_response': 'Respostas das chamadas automáticas', 'public.teacher_events': 'Avisos do professor' };
  function tname(n) { return TB[n] || (/^bkp_|backup/.test(n) ? 'Cópia antiga: ' : '') + n.replace(/^(public|bkp_\d+)\./, ''); }
  function dbDetail(o, key) {
    var rows = (o.tables || []).slice(0, 4).map(function (t, i) { return [tname(t.n), +t.b, COL[i], size(t.b)]; }), used = rows.reduce(function (a, r) { return a + r[1]; }, 0);
    rows.push(['Outras tabelas e sistema', Math.max(0, o.db - used), COL[4], size(Math.max(0, o.db - used))], ['Livre', Math.max(0, LIM.db - o.db), 'var(--v0)', size(Math.max(0, LIM.db - o.db))]);
    return [pieLeg(rows, 200, 'O que ocupa o banco'), history(function (d) { return d[key] && d[key].db; }, LIM.db), note('O histórico das tarefas com mais de 7 dias é apagado sozinho todo dia.')];
  }
  function rings() {
    var en = D.en, es = D.es, r2 = D.r2, cf = D.cf, out = [];
    if (en) {
      var all = (en.buckets || []).concat(es && es.buckets || []), tot = sumB(all);
      out.push({ k: 'files', t: 'Arquivos', u: tot, l: LIM.files, s: size(tot) + ' de 1 GB', c: 'var(--v1)', h: 'O que ocupa espaço no Supabase', d: function () {
        var rows = [], rest = 0; all.forEach(function (b) { if (BK[b.id] && +b.b && rows.length < 4) rows.push([BK[b.id], +b.b, COL[rows.length], size(b.b)]); else rest += +b.b || 0; });
        if (rest) rows.push(['Fotos, Pix e amostras de voz', rest, COL[rows.length], size(rest)]);
        rows.push(['Livre', Math.max(0, GB - tot), 'var(--v0)', size(Math.max(0, GB - tot))]);
        var au = sumB(all.filter(function (b) { return b.id === 'audio'; })), ok = r2 && r2.pending === 0;
        return [pieLeg(rows, 220, 'O que ocupa espaço no Supabase'), X.files ? X.el('button', { type: 'button', class: 'ghost', style: 'border-radius:99px;margin:12px 0 4px', onclick: X.files }, 'Abrir o gerenciador de arquivos') : null, ok && au ? note('Os áudios das lições já estão todos no Cloudflare. Sem essa reserva, o uso cairia de ' + ptxt(pc(tot, GB)) + ' para ' + ptxt(pc(tot - au, GB)) + '.') : null, history(function (x) { return x.en ? sumB((x.en.buckets || []).concat(x.es && x.es.buckets || [])) : null; }, GB)];
      } });
      out.push({ k: 'en', t: 'Banco inglês', u: en.db, l: LIM.db, s: size(en.db) + ' de 500 MB', c: 'var(--v2)', h: 'O que ocupa o banco de inglês', d: function () { return dbDetail(en, 'en'); } });
    }
    if (es) out.push({ k: 'es', t: 'Banco espanhol', u: es.db, l: LIM.db, s: size(es.db) + ' de 500 MB', c: 'var(--v2)', h: 'O que ocupa o banco de espanhol', d: function () { return dbDetail(es, 'es'); } });
    if (en) out.push({ k: 'con', t: 'Conexões', u: en.conns, l: en.max_conns, s: en.conns + ' de ' + en.max_conns, c: 'var(--v2)', h: 'Conexões abertas no banco de inglês', d: function () { return dl([['O que significa', 'Quantas portas do banco estão em uso agora. O próprio Supabase ocupa boa parte delas.'], ['O que o aluno vê', 'Nada, até perto do limite. Se encher, as telas demoram ou não carregam.'], ['O que fazer', 'Só agir se ficar acima de 90% por muito tempo; nesse caso, me avise.']]); } });
    if (r2 && r2.sized) { var tr = r2.trash || { n: 0, b: 0 }, bk = r2.backup || { n: 0, b: 0 }, b = r2.lessons.b + r2.game.b + tr.b + bk.b;
      out.push({ k: 'r2', t: 'Cloudflare', u: b, l: LIM.r2, s: size(b) + ' de 10 GB', c: 'var(--v3)', h: 'O que ocupa espaço no Cloudflare', d: function () {
        return [pieLeg([['Áudios das lições (' + num(r2.lessons.n) + ')', r2.lessons.b, COL[0], size(r2.lessons.b)], ['Vozes do Game Mode (' + num(r2.game.n) + ')', r2.game.b, COL[1], size(r2.game.b)]].concat(bk.n ? [['Cópias de segurança (' + num(bk.n) + ')', bk.b, COL[3], size(bk.b)]] : [], tr.n ? [['Lixeira (' + num(tr.n) + ')', tr.b, COL[2], size(tr.b)]] : [], [['Livre', Math.max(0, LIM.r2 - b), 'var(--v0)', size(Math.max(0, LIM.r2 - b))]]), 200, 'O que ocupa espaço no Cloudflare'),
          r2.game_at === null ? note('As vozes do Game Mode estão sendo contadas agora. Toque em Atualizar daqui a uns minutos.') : null,
          note('As figuras da Gramática ficam em outra pasta do Cloudflare e não entram nesta conta.'),
          cf && !cf.error ? dl([[el0b('Leituras no mês', HP.read), num(cf.read) + ' de 10 milhões (' + ptxt(pc(cf.read, LIM.read)) + ')'], [el0b('Envios no mês', HP.write), num(cf.write) + ' de 1 milhão (' + ptxt(pc(cf.write, LIM.write)) + ')'], [el0b('Acessos hoje', HP.req), num(cf.req) + ' de 100 mil (' + ptxt(pc(cf.req, LIM.req)) + ')'], [el0b('Erros hoje', HP.err), num(cf.err)]])
            : note(cf && cf.error ? 'O Cloudflare recusou a consulta de acessos: ' + cf.error : 'Leituras, acessos e erros aparecem aqui quando a chave de leitura do Cloudflare for configurada.'),
          history(function (x) { return x.r2 && x.r2.sized ? x.r2.lessons.b + x.r2.game.b + (x.r2.trash ? x.r2.trash.b : 0) + (x.r2.backup ? x.r2.backup.b : 0) : null; }, LIM.r2)];
      } }); }
    return out;
  }
  var JN = { 'acessos-weekly': 'Relatório de acessos', 'asaas-keepalive': 'Conexão com o Asaas', 'audio-daily-report': 'Relatório de áudios', 'audio-sync-r2': 'Cópia dos áudios para o Cloudflare', 'autopay-daily': 'Cobrança automática', 'commit-notices-daily': 'Aviso de fim do compromisso', 'cron-history-cleanup': 'Limpeza do histórico', 'fidelity-revert-daily': 'Revisão da fidelidade', 'fx-update': 'Cotação das moedas', 'gen-monthly-charges': 'Geração das mensalidades', 'keepalive-espanol': 'Manter o espanhol ativo', 'notif-deliver': 'Entrega das notificações', 'notify-student-events': 'Avisos aos alunos', 'notify-teacher-gen': 'Avisos ao professor', 'notify-unclosed-class': 'Aviso de aula não fechada', 'offer-2027-close': 'Fim da oferta 2027', 'pay-claims-overdue': 'Pagamentos a confirmar', 'pay-mail-hourly': 'E-mails de pagamento', 'pay-mail-late-hourly': 'E-mails de atraso', 'placement-autoadjust-daily': 'Ajuste do nivelamento', 'placement-remind': 'Lembrete do nivelamento', 'price-steps-daily': 'Reajustes de 2027', 'reading-drive': 'Geração dos áudios de leitura', 'ref-release': 'Créditos de indicação', 'send-reminders-hourly': 'Lembretes de aula', 'svc-stats-daily': 'Medição dos serviços', 'svc-backup-weekly': 'Cópia de segurança diária', 'cron-watch': 'Vigia de falhas', 'accent-drive': 'Vozes Cockney e Texas', 'teacher-events-minutely': 'Envio dos avisos ao professor', 'tts-drive': 'Geração de vozes', 'weekly-tips-saturday': 'Dicas da semana' };
  function acc(i, t, s, b, kids, h) { var el = X.el, d = el('details', {}); d.append(el('summary', {}, ico(i, 24), el('div', {}, el('b', {}, t), el('small', {}, s)), b, qb(t, h), ico('ch', 18, 'ch'))); [].concat(kids).forEach(function (k) { if (k) d.append(k); }); return d; }
  function when(ts) { return ts ? new Date(ts).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '—'; }
  function jobsOf() { return [['en', 'inglês'], ['es', 'espanhol']].reduce(function (a, p) { return a.concat(((D[p[0]] || {}).jobs || []).map(function (j) { return { j: j, w: p[1] }; })); }, []); }
  /* ---------- backup: lista das copias guardadas, com download conferido ---------- */
  function bday(ts) { var d = new Date(ts), t = d.toLocaleDateString('pt-BR') === new Date().toLocaleDateString('pt-BR'); return (t ? 'hoje' : d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })) + ', às ' + d.getHours() + 'h' + ('0' + d.getMinutes()).slice(-2); }
  function mb(b) { return (b / MB).toFixed(1).replace('.', ',') + ' MB'; }
  function backup(bi, late) {
    var el = X.el, box = el('div', {}), msg = el('p', { class: 'hint', role: 'status', style: 'min-height:1.4em;margin:8px 0 0' }), loaded = false, all = false, C = [];
    function save(c, b) {
      b.disabled = true; msg.textContent = 'Baixando a cópia de ' + bday(c.at) + '…';
      X.sb.functions.invoke('svc-backup', { body: { action: 'download', id: c.id } }).then(function (r) {
        if (r.error || !(r.data instanceof Blob)) throw new Error(r.data && r.data.error || 'o servidor não respondeu');
        return r.data.arrayBuffer();
      }).then(function (a) {
        return crypto.subtle.digest('SHA-256', a).then(function (h) {
          var x = Array.from(new Uint8Array(h)).map(function (n) { return ('0' + n.toString(16)).slice(-2); }).join('');
          if (x !== c.sha256) throw new Error('o arquivo chegou incompleto');
          var u = URL.createObjectURL(new Blob([a], { type: 'application/gzip' })), l = el('a', { href: u, download: 'britland-backup-' + new Date(c.at).toLocaleDateString('sv-SE') + '.json.gz' });
          document.body.append(l); l.click(); l.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 5000);
          msg.textContent = 'Cópia de ' + bday(c.at) + ' baixada e conferida: ' + num(c.rows) + ' registros.';
        });
      }).catch(function (e) { msg.textContent = 'Não consegui baixar: ' + e.message + '. Tente de novo.'; }).then(function () { b.disabled = false; });
    }
    function table() {
      box.textContent = '';
      var L = all ? C : C.slice(0, 7);
      box.append(el('div', { class: 'tw' }, el('table', { class: 'svc-bk' }, el('thead', {}, el('tr', {}, el('th', { scope: 'col' }, 'Cópia'), el('th', { scope: 'col' }, 'Registros'), el('th', { scope: 'col' }, 'Tamanho'), el('th', { scope: 'col', 'aria-label': 'Baixar' }))),
        el('tbody', {}, L.map(function (c) { var t = bday(c.at), b = el('button', { type: 'button', class: 'ghost', 'aria-label': 'Baixar a cópia de ' + t, onclick: function () { save(c, b); } }, ico('down', 18), el('span', {}, 'Baixar')); return el('tr', {}, el('td', {}, t.charAt(0).toUpperCase() + t.slice(1)), el('td', {}, num(c.rows)), el('td', {}, mb(c.bytes)), el('td', {}, b)); })))));
      if (C.length > L.length) box.append(el('button', { type: 'button', class: 'ghost', style: 'border-radius:99px;margin:10px 0 0', onclick: function () { all = true; table(); } }, 'Mostrar todas (' + C.length + ')'));
    }
    function open() {
      if (loaded) return; loaded = true; box.textContent = ''; box.append(note('Carregando as cópias…'));
      X.sb.functions.invoke('svc-backup', { body: { action: 'list' } }).then(function (r) { if (r.error || !r.data || !r.data.copies) throw 0; C = r.data.copies; if (C.length) table(); else { box.textContent = ''; box.append(note('Ainda não há cópias.')); } })
        .catch(function () { loaded = false; box.textContent = ''; box.append(note('Não consegui carregar a lista.'), el('button', { type: 'button', class: 'ghost', style: 'border-radius:99px', onclick: open }, 'Tentar de novo')); });
    }
    var d = acc('shield', 'Backup', bi ? 'Último ' + (bday(bi.at).indexOf('hoje') ? 'em ' : '') + bday(bi.at) : 'Nenhum encontrado', badge(late ? 'Atrasado' : 'Em dia', late ? 'bad' : 'ok'),
      [note('Fica no Cloudflare, fora do Supabase. As senhas dos alunos não entram na cópia.'), box, msg, note('O arquivo tem dados pessoais e pagamentos dos alunos. Guarde só no seu computador e não envie por WhatsApp nem por e-mail.')], HP.backup);
    d.addEventListener('toggle', function () { if (d.open) open(); });
    return d;
  }
  function lines() {
    var el = X.el, en = D.en || {}, r2 = D.r2, out = [];
    var bi = en.backup_info || (en.backup ? { at: en.backup + 'T12:00:00Z' } : null), bh = bi ? (Date.now() - new Date(bi.at).getTime()) / 36e5 : null, bd = bh === null ? null : Math.floor(bh / 24), late = bh === null || bh > 36;
    out.push(backup(bi, late));
    var J = jobsOf(), f = J.filter(function (x) { return +x.j.f7 > 0; }), act = J.filter(function (x) { return x.j.a; }), off = J.length - act.length, ca = en.calls || {};
    J.sort(function (a, b) { return b.j.f7 - a.j.f7 || (JN[a.j.n] || a.j.n).localeCompare(JN[b.j.n] || b.j.n); });
    var tb = el('tbody', {}, J.map(function (x) { return el('tr', {}, el('td', {}, el('div', { class: 'svc-n' }, el('span', {}, JN[x.j.n] || x.j.n), qb(JN[x.j.n] || x.j.n, JH[x.j.n] || 'Uma tarefa automática do app.'))), el('td', {}, x.w), el('td', {}, when(x.j.l)), el('td', {}, +x.j.f7 ? badge(x.j.f7 + ' falha(s)', 'bad') : !x.j.a ? badge('Desligada', 'wt') : badge('OK', 'ok'))); }));
    out.push(acc('clock', 'Tarefas automáticas', act.length + ' ativas · ' + (f.length ? f.length + ' com falha em 7 dias' : 'nenhuma falha em 7 dias'), badge(f.length ? 'Ver falhas' : 'OK', f.length ? 'bad' : 'ok'),
      [ca.n ? el0('Chamadas', HP.calls) : null, ca.n ? note('Nas últimas horas, ' + num(ca.slow) + ' de ' + num(ca.n) + ' chamadas passaram do tempo de espera e ' + num(ca.err) + ' voltaram com erro. Uma chamada lenta pode ter terminado mesmo assim.') : null, off ? note(off + ' tarefa(s) desligada(s).') : null,
        el('div', { class: 'tw' }, el('table', {}, el('thead', {}, el('tr', {}, ['Tarefa', 'App', 'Última vez (7 dias)', 'Situação'].map(function (h) { return el('th', { scope: 'col' }, h); }))), tb))], HP.jobs));
    if (r2) { var p = r2.pending;
      out.push(acc('audio', 'Áudios das lições', num(r2.lessons.n) + ' no Cloudflare · ' + (p === null ? 'cópia não conferida' : p ? p + ' a copiar' : 'todos copiados'), badge(p ? 'Copiando' : p === 0 ? 'OK' : 'Sem dados', p === 0 ? 'ok' : 'wt'),
        dl([['O que significa', 'O app toca os áudios do Cloudflare. O Supabase guarda uma cópia de reserva.'], ['O que fazer', p ? 'Esperar: a cópia roda sozinha a cada 10 minutos. Se o número não baixar em uma hora, me avise.' : 'Nada.']]), HP.audio)); }
    return { late: late, bd: bd, fail: f.length, nodes: out };
  }
  function status(R, L) {
    var el = X.el, w = [], bad = false;
    R.forEach(function (r) { var p = pc(r.u, r.l); if (p >= 70) { w.push(r.t + ' em ' + ptxt(p) + ' do limite'); if (p >= 90) bad = true; } });
    if (L.late) w.push(L.bd === null ? 'nenhum backup encontrado' : 'último backup há ' + L.bd + ' dias'); if (L.fail) { w.push(L.fail + ' tarefa(s) com falha'); bad = true; }
    if (!D.en) w.push('sem resposta do banco de inglês'); if (!D.es) w.push('sem resposta do banco de espanhol'); if (!D.r2) w.push('sem resposta do Cloudflare');
    var c = !w.length ? 'ok' : bad ? 'bad' : 'warn', s = w.join(' · ');
    return el('div', { class: 'svc-st', role: 'status', style: 'background:var(--' + c + '-bg);color:var(--' + c + ')' }, ico(w.length ? 'alert' : 'ok', 28), el('div', {}, el('b', {}, w.length ? 'Atenção em ' + w.length + (w.length > 1 ? ' pontos' : ' ponto') : 'Tudo certo'), el('span', {}, w.length ? s.charAt(0).toUpperCase() + s.slice(1) + '.' : 'Nenhum limite perto do fim e nenhuma tarefa com falha.')));
  }
  function draw() {
    if (!BOX || !BOX.isConnected) return; var el = X.el; BOX.textContent = '';
    if (!D) { BOX.append(note(FAIL || 'Consultando o Supabase e o Cloudflare…')); if (FAIL) BOX.append(el('button', { type: 'button', class: 'ghost', style: 'border-radius:99px', onclick: function () { load(); } }, 'Tentar de novo')); return; }
    var R = rings(), L = lines(), det = el('div', { id: 'svcDet' });
    function show() {
      det.textContent = ''; var r = R.find(function (x) { return x.k === OPEN; }); grid.querySelectorAll('.svc-c').forEach(function (b) { b.setAttribute('aria-expanded', String(b.dataset.k === OPEN)); }); if (!r) return;
      var c = el('div', { class: 'card', style: 'margin:0 0 12px' }, el('h2', {}, r.h)); (function add(k) { if (Array.isArray(k)) k.forEach(add); else if (k) c.append(k); })(r.d()); det.append(c);
    }
    var grid = el('div', { class: 'svc-g' }, R.map(function (r) {
      var p = pc(r.u, r.l), b = el('button', { type: 'button', class: 'svc-c', 'aria-controls': 'svcDet', 'aria-expanded': 'false', onclick: function () { OPEN = OPEN === r.k ? null : r.k; show(); } }, pie([[Math.min(r.u, r.l), lvl(p) === 'bad' ? 'var(--bad)' : r.c], [Math.max(0, r.l - r.u), 'var(--v0)']], 124, ptxt(p), r.t + ': ' + Math.floor(p) + '% usado'), el('b', {}, r.t), el('small', {}, r.s));
      b.dataset.k = r.k; return el('div', { class: 'svc-w' }, b, qb(r.t, HP[r.k]));
    }));
    BOX.append(status(R, L), grid, det); show(); L.nodes.forEach(function (n) { BOX.append(n); });
    var a = el('a', { href: 'https://supabase.com/dashboard/org/_/usage', target: '_blank', rel: 'noopener' }, 'Abrir o uso no Supabase'), p = note('Medido em ' + when(D.at) + '. O tráfego do mês (limite de 5 GB) só aparece no site do Supabase. '); p.append(a); BOX.append(p);
  }
  function load() {
    if (BUSY) return; BUSY = true; FAIL = ''; D = null; draw();
    Promise.all([X.sb.functions.invoke('svc-stats', { body: {} }), X.sb.from('svc_snaps').select('day,data').order('day', { ascending: false }).limit(90)]).then(function (r) {
      BUSY = false; if (r[0].error || !r[0].data || r[0].data.error) { FAIL = 'Não consegui consultar os serviços agora.'; draw(); return; }
      D = r[0].data; H = (r[1].data || []).reverse(); draw();
    }, function () { BUSY = false; FAIL = 'Não consegui consultar os serviços agora.'; draw(); });
  }
  function css() { if (!document.getElementById('svcCss')) { var s = document.createElement('style'); s.id = 'svcCss'; s.textContent = CSS; document.head.append(s); } }
  window.ServicesTab = {
    ui: function (ctx) { X = X || ctx; css(); return { qb: qb, ico: ico, size: size, svg: function (d, s, c) { var v = svg('<path d="' + d + '" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>', '0 0 24 24', s, s); if (c) v.setAttribute('class', c); return v; } }; },
    view: function (ctx) { X = ctx; css(); BOX = X.el('div', { class: 'svc' }); setTimeout(function () { if (D) draw(); else if (BUSY) draw(); else load(); }, 0); return [BOX]; },
    refresh: function () { D = null; }
  };
})();
