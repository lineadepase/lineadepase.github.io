// Comprueba en el navegador qué expresa la métrica del ejemplo sintético.
(function () {
  "use strict";
  const form = document.getElementById("maeQuiz");
  const feedback = document.getElementById("maeFeedback");
  const printButton = document.getElementById("printGuide");
  const seccionesPlegables = [...document.querySelectorAll(".step-list details, .print-expand")];
  let pasosAbiertosAntesDeImprimir = [];
  function abrirPasosParaImprimir() {
    pasosAbiertosAntesDeImprimir = seccionesPlegables.map((seccion) => seccion.open);
    seccionesPlegables.forEach((seccion) => { seccion.open = true; });
  }
  function restaurarPasosTrasImprimir() {
    seccionesPlegables.forEach((seccion, indice) => { seccion.open = pasosAbiertosAntesDeImprimir[indice] ?? false; });
  }
  window.addEventListener("beforeprint", abrirPasosParaImprimir);
  window.addEventListener("afterprint", restaurarPasosTrasImprimir);
  if (printButton) {
    printButton.hidden = false;
    printButton.addEventListener("click", () => window.print());
  }

  // Cambia una entrada ficticia y muestra cómo responde la fórmula del ejemplo.
  const explorerForm = document.getElementById("sensitivityForm");
  const explorerControls = document.getElementById("explorerControls");
  const precisionRange = document.getElementById("precisionRange");
  const precisionValue = document.getElementById("precisionValue");
  const sensitivityResult = document.getElementById("sensitivityResult");
  const estimateFill = document.getElementById("estimateFill");
  const perfilBase = window.SCOUT_PUBLIC_DATA?.catalogs?.[0]?.players?.find((perfil) => perfil.id === "perfil-005");
  const modeloAula = window.SCOUT_PUBLIC_DATA?.model;
  if (
    explorerForm && explorerControls && precisionRange && precisionValue && sensitivityResult && estimateFill &&
    perfilBase && modeloAula && window.SCOUT_CORE?.predict
  ) {
    const indicePrecision = modeloAula.features.indexOf("Precisión de pase ficticia");
    const estimacionInicial = window.SCOUT_CORE.predict(perfilBase, modeloAula)?.score;
    const formato = new Intl.NumberFormat("es-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    if (indicePrecision >= 0 && Number.isFinite(estimacionInicial)) {
      function actualizarExploracion() {
        const precision = Number(precisionRange.value);
        const x = perfilBase.x.map((valor, indice) => indice === indicePrecision ? precision : valor);
        const perfilVariado = { ...perfilBase, x };
        const estimacion = window.SCOUT_CORE.predict(perfilVariado, modeloAula)?.score;
        if (!Number.isFinite(estimacion)) return;
        const diferencia = estimacion - estimacionInicial;
        const cambio = Math.abs(diferencia) < 0.005
          ? "La estimación no cambia respecto al perfil inicial."
          : `${diferencia > 0 ? "Sube" : "Baja"} ${formato.format(Math.abs(diferencia))} frente a la estimación inicial de ${formato.format(estimacionInicial)}.`;
        precisionValue.value = `${precision} %`;
        precisionValue.textContent = `${precision} %`;
        sensitivityResult.textContent = `Estimación con ${precision} % de precisión: ${formato.format(estimacion)} pases ficticios por 90 minutos. ${cambio} No equivale a un resultado observado.`;
        const posicion = Math.max(0, Math.min(100, ((estimacion - 40) / 60) * 100));
        estimateFill.style.width = `${posicion}%`;
      }
      explorerControls.hidden = false;
      explorerControls.disabled = false;
      precisionRange.addEventListener("input", actualizarExploracion);
      explorerForm.addEventListener("reset", () => window.requestAnimationFrame(actualizarExploracion));
      actualizarExploracion();
    }
  }

  if (!form || !feedback) return;

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const answer = new FormData(form).get("maeMeaning");
    if (!answer) {
      feedback.className = "quiz-feedback is-error";
      feedback.textContent = "Selecciona una respuesta antes de comprobarla.";
      return;
    }
    if (answer === "right") {
      feedback.className = "quiz-feedback";
      feedback.textContent = "Correcto. El MAE promedia las diferencias absolutas entre estimaciones y valores observados en estos 60 perfiles ficticios. No es un porcentaje ni asegura el error de cada caso futuro.";
      return;
    }
    feedback.className = "quiz-feedback is-error";
    feedback.textContent = answer === "percent"
      ? "No es un porcentaje. 3,80 indica una distancia media en la unidad del objetivo: pases por 90 minutos."
      : "No es una garantía para partidos futuros. Resume el error de este examen sintético y no permite saber el error de cada caso individual.";
  });
})();
