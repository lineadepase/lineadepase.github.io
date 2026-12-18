const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
test("estilos y ventanas contienen agregados coherentes", () => {
  const c = {window:{}};
  for (const f of ["estilos-datos.js", "ventanas-datos.js"]) {
    vm.runInNewContext(fs.readFileSync(path.join(__dirname, "..", f), "utf8"), c);
  }
  assert.equal(Object.keys(c.window.ESTILOS_PASES.ligas).length, 5);
  for (const r of Object.values(c.window.ESTILOS_PASES.ligas)) {
    assert.ok(r.recuperaciones.retornos <= r.recuperaciones.perdidas);
    assert.ok(r.ventanas["5"].pares <= r.ventanas["20"].pares);
    assert.equal(r.patrones.length, 3);
  }
  const v = Object.values(c.window.VENTANAS_PASES.ventanas);
  assert.ok(v.every(x => x.examen_comun === v[0].examen_comun));
});
