const test = require("node:test");
const assert = require("node:assert/strict");
global.window = {};
require("../ajuste-rival-datos.js");

test("el ajuste y los retornos conservan muestras y métricas válidas", () => {
  const ligas = Object.values(window.AJUSTE_RIVAL.ligas);
  assert.equal(ligas.length, 5);
  for (const r of ligas) {
    assert.ok(r.partidos_ajuste > 0 && r.partidos_prueba > 0);
    assert.equal(r.filas_prueba, 2 * r.partidos_prueba);
    assert.ok(r.rmse_sin_rival > 0 && r.rmse_con_rival > 0);
    assert.ok(r.intervalo_95[0] <= r.intervalo_95[1]);
    assert.ok(r.amenaza_retorno.con_zona <= r.amenaza_retorno.retornos);
    assert.ok(r.amenaza_retorno.valor_medio >= 0);
  }
});
