// Coordina la selección del fichero y presenta el diagnóstico sin mostrar sus celdas.
(function () {
  "use strict";

  const ESQUEMA = window.ValidadorCsvEsquema;
  const LIMITE_BYTES = ESQUEMA.limits.maxFileSizeBytes;
  const formulario = document.querySelector("#csvForm");
  const selector = document.querySelector("#csvFile");
  const estado = document.querySelector("#csvStatus");
  const resultados = document.querySelector("#csvResults");
  const resumen = document.querySelector("#resultSummary");
  const lista = document.querySelector("#issueList");
  const fechaInforme = document.querySelector("#reportDate");
  const botonInforme = document.querySelector("#printReport");

  function mostrarEstado(mensaje, tipo) {
    estado.textContent = mensaje;
    estado.dataset.state = tipo || "";
  }

  function limpiarResultado() {
    resultados.hidden = true;
    resumen.textContent = "";
    lista.replaceChildren();
    fechaInforme.textContent = "";
    botonInforme.hidden = true;
    mostrarEstado("Aún no has seleccionado ningún archivo.");
  }

  function presentar(analisis) {
    const errores = analisis.errores;
    const avisos = analisis.avisos;
    const etiquetaErrores = errores === 1 ? "error" : "errores";
    const etiquetaAvisos = avisos === 1 ? "aviso" : "avisos";
    const etiquetaFilas = analisis.filas === 1 ? "fila" : "filas";
    const estadoGeneral = analisis.valido
      ? `Formato compatible: ${analisis.filas.toLocaleString("es-ES")} ${etiquetaFilas} de eventos, sin errores estructurales.`
      : `Hay ${errores.toLocaleString("es-ES")} ${etiquetaErrores} que debes revisar antes de continuar.`;
    mostrarEstado(estadoGeneral, analisis.valido ? "success" : "error");

    resumen.textContent = `${analisis.filas.toLocaleString("es-ES")} ${etiquetaFilas} · ${errores.toLocaleString("es-ES")} ${etiquetaErrores} · ${avisos.toLocaleString("es-ES")} ${etiquetaAvisos}. Separador detectado: ${analisis.separador === "\t" ? "tabulador" : analisis.separador === ";" ? "punto y coma" : "coma"}.`;
    fechaInforme.textContent = `Comprobación realizada el ${new Intl.DateTimeFormat("es-ES", { dateStyle: "long", timeStyle: "short" }).format(new Date())}. No se incluyen los datos originales del archivo.`;
    lista.replaceChildren();
    const tope = ESQUEMA.limits.maxDisplayedIssueExamples;
    analisis.incidencias.slice(0, tope).forEach((incidencia) => {
      const elemento = document.createElement("li");
      elemento.dataset.level = incidencia.nivel;
      elemento.textContent = `${incidencia.nivel === "error" ? "Error" : "Aviso"}, fila ${incidencia.fila}: ${incidencia.mensaje}`;
      lista.append(elemento);
    });
    if (analisis.totalIncidencias > tope) {
      const resto = document.createElement("li");
      resto.textContent = `Se muestran las primeras ${tope} descripciones de ${analisis.totalIncidencias.toLocaleString("es-ES")} incidencias.`;
      lista.append(resto);
    }
    if (analisis.incidenciasOmitidas > 0) {
      const limite = document.createElement("li");
      limite.textContent = `Por rendimiento, no se guardaron ${analisis.incidenciasOmitidas.toLocaleString("es-ES")} descripciones adicionales. Los recuentos sí las incluyen.`;
      lista.append(limite);
    }
    if (!analisis.totalIncidencias) {
      const elemento = document.createElement("li");
      elemento.textContent = "No se detectaron errores ni avisos con las comprobaciones disponibles.";
      lista.append(elemento);
    }
    resultados.hidden = false;
    botonInforme.hidden = false;
  }

  formulario.addEventListener("submit", async (evento) => {
    evento.preventDefault();
    const archivo = selector.files && selector.files[0];
    limpiarResultado();

    if (!archivo) {
      mostrarEstado("Selecciona un archivo CSV antes de continuar.", "error");
      return;
    }
    if (!archivo.name.toLowerCase().endsWith(".csv")) {
      mostrarEstado("Selecciona un archivo con extensión .csv.", "error");
      return;
    }
    if (archivo.size > LIMITE_BYTES) {
      mostrarEstado("El archivo supera el límite de 5 MB. Prueba con una muestra más pequeña.", "error");
      return;
    }

    mostrarEstado("Leyendo el archivo en este navegador…");
    try {
      const texto = await archivo.text();
      presentar(window.ValidadorCsv.validarCsv(texto));
    } catch (error) {
      mostrarEstado(`No se pudo leer el CSV: ${error.message}`, "error");
    }
  });

  formulario.addEventListener("reset", () => {
    window.setTimeout(limpiarResultado, 0);
  });

  botonInforme.addEventListener("click", () => window.print());
})();
