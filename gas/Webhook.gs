/* Britland - webhook do sheet-push (v6, bilingue: Ingles + Espanhol).
   Substitui o script antigo (doPost/newStudent/repararAbas). Cole como arquivo proprio no Apps Script
   (o Code.gs com o parser continua separado) e publique de novo a implantacao do app da Web.

   v6 (18/11/2026):
   - Cabecalho e rotulos em ingles OU espanhol (Lesson/Leccion, Date/Fecha, Done/Hecho, Status/Estado, ULTIMA PALABRA...).
   - A linha do cabecalho e detectada (nao e mais fixa na 9) e o rodape pode comecar com STAGE/ETAPA/STG/ETP.
   - Modelos oficiais: "Template - Ingles" e "Template - Espanhol" (copyTo). Logo em B2:C4; texto do cabecalho a partir da coluna D.
   - Status e % Attendance continuam sendo formula: copiadas do modelo; se a celula do modelo nao tiver formula, usa a formula padrao.
   - A resposta de newStudent traz "avisos" com o que nao foi encontrado no cabecalho do modelo. */

// Propriedades do script (Configuracoes do projeto): SEGREDO = o mesmo valor do script antigo. Sem ela, tudo e recusado.
const SEGREDO = PropertiesService.getScriptProperties().getProperty('SEGREDO');
const AMARELO = '#fff2cc';
/* Texto vindo de fora nunca vira formula: o que comeca com = + - @ tab ou enter e gravado como texto. */
function txt_(v) { return typeof v === 'string' && /^[=+\-@\t\r]/.test(v) ? "'" + v : v; }
const TPL_EN = 'Template - Ingl\u00eas';
const TPL_ES = 'Template - Espanhol';

/* Nomes aceitos para cada coluna (minusculas). */
const ALIAS = {
  lesson: ['lesson', 'lecci\u00f3n', 'leccion'],
  date: ['date', 'fecha'],
  para: ['paragraph', 'p\u00e1rrafo', 'parrafo'],
  last: ['last word taught', 'ultima palabra', '\u00faltima palabra', 'ultima palabra ense\u00f1ada', '\u00faltima palabra ense\u00f1ada'],
  read: ['read.', 'read', 'lect.', 'lect'],
  dict: ['dict.', 'dict'],
  lc: ['lc', 'er'],
  cont: ['contents', 'contenido', 'contenido / materia'],
  done: ['done', 'hecho'],
  status: ['status', 'estado'],
  pct: ['% attendance', '% asistencia'],
  notes: ['notes / callan method', 'notes', 'notas', 'notas / m\u00e9todo callan', 'notas / metodo callan']
};

function colLetra(n) { let s = ''; while (n > 0) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; }

/* Layout da aba: linha do cabecalho, mapa de colunas, idioma. */
function layout(sh) {
  const nCols = sh.getLastColumn(), maxR = Math.min(sh.getLastRow(), 25);
  if (!nCols || !maxR) return null;
  const vals = sh.getRange(1, 1, maxR, nCols).getValues();
  for (let r = 0; r < vals.length; r++) {
    const head = vals[r].map(h => String(h).trim().toLowerCase());
    if (head.some(h => ALIAS.cont.indexOf(h) >= 0) && head.some(h => ALIAS.lesson.indexOf(h) >= 0)) {
      const col = k => { for (let i = 0; i < head.length; i++) if (ALIAS[k].indexOf(head[i]) >= 0) return i + 1; return 0; };
      const c = {}; Object.keys(ALIAS).forEach(k => c[k] = col(k));
      return { CAB: r + 1, head: head, c: c, nCols: nCols, es: head.indexOf('contenido') >= 0 || head.indexOf('contenido / materia') >= 0 };
    }
  }
  return null;
}

const ROT = /^(stage|etapa|stg|etp)\b/i;                 // rodape "STAGE N PROGRESS" / "ETAPA N ..."

