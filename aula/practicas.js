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
  function contextShift() {
    const results = C.contextShift();
    $("shiftControls").hidden = false;
    const selected = document.querySelector('input[name="shiftScenario"]:checked')?.value || "reference";
    const scenarios = {
      reference: {
        title: "El examen se parece a los ejemplos conocidos",
        description: "Los cinco casos están dentro del rango de posesión usado para entrenar y mantienen la misma relación inventada. Es una comprobación cercana al ejemplo de aprendizaje.",
      },
      newRange: {
        title: "Aparecen valores fuera del rango conocido",
        description: "La posesión queda entre 70 y 90 %, fuera del rango de 40–65 % que vio la recta. La relación programada se mantiene; el ejemplo enseña que extrapolar a valores nuevos puede aumentar el error.",
      },
      changedRelation: {
        title: "Cambió la relación entre las señales y el resultado",
        description: "Los valores de entrada vuelven al rango conocido, pero la regla que genera los pases cambia. La recta conserva lo aprendido antes y ahora falla más. En fútbol, podrían cambiar el rol, el estilo o la competición; habría que comprobarlo con datos adecuados.",
      },
    };
    const chosen = results[selected];
    const context = scenarios[selected];
    $("shiftResultTitle").textContent = context.title;
    $("shiftResultText").textContent = context.description;
    $("shiftReferenceValue").textContent = f(results.reference.mae);
    $("shiftSelectedValue").textContent = f(chosen.mae);
    $("shiftReferenceBar").value = results.reference.mae;
    $("shiftSelectedBar").value = chosen.mae;
    $("shiftReferenceBar").setAttribute("aria-label", `Error medio absoluto en el examen parecido: ${f(results.reference.mae)} pases por partido`);
    $("shiftSelectedBar").setAttribute("aria-label", `Error medio absoluto en el escenario elegido: ${f(chosen.mae)} pases por partido`);
    $("shiftStatus").textContent = selected === "reference"
      ? `En estos cinco casos ficticios, el error medio es ${f(chosen.mae)} pases por partido. Este examen parecido sirve como referencia para los otros escenarios.`
      : `En cinco casos ficticios, el error medio pasa de ${f(results.reference.mae)} pases por partido en el examen parecido a ${f(chosen.mae)} en el escenario seleccionado. Son resultados de una simulación pequeña, no de jugadores reales.`;
    $("shiftExamples").innerHTML = chosen.cases
      .map((point, index) => `<tr><th scope="row">Caso ${index + 1}</th><td>${f(point.input)} %</td><td>${f(point.actual)}</td><td>${f(point.prediction)}</td><td>${f(Math.abs(point.actual - point.prediction))}</td></tr>`)
      .join("");
  }
  let sampleSeed = 20261210;
  function sampleVariability() {
    const results = C.sampleVariability(window.SCOUT_PUBLIC_DATA, {
      seed: sampleSeed,
      repetitions: 200,
    });
    const selectedSize = Number($("sampleSize").value || 5);
    $("sampleControls").hidden = false;
    $("sampleResults").innerHTML = results.summaries
      .map((item) => `<tr${item.size === selectedSize ? ' class="sample-selected"' : ""}><th scope="row">${item.size}</th><td>${f(item.mean)}</td><td>${f(item.p10)}</td><td>${f(item.median)}</td><td>${f(item.p90)}</td></tr>`)
      .join("");
    const chosen = results.summaries.find((item) => item.size === selectedSize);
    $("sampleSummary").textContent = `Con ${chosen.size} casos y 200 remuestras, el MAE medio es ${f(chosen.mean)}. El 80 % central de los resultados simulados va de ${f(chosen.p10)} a ${f(chosen.p90)} pases por 90. El MAE observado en los 60 casos es ${results.actualMae.toLocaleString("es-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}.`;
    $("sampleStatus").textContent = `En esta ejecución, el rango del 80 % central va de ${f(results.summaries[0].p10)}–${f(results.summaries[0].p90)} con 5 casos, ${f(results.summaries[1].p10)}–${f(results.summaries[1].p90)} con 15 y ${f(results.summaries[2].p10)}–${f(results.summaries[2].p90)} con 60. Son remuestras de los mismos 60 errores sintéticos.`;

    const x = (value) => 210 + (value / 6) * 500;
    let chart = '<title id="sampleChartTitle">Rangos de error de los remuestreos sintéticos</title>';
    chart += `<desc id="sampleChartDesc">Doscientas remuestras por tamaño. El rango dibujado va del percentil 10 al 90 y el punto marca la mediana. Con 5 casos: ${f(results.summaries[0].p10)} a ${f(results.summaries[0].p90)}; con 15: ${f(results.summaries[1].p10)} a ${f(results.summaries[1].p90)}; con 60: ${f(results.summaries[2].p10)} a ${f(results.summaries[2].p90)} pases por 90.</desc>`;
    for (const tick of [0, 1, 2, 3, 4, 5, 6]) {
      const position = x(tick);
      chart += `<path d="M${position} 40 V208" stroke="#d7e1d9"/><text x="${position}" y="232" text-anchor="middle">${tick}</text>`;
    }
    results.summaries.forEach((item, index) => {
      const y = 68 + index * 56;
      const chosen = item.size === selectedSize;
      chart += `<text x="18" y="${y + 5}" font-weight="${chosen ? 800 : 500}">${item.size} casos</text>`;
      chart += `<path d="M${x(item.p10)} ${y} H${x(item.p90)}" stroke="${chosen ? "#17664f" : "#6e9a80"}" stroke-width="${chosen ? 10 : 7}" stroke-linecap="round"/>`;
      chart += `<circle cx="${x(item.median)}" cy="${y}" r="${chosen ? 9 : 7}" fill="#a84e20" stroke="#fff" stroke-width="2"/>`;
      chart += `<text x="${Math.min(726, x(item.p90) + 10)}" y="${y + 5}" font-size="12">${f(item.p10)}–${f(item.p90)}</text>`;
    });
    chart += '<text x="460" y="252" text-anchor="middle">Error medio absoluto · pases por 90</text>';
    $("sampleChart").innerHTML = chart;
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
      '<text x="330" y="357" text-anchor="middle">Posesión previa estimada (%)</text><text x="65" y="25">Pases por partido (inventados)</text>';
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
  document.querySelectorAll('input[name="shiftScenario"]').forEach((input) => {
    input.addEventListener("change", contextShift);
  });
  $("sampleSize").addEventListener("change", sampleVariability);
  $("repeatSample").addEventListener("click", () => {
    sampleSeed = (sampleSeed + 1) >>> 0;
    sampleVariability();
    $("sampleStatus").textContent += ` Nueva repetición con semilla ${sampleSeed}.`;
  });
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
  contextShift();
  sampleVariability();
  overfit();
})();
