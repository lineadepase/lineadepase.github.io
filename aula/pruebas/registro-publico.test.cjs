const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { validarRegistro, renderizarSeccion, reemplazarSeccion, extraerSeccion } = require("./registro-revisiones-publicas.cjs");

const root = path.resolve(__dirname, "..");
const html = fs.readFileSync(path.join(root, "transparencia.html"), "utf8");

function registro(revisiones = []) {
  return {
    formato: "linea-de-pase.registro-decisiones-publicas.v1",
    version: "10.70.0",
    actualizado: "2026-12-12",
    estado: revisiones.length ? "revisiones-publicadas" : "sin-revisiones-publicadas",
    revisiones,
    nota: "Registro de publicación.",
  };
}

function revision(id = "R-001") {
  return {
    id,
    fecha: "2026-12-10",
    areas: ["Método y estadística", "Fuentes y derechos"],
    alcance: "Revisión del protocolo y las fuentes utilizadas.",
    decision: "Aceptar parcialmente",
    evidencia: "Se verificaron los criterios documentados en el protocolo.",
    cambios: "Añadir una aclaración sobre el alcance de la muestra.",
    estado: "En curso",
  };
}

test("la página se genera desde el registro vacío sin afirmar que no hubo comentarios privados", () => {
  const datos = registro();
  validarRegistro(datos, "10.70.0");
  const seccion = renderizarSeccion(datos);
  assert.match(seccion, /No hay revisiones independientes aprobadas para publicación/);
  assert.match(seccion, /no confirma si se recibieron comentarios privados/);
  assert.doesNotMatch(seccion, /<table/);
  assert.equal(extraerSeccion(html), seccion);
});

test("las decisiones válidas se renderizan en una tabla y se escapa el HTML del texto", () => {
  const entrada = revision();
  entrada.evidencia = "Contraste de fuente: <script>alert(1)</script>";
  const datos = registro([entrada]);
  validarRegistro(datos, "10.70.0");
  const seccion = renderizarSeccion(datos);
  assert.match(seccion, /Revisiones independientes publicadas: 1/);
  assert.match(seccion, /R-001/);
  assert.match(seccion, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
  assert.doesNotMatch(seccion, /<script>/);
  const pagina = reemplazarSeccion(html, datos);
  assert.equal(extraerSeccion(pagina), seccion);
  assert.doesNotMatch(pagina, /No hay revisiones independientes aprobadas para publicación/);
});

test("rechaza identidades, fechas imposibles, decisiones no catalogadas y estados incoherentes", () => {
  const conIdentidad = revision();
  conIdentidad.revisor = "Persona identificable";
  assert.throws(() => validarRegistro(registro([conIdentidad]), "10.70.0"), /campos identificativos/);

  const fechaImposible = revision();
  fechaImposible.fecha = "2026-02-31";
  assert.throws(() => validarRegistro(registro([fechaImposible]), "10.70.0"), /debe ser real/);

  const decisionDesconocida = revision();
  decisionDesconocida.decision = "Aprobada por todos";
  assert.throws(() => validarRegistro(registro([decisionDesconocida]), "10.70.0"), /decisión.*no es válida/);

  const estadoVacioIncorrecto = registro();
  estadoVacioIncorrecto.estado = "revisiones-publicadas";
  assert.throws(() => validarRegistro(estadoVacioIncorrecto, "10.70.0"), /debe reflejar/);
});

test("rechaza el desfase de versión y los identificadores repetidos", () => {
  assert.throws(() => validarRegistro(registro(), "10.71.0"), /no coincide/);
  assert.throws(() => validarRegistro(registro([revision("R-001"), revision("R-001")]), "10.70.0"), /duplicado/);
});
