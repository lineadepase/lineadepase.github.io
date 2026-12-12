/*
 * Perfiles inventados para mostrar cómo se entrena y se examina un modelo.
 * No describen futbolistas, equipos ni partidos reales y no proceden de
 * proveedores de datos. El conjunto de prueba se mantiene separado del ajuste.
 */
(function (root) {
  "use strict";

  const metricNames = {
    passes: "Pases completados ficticios / 90",
    accuracy: "Precisión de pase ficticia (%)",
    progression: "Pases progresivos ficticios / 90",
    carries: "Conducciones ficticias / 90",
    creation: "Pases de creación ficticios / 90",
    pressure: "Acciones bajo presión ficticias / 90",
    recovery: "Recuperaciones ficticias / 90",
    shots: "Tiros ficticios / 90",
    xg: "xG ficticio / 90",
  };

  const positions = ["Defensa", "Centrocampista", "Extremo", "Delantero"];

  // La secuencia determinista hace que el ejercicio se pueda repetir igual.
  const players = Array.from({ length: 240 }, (_, index) => {
    const n = index + 1;
    const position = positions[Math.floor(index / 60)];
    const accuracy = 62 + ((n * 17) % 30);
    const progression = 1 + ((n * 7) % 14);
    const carries = 1 + ((n * 11) % 9);
    const creation = Number((0.1 + ((n * 13) % 28) / 10).toFixed(1));
    const pressure = 3 + ((n * 5) % 20);
    const recovery = 1 + ((n * 3) % 11);
    const shots = Number((0.1 + ((n * 7) % 40) / 10).toFixed(1));
    const xg = Number((0.02 + ((n * 19) % 28) / 100).toFixed(2));

    // El ruido evita que los mismos valores produzcan una relación perfecta.
    const noise = Math.sin(n * 2.17) * 5 + Math.cos(n * 0.73) * 2;
    const roleAdjustment = position === "Defensa" ? 3 : position === "Delantero" ? -4 : 0;
    const passes = Math.max(
      18,
      Math.round(
        18 + accuracy * 0.52 + progression * 0.66 + carries * 0.55 + creation * 1.6 + noise + roleAdjustment,
      ),
    );

    return {
      id: `perfil-${String(n).padStart(3, "0")}`,
      name: `Perfil ficticio ${String(n).padStart(3, "0")}`,
      team: `Equipo inventado ${String.fromCharCode(65 + (Math.floor(index / 15) % 8))}`,
      position,
      observations: 4 + ((n * 3) % 22),
      minutes: 450 + ((n * 137) % 2100),
      metrics: {
        passes,
        accuracy,
        progression,
        carries,
        creation,
        pressure,
        recovery,
        shots,
        xg,
      },
      // La predicción usa cuatro entradas; el resto son datos descriptivos.
      x: [accuracy, progression, carries, creation],
      history: [],
      events: [],
      synthetic: true,
    };
  });

  const training = players.filter((_, index) => index % 4 !== 0);
  const test = players.filter((_, index) => index % 4 === 0);
  const features = [
    "Precisión de pase ficticia",
    "Pases progresivos ficticios",
    "Conducciones ficticias",
    "Pases de creación ficticios",
  ];
  const means = features.map((_, column) =>
    training.reduce((sum, player) => sum + player.x[column], 0) / training.length,
  );
  const scales = features.map((_, column) => {
    const variance = training.reduce(
      (sum, player) => sum + (player.x[column] - means[column]) ** 2,
      0,
    ) / training.length;
    return Math.sqrt(variance) || 1;
  });

  // Resuelve las ecuaciones normales con eliminación gaussiana.
  function solve(matrix, values) {
    const size = values.length;
    const rows = matrix.map((row, i) => [...row, values[i]]);
    for (let column = 0; column < size; column += 1) {
      let pivot = column;
      for (let row = column + 1; row < size; row += 1) {
        if (Math.abs(rows[row][column]) > Math.abs(rows[pivot][column])) pivot = row;
      }
      [rows[column], rows[pivot]] = [rows[pivot], rows[column]];
      const divisor = rows[column][column];
      if (Math.abs(divisor) < 1e-10) throw new Error("No se pudo ajustar el ejemplo sintético.");
      for (let j = column; j <= size; j += 1) rows[column][j] /= divisor;
      for (let row = 0; row < size; row += 1) {
        if (row === column) continue;
        const factor = rows[row][column];
        for (let j = column; j <= size; j += 1) rows[row][j] -= factor * rows[column][j];
      }
    }
    return rows.map((row) => row[size]);
  }

  const dimensions = features.length + 1;
  const gram = Array.from({ length: dimensions }, () => Array(dimensions).fill(0));
  const target = Array(dimensions).fill(0);
  for (const player of training) {
    const row = [1, ...player.x.map((value, i) => (value - means[i]) / scales[i])];
    for (let i = 0; i < dimensions; i += 1) {
      target[i] += row[i] * player.metrics.passes;
      for (let j = 0; j < dimensions; j += 1) gram[i][j] += row[i] * row[j];
    }
  }
  const [intercept, ...weights] = solve(gram, target);

  const predict = (player) =>
    intercept +
    player.x.reduce((sum, value, i) => sum + weights[i] * ((value - means[i]) / scales[i]), 0);
  const baseline = training.reduce((sum, player) => sum + player.metrics.passes, 0) / training.length;
  const residuals = training.map((player) => Math.abs(player.metrics.passes - predict(player))).sort((a, b) => a - b);
  const radius80 = residuals[Math.min(residuals.length - 1, Math.ceil(residuals.length * 0.8) - 1)];
  const modelErrors = test.map((player) => player.metrics.passes - predict(player));
  const baselineErrors = test.map((player) => player.metrics.passes - baseline);
  const mae = (errors) => errors.reduce((sum, error) => sum + Math.abs(error), 0) / errors.length;
  const rmse = (errors) => Math.sqrt(errors.reduce((sum, error) => sum + error ** 2, 0) / errors.length);
  const coverage = test.filter((player) => Math.abs(player.metrics.passes - predict(player)) <= radius80).length / test.length;

  // El desglose muestra cuándo gana cada método y si el error se inclina
  // hacia una sobreestimación o una subestimación en los perfiles ficticios.
  const observaciones = test.map((player) => {
    const estimacion = predict(player);
    const observado = player.metrics.passes;
    return {
      position: player.position,
      errorModelo: estimacion - observado,
      errorReferencia: baseline - observado,
      absModelo: Math.abs(estimacion - observado),
      absReferencia: Math.abs(baseline - observado),
    };
  });
  const resumirGrupo = (casos) => ({
    n: casos.length,
    maeModelo: mae(casos.map(({ errorModelo }) => errorModelo)),
    maeReferencia: mae(casos.map(({ errorReferencia }) => errorReferencia)),
    modeloMasCerca: casos.filter(({ absModelo, absReferencia }) => absModelo < absReferencia).length,
    empate: casos.filter(({ absModelo, absReferencia }) => absModelo === absReferencia).length,
    errorMedioConSigno: casos.reduce((sum, caso) => sum + caso.errorModelo, 0) / casos.length,
  });
  const diagnostics = {
    modeloMasCerca: observaciones.filter(({ absModelo, absReferencia }) => absModelo < absReferencia).length,
    referenciaMasCerca: observaciones.filter(({ absModelo, absReferencia }) => absReferencia < absModelo).length,
    empate: observaciones.filter(({ absModelo, absReferencia }) => absModelo === absReferencia).length,
    reduccionMaeRelativa: (mae(baselineErrors) - mae(modelErrors)) / mae(baselineErrors),
    errorMedioConSigno: observaciones.reduce((sum, caso) => sum + caso.errorModelo, 0) / observaciones.length,
    porRol: Object.fromEntries(positions.map((position) => [
      position,
      resumirGrupo(observaciones.filter((caso) => caso.position === position)),
    ])),
    nota: "Desglose descriptivo de un examen sintético. No identifica causas ni predice el rendimiento en fútbol real.",
  };

  const model = {
    syntheticOnly: true,
    features,
    means,
    scales,
    weights,
    intercept,
    radius80,
    sha256: "85d5731008be5f1091e9949deaa93c9589b8be31091121ce7a56a81009d0b86e",
  };

  root.SCOUT_PUBLIC_DATA = {
    metrics: Object.fromEntries(
      Object.entries(metricNames).map(([id, label]) => [id, { label }]),
    ),
    catalogs: [
      {
        id: "sim-a",
        label: "Simulación didáctica · 240 perfiles ficticios",
        synthetic: true,
        players,
      },
    ],
    model,
    report: {
      test: { n: test.length, mae: mae(modelErrors), rmse: rmse(modelErrors) },
      baseline: { mae: mae(baselineErrors), rmse: rmse(baselineErrors) },
      coverage,
      diagnostics,
      warning:
        "Los 240 perfiles son inventados y se generaron para practicar el método. Esta prueba no describe ninguna temporada, liga, plantilla o jugador real.",
    },
  };
})(typeof window !== "undefined" ? window : globalThis);
