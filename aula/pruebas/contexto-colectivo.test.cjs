const test = require("node:test");
const assert = require("node:assert/strict");
global.window = {};
require("../contexto-colectivo-datos.js");

test("los agregados de contexto son coherentes", () => {
  const ligas = window.CONTEXTO_COLECTIVO.ligas;
  assert.equal(Object.keys(ligas).length, 5);
  for (const r of Object.values(ligas)) {
    assert.ok(r.partidos >= 300);
    assert.equal(r.estados.length, 6);
    assert.ok(r.estados.every(e => e.pases >= 100 && e.acierto >= 0 && e.acierto <= 1));
    assert.ok(r.con_tiro <= r.recuperaciones && r.recuperaciones > 0);
    assert.ok(Math.abs(r.proporcion_tiro - r.con_tiro / r.recuperaciones) <= 0.00005);
    assert.ok(r.estabilidad.equipos >= 18 && Math.abs(r.estabilidad.rho) <= 1);
  }
});
