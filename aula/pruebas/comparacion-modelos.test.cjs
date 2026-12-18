const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const core = require("../decisiones-core.js");
test("los árboles exportados y las cinco ligas tienen resultados válidos", () => {
  const c = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, "../comparacion-modelos-datos.js"), "utf8"), c);
  const d = c.window.COMPARACION_MODELOS;
  assert.equal(Object.keys(d.resultados).length, 5);
  assert.equal(d.motor.arboles.length, 100);
  const p = core.impulso(d.motor, core.variables(52, 50, 75, 20));
  assert.ok(p > 0 && p < 1);
  for (const r of Object.values(d.resultados)) {
    assert.ok(r.modelos.impulso_calibrado.brier < r.modelos.logistica.brier);
    assert.ok(r.comparacion[2] < 0);
  }
});
