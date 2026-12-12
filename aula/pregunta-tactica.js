// Redacta la pregunta elegida en esta página, sin enviar ni guardar los campos.
(function () {
  "use strict";
  const form = document.getElementById("tacticalQuestionForm");
  const output = document.getElementById("questionText");
  if (!form || !output) return;

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const values = new FormData(form);
    const phase = values.get("fase");
    const context = values.get("contexto");
    const outcome = values.get("resultado");
    if (![phase, context, outcome].every((value) => typeof value === "string" && value.length > 0)) return;
    output.textContent = `Durante ${phase} ${context}, ¿qué proporción de las acciones termina con ${outcome}?`;
  });
})();
