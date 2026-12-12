// Comprueba que la página pública coincide con las revisiones registradas.
const fs = require("node:fs");
const path = require("node:path");
const { validarRegistro, renderizarSeccion, extraerSeccion } = require("./registro-revisiones-publicas.cjs");

const carpeta = path.resolve(__dirname, "..");

function auditar() {
  const registro = JSON.parse(fs.readFileSync(path.join(carpeta, "registro-revisiones-publicas.json"), "utf8"));
  const configuracion = fs.readFileSync(path.join(carpeta, "site-config.js"), "utf8");
  const pagina = fs.readFileSync(path.join(carpeta, "transparencia.html"), "utf8");
  const version = configuracion.match(/version:\s*"(\d+\.\d+\.\d+)"/)?.[1];

  validarRegistro(registro, version);
  const seccionActual = extraerSeccion(pagina);
  if (!seccionActual) throw new Error("No se encontró la sección generada en la página de transparencia.");
  if (seccionActual !== renderizarSeccion(registro)) {
    throw new Error("La sección pública no coincide con el JSON. Ejecuta node aula/pruebas/generar-registro-revisiones.cjs.");
  }
  console.log(`Registro correcto y sincronizado: ${registro.revisiones.length} revisiones públicas (${registro.estado}).`);
  console.warn("Revisión humana necesaria: comprueba que las descripciones libres no revelen identidades ni datos confidenciales.");
}

try {
  auditar();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
