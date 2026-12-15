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
    assert.deepEqual(Object.keys(p).sort(), ["acierto", "ajustada", "avances_90", "diferencia", "equipos",
      "intervalo", "minutos", "nombre", "pases", "partidos", "rol"].sort());
  }
});
