// Define y presenta el registro que se muestra en transparencia.
const estadosRegistro = new Set(["sin-revisiones-publicadas", "revisiones-publicadas"]);
const camposIdentidad = /^(nombre|nombreCompleto|revisor|identidad|email|correo|entidad|afiliacion)$/i;
// Estas comprobaciones detectan identificadores frecuentes en campos libres;
// no sustituyen la lectura humana ni pretenden reconocer nombres propios.
const patronesIdentificativosTexto = [
  [/[\w.+-]+@[\w.-]+\.[A-Z]{2,}/i, "posible correo electrónico"],
  [/(?:https?:\/\/|www\.)\S+/i, "posible dirección web o perfil personal"],
  [/(?<!\w)(?:\+\d{1,3}|00\d{1,3})(?:[ .()-]*\d){6,12}(?!\w)/, "posible teléfono con prefijo internacional"],
  [/(?<!\d)(?:\+?34[\s.-]?)?[6789]\d{2}[\s.-]?\d{3}[\s.-]?\d{3}(?!\d)/, "posible número de teléfono"],
];
const camposObligatorios = ["id", "fecha", "areas", "alcance", "decision", "evidencia", "cambios", "estado"];
const areasPermitidas = new Set(["Método y estadística", "Interpretación futbolística", "Fuentes y derechos"]);
const decisionesPermitidas = new Set(["Aceptar", "Aceptar parcialmente", "No aceptar", "Pendiente"]);
const seguimientoPermitido = new Set(["Pendiente", "En curso", "Resuelta"]);
const inicioMarcador = "<!-- INICIO REGISTRO PÚBLICO GENERADO -->";
const finMarcador = "<!-- FIN REGISTRO PÚBLICO GENERADO -->";

function exigir(condicion, mensaje) {
  if (!condicion) throw new Error(mensaje);
}

function fechaValida(fecha) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha || "")) return false;
  const fechaParseada = new Date(`${fecha}T00:00:00Z`);
  return Number.isFinite(fechaParseada.getTime()) && fechaParseada.toISOString().slice(0, 10) === fecha;
}

function revisarCamposIdentidad(valor, ruta = "registro") {
  if (!valor || typeof valor !== "object") return;
  for (const [clave, contenido] of Object.entries(valor)) {
    exigir(!camposIdentidad.test(clave), `No publiques campos identificativos (${ruta}.${clave}).`);
    revisarCamposIdentidad(contenido, `${ruta}.${clave}`);
  }
}

function revisarTextoPublico(valor, ruta) {
  if (typeof valor !== "string") return;
  for (const [patron, tipo] of patronesIdentificativosTexto) {
    exigir(!patron.test(valor), `Revisa ${ruta}: se detectó un ${tipo}; elimina los datos personales antes de publicar.`);
  }
}

function validarRegistro(registro, versionEsperada) {
  exigir(registro?.formato === "linea-de-pase.registro-decisiones-publicas.v1", "El formato del registro público no coincide.");
  exigir(registro.version === versionEsperada, `La versión del registro (${registro.version}) no coincide con site-config.js (${versionEsperada}).`);
  exigir(fechaValida(registro.actualizado), "El campo actualizado debe contener una fecha real con formato AAAA-MM-DD.");
  exigir(Array.isArray(registro.revisiones), "revisiones debe ser una lista.");
  exigir(estadosRegistro.has(registro.estado), "El estado del registro no es válido.");
  exigir((registro.revisiones.length === 0) === (registro.estado === "sin-revisiones-publicadas"), "El estado debe reflejar si hay revisiones publicadas.");
  revisarCamposIdentidad(registro);

  const identificadores = new Set();
  for (const [indice, revision] of registro.revisiones.entries()) {
    for (const campo of camposObligatorios) exigir(Object.hasOwn(revision, campo), `La revisión ${indice + 1} no incluye «${campo}».`);
    exigir(typeof revision.id === "string" && /^[A-Z0-9-]{2,24}$/.test(revision.id), `El identificador de la revisión ${indice + 1} no es válido.`);
    exigir(!identificadores.has(revision.id), `El identificador ${revision.id} está duplicado.`);
    identificadores.add(revision.id);
    exigir(fechaValida(revision.fecha), `La fecha de ${revision.id} debe ser real y usar AAAA-MM-DD.`);
    exigir(Array.isArray(revision.areas) && revision.areas.length > 0 && revision.areas.every((area) => areasPermitidas.has(area)) && new Set(revision.areas).size === revision.areas.length, `Las áreas de ${revision.id} no son válidas.`);
    exigir(decisionesPermitidas.has(revision.decision), `La decisión de ${revision.id} no es válida.`);
    exigir(seguimientoPermitido.has(revision.estado), `El estado de seguimiento de ${revision.id} no es válido.`);
    for (const campo of ["alcance", "decision", "evidencia", "cambios", "estado"]) {
      exigir(typeof revision[campo] === "string" && revision[campo].trim().length > 0, `${revision.id}: completa «${campo}».`);
    }
    for (const campo of ["alcance", "evidencia", "cambios"]) revisarTextoPublico(revision[campo], `${revision.id}.${campo}`);
  }
}

