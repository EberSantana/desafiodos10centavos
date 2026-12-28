// Rodar: node tests/test_script.js
const fs = require("fs"), vm = require("vm"), path = require("path"), assert = require("assert");
let rows = Array.from({ length: 354 }, () => [false, ""]), deg = 0.4, props = {}, log = "";
const ctx = { Date, console: { log: s => (log = s) },
  Utilities: { getUuid: () => "11111111-2222-3333-4444-555555555555", parseDate: s => new Date(s + "T00:00:00Z"), formatDate: d => d.toISOString().slice(0, 10) },
  PropertiesService: { getScriptProperties: () => ({ setProperty: (k, v) => (props[k] = v), getProperty: k => props[k] || null }) },
  LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock() {} }) },
  ContentService: { MimeType: { JSON: 1 }, createTextOutput: t => ({ t, setMimeType() { return this; } }) },
  SpreadsheetApp: { flush() {}, openById: () => ({ getSpreadsheetTimeZone: () => "UTC", getSheetByName: n => ({ getRange: () => n === "Resumo"
    ? { getValue: () => deg, setValue: v => (deg = v) } : { getValues: () => rows.map(r => [...r]), setValues: v => (rows = v) } }) }) } };
vm.createContext(ctx); vm.runInContext(fs.readFileSync(path.join(__dirname, "../apps-script/Codigo.gs"), "utf8"), ctx);
const post = o => JSON.parse(ctx.doPost({ postData: { contents: typeof o === "string" ? o : JSON.stringify(o) } }).t);
const same = (a, b) => assert.deepStrictEqual(JSON.parse(JSON.stringify(a)), b);

same(post({ step: 40, mudancas: {} }), { erro: "chave" });               // sem chave criada, ninguém entra
ctx.criarChave(); const chave = props.CHAVE; assert(log.includes(chave));
same(post({ chave: "x", step: 40, mudancas: {} }), { erro: "chave" });
same(post("nada"), { erro: "pedido" });
for (const m of [{ 354: "2027-01-01" }, { 0: "=HYPERLINK(1)" }, [], null, { a: null }]) same(post({ chave, step: 40, mudancas: m }), { erro: "pedido" });
same(post({ chave, step: 40, mudancas: { 0: "2027-01-05", 3: "sem-data" } }), { ok: true, step: 40, done: { 0: "2027-01-05", 3: "sem-data" } });
rows[9] = [true, ""];                                                    // marcado à mão na planilha
same(post({ chave, step: 40, mudancas: { 0: null } }).done, { 3: "sem-data", 9: "sem-data" });
same(post({ chave, step: 10, mudancas: { 1: "2027-01-01" } }), { erro: "meta", step: 40 });
assert.strictEqual(rows[1][0], false);
post({ chave, step: 40, mudancas: { 3: null, 9: null } });
assert(post({ chave, step: 10, mudancas: {} }).ok); assert.strictEqual(deg, 0.1);
console.log("ok    script da planilha");