function fStatus(L, r) {
  return '=IF(' + colLetra(L.c.date) + r + '="","' + (L.es ? 'Programada' : 'Scheduled') + '","' + (L.es ? 'Completada' : 'Completed') + '")';
}
function fPct(L, r, a, b) {
  const S = colLetra(L.c.status) + r, A = colLetra(a), B = colLetra(b), cab = A + '$' + L.CAB + ':' + B + '$' + L.CAB,
        lab = L.es ? 'Alumno *' : 'Student *', ok = L.es ? 'Completada' : 'Completed';
  return '=IF(' + S + '="' + ok + '", IFERROR(COUNTIF(' + A + r + ':' + B + r + ', TRUE)/(COUNTIF(' + cab + ', "?*")-COUNTIF(' + cab + ', "' + lab + '")), 0), "")';
}
/* So grava a formula padrao se a celula nao tiver formula (o modelo oficial ja traz a dele). */
function garantirFormulas(sh, L, r, stuCols) {
  if (L.c.status && L.c.date && !sh.getRange(r, L.c.status).getFormula()) sh.getRange(r, L.c.status).setFormula(fStatus(L, r));
  if (L.c.pct && L.c.status && stuCols.length && !sh.getRange(r, L.c.pct).getFormula())
    sh.getRange(r, L.c.pct).setFormula(fPct(L, r, stuCols[0], stuCols[stuCols.length - 1]));
}
function colunasAlunos(L) { const a = []; if (L.c.done && L.c.status) for (let c = L.c.done + 1; c < L.c.status; c++) a.push(c); return a; }

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    const d = JSON.parse(e.postData.contents);
    if (!SEGREDO || d.token !== SEGREDO) return out({ok:false, error:'forbidden'});
    if (d.action === 'newStudent') return out(newStudent(d));
    const sh = SpreadsheetApp.getActive().getSheetByName(d.sheetName);
    if (!sh) return out({ok:false, error:'aba_nao_encontrada'});

    const L = layout(sh);
    if (!L || !L.c.lesson) return out({ok:false, error:'cabecalho_nao_encontrado'});
    const CAB = L.CAB, nCols = L.nCols, c = L.c;

    const lastRow = sh.getLastRow();
    const bVals = sh.getRange(CAB + 1, c.lesson, Math.max(lastRow - CAB, 1), 1).getValues();
    let row = -1;
    for (let i = 0; i < bVals.length; i++)
      if (String(bVals[i][0]).trim() !== '' && Number(bVals[i][0]) === Number(d.lesson)) { row = CAB + 1 + i; break; }
    if (row < 0) return out({ok:false, error:'licao_nao_encontrada'});

    const stuCols = colunasAlunos(L);

    // 1) nova linha (copia da linha atual, ANTES de gravar nela)
    let inserted = false;
    if (d.insert) {
      const newRow = row + 1;
      sh.insertRowAfter(row);
      sh.getRange(row, 1, 1, nCols).copyTo(sh.getRange(newRow, 1, 1, nCols));   // copia tambem as formulas de Status e %
      sh.getRange(newRow, c.lesson).setValue(Number(d.lesson) + 1);
      if (c.date) sh.getRange(newRow, c.date).clearContent();
      if (c.para) sh.getRange(newRow, c.para).clearContent();
      if (c.last) sh.getRange(newRow, c.last).clearContent();
      if (c.done) sh.getRange(newRow, c.done).setValue(false);
      stuCols.forEach(k => { const r = sh.getRange(newRow, k); r.setValue(false); r.clearNote(); r.setBackground(null); });
      garantirFormulas(sh, L, newRow, stuCols);
      if (d.readingGiven && c.read)   sh.getRange(newRow, c.read).setValue('\u2014');
      if (d.dictationGiven && c.dict) sh.getRange(newRow, c.dict).setValue('\u2014');
      // renumera as aulas seguintes (+1)
      const total = sh.getLastRow();
      if (total > newRow) {
        const rg = sh.getRange(newRow + 1, c.lesson, total - newRow, 1), v = rg.getValues();
        for (let i = 0; i < v.length; i++) if (String(v[i][0]).trim() !== '' && !isNaN(Number(v[i][0]))) v[i][0] = Number(v[i][0]) + 1;
        rg.setValues(v);
      }
      inserted = true;
    }

    // 2) grava na linha atual
    if (d.conversation) {
      [c.read, c.dict, c.lc].forEach(k => { if (k) sh.getRange(row, k).setValue('\u2014'); });
      const th = String(d.theme || '').trim();
      if (th && c.cont) {
        const cc = sh.getRange(row, c.cont), old = String(cc.getValue());
        cc.setValue(txt_((L.es ? 'Conversaci\u00f3n "' : 'Conversation "') + th + '"' + (old ? ' \u00b7 ' + old : '')));
      }
    }
    if (d.date && c.date) sh.getRange(row, c.date).setNumberFormat('dd/mm/yyyy').setValue(new Date(d.date + 'T12:00:00'));
    if (d.paragraph != null && c.para) sh.getRange(row, c.para).setNumberFormat('@').setValue(txt_(String(d.paragraph)));
    if (d.lastWord != null && c.last)  sh.getRange(row, c.last).setValue(txt_(d.lastWord));
    // leitura/ditado: numero na celula = ainda nao dado. Dado hoje -> '-'; Done so marca quando nao sobra numero na linha.
    const temNum = v => { v = String(v == null ? '' : v).trim(); return v !== '' && !/^[\u2014\u2013-]+$/.test(v); };
    // pendente de aula anterior dado hoje (resolveRead/resolveDict = numero da linha da planilha de origem)
    [['resolveRead', c.read, c.dict], ['resolveDict', c.dict, c.read]].forEach(([key, kA, kB]) => {
      const r0 = Number(d[key]);
      if (!r0 || !kA || r0 === row) return;
      sh.getRange(r0, kA).setValue('\u2014');
      if (c.done && !(kB && temNum(sh.getRange(r0, kB).getValue()))) sh.getRange(r0, c.done).setValue(true);
    });
    if (d.done && c.done) {
      const rv = c.read ? sh.getRange(row, c.read) : null, dv = c.dict ? sh.getRange(row, c.dict) : null;
      const rP = rv && temNum(rv.getValue()), dP = dv && temNum(dv.getValue());
      const rOk = !rP || !!d.readingGiven, dOk = !dP || !!d.dictationGiven;
      if (rOk && dOk) sh.getRange(row, c.done).setValue(true);
      else { if (d.readingGiven && rP) rv.setValue('\u2014'); if (d.dictationGiven && dP) dv.setValue('\u2014'); }
    }
    if (d.lessonCheck != null && c.lc) sh.getRange(row, c.lc).setValue(isNaN(Number(d.lessonCheck)) ? txt_(String(d.lessonCheck)) : Number(d.lessonCheck));
    // sugestoes da aula (Song / Video / Film / Activity): acrescenta nas notas sem apagar o que ja existe
    if (d.notes && c.notes) {
      const nc = sh.getRange(row, c.notes), old = String(nc.getValue() || '').trim();
      const novos = String(d.notes).split(' | ').map(x => x.trim()).filter(x => x && old.indexOf(x) < 0);
      if (novos.length) nc.setValue(txt_((old ? old + ' | ' : '') + novos.join(' | ')));
    }
    if (d.status && c.status) {                                  // so grava Status se a celula NAO for formula
      const sc = sh.getRange(row, c.status);
      if (!sc.getFormula()) sc.setValue(txt_(d.status));
    }

    // 3) presenca (TRUE/FALSE); atraso vira nota + fundo amarelo
    if (d.attendance) {
      for (const nome in d.attendance) {
        const alvo = nome.trim().toLowerCase();
        let k = stuCols.find(x => L.head[x - 1] === alvo);
        if (!k) {
          const fw = alvo.split(/\s+/)[0];
          const m = stuCols.filter(x => (L.head[x - 1] || '').split(/\s+/)[0] === fw);
          if (m.length === 1) k = m[0];
        }
        if (!k) continue;
        const cell = sh.getRange(row, k);
        cell.setValue(!!d.attendance[nome]);
        const min = d.late && d.late[nome];
        if (min) { cell.setNote('Atrasou ' + min + ' min'); cell.setBackground(AMARELO); }
        else if (String(cell.getNote()).indexOf('Atrasou') === 0) { cell.clearNote(); cell.setBackground(null); }
      }
    }
    SpreadsheetApp.flush();
    return out({ok:true, row:row, inserted:inserted, notes: !!(d.notes && c.notes)});
  } catch (err) {
    return out({ok:false, error:String(err)});
  } finally {
    try { lock.releaseLock(); } catch (_) {}
  }
}

