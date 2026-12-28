// Rodar: node tests/test_script.js
const fs = require("fs"), vm = require("vm"), path = require("path"), assert = require("assert");
let rows = Array.from({ length: 354 }, () => [false, ""]), deg = 0.4, travas = 0;
const ctx = { Date, 
  Utilities: { parseDate: s => new Date(s + "T00:00:00Z"), formatDate: d => d.toISOString().slice(0, 10) },
  LockService: { getScriptLock: () => ({ waitLock: () => travas++, releaseLock: () => travas-- }) },
  SpreadsheetApp: { flush() {}, openById: () => ({ getSpreadsheetTimeZone: () => "UTC", getSheetByName: n => ({ getRange: () => n === "Resumo"
    ? { getValue: () => deg, setValue: v => (deg = v) } : { getValues: () => rows.map(r => [...r]), setValues: v => (rows = v) } }) }) } };
vm.createContext(ctx); vm.runInContext(fs.readFileSync(path.join(__dirname, "../apps-script/Codigo.gs"), "utf8"), ctx);
const post = (step, m) => JSON.parse(JSON.stringify(ctx.sincronizar(step, m)));
const same = assert.deepStrictEqual;
for (const m of [{ 354: "2027-01-01" }, { 0: "=HYPERLINK(1)" }, [], null, { a: null }]) same(post(40, m), { erro: "pedido" });
same(post(30, {}), { erro: "pedido" });
same(post(40, { 0: "2027-01-05", 3: "sem-data" }), { ok: true, step: 40, done: { 0: "2027-01-05", 3: "sem-data" } });
rows[9] = [true, ""];                                                    // marcado à mão na planilha
same(post(40, { 0: null }).done, { 3: "sem-data", 9: "sem-data" });
same(post(10, { 1: "2027-01-01" }), { erro: "meta", step: 40 });
assert.strictEqual(rows[1][0], false);
post(40, { 3: null, 9: null });
assert(post(10, {}).ok); assert.strictEqual(deg, 0.1); assert.strictEqual(travas, 0);
console.log("ok    script da planilha");
