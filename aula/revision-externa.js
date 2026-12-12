// Prepara una copia local de la revisión sin enviarla ni guardarla en el navegador.
(() => {
  const formulario = document.querySelector("#reviewForm");
  const boton = document.querySelector("#downloadReview");
  const aviso = document.querySelector("#reviewStatus");

  if (!formulario || !boton || !aviso) return;

  const valor = (nombre) => formulario.elements.namedItem(nombre)?.value.trim() || "";
  const estado = (nombre) => valor(nombre) || "No evaluado";

  function fechaLocal() {
    const hoy = new Date();
    const partes = [hoy.getFullYear(), hoy.getMonth() + 1, hoy.getDate()];
    return partes.map((parte, indice) => String(parte).padStart(indice === 0 ? 4 : 2, "0")).join("-");
  }

  function generarRevision() {
    const fecha = fechaLocal();
    const documento = {
      formato: "linea-de-pase.revision-externa.v1",
      versionAula: document.querySelector('meta[name="application-version"]').content,
      fecha,
      revisor: {
        area: valor("reviewerRole"),
        identificadorOpcional: valor("reviewerAlias"),
        relacionesDeclaradas: valor("conflicts"),
      },
      metodoYEstadistica: {
        preguntaYEtiqueta: estado("methodQuestion"),
        separacionDeMuestras: estado("methodSplit"),
        referenciasYMetricas: estado("methodBaselines"),
        incertidumbreYLimites: estado("methodUncertainty"),
        observaciones: valor("methodNotes"),
      },
      interpretacionFutbolistica: {
        eventosYOrientacion: estado("footballEvents"),
        preguntaYAlcance: estado("footballQuestion"),
        contextoNecesario: valor("footballContext"),
        observaciones: valor("footballNotes"),
      },
      fuentesYDerechos: {
        fuentesYCondiciones: estado("rightsSources"),
        elementosDeTerceros: estado("rightsThirdParty"),
        recomendaciones: valor("rightsNotes"),
      },
      recomendacionGeneral: valor("overallRecommendation") || "Sin recomendación",
      cambiosPrioritarios: valor("priorityChanges"),
    };

    const archivo = new Blob([JSON.stringify(documento, null, 2)], { type: "application/json;charset=utf-8" });
    const direccion = URL.createObjectURL(archivo);
    const enlace = document.createElement("a");
    enlace.href = direccion;
    enlace.download = `revision-externa-linea-de-pase-${fecha}.json`;
    enlace.hidden = true;
    document.body.append(enlace);
    enlace.click();
    enlace.remove();
    window.setTimeout(() => URL.revokeObjectURL(direccion), 1000);

    aviso.textContent = "Archivo descargado. Revisa su contenido; el Aula no lo ha enviado ni guardado.";
    aviso.focus();
  }

  boton.addEventListener("click", generarRevision);
  formulario.addEventListener("reset", () => {
    aviso.textContent = "";
  });
})();
