// Corrige el repaso en el navegador; nunca persiste ni transmite las respuestas.
(() => {
  const preguntas = [...document.querySelectorAll("[data-question]")];
  const comprobar = document.getElementById("checkAnswers");
  const reiniciar = document.getElementById("resetAnswers");
  const resumen = document.getElementById("overallFeedback");

  if (!preguntas.length || !comprobar || !reiniciar || !resumen) return;

  const explicaciones = {
    q1: {
      examples: "El modelo ajusta una regla matemática a partir de ejemplos y variables definidas por las personas. No comprende el juego como un entrenador.",
      football: "Un modelo calcula relaciones a partir de los datos que recibe; no tiene la comprensión contextual de una persona que analiza fútbol.",
      truth: "Una regla aprendida con unos ejemplos puede fallar en otros contextos. Hay que examinarla con datos pertinentes y vigilar sus límites.",
    },
    q2: {
      reserved: "Los casos reservados permiten medir el resultado en ejemplos que no se usaron para ajustar la regla. Aun así, una prueba pequeña o sintética no acredita el rendimiento en fútbol real.",
      more: "Si los casos reservados se incorporan al ajuste, ya no sirven como comprobación independiente de ese modelo.",
      perfect: "Una evaluación informa sobre los casos y condiciones probados; no garantiza que el modelo nunca falle en el futuro.",
    },
    q3: {
      mean: "MAE es el error medio absoluto. En este ejemplo su unidad es pases por 90 minutos y resume los 60 perfiles ficticios del examen; no es un porcentaje ni el error exacto de cada caso.",
      percent: "El MAE no es un porcentaje de acierto. En este ejemplo se expresa en pases por 90 minutos.",
      every: "3,80 es un promedio de los casos examinados; algunos errores individuales pueden ser mayores o menores.",
    },
    q4: {
      synthetic: "El conjunto se fabricó para explicar el proceso. No contiene partidos ni jugadores reales y no permite concluir cómo rendiría un futbolista.",
      players: "Los perfiles son inventados: no ofrecen evidencia sobre futbolistas ni fichajes reales.",
      cause: "Una relación aprendida no demuestra que una variable cause otra. Haría falta un diseño de investigación adecuado y datos pertinentes.",
    },
    q5: {
      baseline: "Una referencia sencilla ayuda a comprobar si el modelo mejora una regla básica en los mismos casos. Que supere una referencia sintética no lo valida para uso deportivo real.",
      hide: "La comparación no oculta errores: permite verlos junto a una solución básica para interpretarlos mejor.",
      license: "El rendimiento del modelo no concede derechos de uso. La licencia de los datos se revisa por separado.",
    },
    q6: {
      human: "La máquina puede aportar una estimación, pero el equipo responsable debe contrastarla con contexto, vídeo y calidad de los datos antes de decidir.",
      model: "Procesar muchos números no da al modelo autoridad para decidir ni comprensión completa del contexto futbolístico.",
      score: "Una cifra aislada no basta. Importan la pregunta, los errores, el contexto, los datos y la revisión profesional.",
    },
  };

  comprobar.addEventListener("click", () => {
    let aciertos = 0;
    let respondidas = 0;

    preguntas.forEach((tarjeta, indice) => {
      const correcta = tarjeta.dataset.answer;
      const seleccionada = tarjeta.querySelector("input:checked");
      const mensaje = tarjeta.querySelector(".answer-feedback");
      const nombre = `q${indice + 1}`;

      mensaje.hidden = false;
      mensaje.dataset.correct = String(Boolean(seleccionada && seleccionada.value === correcta));

      if (!seleccionada) {
        mensaje.innerHTML = `<strong>Te falta responder.</strong> ${explicaciones[nombre][correcta]}`;
        return;
      }

      respondidas += 1;
      if (seleccionada.value === correcta) aciertos += 1;
      const etiqueta = seleccionada.value === correcta ? "Correcto." : "Revisa esta respuesta.";
      mensaje.innerHTML = `<strong>${etiqueta}</strong> ${explicaciones[nombre][seleccionada.value]}`;
    });

    resumen.textContent = respondidas === preguntas.length
      ? `Has acertado ${aciertos} de ${preguntas.length}. Usa las explicaciones para repasar; esta cifra no es una nota ni se guarda.`
      : `Has respondido ${respondidas} de ${preguntas.length}. Mira las explicaciones y completa las que faltan.`;
    resumen.classList.add("is-visible");
    resumen.focus();
  });

  reiniciar.addEventListener("click", () => {
    preguntas.forEach((tarjeta) => {
      tarjeta.querySelectorAll("input").forEach((opcion) => { opcion.checked = false; });
      const mensaje = tarjeta.querySelector(".answer-feedback");
      mensaje.hidden = true;
      delete mensaje.dataset.correct;
      mensaje.textContent = "";
    });
    resumen.textContent = "";
    resumen.classList.remove("is-visible");
    document.querySelector("#questions-title")?.focus();
  });
})();
