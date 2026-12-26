/** Ranking geral do Speed Chess, guardado nesta planilha (aba "Ranking"). Instruções no README. */
var ABA = 'Ranking';

function aba_() {
  var p = SpreadsheetApp.getActiveSpreadsheet();
  var a = p.getSheetByName(ABA);
  if (!a) {
    a = p.insertSheet(ABA);
    a.appendRow(['Data', 'Nome', 'Pontos', 'Acertos', 'Precisão']);
    a.setFrozenRows(1);
    a.getRange('B:B').setNumberFormat('@');
  }
  return a;
}

function topo_() {
  var melhor = {};
  aba_().getDataRange().getValues().slice(1).forEach(function (l) {
    var nome = String(l[1]).replace(/^'/, ''), k = nome.toLowerCase(), pts = Number(l[2]);
    if (!nome || !isFinite(pts)) return;
    if (!melhor[k] || pts > melhor[k].score) {
      melhor[k] = { nome: nome, score: pts, acertos: Number(l[3]), precisao: Number(l[4]), ts: new Date(l[0]).getTime() };
    }
  });
  return Object.keys(melhor).map(function (k) { return melhor[k]; })
    .sort(function (a, b) { return b.score - a.score; }).slice(0, 100);
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function doGet() { return json_({ ok: true, ranking: topo_() }); }

function doPost(e) {
  var trava = LockService.getScriptLock();
  try {
    trava.waitLock(10000);
    var d = JSON.parse(e.postData.contents);
    var nome = String(d.nome || '').replace(/\s+/g, ' ').trim().slice(0, 20);
    var pts = Number(d.score), ac = Number(d.acertos), pr = Number(d.precisao);
    var inteiros = [pts, ac, pr].every(function (n) { return isFinite(n) && Math.floor(n) === n; });
    // cada acerto vale no máximo 100 pontos; em 60 s ninguém passa de 200 acertos
    if (!nome || !inteiros || pts <= 0 || ac < 1 || ac > 200 || pts > ac * 100 || pr < 1 || pr > 100) {
      return json_({ ok: false, erro: 'dados inválidos' });
    }
    if (/^[=+\-@]/.test(nome)) nome = "'" + nome;
    aba_().appendRow([new Date(), nome, pts, ac, pr]);
    SpreadsheetApp.flush();
    return json_({ ok: true, ranking: topo_() });
  } catch (err) {
    return json_({ ok: false, erro: 'falha' });
  } finally {
    trava.releaseLock();
  }
}
