// Conecta los controles de probabilidad, contexto y sobreajuste con sus gráficos.
// Cada resultado explica la muestra empleada y sus límites.
(function () {
  "use strict";
  const C = window.PRACTICAS,
    $ = (id) => document.getElementById(id),
    f = (n) => n.toLocaleString("es-ES", { maximumFractionDigits: 2 });
  let seed = 20261205,
    model = null,
    revealed = false;
  function shots() {
    const p = Number($("shotProbability").value) / 100,
      n = Number($("shotCount").value),
      v = C.probability(p, n),
      out = C.simulate(p, n, seed);
    $("probabilityValue").textContent = f(p * 100) + " %";
    $("shotResult").textContent =
      `En esta serie: ${out.filter(Boolean).length} goles de ${n} tiros. Número esperado en el supuesto: ${f(v.expected)} goles. Probabilidad de cero goles: ${f(100 * v.none)} %.`;
    $("shotSeed").textContent =
      "Semilla reproducible de esta serie: " +
      seed +
      ". Otra serie puede tener un resultado distinto; no cambia la probabilidad elegida.";
    $("shotOutcomes").innerHTML = out
      .map((g, i) => `<li>Tiro ${i + 1}: ${g ? "gol" : "sin gol"}</li>`)
      .join("");
    const cols = 10,
      cell = 56,
      ox = 42,
      oy = 42;
    let visual =
      '<title id="shotChartTitle">Resultado visual de los tiros simulados</title><desc id="shotChartDesc">' +
      out.filter(Boolean).length +
      " goles de " +
      n +
      " tiros; cada círculo representa un tiro.</desc>";
    out.forEach((g, i) => {
      const x = ox + (i % cols) * cell,
        y = oy + Math.floor(i / cols) * cell;
      visual += `<g><circle cx="${x}" cy="${y}" r="18" fill="${g ? "#e98b32" : "#e5ece6"}" stroke="${g ? "#a95b17" : "#87988d"}" stroke-width="2"/><text x="${x}" y="${y + 4}" text-anchor="middle" font-size="11" fill="#172e2a">${i + 1}</text></g>`;
    });
    $("shotChart").setAttribute(
      "viewBox",
      `0 0 640 ${Math.max(120, oy + Math.ceil(n / cols) * cell)}`,
    );
    $("shotChart").innerHTML = visual;
    $("shotChart").setAttribute(
      "aria-label",
      `${out.filter(Boolean).length} goles de ${n} tiros simulados con probabilidad ${f(p * 100)} por ciento`,
    );
  }
  function comparison() {
    const rows = C.compare(
      $("comparisonMetric").value,
      Number($("comparisonMinimum").value),
      $("centralOnly").checked,
    );
    $("comparisonRows").innerHTML = rows
      .map(
        (p) =>
          `<tr><th scope="row">${p.name}</th><td>${p.position}</td><td>${f(p.minutes)}</td><td>${f(p.passes)}</td><td>${f((90 * p.passes) / p.minutes)}</td><td>${p.possession} %</td></tr>`,
      )
      .join("");
    $("comparisonResult").textContent =
      `${rows.length} perfiles ficticios. Orden: ${rows.map((p) => p.name).join(", ")}. ${$("comparisonMetric").value === "rate" ? "A y B tienen la misma tasa; su muestra y contexto son diferentes." : "Los totales también dependen de cuántos minutos se han jugado."}`;
  }
  function chart() {
    const x = (v) => 60 + ((v - 38) / 29) * 550,
      y = (v) => 310 - ((v - 20) / 45) * 270;
    let s =
      '<title id="overfitTitle">Dos alternativas sobre ejemplos inventados</title><desc id="overfitDesc">Círculos: entrenamiento; cuadrados: examen; recta continua y curva discontinua. La tabla contiene todos los valores.</desc><path d="M60 40 V310 H610" fill="none" stroke="#52665e"/>';
    for (const v of [40, 50, 60])
      s += `<text x="${x(v)}" y="334" text-anchor="middle">${v}</text>`;
    for (const v of [20, 30, 40, 50, 60])
      s += `<text x="45" y="${y(v) + 5}" text-anchor="end">${v}</text>`;
    s +=
      '<text x="330" y="357" text-anchor="middle">Posesión previa estimada (%)</text><text x="65" y="25">Pases / 90 inventados</text>';
    if (model) {
      for (const [fn, color, dash] of [
        [model.simple, "#146350", ""],
        [model.complex, "#704599", "7 4"],
      ]) {
        let d = "";
        for (let i = 0; i <= 100; i++) {
          const a = 40 + i / 4;
          d += (i ? " L" : "M") + x(a) + " " + y(fn(a));
        }
        s += `<path d="${d}" fill="none" stroke="${color}" stroke-width="3" stroke-dasharray="${dash}"/>`;
      }
    }
    for (const [a, b] of C.train)
      s += `<circle cx="${x(a)}" cy="${y(b)}" r="5" fill="#245b8f"/>`;
    if (revealed)
      for (const [a, b] of C.exam)
        s += `<rect x="${x(a) - 5}" y="${y(b) - 5}" width="10" height="10" fill="#a74813"/>`;
    $("overfitChart").innerHTML = s;
  }
  function overfit() {
    chart();
    $("overfitResults").innerHTML = model
      ? `<tr><th scope="row">Recta</th><td>2</td><td>${f(model.simpleTrain)}</td><td>${revealed ? f(model.simpleExam) : "Reservado"}</td></tr><tr><th scope="row">Curva flexible</th><td>6</td><td>${f(model.complexTrain)}</td><td>${revealed ? f(model.complexExam) : "Reservado"}</td></tr>`
      : '<tr><td colspan="4">Ajusta las alternativas para comparar.</td></tr>';
    $("overfitData").innerHTML = [
      ...C.train.map((r) => ({ r, group: "Entrenamiento" })),
      ...(revealed ? C.exam.map((r) => ({ r, group: "Examen" })) : []),
    ]
      .map(
        ({ r: [x, y], group }) =>
          `<tr><th scope="row">${group}</th><td>${x}</td><td>${f(y)}</td><td>${model ? f(model.simple(x)) : "Sin ajustar"}</td><td>${model ? f(model.complex(x)) : "Sin ajustar"}</td></tr>`,
      )
      .join("");
  }
  for (const id of ["shotProbability", "shotCount"])
    $(id).addEventListener("input", shots);
  $("simulateShots").addEventListener("click", () => {
    seed = (seed + 1) >>> 0;
    shots();
  });
  for (const id of ["comparisonMetric", "comparisonMinimum", "centralOnly"])
    $(id).addEventListener("input", comparison);
  $("fitAlternatives").addEventListener("click", () => {
    model = C.overfit();
    revealed = false;
    $("revealExam").disabled = false;
    $("checkOverfitAnswer").disabled = true;
    $("overfitQuestion").reset();
    $("overfitFeedback").hidden = true;
    $("overfitFeedbackTitle").textContent = "";
    $("overfitFeedbackText").textContent = "";
    $("overfitStatus").textContent =
      "Paso 1 completo: las dos alternativas aprendieron con seis partidos. Sigue con el paso 2 para comprobarlas con cinco partidos diferentes.";
    overfit();
  });
  $("revealExam").addEventListener("click", () => {
    revealed = true;
    $("checkOverfitAnswer").disabled = false;
    $("overfitStatus").textContent =
      "Paso 2 completo. Los cuadrados naranjas son cinco casos que las alternativas no vieron al ajustarse; ahora compara su error en la tabla y responde.";
    overfit();
  });
  $("resetAlternatives").addEventListener("click", () => {
    model = null;
    revealed = false;
    $("revealExam").disabled = true;
    $("checkOverfitAnswer").disabled = true;
    $("overfitQuestion").reset();
    $("overfitFeedback").hidden = true;
    $("overfitFeedbackTitle").textContent = "";
    $("overfitFeedbackText").textContent = "";
    $("overfitStatus").textContent =
      "Paso 1 pendiente: ajusta las alternativas para empezar.";
    overfit();
  });
  $("overfitQuestion").addEventListener("submit", (e) => {
    e.preventDefault();
    const choice = new FormData(e.target).get("overfitAnswer"),
      box = $("overfitFeedback"),
      correct = choice === "complex";
    $("overfitFeedbackTitle").textContent = correct
      ? "¡Correcto! Has comparado los dos grupos."
      : "Aún no. Mira las dos columnas de error.";
    $("overfitFeedbackText").textContent = correct
      ? "La curva flexible queda más cerca de los seis partidos que usó para aprender. Pero en los cinco partidos nuevos, la recta tiene menos error y se acerca más a lo ocurrido. Por eso comprobarla con ejemplos distintos revela si aprendió una pauta útil o se ajustó demasiado a los conocidos."
      : "La respuesta esperada es: la curva se ajusta más a los seis partidos de aprendizaje, pero la recta comete menos error en los cinco partidos nuevos. La tabla confirma que memorizar los ejemplos conocidos no asegura acertar en otros. En datos reales habría que comprobarlo con más partidos y no elegir siempre la recta.";
    box.className =
      "exercise-feedback " + (correct ? "is-correct" : "is-correction");
    box.hidden = false;
    box.focus();
  });
  shots();
  comparison();
  overfit();
})();
