const test = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");

require("../data.js");
require("../core.js");
const datos = global.SCOUT_PUBLIC_DATA;
const config = fs.readFileSync(path.join(__dirname, "..", "site-config.js"), "utf8");
const version = config.match(/version:\s*"([^"]+)"/)?.[1];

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
  assert.equal(datos.report.diagnostics.modeloMasCerca, 34);
  assert.equal(datos.report.diagnostics.referenciaMasCerca, 26);
  assert.equal(datos.report.diagnostics.empate, 0);
  assert.ok(Math.abs(datos.report.diagnostics.reduccionMaeRelativa - 0.3236871009820146) < 1e-12);
  assert.equal(datos.report.diagnostics.porRol.Defensa.n, 15);
  assert.equal(datos.report.diagnostics.porRol.Defensa.modeloMasCerca, 9);
  assert.ok(datos.report.diagnostics.porRol.Defensa.errorMedioConSigno < 0);
  assert.ok(datos.report.diagnostics.porRol.Delantero.errorMedioConSigno > 0);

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

test("la ficha técnica descargable coincide con el modelo y se puede regenerar", () => {
  const root = path.resolve(__dirname, "..");
  const fichaPath = path.join(root, "ficha-modelo.json");
  const original = fs.readFileSync(fichaPath, "utf8");
  execFileSync(process.execPath, [path.join(__dirname, "generar-ficha-modelo.cjs")]);
  const regenerated = fs.readFileSync(fichaPath, "utf8");
  assert.equal(regenerated, original, "la ficha debe generarse de forma determinista");

  const ficha = JSON.parse(original);
  assert.equal(ficha.version, version);
  assert.equal(ficha.datos.tipo, "sintéticos e inventados");
  assert.equal(ficha.datos.perfiles, 240);
  assert.equal(ficha.metodo.perfilesAjuste, 180);
  assert.equal(ficha.metodo.perfilesExamen, datos.report.test.n);
  assert.equal(ficha.metodo.huellaModeloSha256, datos.model.sha256);
  assert.equal(ficha.metodo.variables.length, datos.model.features.length);
  assert.equal(ficha.resultados.examen.modelo.mae, datos.report.test.mae);
  assert.equal(ficha.resultados.examen.referencia.mae, datos.report.baseline.mae);
  assert.deepEqual(ficha.resultados.examen.diagnosticos, datos.report.diagnostics);
  assert.equal(ficha.resultados.bandaDescriptiva.casosDentro, 45);
  assert.equal(ficha.ejemploPasoAPaso.perfil, "perfil-005");
  assert.equal(ficha.ejemploPasoAPaso.conjunto, "examen reservado; no se usó para ajustar el modelo");
  assert.deepEqual(ficha.ejemploPasoAPaso.entradas, {
    [datos.model.features[0]]: 87,
    [datos.model.features[1]]: 8,
    [datos.model.features[2]]: 2,
    [datos.model.features[3]]: 1,
  });
  assert.equal(Number(ficha.ejemploPasoAPaso.estimacion.toFixed(2)), 71.31);
  assert.equal(ficha.ejemploPasoAPaso.valorRegistrado, 68);
  assert.equal(Number(ficha.ejemploPasoAPaso.errorAbsoluto.toFixed(2)), 3.31);
  assert.equal(ficha.ejemploPasoAPaso.aportes.length, 4);
  assert.equal(ficha.ejemploPasoAPaso.aportes.reduce((total, aporte) => total + aporte.pasesPor90, ficha.ejemploPasoAPaso.puntoPartida).toFixed(2), "71.31");
  assert.equal(ficha.exploracionInteractiva.perfilBase, "perfil-005");
  assert.equal(ficha.exploracionInteractiva.entradaVariable, datos.model.features[0]);
  assert.deepEqual(ficha.exploracionInteractiva.rangoSintetico, { minimo: 62, maximo: 91 });
  assert.equal(ficha.exploracionInteractiva.valorInicial, 87);
  assert.equal(Number(ficha.exploracionInteractiva.estimacionInicial.toFixed(2)), 71.31);
  assert.equal(Number(ficha.exploracionInteractiva.estimacionConValorMinimo.toFixed(2)), 57.65);
  assert.match(ficha.exploracionInteractiva.nota, /no mide habilidad futbolística/);
  assert.ok(ficha.limites.some((limite) => /no describen fútbol real/.test(limite)));
});

test("el ejercicio de cambio de contexto separa rango nuevo de relación distinta", () => {
  const practicas = require("../practicas-core.js");
  const results = practicas.contextShift();
  assert.equal(results.reference.n, 5);
  assert.equal(results.newRange.n, 5);
  assert.equal(results.changedRelation.n, 5);
  assert.ok(results.newRange.mae > results.reference.mae);
  assert.ok(results.changedRelation.mae > results.reference.mae);
  assert.ok(results.changedRelation.mae > results.newRange.mae);
  assert.deepEqual(practicas.train.map(([x]) => x), [40, 45, 50, 55, 60, 65]);
  assert.deepEqual(results.newRange.cases.map(({ input }) => input), [70, 75, 80, 85, 90]);
  assert.deepEqual(results.changedRelation.cases.map(({ input }) => input), [42, 47, 52, 57, 62]);
  assert.equal(practicas.contextShift().changedRelation.mae, results.changedRelation.mae);
});

test("la simulación de tamaños de muestra es reproducible y explicita su base sintética", () => {
  const practicas = require("../practicas-core.js");
  const before = JSON.stringify(datos.catalogs[0].players);
  const options = { seed: 20261210, repetitions: 200 };
  const first = practicas.sampleVariability(datos, options);
  const second = practicas.sampleVariability(datos, options);
  assert.deepEqual(first, second);
  assert.equal(first.sourceSize, 60);
  assert.equal(first.actualMae, datos.report.test.mae);
  assert.deepEqual(first.summaries.map(({ size }) => size), [5, 15, 60]);
  assert.ok(first.summaries.every((item) => item.repetitions === 200 && item.p10 < item.median && item.median < item.p90));
  const widths = first.summaries.map((item) => item.p90 - item.p10);
  assert.ok(widths[0] > widths[1] && widths[1] > widths[2]);
  assert.equal(JSON.stringify(datos.catalogs[0].players), before);
  assert.throws(() => practicas.sampleVariability(datos, { repetitions: 99 }), /100 y 1\.000/);
  assert.throws(() => practicas.sampleVariability({}), /catálogo sintético/);
});
