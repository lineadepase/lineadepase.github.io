const test = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("node:crypto");

require("../data.js");
require("../core.js");
const datos = global.SCOUT_PUBLIC_DATA;

test("el catálogo de demostración contiene solo perfiles ficticios", () => {
  assert.equal(datos.catalogs.length, 1);
  assert.equal(datos.catalogs[0].players.length, 240);
  assert.equal(new Set(datos.catalogs[0].players.map((p) => p.id)).size, 240);
  assert.ok(datos.catalogs[0].players.every((p) => p.synthetic));
  assert.ok(datos.catalogs[0].players.every((p) => p.name.startsWith("Perfil ficticio ")));
});

test("el examen conserva 60 perfiles fuera del ajuste", () => {
  const ajuste = datos.catalogs[0].players.filter((_, i) => i % 4 !== 0);
  const examen = datos.catalogs[0].players.filter((_, i) => i % 4 === 0);
  assert.equal(ajuste.length, 180);
  assert.equal(examen.length, 60);
  assert.ok(ajuste.every((p) => !examen.includes(p)));
});

test("la división del ajuste y el examen conserva cada rol", () => {
  for (const role of ["Defensa", "Centrocampista", "Extremo", "Delantero"]) {
    const sameRole = datos.catalogs[0].players.filter((p) => p.position === role);
    const ajuste = sameRole.filter((p) => Number(p.id.slice(-3)) % 4 !== 1);
    const examen = sameRole.filter((p) => Number(p.id.slice(-3)) % 4 === 1);
    assert.equal(ajuste.length, 45, `${role}: perfiles de ajuste`);
    assert.equal(examen.length, 15, `${role}: perfiles de examen`);
  }
});

test("el predictor solo se aplica a los perfiles sintéticos", () => {
  const perfil = datos.catalogs[0].players[1];
  const resultado = global.SCOUT_CORE.predict(perfil, datos.model);
  assert.ok(Number.isFinite(resultado.score));
  assert.equal(
    global.SCOUT_CORE.predict({ ...perfil, synthetic: false }, datos.model),
    null,
  );
});

test("el informe reproduce las métricas y la huella del modelo", () => {
  const errores = (baseline) =>
    datos.catalogs[0].players
      .filter((_, i) => i % 4 === 0)
      .map((p) => {
        const prediccion = baseline
          ? datos.catalogs[0].players
              .filter((_, j) => j % 4 !== 0)
              .reduce((sum, train) => sum + train.metrics.passes, 0) / 180
          : datos.model.intercept +
            p.x.reduce(
              (sum, value, i) =>
                sum +
                datos.model.weights[i] * ((value - datos.model.means[i]) / datos.model.scales[i]),
              0,
            );
        return p.metrics.passes - prediccion;
      });
  const mae = (values) => values.reduce((sum, value) => sum + Math.abs(value), 0) / values.length;
  const rmse = (values) => Math.sqrt(values.reduce((sum, value) => sum + value ** 2, 0) / values.length);
  assert.equal(datos.report.test.n, 60);
  assert.ok(Number.isFinite(datos.report.test.mae));
  assert.ok(Number.isFinite(datos.report.test.rmse));
  assert.ok(Number.isFinite(datos.report.baseline.mae));
  assert.ok(Number.isFinite(datos.report.baseline.rmse));
  assert.ok(Math.abs(datos.report.test.mae - mae(errores(false))) < 1e-10);
  assert.ok(Math.abs(datos.report.baseline.mae - mae(errores(true))) < 1e-10);
  assert.ok(Math.abs(datos.report.test.rmse - rmse(errores(false))) < 1e-10);
  assert.equal(datos.report.coverage, 0.75);

  const { sha256, ...modelo } = datos.model;
  assert.equal(sha256, crypto.createHash("sha256").update(JSON.stringify(modelo)).digest("hex"));
});

test("todos los perfiles reciben una predicción finita y el examen no modifica el ajuste", () => {
  const players = datos.catalogs[0].players;
  const modeloAntes = JSON.stringify(datos.model);
  for (const profile of players) {
    const result = global.SCOUT_CORE.predict(profile, datos.model);
    assert.ok(Number.isFinite(result.score), `${profile.id}: predicción finita`);
  }
  assert.equal(JSON.stringify(datos.model), modeloAntes);
});

test("los perfiles y el modelo se generan igual en ejecuciones separadas", () => {
  const vm = require("node:vm");
  const source = require("node:fs").readFileSync(require.resolve("../data.js"), "utf8");
  const sandbox = {};
  vm.runInNewContext(source, sandbox);
  const separateData = sandbox.SCOUT_PUBLIC_DATA;
  assert.deepEqual(
    JSON.parse(JSON.stringify(separateData.catalogs[0].players)),
    datos.catalogs[0].players,
  );
  assert.deepEqual(JSON.parse(JSON.stringify(separateData.model)), datos.model);
});
