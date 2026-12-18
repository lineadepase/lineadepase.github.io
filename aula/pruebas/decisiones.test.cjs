const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const core = require("../decisiones-core.js");
const contexto = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, "../decisiones-datos.js"), "utf8"), contexto);
const datos = contexto.window.DECISIONES_DATOS;

test("el modelo agregado cubre la rejilla y las dos evaluaciones", () => {
  assert.equal(datos.amenaza.length, 48);
  assert.equal(datos.coeficientes.length, 8);
  assert.equal(datos.apoyo.length, 12);
  assert.equal(datos.apoyo.flat().reduce((a, b) => a + b, 0), datos.ajuste_pases);
  for (const m of [datos.temporal, datos.serie_a]) {
    assert.ok(m.brier < m.brier_referencia);
    assert.ok(m.auc > .5 && m.auc <= 1);
    assert.ok(m.intervalo_95[1] < 0);
  }
});

test("el cálculo combina acierto y valor y valida coordenadas", () => {
  assert.deepEqual(core.variables(10, 20, 40, 60), [10, 20, 30, 40, 40, 50, 9, 16]);
  assert.equal(core.apoyo(100, 100), 11);
  assert.equal(core.zona(100, 100), 47);
  const r = core.estimar(datos, 52, 50, 75, 20);
  assert.ok(r.probabilidad > 0 && r.probabilidad < 1);
  assert.equal(r.valor, r.probabilidad * r.destino - r.origen);
  assert.throws(() => core.estimar(datos, -1, 0, 0, 0), RangeError);
  assert.throws(() => core.estimar(datos, NaN, 0, 0, 0), RangeError);
});
