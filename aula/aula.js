// Actualiza la gráfica, la estimación y las conclusiones del ejercicio de la recta.
// Los ejemplos de entrenamiento y examen se mantienen separados en todo momento.
(function () {
  "use strict";
  const C = window.LESSON,
    $ = (id) => document.getElementById(id),
    f = (n) => n.toLocaleString("es-ES", { maximumFractionDigits: 2 });
  let model = null;
  function chart(exam) {
    const x = (n) => 60 + ((n - 30) / 45) * 550,
      y = (n) => 310 - (n / 80) * 270;
    let s =
      '<title id="chartTitle">Posesión estimada y pases inventados</title><desc id="chartDesc">Círculos: entrenamiento. Cuadrados: examen. La tabla contiene los mismos datos. La recta verde se ajusta solo al entrenamiento.</desc><path d="M60 40 V310 H610" fill="none" stroke="#52665e"/>';
    for (const n of [30, 40, 50, 60, 70])
      s += `<text x="${x(n)}" y="334" text-anchor="middle">${n}</text>`;
    for (const n of [0, 20, 40, 60, 80])
      s += `<text x="45" y="${y(n) + 5}" text-anchor="end">${n}</text>`;
    s +=
      '<text x="340" y="357" text-anchor="middle">Posesión previa estimada (%)</text><text x="65" y="25">Pases completados / 90</text>';
    for (const [a, b] of C.train)
      s += `<circle cx="${x(a)}" cy="${y(b)}" r="5" fill="#245b8f"/>`;
    if (model)
      s += `<path d="M${x(40)} ${y(C.predict(model, 40))} L${x(65)} ${y(C.predict(model, 65))}" fill="none" stroke="#146350" stroke-width="3"/>`;
    if (exam)
      for (const r of exam.rows)
        s += `<rect x="${x(r.x) - 5}" y="${y(r.y) - 5}" width="10" height="10" fill="#a74813"/>`;
    $("lessonChart").innerHTML = s;
  }
  function render() {
    const exam = model
      ? C.evaluate(model, $("examScenario").value, $("showLeak").checked)
      : null;
    chart(exam);
    $("possessionValue").textContent = $("possession").value + " %";
    $("rangeWarning").hidden =
      !model ||
      (Number($("possession").value) >= model.min &&
        Number($("possession").value) <= model.max);
    $("leakWarning").hidden = !exam?.leak;
    $("lessonRows").innerHTML =
      C.train
        .map(
          ([x, y], i) =>
            `<tr><th scope="row">Entrenamiento ${i + 1}</th><td>${x} %</td><td>${y}</td><td>${model ? f(C.predict(model, x)) : "Sin entrenar"}</td></tr>`,
        )
        .join("") +
      (exam
        ? exam.rows
            .map(
              (r, i) =>
                `<tr><th scope="row">Examen ${i + 1}</th><td>${r.x} %</td><td>${r.y}</td><td>${f(r.prediction)}</td></tr>`,
            )
            .join("")
        : "");
    if (!model) return;
    $("prediction").textContent =
      f(C.predict(model, Number($("possession").value))) +
      " pases / 90 estimados";
    $("examResult").textContent =
      `En 4 ejemplos inventados: error del ${exam.leak ? "atajo incorrecto" : "modelo"} ${f(exam.mae)} pases / 90; error de la media de entrenamiento ${f(exam.baselineMae)} pases / 90.`;
    $("lessonConclusion").textContent = exam.leak
      ? "El error cero es artificial: se copiaron las respuestas. La recta y la estimación del control siguen siendo las del entrenamiento."
      : exam.mae < exam.baselineMae
        ? "En este examen diseñado, la recta tiene menos error que la media. Eso no demuestra que funcione en fútbol real."
        : "En este cambio de contexto diseñado, la referencia sencilla tiene menos error. El modelo aprendido dejó de ser la mejor alternativa.";
  }
  $("fitModel").addEventListener("click", () => {
    model = C.fit(C.train);
    for (const id of ["possession", "examScenario", "showLeak"])
      $(id).disabled = false;
    $("fitStatus").textContent =
      `Modelo entrenado con 8 ejemplos: pases ≈ ${f(model.intercept)} + ${f(model.slope)} × posesión previa estimada. No ha usado el examen.`;
    render();
  });
  for (const id of ["possession", "examScenario", "showLeak"])
    $(id).addEventListener("input", render);
  $("resetLesson").addEventListener("click", () => {
    model = null;
    $("possession").value = "52";
    $("examScenario").value = "similar";
    $("showLeak").checked = false;
    for (const id of ["possession", "examScenario", "showLeak"])
      $(id).disabled = true;
    $("fitStatus").textContent = "Todavía no has entrenado el modelo.";
    $("prediction").textContent = "Entrena para ver una estimación.";
    $("examResult").textContent =
      "El examen tiene cuatro partidos reservados y no se utiliza para ajustar la recta.";
    $("lessonConclusion").textContent =
      "Antes de ver el examen, decide qué compararías: el modelo frente a la media de entrenamiento.";
    render();
  });
  $("quiz").addEventListener("submit", (e) => {
    e.preventDefault();
    const result = C.grade(Object.fromEntries(new FormData(e.target))),
      missing = result.filter((r) => !r.answered).length;
    $("quizFeedback").replaceChildren();
    const heading = document.createElement("h3");
    heading.textContent = missing
      ? `Faltan ${missing} respuestas. Puedes completarlas y volver a comprobar.`
      : `${result.filter((r) => r.correct).length} de 5 respuestas correctas`;
    const list = document.createElement("ol");
    for (const r of result) {
      const li = document.createElement("li");
      li.textContent =
        (r.answered
          ? r.correct
            ? "Correcta. "
            : "Revisa esta idea. "
          : "Sin responder. ") + r.why;
      list.append(li);
    }
    $("quizFeedback").append(heading, list);
    $("quizFeedback").focus();
  });
  $("quiz").addEventListener("reset", () =>
    $("quizFeedback").replaceChildren(),
  );
  $("printGuide").addEventListener("click", () => window.print());
  let printDetails = [];
  window.addEventListener("beforeprint", () => {
    printDetails = [...document.querySelectorAll("details")].map((el) => ({
      el,
      open: el.open,
    }));
    for (const item of printDetails) item.el.open = true;
  });
  window.addEventListener("afterprint", () => {
    for (const item of printDetails) item.el.open = item.open;
    printDetails = [];
  });
  render();
})();
