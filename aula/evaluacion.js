// Prepara una copia de las respuestas en el dispositivo, sin enviarlas ni guardarlas.
(function () {
  const formulario = document.querySelector("#evaluationForm");
  const botonDescarga = document.querySelector("#downloadAnswers");
  const botonera = document.querySelector("[data-requires-js]");
  const estado = document.querySelector("#evaluationStatus");

  if (!formulario || !botonDescarga || !botonera || !estado) return;

  botonera.hidden = false;

  const preguntas = [
    ["1. La idea principal", "respuesta1"],
    ["2. Un posible uso en un club", "respuesta2"],
    ["3. Entrenamiento y examen", "respuesta3"],
    ["4. Datos y conclusiones", "respuesta4"],
    ["5. Qué significa una cifra", "respuesta5"],
    ["6. Dudas o partes confusas", "respuesta6"],
    ["7. Qué cambiarías", "respuesta7"],
  ];
  const valoraciones = [
    ["Qué es el machine learning", "claridad-concepto"],
    ["Cómo funciona la gráfica", "claridad-grafica"],
    ["Qué significan las cifras", "claridad-cifras"],
    ["Qué se puede y no se puede concluir", "claridad-limites"],
  ];

  botonDescarga.addEventListener("click", function () {
    const respuestas = preguntas.map(([titulo, id]) => [
      titulo,
      document.querySelector(`#${id}`).value.trim(),
    ]);
    const marcadas = valoraciones.map(([titulo, nombre]) => [
      titulo,
      formulario.querySelector(`[name="${nombre}"]:checked`)?.value || "Sin respuesta",
    ]);
    const contacto = document.querySelector("#contacto").value.trim();
    const hayRespuesta = respuestas.some(([, texto]) => texto)
      || marcadas.some(([, texto]) => texto !== "Sin respuesta");

    if (!hayRespuesta && !contacto) {
      estado.textContent = "Escribe una respuesta o marca una opción. Puedes dejar el resto en blanco.";
      return;
    }

    const lineas = [
      "Evaluación del Aula de Línea de Pase",
      "Respuestas voluntarias. Este archivo se ha creado en tu dispositivo; la página no lo ha enviado ni guardado.",
      "",
      ...respuestas.flatMap(([titulo, texto]) => [titulo, texto || "(Sin respuesta)", ""]),
      "Valoración de claridad",
      ...marcadas.map(([titulo, valor]) => `${titulo}: ${valor}`),
    ];

    if (contacto) lineas.push("", `Contacto opcional para recibir respuesta: ${contacto}`);

    lineas.push(
      "",
      "Antes de compartir este archivo, revísalo y elimina cualquier detalle personal que no quieras incluir.",
    );

    const archivo = new Blob([lineas.join("\n")], { type: "text/plain;charset=utf-8" });
    const urlTemporal = URL.createObjectURL(archivo);
    const enlace = document.createElement("a");
    enlace.href = urlTemporal;
    enlace.download = "evaluacion-linea-de-pase-respuestas.txt";
    enlace.hidden = true;
    document.body.append(enlace);
    enlace.click();
    enlace.remove();
    window.setTimeout(() => URL.revokeObjectURL(urlTemporal), 1000);

    estado.textContent = "Archivo descargado. Léelo antes de compartirlo; no se ha enviado a Línea de Pase.";
  });

  formulario.addEventListener("reset", function () {
    window.setTimeout(() => {
      estado.textContent = "Formulario borrado. Las respuestas no se guardan en la página.";
    }, 0);
  });
})();
