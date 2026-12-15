const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

test("la amenaza publica valores agregados y pruebas separadas", () => {
  const contexto = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, "../amenaza-datos.js"), "utf8"), contexto);
  const datos = contexto.window.AMENAZA_DATOS;
  assert.equal(datos.valores.length, datos.rejilla.x * datos.rejilla.y);
  assert.ok(datos.valores.every((v) => v >= 0 && v <= 1));
  assert.equal(datos.evaluacion_temporal.partidos, 128);
  assert.equal(datos.evaluacion_italia.partidos, 380);
  for (const p of datos.perfiles) {
    assert.ok(p.minutos >= 450 && p.validos >= 50 && p.validos <= p.pases);
    assert.ok(p.intervalo_95[0] <= p.intervalo_95[1]);
    assert.ok(Number.isFinite(p.amenaza_90));
  }
});
