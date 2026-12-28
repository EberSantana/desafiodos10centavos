/**
 * Desafio dos 10 Centavos: liga o site à planilha.
 * Uso pessoal: só quem tem a chave lê ou grava. Uma planilha guarda uma cartela.
 *
 * 1. Execute criarChave() uma vez e copie a chave do registro de execução.
 * 2. Implante como App da Web (executar como "Eu", acesso "Qualquer pessoa").
 * 3. No site, em "Ligar à minha planilha", cole a URL e a chave.
 */
const PLANILHA_ID = 'COLE_AQUI_O_ID_DA_PLANILHA';
const TOTAL = 354;
const DEGRAUS = [5, 10, 20, 40]; // centavos
const SEM_DATA = 'sem-data';

/** Cria uma chave nova e mostra no registro. Executar de novo invalida a anterior. */
function criarChave() {
  const chave = Utilities.getUuid() + Utilities.getUuid().slice(0, 8);
  PropertiesService.getScriptProperties().setProperty('CHAVE', chave);
  console.log('Sua chave (guarde como uma senha): ' + chave);
}

function doGet() {
  return responder_({ ok: true, mensagem: 'Serviço ativo. Use o site para sincronizar.' });
}

function doPost(e) {
  let pedido;
  try { pedido = JSON.parse(e.postData.contents); } catch (erro) { return responder_({ erro: 'pedido' }); }
  const chave = PropertiesService.getScriptProperties().getProperty('CHAVE');
  if (!chave || !pedido || pedido.chave !== chave) return responder_({ erro: 'chave' });
  if (!DEGRAUS.includes(pedido.step) || !mudancasValidas_(pedido.mudancas)) return responder_({ erro: 'pedido' });

  const trava = LockService.getScriptLock();
  if (!trava.tryLock(15000)) return responder_({ erro: 'ocupado' });
  try { return responder_(sincronizar_(pedido.step, pedido.mudancas)); }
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

function responder_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
