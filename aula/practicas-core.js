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
  };
  root.PRACTICAS = api;
  if (typeof module !== "undefined") module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
