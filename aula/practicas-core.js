// Contiene las probabilidades, simulaciones y medidas usadas en las prácticas.
// Las simulaciones aceptan una semilla para que los ejemplos puedan repetirse.
(function (root) {
  "use strict";
  function probability(p, n) {
    if (
      !Number.isFinite(p) ||
      p < 0 ||
      p > 1 ||
      !Number.isInteger(n) ||
      n < 1 ||
      n > 1000
    )
      throw new Error("Probabilidad o número de tiros inválido.");
    return { expected: p * n, none: (1 - p) ** n, any: 1 - (1 - p) ** n };
  }
  function simulate(p, n, seed) {
    probability(p, n);
    let s = seed >>> 0;
    return Array.from({ length: n }, () => {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      return s / 4294967296 < p;
    });
  }
  const profiles = Object.freeze(
    [
      {
        name: "Central A",
        position: "Central",
        minutes: 180,
        passes: 80,
        possession: 65,
      },
      {
        name: "Central B",
        position: "Central",
        minutes: 1800,
        passes: 800,
        possession: 40,
      },
      {
        name: "Extremo C",
        position: "Extremo",
        minutes: 900,
        passes: 240,
        possession: 55,
      },
    ].map(Object.freeze),
  );
  function compare(metric, minimum, central) {
    if (
      !["total", "rate"].includes(metric) ||
      ![0, 900, 1800].includes(minimum)
    )
      throw new Error("Comparación inválida.");
    return profiles
      .filter(
        (p) => p.minutes >= minimum && (!central || p.position === "Central"),
      )
      .map((p) => ({
        ...p,
        value: metric === "total" ? p.passes : (90 * p.passes) / p.minutes,
      }))
      .sort((a, b) => b.value - a.value || a.name.localeCompare(b.name));
  }
  const train = Object.freeze(
    [40, 45, 50, 55, 60, 65].map((x, i) =>
      Object.freeze([x, 0.8 * x - 2 + (i % 2 ? -2 : 2)]),
    ),
  );
  const exam = Object.freeze(
    [42, 47, 52, 57, 62].map((x) => Object.freeze([x, 0.8 * x - 2])),
  );
  function linear(rows) {
    const mx = rows.reduce((s, r) => s + r[0], 0) / rows.length,
      my = rows.reduce((s, r) => s + r[1], 0) / rows.length,
      b =
        rows.reduce((s, r) => s + (r[0] - mx) * (r[1] - my), 0) /
        rows.reduce((s, r) => s + (r[0] - mx) ** 2, 0);
    return (x) => my + b * (x - mx);
  }
  function interpolate(rows, x) {
    return rows.reduce(
      (sum, [a, b], i) =>
        sum +
        b *
          rows.reduce(
            (v, [c], j) => (i === j ? v : (v * (x - c)) / (a - c)),
            1,
          ),
      0,
    );
  }
  function overfit() {
    const simple = linear(train),
      complex = (x) => interpolate(train, x),
      mae = (f, rows) =>
        rows.reduce((s, [x, y]) => s + Math.abs(f(x) - y), 0) / rows.length;
    return {
      simple,
      complex,
      simpleTrain: mae(simple, train),
      complexTrain: mae(complex, train),
      simpleExam: mae(simple, exam),
      complexExam: mae(complex, exam),
    };
  }
  // Mantiene fija la recta aprendida y cambia el contexto de los ejemplos nuevos.
  function contextShift() {
    const model = linear(train);
    const cases = {
      reference: exam,
      newRange: [70, 75, 80, 85, 90].map((x) => [x, 0.8 * x - 2]),
      changedRelation: [42, 47, 52, 57, 62].map((x) => [x, 0.25 * x + 30]),
    };
    const evaluate = (rows) => {
      const points = rows.map(([x, actual]) => ({
        input: x,
        actual,
        prediction: model(x),
      }));
      const mae =
        points.reduce((sum, point) => sum + Math.abs(point.actual - point.prediction), 0) /
        points.length;
      return { n: points.length, mae, cases: points };
    };
    return {
      trainingRange: [train[0][0], train[train.length - 1][0]],
      reference: evaluate(cases.reference),
      newRange: evaluate(cases.newRange),
      changedRelation: evaluate(cases.changedRelation),
    };
  }
  // Repite muestras de distintos tamaños sobre los errores del examen ficticio.
  function sampleVariability(publicData, options = {}) {
    const repetitions = options.repetitions ?? 200;
    const seed = options.seed ?? 20261210;
    if (!Number.isInteger(repetitions) || repetitions < 100 || repetitions > 1000)
      throw new Error("Usa entre 100 y 1.000 repeticiones.");
    if (!Number.isInteger(seed) || seed < 0 || seed > 0xffffffff)
      throw new Error("La semilla de la simulación no es válida.");
    const catalog = publicData?.catalogs?.find((item) => item.synthetic === true);
    const model = publicData?.model;
    if (!catalog || !model?.syntheticOnly || !Array.isArray(catalog.players))
      throw new Error("El ejercicio necesita el catálogo sintético del Aula.");

    const exam = catalog.players.filter((_, index) => index % 4 === 0);
    if (exam.length !== 60 || exam.some((profile) => !profile.synthetic))
      throw new Error("El examen sintético no tiene los 60 casos esperados.");
    const errors = exam.map((profile) => {
      const prediction =
        model.intercept +
        profile.x.reduce(
          (sum, value, index) =>
            sum + model.weights[index] * ((value - model.means[index]) / model.scales[index]),
          0,
        );
      return Math.abs(profile.metrics.passes - prediction);
    });
    const actualMae = errors.reduce((sum, error) => sum + error, 0) / errors.length;
    const sizes = [5, 15, 60];
    const summaries = sizes.map((size, sizeIndex) => {
      let state = (seed + sizeIndex * 0x9e3779b9) >>> 0;
      const next = () => {
        state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
        return state / 4294967296;
      };
      const values = Array.from({ length: repetitions }, () => {
        let total = 0;
        for (let index = 0; index < size; index += 1)
          total += errors[Math.floor(next() * errors.length)];
        return total / size;
      }).sort((a, b) => a - b);
      const percentile = (fraction) => values[Math.floor((values.length - 1) * fraction)];
      return {
        size,
        repetitions,
        mean: values.reduce((sum, value) => sum + value, 0) / values.length,
        median: percentile(0.5),
        p10: percentile(0.1),
        p90: percentile(0.9),
      };
    });
    return { sourceSize: errors.length, actualMae, seed, summaries };
  }
  const api = {
    probability,
    simulate,
    profiles,
    compare,
    train,
    exam,
    linear,
    interpolate,
    overfit,
    contextShift,
    sampleVariability,
  };
  root.PRACTICAS = api;
  if (typeof module !== "undefined") module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
