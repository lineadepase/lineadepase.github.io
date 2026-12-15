const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const root = path.resolve(__dirname, "..");

test("los perfiles publicados son agregados históricos coherentes", () => {
  const contexto = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(root, "perfiles-pase-datos.js"), "utf8"), contexto);
  const datos = contexto.window.PERFILES_PASE;
  assert.equal(datos.temporada, "LaLiga 2017/18");
  assert.equal(datos.resumen.partidos, 380);
  assert.equal(datos.perfiles.length, 344);
  for (const p of datos.perfiles) {
    assert.ok(["GK", "DF", "MD", "FW"].includes(p.rol));
    assert.ok(p.minutos >= datos.min_minutos && p.pases >= datos.min_pases);
    assert.ok(p.acierto >= 0 && p.acierto <= 100 && p.avances_90 >= 0);
    assert.ok(p.intervalo.length === 2 && p.intervalo[0] <= p.intervalo[1]);
    assert.ok(p.equipos.length > 0);
    assert.ok(p.zonas.length === 3 && Math.abs(p.zonas.reduce((a, b) => a + b, 0) - 100) < 0.02);
    assert.ok(Number.isFinite(p.ajustada_contexto) && p.intervalo_contexto[0] <= p.intervalo_contexto[1]);
    assert.deepEqual(Object.keys(p).sort(), ["acierto", "ajustada", "ajustada_contexto", "avances_90", "diferencia", "equipos",
      "intervalo", "intervalo_contexto", "minutos", "nombre", "pases", "pases_90", "partidos", "rol", "zonas"].sort());
  }
});

test("el comparador mantiene la demarcación y excluye la referencia", () => {
  const { distancias } = require("../comparador-perfiles-core.js");
  const perfiles = [{ nombre: "A", rol: "MD", ajustada_contexto: 1, avances_90: 2, pases_90: 50, zonas: [20, 50, 30] },
    { nombre: "B", rol: "MD", ajustada_contexto: 2, avances_90: 3, pases_90: 50, zonas: [20, 50, 30] },
    { nombre: "C", rol: "DF", ajustada_contexto: 1, avances_90: 2, pases_90: 50, zonas: [20, 50, 30] }];
  const resultado = distancias(perfiles, perfiles[0]);
  assert.equal(resultado.length, 1);
  assert.equal(resultado[0].perfil.nombre, "B");
  assert.ok(Number.isFinite(resultado[0].distancia));
});
