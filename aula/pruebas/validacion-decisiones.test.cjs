const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

test("la validación conserva muestras, grupos y límites", () => {
  const contexto = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, "../validacion-decisiones-datos.js"), "utf8"), contexto);
  for (const [liga, n] of [["laliga", 108368], ["serie_a", 337317]]) {
    const d = contexto.window.VALIDACION_DECISIONES[liga];
    assert.equal(d.total.pases, n);
    assert.equal(d.distancias.reduce((s, x) => s + x.pases, 0), n);
    assert.equal(d.probabilidades.reduce((s, x) => s + x.pases, 0), n);
    assert.equal(d.parejas.length, 12);
    assert.ok(d.parejas.flat().every((x) => x === null || x.pases >= 50));
    assert.equal(d.equipos.length, 20);
  }
});
