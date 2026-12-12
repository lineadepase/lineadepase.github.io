// Actualiza la sección pública de transparencia desde el registro JSON validado.
const fs = require("node:fs");
const path = require("node:path");
const { validarRegistro, reemplazarSeccion } = require("./registro-revisiones-publicas.cjs");

const carpeta = path.resolve(__dirname, "..");
const rutaDatos = path.join(carpeta, "registro-revisiones-publicas.json");
const rutaPagina = path.join(carpeta, "transparencia.html");
const registro = JSON.parse(fs.readFileSync(rutaDatos, "utf8"));
const configuracion = fs.readFileSync(path.join(carpeta, "site-config.js"), "utf8");
const version = configuracion.match(/version:\s*"(\d+\.\d+\.\d+)"/)?.[1];

try {
  validarRegistro(registro, version);
  const original = fs.readFileSync(rutaPagina, "utf8");
  const actualizado = reemplazarSeccion(original, registro);
  fs.writeFileSync(rutaPagina, actualizado, "utf8");
  console.log(`Sección de transparencia generada desde ${registro.revisiones.length} revisiones públicas (${registro.version}).`);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
