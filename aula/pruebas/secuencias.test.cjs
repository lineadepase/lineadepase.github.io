const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
test("secuencias agregadas y escenarios de coste", () => {
  const leer = (nombre) => {
    const c = { window: {} };
    vm.runInNewContext(fs.readFileSync(path.join(__dirname, "..", nombre), "utf8"), c);
    return c.window;
  };
  const datos = leer("secuencias-datos.js").SECUENCIAS_PASES;
  assert.equal(Object.keys(datos.ligas).length, 5);
  for (const r of Object.values(datos.ligas)) {
    assert.ok(r.estabilidad.mejora <= r.estabilidad.partidos);
    assert.ok(r.estabilidad.intervalo[1] < 0);
  }
  assert.equal(leer("sensibilidad-datos.js").SENSIBILIDAD_PASES.costes.length, 4);
  assert.equal(fs.readFileSync(path.join(__dirname, "../informe-secuencias.pdf")).subarray(0, 4).toString(), "%PDF");
});
