// Reúne las respuestas en memoria y deja las decisiones bajo control de quien revisa.
(() => {
  const selector = document.querySelector("#reviewFiles");
  const aviso = document.querySelector("#importStatus");
  const zonaResultados = document.querySelector("#reviewResults");
  const tabla = document.querySelector("#countsTable");
  const resumenCobertura = document.querySelector("#coverageSummary");
  const listaRecomendaciones = document.querySelector("#recommendationCounts");
  const comentarios = document.querySelector("#reviewDetails");
  const seguimiento = document.querySelector("#decisionTracker");
  const sintesis = document.querySelector("#reviewSynthesis");
  const conclusion = document.querySelector("#reviewConclusion");
  const botonResumen = document.querySelector("#downloadSummary");
  const botonAcciones = document.querySelector("#downloadActions");
  const botonInforme = document.querySelector("#downloadReport");
  const botonLimpiar = document.querySelector("#clearReviews");
  const version = document.querySelector('meta[name="application-version"]')?.content || "";

  if (!selector || !aviso || !zonaResultados || !tabla || !seguimiento || !sintesis || !conclusion || !botonResumen || !botonAcciones || !botonInforme || !botonLimpiar) return;

  const maxArchivos = 15;
  const maxBytes = 1_048_576;
  const estados = ["No evaluado", "Correcto para este alcance", "Requiere ajuste", "No puedo evaluarlo"];
  const opcionesRecomendacion = [
    "Sin recomendación",
    "Puede difundirse con sus límites actuales",
    "Debe corregirse antes de difundirse",
    "No recomendaría difundirlo todavía",
    "La evidencia no permite recomendar",
  ];
  const categorias = [
    {
      clave: "metodoYEstadistica",
      nombre: "Método y estadística",
      preguntas: [
        ["preguntaYEtiqueta", "Pregunta, etiqueta y exclusiones"],
        ["separacionDeMuestras", "Separación de muestras"],
        ["referenciasYMetricas", "Referencias y métricas"],
        ["incertidumbreYLimites", "Incertidumbre y límites"],
      ],
      comentarios: [["observaciones", "Observaciones metodológicas"]],
    },
    {
      clave: "interpretacionFutbolistica",
      nombre: "Interpretación futbolística",
      preguntas: [
        ["eventosYOrientacion", "Eventos y orientación"],
        ["preguntaYAlcance", "Pregunta y alcance"],
      ],
      comentarios: [
        ["contextoNecesario", "Contexto que falta"],
        ["observaciones", "Observaciones futbolísticas"],
      ],
    },
    {
      clave: "fuentesYDerechos",
      nombre: "Fuentes y derechos",
      preguntas: [
        ["fuentesYCondiciones", "Fuentes y condiciones declaradas"],
        ["elementosDeTerceros", "Elementos de terceros"],
      ],
      comentarios: [["recomendaciones", "Recomendaciones sobre fuentes y derechos"]],
    },
  ];

  let revisiones = [];
  let observaciones = [];

  const elemento = (etiqueta, clase, texto) => {
    const nodo = document.createElement(etiqueta);
    if (clase) nodo.className = clase;
    if (texto !== undefined) nodo.textContent = texto;
    return nodo;
  };

  function validarRevision(valor) {
    if (!valor || valor.formato !== "linea-de-pase.revision-externa.v1") return "El formato no corresponde a la revisión del Aula.";
    if (!/^\d+\.\d+\.\d+$/.test(valor.versionAula || "")) return "Falta la versión de origen.";
    if (!/^\d{4}-\d{2}-\d{2}$/.test(valor.fecha || "")) return "La fecha no tiene el formato esperado.";
    if (!opcionesRecomendacion.includes(valor.recomendacionGeneral || "")) return "La recomendación general no es válida.";
    for (const categoria of categorias) {
      const datos = valor[categoria.clave];
      if (!datos || typeof datos !== "object" || Array.isArray(datos)) return `Falta el apartado «${categoria.nombre}».`;
      for (const [clave] of categoria.preguntas) {
        if (!estados.includes(datos[clave] || "No evaluado")) return `Una respuesta de «${categoria.nombre}» no es válida.`;
      }
      for (const [clave] of categoria.comentarios) {
        if (datos[clave] !== undefined && typeof datos[clave] !== "string") return `Un comentario de «${categoria.nombre}» no tiene el formato esperado.`;
      }
    }
    if (valor.cambiosPrioritarios !== undefined && typeof valor.cambiosPrioritarios !== "string") return "La lista de cambios prioritarios no tiene el formato esperado.";
    return "";
  }

  function valorRespuesta(revision, categoria, clave) {
    return revision[categoria.clave][clave] || "No evaluado";
  }

  function contarRespuestas() {
    return categorias.map((categoria) => ({
      categoria,
      filas: categoria.preguntas.map(([clave, nombre]) => ({
        nombre,
        conteo: Object.fromEntries(estados.map((estado) => [
          estado,
          revisiones.filter((revision) => valorRespuesta(revision, categoria, clave) === estado).length,
        ])),
      })),
    }));
  }

  function dibujarTabla() {
    const tablaDatos = elemento("table", "counts-table");
    const encabezado = elemento("thead");
    const filaEncabezado = elemento("tr");
    ["Criterio", ...estados].forEach((nombre) => filaEncabezado.append(elemento("th", "", nombre)));
    encabezado.append(filaEncabezado);
    tablaDatos.append(encabezado);
    const cuerpo = elemento("tbody");

    for (const { categoria, filas } of contarRespuestas()) {
      filas.forEach((dato, indice) => {
        const fila = elemento("tr");
        const encabezadoFila = elemento(indice === 0 ? "th" : "td", "", dato.nombre);
        if (indice === 0) {
          encabezadoFila.scope = "row";
          encabezadoFila.dataset.area = categoria.nombre;
        }
        fila.append(encabezadoFila);
        estados.forEach((estado) => fila.append(elemento("td", "", String(dato.conteo[estado]))));
        cuerpo.append(fila);
      });
    }

    tablaDatos.append(cuerpo);
    tabla.replaceChildren(tablaDatos);
  }

  function dibujarRecomendaciones() {
    const conteo = new Map(opcionesRecomendacion.map((texto) => [texto, 0]));
    revisiones.forEach((revision) => conteo.set(revision.recomendacionGeneral || "Sin recomendación", (conteo.get(revision.recomendacionGeneral || "Sin recomendación") || 0) + 1));
    const elementos = [...conteo.entries()].filter(([, cantidad]) => cantidad > 0);
    listaRecomendaciones.replaceChildren(...elementos.map(([texto, cantidad]) => elemento("li", "", `${texto}: ${cantidad}`)));
  }

  function dibujarComentarios() {
    const tarjetas = revisiones.map((revision, indice) => {
      const detalle = elemento("details", "review-record");
      detalle.append(elemento("summary", "", `Revisión ${String(indice + 1).padStart(2, "0")} · ${revision.fecha} · versión ${revision.versionAula}`));
      categorias.forEach((categoria) => {
        const respuestas = categoria.preguntas.map(([clave, nombre]) => `${nombre}: ${valorRespuesta(revision, categoria, clave)}`);
        detalle.append(elemento("h3", "", categoria.nombre));
        respuestas.forEach((respuesta) => detalle.append(elemento("p", "", respuesta)));
        categoria.comentarios.forEach(([clave, nombre]) => {
          const comentario = revision[categoria.clave][clave]?.trim();
          if (!comentario) return;
          detalle.append(elemento("h4", "", nombre));
          detalle.append(elemento("p", "review-comment", comentario));
        });
      });
      if (revision.cambiosPrioritarios?.trim()) {
        detalle.append(elemento("h3", "", "Cambios prioritarios indicados"));
        detalle.append(elemento("p", "review-comment", revision.cambiosPrioritarios.trim()));
      }
      return detalle;
    });
    comentarios.replaceChildren(...tarjetas);
  }

  function obtenerObservaciones() {
    let numero = 0;
    return contarRespuestas().flatMap(({ categoria, filas }) => filas
      .filter((fila) => fila.conteo["Requiere ajuste"] > 0)
      .map((fila) => {
        numero += 1;
        return {
          codigo: `O${String(numero).padStart(2, "0")}`,
          area: categoria.nombre,
          criterio: fila.nombre,
          cantidad: fila.conteo["Requiere ajuste"],
        };
      }));
  }

  function crearSelector(etiqueta, campo, opciones) {
    const grupo = elemento("label", "decision-field");
    grupo.append(elemento("span", "", etiqueta));
    const control = elemento("select");
    control.dataset.field = campo;
    opciones.forEach((opcion) => {
      const item = elemento("option", "", opcion);
      item.value = opcion;
      control.append(item);
    });
    grupo.append(control);
    return grupo;
  }

  function crearNota(etiqueta, campo) {
    const grupo = elemento("label", "decision-field decision-field-wide");
    grupo.append(elemento("span", "", etiqueta));
    const control = elemento("textarea");
    control.dataset.field = campo;
    control.rows = 3;
    control.maxLength = 2000;
    grupo.append(control);
    return grupo;
  }

  function dibujarSeguimiento() {
    observaciones = obtenerObservaciones();
    sintesis.value = "";
    conclusion.value = "";
    if (!observaciones.length) {
      seguimiento.replaceChildren(elemento("p", "empty-tracker", "No hay criterios marcados «Requiere ajuste». Puedes revisar igualmente los comentarios antes de redactar una conclusión."));
      return;
    }

    const tarjetas = observaciones.map((observacion) => {
      const tarjeta = elemento("article", "decision-card");
      tarjeta.dataset.code = observacion.codigo;
      tarjeta.append(elemento("p", "decision-code", `${observacion.codigo} · ${observacion.cantidad} ${observacion.cantidad === 1 ? "revisión" : "revisiones"} marcaron este criterio`));
      tarjeta.append(elemento("h3", "", `${observacion.area}: ${observacion.criterio}`));
      const campos = elemento("div", "decision-fields");
      campos.append(crearSelector("Prioridad acordada", "prioridad", ["Sin decidir", "Baja", "Media", "Alta"]));
      campos.append(crearSelector("Decisión", "decision", ["Pendiente de valoración", "Aceptar para revisión", "Aplicar cambio", "Rechazar con justificación", "Pedir aclaración"]));
      campos.append(crearSelector("Seguimiento", "estado", ["Pendiente", "En curso", "Resuelto"]));
      campos.append(crearNota("Motivo y alcance de la decisión", "motivo"));
      campos.append(crearNota("Cambio acordado o evidencia necesaria", "evidencia"));
      tarjeta.append(campos);
      return tarjeta;
    });
    seguimiento.replaceChildren(...tarjetas);
  }

  function leerDecisiones() {
    return observaciones.map((observacion) => {
      const tarjeta = seguimiento.querySelector(`[data-code="${observacion.codigo}"]`);
      const valor = (campo) => tarjeta?.querySelector(`[data-field="${campo}"]`)?.value || "";
      return { ...observacion, prioridad: valor("prioridad"), decision: valor("decision"), estado: valor("estado"), motivo: valor("motivo").trim(), evidencia: valor("evidencia").trim() };
    });
  }

  function dibujar() {
    const cobertura = categorias.map((categoria) => {
      const cantidad = revisiones.filter((revision) => categoria.preguntas.some(([clave]) => valorRespuesta(revision, categoria, clave) !== "No evaluado")).length;
      return `${categoria.nombre.toLowerCase()}: ${cantidad} de ${revisiones.length}`;
    });
    resumenCobertura.textContent = `${revisiones.length} revisiones importadas. Respuestas registradas por área: ${cobertura.join("; ")}.`;
    dibujarTabla();
    dibujarRecomendaciones();
    dibujarComentarios();
    dibujarSeguimiento();
    zonaResultados.hidden = false;
    botonResumen.disabled = false;
    botonAcciones.disabled = false;
    botonInforme.disabled = false;
    botonLimpiar.disabled = false;
  }

  function fechaLocal() {
    const hoy = new Date();
    return [hoy.getFullYear(), hoy.getMonth() + 1, hoy.getDate()]
      .map((parte, indice) => String(parte).padStart(indice === 0 ? 4 : 2, "0"))
      .join("-");
  }

  function vaciarResultados() {
    revisiones = [];
    zonaResultados.hidden = true;
    tabla.replaceChildren();
    resumenCobertura.textContent = "";
    listaRecomendaciones.replaceChildren();
    comentarios.replaceChildren();
    seguimiento.replaceChildren();
    observaciones = [];
    sintesis.value = "";
    conclusion.value = "";
    botonResumen.disabled = true;
    botonAcciones.disabled = true;
    botonInforme.disabled = true;
    botonLimpiar.disabled = true;
  }

  function informarError(mensaje) {
    selector.value = "";
    aviso.textContent = mensaje;
    aviso.dataset.state = "error";
  }

  function descargar(nombre, contenido, tipo) {
    const archivo = new Blob([contenido], { type: tipo });
    const direccion = URL.createObjectURL(archivo);
    const enlace = document.createElement("a");
    enlace.href = direccion;
    enlace.download = nombre;
    enlace.hidden = true;
    document.body.append(enlace);
    enlace.click();
    enlace.remove();
    window.setTimeout(() => URL.revokeObjectURL(direccion), 1000);
  }

  function exportarResumen() {
    const fecha = fechaLocal();
    const resumen = {
      formato: "linea-de-pase.resumen-revisiones.v1",
      versionHerramienta: version,
      fecha,
      totalRevisiones: revisiones.length,
      coberturaPorArea: Object.fromEntries(categorias.map((categoria) => [
        categoria.nombre,
        revisiones.filter((revision) => categoria.preguntas.some(([clave]) => valorRespuesta(revision, categoria, clave) !== "No evaluado")).length,
      ])),
      respuestasPorCriterio: contarRespuestas().flatMap(({ categoria, filas }) => filas.map((fila) => ({
        area: categoria.nombre,
        criterio: fila.nombre,
        recuentos: fila.conteo,
      }))),
      recomendacionesGenerales: Object.fromEntries(opcionesRecomendacion.map((recomendacion) => [
        recomendacion,
        revisiones.filter((revision) => (revision.recomendacionGeneral || "Sin recomendación") === recomendacion).length,
      ])),
      datosOmitidos: ["nombres y códigos de revisores", "entidades", "relaciones declaradas", "comentarios textuales", "nombres de archivo"],
      advertencia: "Los recuentos describen solo los archivos importados. No son representativos ni sustituyen la lectura y valoración humana de la evidencia.",
    };
    descargar(`resumen-revisiones-linea-de-pase-${fecha}.json`, JSON.stringify(resumen, null, 2), "application/json;charset=utf-8");
    aviso.textContent = "Resumen descargado. No incluye nombres, entidades ni comentarios textuales.";
    aviso.dataset.state = "success";
  }

  function escaparCsv(valor) {
    const texto = String(valor);
    const seguro = /^[\t\r\n ]*[=+@-]/.test(texto) ? `'${texto}` : texto;
    return `"${seguro.replaceAll('"', '""')}"`;
  }

  function exportarAcciones() {
    const cabecera = ["Código local", "Área", "Criterio", "Revisiones que marcaron ajuste", "Prioridad", "Decisión", "Motivo y alcance", "Cambio acordado o evidencia necesaria", "Seguimiento"];
    const lineas = [cabecera.map(escaparCsv).join(",")];
    leerDecisiones().forEach((fila) => lineas.push([
      fila.codigo,
      fila.area,
      fila.criterio,
      fila.cantidad,
      fila.prioridad,
      fila.decision,
      fila.motivo,
      fila.evidencia,
      fila.estado,
    ].map(escaparCsv).join(",")));
    const fecha = fechaLocal();
    descargar(`matriz-decisiones-revision-linea-de-pase-${fecha}.csv`, `\uFEFF${lineas.join("\r\n")}\r\n`, "text/csv;charset=utf-8");
    const pendientes = lineas.length - 1;
    aviso.textContent = pendientes
      ? `Matriz descargada con ${pendientes} criterios. Revisa las notas añadidas: el archivo puede contener información personal.`
      : "Matriz descargada sin criterios marcados «Requiere ajuste». Revisa también los comentarios antes de cerrar la revisión.";
    aviso.dataset.state = "success";
  }

  function textoMarkdown(valor) {
    return String(valor || "")
      .replaceAll("\\", "\\\\")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll("|", "\\|")
      .replaceAll("\r\n", "\n")
      .replaceAll("\r", "\n")
      .split("\n")
      .map((linea) => linea.replace(/^\s*([#>+-])/, "\\$1"))
      .join("<br>");
  }

  function exportarInforme() {
    const fecha = fechaLocal();
    const conteos = contarRespuestas();
    const decisiones = leerDecisiones();
    const cobertura = categorias.map((categoria) => {
      const evaluadas = revisiones.filter((revision) => categoria.preguntas.some(([clave]) => valorRespuesta(revision, categoria, clave) !== "No evaluado")).length;
      return `- ${categoria.nombre}: ${evaluadas} de ${revisiones.length} revisiones con alguna respuesta evaluable`;
    });
    const tabla = [
      "| Área | Criterio | Correcto | Requiere ajuste | No evaluado | No puedo evaluarlo |",
      "|---|---|---:|---:|---:|---:|",
      ...conteos.flatMap(({ categoria, filas }) => filas.map((fila) => `| ${categoria.nombre} | ${fila.nombre} | ${fila.conteo["Correcto para este alcance"]} | ${fila.conteo["Requiere ajuste"]} | ${fila.conteo["No evaluado"]} | ${fila.conteo["No puedo evaluarlo"]} |`)),
    ];
    const tablaDecisiones = decisiones.length
      ? ["| Código | Área y criterio | Revisiones con ajuste | Prioridad | Decisión | Motivo y alcance | Evidencia o cambio | Seguimiento |", "|---|---|---:|---|---|---|---|---|", ...decisiones.map((fila) => `| ${fila.codigo} | ${textoMarkdown(`${fila.area}: ${fila.criterio}`)} | ${fila.cantidad} | ${textoMarkdown(fila.prioridad)} | ${textoMarkdown(fila.decision)} | ${textoMarkdown(fila.motivo || "Sin completar")} | ${textoMarkdown(fila.evidencia || "Sin completar")} | ${textoMarkdown(fila.estado)} |`)]
      : ["No hubo criterios marcados «Requiere ajuste» en los archivos importados. Esto no sustituye la lectura de los comentarios ni demuestra que no haya aspectos que mejorar."];
    const contenido = [
      "# Borrador de síntesis de revisión externa",
      "",
      `- Proyecto: Línea de Pase · Aula de datos` ,
      `- Fecha de preparación: ${fecha}`,
      `- Formularios importados: ${revisiones.length}`,
      `- Herramienta: ${version}`,
      "",
      "## Cobertura",
      ...cobertura,
      "",
      "## Respuestas por criterio",
      ...tabla,
      "",
      "## Decisiones tomadas por la persona responsable",
      ...tablaDecisiones,
      "",
      "## Síntesis tras leer las revisiones",
      sintesis.value.trim() ? textoMarkdown(sintesis.value.trim()) : "Pendiente de redactar tras leer los comentarios y valorar su evidencia.",
      "",
      "## Conclusión y límites",
      conclusion.value.trim() ? textoMarkdown(conclusion.value.trim()) : "Pendiente de valoración humana. No extraer conclusiones únicamente de los recuentos.",
      "",
      "## Alcance de este documento",
      "Este archivo organiza las respuestas seleccionadas en este dispositivo. Los recuentos describen solo esos formularios: no son representativos ni confirman por sí mismos un hallazgo. La síntesis y la conclusión, si se completaron, son texto aportado manualmente y requieren revisión antes de difundirse.",
      "Los comentarios originales, nombres, entidades y nombres de archivo no se incluyen. El texto manual puede identificar personas si se añaden nombres u otros datos: revísalo antes de compartir el documento.",
      "",
    ].join("\n");
    descargar(`borrador-informe-revision-linea-de-pase-${fecha}.md`, contenido, "text/markdown;charset=utf-8");
    aviso.textContent = "Borrador descargado. Comprueba el texto escrito y los límites antes de compartirlo.";
    aviso.dataset.state = "success";
  }

  async function importarArchivos() {
    const archivos = Array.from(selector.files || []);
    if (!archivos.length) return;
    vaciarResultados();
    aviso.dataset.state = "";
    if (archivos.length > maxArchivos) {
      informarError(`Selecciona como máximo ${maxArchivos} archivos.`);
      return;
    }
    const demasiadoGrande = archivos.find((archivo) => archivo.size > maxBytes);
    if (demasiadoGrande) {
      informarError("Cada archivo debe pesar como máximo 1 MB. No se importó ninguno.");
      return;
    }

    let textos;
    try {
      textos = await Promise.all(archivos.map((archivo) => archivo.text()));
    } catch {
      informarError("No se pudieron leer los archivos seleccionados. No se importó ninguno.");
      return;
    }
    const registros = [];
    const huellas = new Set();
    for (let indice = 0; indice < textos.length; indice += 1) {
      let registro;
      try {
        registro = JSON.parse(textos[indice]);
      } catch {
        informarError(`El archivo ${indice + 1} no contiene JSON válido. No se importó ningún archivo.`);
        return;
      }
      const error = validarRevision(registro);
      if (error) {
        informarError(`El archivo ${indice + 1} no se reconoce como una revisión válida. ${error} No se importó ningún archivo.`);
        return;
      }
      if (huellas.has(textos[indice])) {
        informarError(`El archivo ${indice + 1} duplica otro archivo seleccionado. Quita los duplicados y vuelve a intentarlo.`);
        return;
      }
      huellas.add(textos[indice]);
      registros.push(registro);
    }

    revisiones = registros;
    dibujar();
    aviso.textContent = `${revisiones.length} archivos válidos importados en este dispositivo. Nada se ha enviado ni guardado.`;
    aviso.dataset.state = "success";
  }

  function limpiar() {
    selector.value = "";
    vaciarResultados();
    aviso.textContent = "Se quitaron los archivos de esta sesión.";
    aviso.dataset.state = "";
    selector.focus();
  }

  selector.addEventListener("change", importarArchivos);
  botonResumen.addEventListener("click", exportarResumen);
  botonAcciones.addEventListener("click", exportarAcciones);
  botonInforme.addEventListener("click", exportarInforme);
  botonLimpiar.addEventListener("click", limpiar);
})();
