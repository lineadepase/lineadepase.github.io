// Prepara los grupos y medidas del ejemplo de calibración de probabilidades.
// Los números representan una muestra inventada, no resultados de una competición.
(function (root) {
  "use strict";
  const counts = Object.freeze([2, 6, 10, 14, 18]),
    predictions = Object.freeze({
      aligned: Object.freeze([0.1, 0.3, 0.5, 0.7, 0.9]),
      exaggerated: Object.freeze([0.02, 0.1, 0.5, 0.9, 0.98]),
    });
  function calibration(mode) {
    if (!Object.hasOwn(predictions, mode))
      throw new Error("Ejemplo no admitido.");
    const rows = counts.map((goals, i) => ({
      group: i + 1,
      n: 20,
      goals,
      p: predictions[mode][i],
      observed: goals / 20,
    }));
    return {
      rows,
      n: 100,
      correct: rows.reduce(
        (s, r) => s + (r.p >= 0.5 ? r.goals : r.n - r.goals),
        0,
      ),
      gap: rows.reduce((s, r) => s + r.n * Math.abs(r.p - r.observed), 0) / 100,
    };
  }
  const choices = {
    a: {
      action: "Priorizar más vídeo de A",
      reason:
        "Es una prioridad posible si quieres comprobar si su buen porcentaje se mantiene. Pero 4 pases completados de 5 bajo presión es una muestra muy pequeña: revisa más partidos y busca también errores.",
    },
    b: {
      action: "Priorizar más vídeo de B",
      reason:
        "B ofrece 80 pases registrados bajo presión, así que hay más acciones para examinar. Aun así, los rivales y compañeros varían; compara situaciones parecidas y no supongas que una muestra grande prueba que sea mejor.",
    },
    both: {
      action: "Ampliar la evidencia comparable",
      reason:
        "Esta opción reduce el riesgo de decidir por una muestra pequeña o desigual. Revisa varios partidos completos de ambos, aplica a los dos la misma definición de presión y anota todas las salidas, incluidos errores y decisiones seguras. Después compara situaciones parecidas y comunica cuántos minutos y acciones observaste. Si los contextos no se pueden igualar, explica esa limitación en vez de declarar un ganador.",
    },
    sign: {
      action: "La ficha no permite recomendar ese fichaje todavía",
      reason:
        "El 88 % general de A describe sus pases en 180 minutos, pero no demuestra que resuelva mejor bajo presión. Solo se observaron 5 pases en esa situación. Faltan acciones comparables, vídeo completo, encaje en el equipo, disponibilidad y coste.",
    },
  };
  function decision(id) {
    if (!Object.hasOwn(choices, id)) throw new Error("Decisión no admitida.");
    return {
      ...choices[id],
      warning: "Historia inventada: no es una recomendación de fichaje real.",
    };
  }
  const api = { calibration, decision };
  root.RECORRIDO = api;
  if (typeof module !== "undefined") module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
