const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { validarRegistro, renderizarSeccion, reemplazarSeccion, extraerSeccion } = require("./registro-revisiones-publicas.cjs");

const root = path.resolve(__dirname, "..");
const html = fs.readFileSync(path.join(root, "transparencia.html"), "utf8");
const version = fs.readFileSync(path.join(root, "site-config.js"), "utf8").match(/version:\s*"([^"]+)"/)?.[1];

function registro(revisiones = []) {
  return {
    formato: "linea-de-pase.registro-decisiones-publicas.v1",
    version,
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
  validarRegistro(datos, version);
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
  validarRegistro(datos, version);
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
  assert.throws(() => validarRegistro(registro([conIdentidad]), version), /campos identificativos/);

  const fechaImposible = revision();
  fechaImposible.fecha = "2026-02-31";
  assert.throws(() => validarRegistro(registro([fechaImposible]), version), /debe ser real/);

  const decisionDesconocida = revision();
  decisionDesconocida.decision = "Aprobada por todos";
  assert.throws(() => validarRegistro(registro([decisionDesconocida]), version), /decisión.*no es válida/);

  const estadoVacioIncorrecto = registro();
  estadoVacioIncorrecto.estado = "revisiones-publicadas";
  assert.throws(() => validarRegistro(estadoVacioIncorrecto, version), /debe reflejar/);
});

test("detecta datos de contacto en descripciones antes de generar la publicación", () => {
  for (const [campo, texto] of [
    ["alcance", "Consulta recibida en scout@example.org"],
    ["evidencia", "Perfil revisado: https://example.org/perfil/123"],
    ["cambios", "Contacto telefónico +34 600 123 456"],
    ["alcance", "Número de contacto: +1 (202) 555-0101"],
    ["evidencia", "Llamada internacional: 0044 20 7946 0958"],
  ]) {
    const entrada = revision();
    entrada[campo] = texto;
    assert.throws(() => validarRegistro(registro([entrada]), version), /se detectó un .*elimina los datos personales/);
  }
});

test("rechaza el desfase de versión y los identificadores repetidos", () => {
  assert.throws(() => validarRegistro(registro(), "versión-distinta"), /no coincide/);
  assert.throws(() => validarRegistro(registro([revision("R-001"), revision("R-001")]), version), /duplicado/);
});
