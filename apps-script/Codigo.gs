/**
 * Desafio dos 10 Centavos: cartela particular ligada à planilha.
 * A página é servida por este script e grava direto na planilha.
 *
 * Implante como App da Web: executar como "Eu", acesso "Somente eu".
 * Não abra o acesso a outras pessoas: quem entrar lê e altera a sua cartela.
 */
const PLANILHA_ID = 'COLE_AQUI_O_ID_DA_PLANILHA';
const TOTAL = 354;
const DEGRAUS = [5, 10, 20, 40]; // centavos
const SEM_DATA = 'sem-data';

function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('Desafio dos 10 Centavos')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

/** Chamada pela página com google.script.run. Aplica as mudanças e devolve a cartela inteira. */
function sincronizar(step, mudancas) {
  if (!DEGRAUS.includes(step) || !mudancasValidas_(mudancas)) return { erro: 'pedido' };
  const trava = LockService.getScriptLock();
  trava.waitLock(15000);
  try { return sincronizar_(step, mudancas); }
  finally { trava.releaseLock(); }
}

/** mudancas: { "0": "2027-01-05", "7": "sem-data", "9": null }. O índice começa em 0; null desmarca. */
function mudancasValidas_(m) {
  if (!m || typeof m !== 'object' || Array.isArray(m)) return false;
  return Object.keys(m).every(k => /^\d{1,3}$/.test(k) && Number(k) < TOTAL &&
    (m[k] === null || m[k] === SEM_DATA || /^\d{4}-\d\d-\d\d$/.test(m[k])));
}

function sincronizar_(step, mudancas) {
  const ss = SpreadsheetApp.openById(PLANILHA_ID);
  const fuso = ss.getSpreadsheetTimeZone();
  const degrau = ss.getSheetByName('Resumo').getRange('B6');
  const faixa = ss.getSheetByName('Cartela').getRange(2, 4, TOTAL, 2); // Guardado, Data
  const linhas = faixa.getValues();
  const atual = Math.round(Number(degrau.getValue()) * 100);

  // Metas diferentes não se misturam: só troca a da planilha se ela estiver sem marcações.
  if (atual !== step) {
    if (linhas.some(l => l[0] === true)) return { erro: 'meta', step: atual };
    degrau.setValue(step / 100);
  }
  const chaves = Object.keys(mudancas);
  chaves.forEach(k => {
    const d = mudancas[k];
    linhas[k] = [d !== null, d === null || d === SEM_DATA ? '' : Utilities.parseDate(d, fuso, 'yyyy-MM-dd')];
  });
  if (chaves.length) { faixa.setValues(linhas); SpreadsheetApp.flush(); }

  const done = {};
  linhas.forEach((l, i) => {
    if (l[0] === true) done[i] = l[1] instanceof Date ? Utilities.formatDate(l[1], fuso, 'yyyy-MM-dd') : SEM_DATA;
  });
  return { ok: true, step: step, done: done };
}