function escaparHtml(valor) {
  return String(valor ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function celdas(revision) {
  return [
    revision.id,
    revision.fecha,
    revision.areas.join(" · "),
    revision.alcance,
    revision.decision,
    revision.evidencia,
    revision.cambios,
    revision.estado,
  ].map((valor) => `<td>${escaparHtml(valor)}</td>`).join("");
}

function renderizarSeccion(registro) {
  const contenido = registro.revisiones.length === 0
    ? `<p><strong>No hay revisiones independientes aprobadas para publicación en este registro.</strong> Esto no confirma si se recibieron comentarios privados; indica que todavía no se ha documentado y aprobado una revisión para hacerla pública.</p>`
    : `<p><strong>Revisiones independientes publicadas: ${registro.revisiones.length}.</strong> El registro recoge únicamente conclusiones revisadas para difusión; no incluye nombres ni comentarios originales.</p>
        <div class="public-review-table-wrap" tabindex="0" role="region" aria-label="Tabla desplazable de revisiones independientes publicadas">
          <table class="public-review-table">
            <caption>Alcance, decisiones y cambios documentados</caption>
            <thead><tr><th scope="col">Código</th><th scope="col">Fecha</th><th scope="col">Áreas</th><th scope="col">Alcance</th><th scope="col">Decisión</th><th scope="col">Evidencia</th><th scope="col">Cambios acordados</th><th scope="col">Estado</th></tr></thead>
            <tbody>${registro.revisiones.map((revision) => `<tr>${celdas(revision)}</tr>`).join("\n            ")}</tbody>
          </table>
        </div>`;

  return `<div class="public-review-log" aria-labelledby="registro-revisiones-publicas">
        <h3 id="registro-revisiones-publicas">Registro público de revisiones y decisiones</h3>
        ${contenido}
        <p>El registro excluye identificadores y comentarios originales. Antes de generarlo se buscan correos, direcciones web y posibles teléfonos, incluidos algunos formatos internacionales. Las descripciones resumidas también requieren una revisión manual para detectar nombres u otros datos personales o confidenciales.</p>
        <a href="registro-revisiones-publicas.json" download>Descargar registro estructurado (JSON)</a>
      </div>`;
}

function reemplazarSeccion(html, registro) {
  const patron = new RegExp(`${inicioMarcador}[\\s\\S]*?${finMarcador}`);
  exigir(patron.test(html), "No se encontraron los marcadores de la sección generada en transparencia.html.");
  return html.replace(patron, `${inicioMarcador}\n      ${renderizarSeccion(registro)}\n      ${finMarcador}`);
}

function extraerSeccion(html) {
  const patron = new RegExp(`${inicioMarcador}([\\s\\S]*?)${finMarcador}`);
  return html.match(patron)?.[1]?.replace(/\r\n/g, "\n").trim() || null;
}

module.exports = { validarRegistro, renderizarSeccion, reemplazarSeccion, extraerSeccion, inicioMarcador, finMarcador };
