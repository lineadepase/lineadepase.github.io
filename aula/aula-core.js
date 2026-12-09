// Ajusta la recta didáctica y calcula sus errores frente a dos referencias.
// Entrenamiento y examen usan grupos distintos de datos sintéticos.
(function (root) {
  "use strict";
  const train = Object.freeze(
    [
      [40, 31],
      [44, 36],
      [47, 37],
      [50, 43],
      [53, 44],
      [57, 51],
      [61, 50],
      [65, 58],
    ].map(Object.freeze),
  );
  const exams = Object.freeze({
    similar: Object.freeze(
      [
        [42, 35],
        [49, 40],
        [56, 49],
        [63, 53],
      ].map(Object.freeze),
    ),
    shift: Object.freeze(
      [
        [42, 55],
        [49, 50],
        [56, 40],
        [63, 32],
      ].map(Object.freeze),
    ),
  });
  function fit(rows) {
    if (
      !Array.isArray(rows) ||
      rows.length < 2 ||
      rows.some(
        (r) =>
          !Array.isArray(r) ||
          r.length !== 2 ||
          r.some((x) => !Number.isFinite(x)),
      )
    )
      throw new Error("Ejemplos inválidos.");
    const n = rows.length,
      mx = rows.reduce((s, r) => s + r[0], 0) / n,
      my = rows.reduce((s, r) => s + r[1], 0) / n,
      den = rows.reduce((s, r) => s + (r[0] - mx) ** 2, 0);
    if (den === 0) throw new Error("La entrada necesita variación.");
    const slope = rows.reduce((s, r) => s + (r[0] - mx) * (r[1] - my), 0) / den;
    return Object.freeze({
      slope,
      intercept: my - slope * mx,
      baseline: my,
      n,
      min: Math.min(...rows.map((r) => r[0])),
      max: Math.max(...rows.map((r) => r[0])),
    });
  }
  function predict(model, x) {
    if (!model || !Number.isFinite(x)) throw new Error("Entrada inválida.");
    return model.intercept + model.slope * x;
  }
  function evaluate(model, scenario, leak = false) {
    if (!Object.hasOwn(exams, scenario)) throw new Error("Examen desconocido.");
    const rows = exams[scenario].map(([x, y]) => ({
      x,
      y,
      prediction: leak ? y : predict(model, x),
      baseline: model.baseline,
    }));
    return {
      rows,
      mae:
        rows.reduce((s, r) => s + Math.abs(r.y - r.prediction), 0) /
        rows.length,
      baselineMae:
        rows.reduce((s, r) => s + Math.abs(r.y - r.baseline), 0) / rows.length,
      leak,
    };
  }
  const answers = {
    q1: {
      correct: "b",
      why: "Reserva ejemplos para examinar: repetir el entrenamiento no comprueba generalización.",
    },
    q2: {
      correct: "a",
      why: "Una asociación observada no prueba que una variable cause otra.",
    },
    q3: {
      correct: "b",
      why: "La referencia sencilla es una comparación necesaria; la complejidad no demuestra superioridad.",
    },
    q4: {
      correct: "b",
      why: "Los profesionales contrastan la predicción con evidencia y contexto antes de decidir.",
    },
    q5: {
      correct: "a",
      why: "Los ejemplos inventados sirven para aprender el método; no prueban rendimiento real.",
    },
  };
  function grade(input) {
    return Object.entries(answers).map(([id, a]) => ({
      id,
      answered: input[id] === "a" || input[id] === "b",
      correct: input[id] === a.correct,
      why: a.why,
    }));
  }
  const api = { train, exams, fit, predict, evaluate, grade };
  root.LESSON = api;
  if (typeof module !== "undefined") module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