function out(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}


// ---------- cria a aba de um aluno novo copiando o modelo oficial ----------
// d: {action:'newStudent', tabName, template ('Template - Ingles' | 'Template - Espanhol'), firstName, vip, start:'YYYY-MM-DDTHH:mm' (Brasilia),
//     fee:'120  / 10th of every month', stage, lessonsText:'Lessons 45 to 63' | 'Lecciones 1 a 16', plan:[{c, read, dict, lc, notes}]}
function newStudent(d) {
  const ss = SpreadsheetApp.getActive(), avisos = [];
  if (!d.tabName || !d.plan || !d.plan.length) return {ok:false, error:'dados_incompletos'};
  if (ss.getSheetByName(d.tabName)) return {ok:false, error:'ja_existe'};
  const tpl = ss.getSheetByName(d.template || TPL_EN);
  if (!tpl) return {ok:false, error:'modelo_nao_encontrado'};
  const sh = tpl.copyTo(ss);
  sh.setName(d.tabName);
  const L = layout(sh);
  if (!L || !L.c.lesson || !L.c.cont) { ss.deleteSheet(sh); return {ok:false, error:'cabecalho_nao_encontrado'}; }
  const CAB = L.CAB, nCols = L.nCols, c = L.c;

  // linhas de aulas = da linha CAB+1 ate a linha antes do rodape (STAGE / ETAPA / STG / ETP na coluna Lesson)
  const colB = sh.getRange(CAB + 1, c.lesson, Math.max(sh.getLastRow() - CAB, 1), 1).getValues().map(r => String(r[0]).trim());
  let foot = colB.findIndex(v => ROT.test(v));
  foot = foot < 0 ? sh.getLastRow() + 1 : CAB + 1 + foot;      // primeira linha do rodape
  const have = foot - (CAB + 1), need = d.plan.length;
  if (need > have) {
    sh.insertRowsAfter(CAB + 1, need - have);
    const src = sh.getRange(CAB + 1, 1, 1, nCols), dst = sh.getRange(CAB + 2, 1, need - have, nCols);
    src.copyTo(dst, SpreadsheetApp.CopyPasteType.PASTE_FORMAT, false);
    src.copyTo(dst, SpreadsheetApp.CopyPasteType.PASTE_DATA_VALIDATION, false);
    [c.status, c.pct].forEach(k => { if (k) sh.getRange(CAB + 1, k).copyTo(sh.getRange(CAB + 2, k, need - have, 1), SpreadsheetApp.CopyPasteType.PASTE_FORMULA, false); });
  } else if (need < have) {
    sh.deleteRows(CAB + 1 + need, have - need);
  }
  const stuCols = colunasAlunos(L);
  const first = String(d.firstName || '').trim();
  const mine = stuCols.length ? stuCols[0] : 0;                 // 1 coluna de aluno = o aluno novo
  // o cabecalho do aluno pode ser formula (nome vem da tabela lateral): so escreve texto se NAO for formula
  if (mine && first && !(Array.isArray(d.students) && d.students.length) && !sh.getRange(CAB, mine).getFormula()) sh.getRange(CAB, mine).setValue(txt_(first));
  for (let i = 0; i < need; i++) {
    const r = CAB + 1 + i, p = d.plan[i];
    sh.getRange(r, c.lesson).setValue(i + 1);
    if (c.date) sh.getRange(r, c.date).clearContent();
    sh.getRange(r, c.cont).setValue(txt_(p.c || ''));
    if (c.para) sh.getRange(r, c.para).clearContent();
    if (c.last) sh.getRange(r, c.last).clearContent();
    if (c.read) sh.getRange(r, c.read).setValue(txt_(p.read || '\u2014'));
    if (c.dict) sh.getRange(r, c.dict).setValue(txt_(p.dict || '\u2014'));
    if (c.lc)   sh.getRange(r, c.lc).setValue(p.lc == null ? '\u2014' : txt_(p.lc));
    if (c.done) sh.getRange(r, c.done).setValue(false);
    stuCols.forEach(k => { const g = sh.getRange(r, k); g.setValue(false); g.clearNote(); g.setBackground(null); });
    garantirFormulas(sh, L, r, stuCols);
    if (c.notes) sh.getRange(r, c.notes).setValue(txt_(p.notes || ''));
  }
  // cabecalho (linhas acima da tabela): titulo, inicio, horario, mensalidade, progresso
  const top = sh.getRange(1, 1, CAB - 1, nCols).getValues();
  const put = (re, fn, nome) => {
    for (let r = 0; r < top.length; r++) for (let k = 0; k < top[r].length; k++)
      if (typeof top[r][k] === 'string' && re.test(top[r][k])) { sh.getRange(r + 1, k + 1).setValue(txt_(fn(top[r][k]))); return true; }
    avisos.push('n\u00e3o achei: ' + nome); return false;
  };
  put(/\((Lessons?|Lecci[o\u00f3]n(es)?) \d+ (to|a) \d+\)/i, () => d.tabName + (d.lessonsText ? ' (' + d.lessonsText + ')' : ''), 't\u00edtulo (Lessons/Lecciones N a M)');
  if (d.start) { const m = String(d.start).match(/^(\d{4})-(\d{2})-(\d{2})/); if (m) put(/^(Start Date|Fecha de inicio|Inicio):/i, s => s.replace(/:.*$/, ': ' + m[3] + '/' + m[2] + '/' + m[1]), 'Start Date'); }
  put(/^(Schedule|Horario):/i, s => s.replace(/:.*$/, ': ' + (L.es ? 'Flexible' : 'Flexible')), 'Schedule');
  if (d.fee) put(/^(Fee|Mensualidad|Cuota):/i, s => s.replace(/:.*$/, ': ' + d.fee), 'Fee');
  put(/^(STAGE|ETAPA|ETP|STG)\s*\d+\s*(PROGRESS|PROGRESO)$|^PROGRESO\s*(ETAPA|ETP)\s*\d+$/i, s => s.replace(/\d+/, String(d.stage)), 'STAGE N PROGRESS');
  // tabela de presenca lateral: aluno novo na 1 linha
  const hdrRow = (() => { for (let r = 0; r < top.length; r++) for (let k = 0; k < top[r].length; k++) if (/^(student|alumno)$/i.test(String(top[r][k]).trim())) return [r + 1, k + 1]; return null; })();
  // turma: d.students = ['Renato','Renata',...] preenche a tabela lateral (1 por linha) e o cabecalho de cada coluna de aluno
  const gente = Array.isArray(d.students) && d.students.length ? d.students.map(x => String(x || '').trim()).filter(Boolean) : null;
  if (hdrRow && gente) {
    gente.forEach((n, i) => {
      sh.getRange(hdrRow[0] + 1 + i, hdrRow[1]).setValue(txt_(n));
      sh.getRange(hdrRow[0] + 1 + i, hdrRow[1] + 1).setValue(String(d.groupLabel || 'Group'));
      const k = stuCols[i];
      if (k && !sh.getRange(CAB, k).getFormula()) sh.getRange(CAB, k).setValue(txt_(n));
    });
  } else if (hdrRow && first) {
    sh.getRange(hdrRow[0] + 1, hdrRow[1]).setValue(txt_(first));
    sh.getRange(hdrRow[0] + 1, hdrRow[1] + 1).setValue(d.vip ? 'VIP' : 'Individual');
  } else if (!hdrRow) avisos.push('n\u00e3o achei: tabela lateral Student/Alumno');
  SpreadsheetApp.flush();
  return {ok:true, gid:sh.getSheetId(), name:d.tabName, rows:need, avisos:avisos};
}


// ---------- conserta abas JA existentes (rode UMA vez, no editor: repararAbas) ----------
// Reescreve Status e % Attendance como formula em todas as aulas, so onde a celula nao tem formula.
function repararAbas() {
  const ss = SpreadsheetApp.getActive(), rel = [];
  ss.getSheets().forEach(sh => {
    const L = layout(sh);
    if (!L || !L.c.lesson || !L.c.date || !L.c.done || !L.c.status || !L.c.pct) { rel.push(sh.getName() + ': pulada'); return; }
    const stu = colunasAlunos(L);
    if (!stu.length) { rel.push(sh.getName() + ': sem colunas de alunos'); return; }
    const vals = sh.getRange(L.CAB + 1, L.c.lesson, Math.max(sh.getLastRow() - L.CAB, 1), 1).getValues();
    let n = 0;
    for (let i = 0; i < vals.length; i++) {
      const v = String(vals[i][0]).trim();
      if (ROT.test(v)) break;
      if (v === '' || isNaN(Number(v))) continue;
      const r = L.CAB + 1 + i;
      if (!sh.getRange(r, L.c.status).getFormula()) sh.getRange(r, L.c.status).setFormula(fStatus(L, r));
      if (!sh.getRange(r, L.c.pct).getFormula()) sh.getRange(r, L.c.pct).setFormula(fPct(L, r, stu[0], stu[stu.length - 1]));
      n++;
    }
    rel.push(sh.getName() + ': ' + n + ' aulas');
  });
  SpreadsheetApp.flush();
  Logger.log(rel.join('\n'));
}
