// Calcula las huellas con los bytes que Git tiene preparados para el siguiente commit.
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { execFileSync } = require("node:child_process");
const vm = require("node:vm");

const root = path.resolve(__dirname, "..");
const manifestPath = path.join(root, "MANIFIESTO.json");
const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
const staged = (file) => execFileSync("git", ["show", `:aula/${file}`]);
const config = staged("site-config.js").toString("utf8");
const version = config.match(/version:\s*"([^"]+)"/)?.[1];
const releaseDate = config.match(/releaseDate:\s*"(\d{4}-\d{2}-\d{2})"/)?.[1];
const dataSandbox = {};
vm.runInNewContext(staged("data.js").toString("utf8"), dataSandbox);
const data = dataSandbox.SCOUT_PUBLIC_DATA;

for (const file of ["amenaza.html", "amenaza.css", "amenaza.js", "amenaza-datos.js",
  "investigacion-real/analizar_amenaza.py", "investigacion-real/test_analizar_amenaza.py",
  "investigacion-real/metodo-amenaza.md", "pruebas/navegador/amenaza.spec.cjs",
  "pruebas/amenaza.test.cjs", "comparador-perfiles-core.js", "comparador-perfiles.js", "perfiles-pase.html", "perfiles-pase.css", "perfiles-pase.js",
  "perfiles-pase-datos.js", "investigacion-real/analizar_perfiles.py",
  "investigacion-real/metodo-perfiles.md", "investigacion-real/test_analizar_perfiles.py",
  "pruebas/perfiles-pase.test.cjs", "pruebas/navegador/perfiles-pase.spec.cjs"]) {
  manifest.files[file] ||= "";
}

if (!version || !releaseDate) throw new Error("Faltan la versión o la fecha en site-config.js.");
if (!data?.model?.sha256 || !Array.isArray(data.catalogs)) {
  throw new Error("No se pudo leer el modelo sintético preparado para Git.");
}
manifest.version = version;
manifest.date = releaseDate;
manifest.model_sha256 = data.model.sha256;
manifest.profiles = data.catalogs.reduce((total, catalog) => total + catalog.players.length, 0);
manifest.syntheticOnly = Boolean(
  data.model.syntheticOnly &&
  data.catalogs.every((catalog) => catalog.synthetic && catalog.players.every((player) => player.synthetic)),
);
if (!manifest.syntheticOnly) throw new Error("El manifiesto solo admite datos sintéticos en esta entrega.");

// Añade al manifiesto los nuevos recursos didácticos y sus comprobaciones.
for (const file of ["validador-csv-esquema.js", "esquema-eventos-csv.json", "pruebas/generar-esquema-csv.cjs", "ficha-modelo.json", "pruebas/generar-ficha-modelo.cjs", "pruebas/navegador/ficha-modelo.spec.cjs", "practicas-estabilidad.css", "pruebas/navegador/practicas-estabilidad.spec.cjs", "pruebas/navegador/practicas-muestra.spec.cjs", "modelo-paso-a-paso.html", "modelo-paso-a-paso.css", "modelo-paso-a-paso.js", "pruebas/navegador/modelo-paso-a-paso.spec.cjs", "modelo-paso-a-paso.pdf", "pruebas/navegador/modelo-paso-a-paso-pdf.spec.cjs", "pruebas/navegador/generar-modelo-pdf.cjs", "pruebas/navegador/actualizar-metadatos-modelo-pdf.py", "ficha-ejemplo-modelo.html", "ficha-ejemplo-modelo.css", "ficha-ejemplo-modelo.pdf", "pruebas/navegador/generar-ficha-ejemplo-pdf.cjs", "pruebas/navegador/actualizar-metadatos-ficha-ejemplo.py", "guia-docente.html", "guia-docente.css", "pregunta-tactica.js", "guia-docente.pdf", "actividad-pregunta.html", "actividad-pregunta.css", "actividad-pregunta.pdf", "pruebas/navegador/actividad-pregunta.spec.cjs", "pruebas/navegador/generar-actividad-pregunta-pdf.cjs", "pruebas/navegador/actualizar-metadatos-actividad-pregunta.py", "pruebas/navegador/guia-docente.spec.cjs", "pruebas/navegador/generar-guia-docente-pdf.cjs", "pruebas/navegador/actualizar-metadatos-guia-docente.py", "pruebas/navegador/autoevaluacion.spec.cjs", "autoevaluacion.html", "autoevaluacion.css", "autoevaluacion.js", "pruebas/navegador/accesibilidad.spec.cjs", "pruebas/navegador/contraste-cabeceras.spec.cjs", "pruebas/navegador/contraste-graficas.spec.cjs", "pruebas/navegador/navegacion-teclado.spec.cjs", "pruebas/publicacion-remota.cjs", "pruebas/actualizar-manifiesto.cjs", "pruebas/data.test.cjs", "pruebas/publicacion.test.cjs", "estudio-pases.html", "estudio-pases.css", "estudio-pases.pdf", "investigacion-real/README.md", "investigacion-real/analizar_pases.py", "investigacion-real/requirements.txt", "investigacion-real/resultados-laliga-2017-2018.json", "investigacion-real/test_analizar_pases.py", "pruebas/navegador/guia-publica.spec.cjs", "pruebas/navegador/generar-estudio-pases-pdf.cjs", "pruebas/navegador/actualizar-metadatos-estudio-pases.py", "validacion-dfl.html", "validacion-dfl.css", "validacion-dfl.pdf", "share-card-dfl.png", "pruebas/generar-share-card-dfl.py", "investigacion-real/protocolo-validacion-dfl.md", "investigacion-real/resultados-validacion-dfl.json", "investigacion-real/validar_dfl.py", "investigacion-real/test_validar_dfl.py", "pruebas/navegador/validacion-dfl.spec.cjs", "pruebas/navegador/generar-validacion-dfl-pdf.cjs", "pruebas/navegador/actualizar-metadatos-validacion-dfl.py", "validacion-competicion.html", "validacion-competicion.pdf", "investigacion-real/protocolo-validacion-externa.md", "investigacion-real/diagnosticos-validacion-externa.md", "investigacion-real/resultados-validacion-externa.json", "investigacion-real/validar_competicion.py", "investigacion-real/test_validar_competicion.py", "pruebas/navegador/validacion-competicion.spec.cjs", "pruebas/navegador/generar-validacion-competicion-pdf.cjs", "pruebas/navegador/actualizar-metadatos-validacion-competicion.py", "registro-revision-metodologica-licencias.md", "registro-revisiones-publicas.json", "plantilla-revision-externa.md", "pruebas/auditar-registro-revisiones.cjs", "pruebas/registro-revisiones-publicas.cjs", "pruebas/generar-registro-revisiones.cjs", "pruebas/registro-publico.test.cjs", "pruebas/auditar-resultados-publicados.py", "pruebas/auditar-pdfs.py", "pruebas/renderizar-markdown-pdf.py", "pruebas/navegador/generar-documentos-markdown-pdf.cjs", "fichas-resultados.html", "fichas-resultados.css", "fichas-resultados.js", "transparencia.html", "transparencia.css", "transparencia.pdf", "pruebas/navegador/transparencia.spec.cjs", "revision-externa.html", "revision-externa.css", "revision-externa.js", "pruebas/navegador/revision-externa.spec.cjs", "consolidar-revisiones.html", "consolidar-revisiones.css", "consolidar-revisiones.js", "pruebas/navegador/consolidar-revisiones.spec.cjs", "pruebas/navegador/generar-transparencia-pdf.cjs", "pruebas/navegador/actualizar-metadatos-transparencia.py"]) {
  manifest.files[file] ||= "";
}

for (const file of ["validacion-afriskaut.html", "validacion-afriskaut.css", "validacion-afriskaut.pdf", "share-card-afriskaut.png", "pruebas/generar-share-card-afriskaut.py", "investigacion-real/protocolo-validacion-afriskaut.md", "investigacion-real/resultados-validacion-afriskaut.json", "investigacion-real/validar_afriskaut.py", "investigacion-real/test_validar_afriskaut.py", "pruebas/navegador/validacion-afriskaut.spec.cjs", "pruebas/navegador/generar-validacion-afriskaut-pdf.cjs", "pruebas/navegador/actualizar-metadatos-validacion-afriskaut.py"]) { manifest.files[file] ||= ""; }

for (const file of ["cinco-ligas.html", "estudio-xg-360.html", "logo-statsbomb.png", "xg-360-brier.png",
  "xg-360-calibracion.png", "investigacion-real/estado-cientifico-y-mejoras.md",
  "investigacion-real/inventario-statsbomb-open-data.md", "investigacion-real/protocolo-transferencia-cinco-ligas.md",
  "investigacion-real/resultados-transferencia-cinco-ligas.json", "investigacion-real/validar_cinco_ligas.py",
  "investigacion-real/publicar_cinco_ligas.py", "investigacion-real/statsbomb_xg/README.md",
  "investigacion-real/statsbomb_xg/protocolo-xg-360.md", "investigacion-real/statsbomb_xg/datos.py",
  "investigacion-real/statsbomb_xg/variables.py", "investigacion-real/statsbomb_xg/modelo.py",
  "investigacion-real/statsbomb_xg/ejecutar.py", "investigacion-real/statsbomb_xg/graficos.py",
  "investigacion-real/statsbomb_xg/inspeccionar_muestra.py",
  "investigacion-real/statsbomb_xg/publicar_resumen.py", "investigacion-real/statsbomb_xg/requirements.txt",
  "pruebas/auditar-datos-statsbomb-publicos.py", "pruebas/navegador/cinco-ligas.spec.cjs",
  "pruebas/navegador/estudio-xg-360.spec.cjs"]) manifest.files[file] ||= "";

// Incluye el laboratorio y sus pruebas reproducibles.
for (const file of ["decisiones.html", "decisiones.css", "decisiones.js", "decisiones-core.js",
  "decisiones-datos.js", "investigacion-real/analizar_decisiones.py",
  "investigacion-real/test_analizar_decisiones.py", "investigacion-real/metodo-decisiones.md",
  "pruebas/decisiones.test.cjs", "pruebas/navegador/decisiones.spec.cjs",
  "validacion-decisiones-datos.js", "investigacion-real/validar_decisiones.py",
  "investigacion-real/metodo-validacion-decisiones.md", "investigacion-real/test_validar_decisiones.py",
  "pruebas/validacion-decisiones.test.cjs", "investigacion-real/lectura-validacion-decisiones.md",
  "comparacion-modelos-datos.js", "investigacion-real/comparar_modelos_pase.py",
  "investigacion-real/metodo-modelos-pase.md", "investigacion-real/test_comparar_modelos_pase.py",
  "pruebas/comparacion-modelos.test.cjs",
  "diagnostico-pases-datos.js", "investigacion-real/diagnosticar_pases.py",
  "investigacion-real/diagnostico-pases.md", "investigacion-real/test_diagnosticar_pases.py",
  "pruebas/diagnostico-pases.test.cjs", "secuencias-datos.js", "sensibilidad-datos.js",
  "informe-secuencias.pdf", "investigacion-real/estudiar_secuencias.py",
  "investigacion-real/sensibilidad_pases.py", "investigacion-real/publicar_sensibilidad.py",
  "investigacion-real/generar_informe_secuencias.py", "investigacion-real/metodo-secuencias.md",
  "investigacion-real/test_estudiar_secuencias.py", "pruebas/secuencias.test.cjs", "informe-secuencias.html", "informe-secuencias.css",
  "pruebas/navegador/generar-informe-secuencias.cjs",
  "estilos-datos.js", "ventanas-datos.js", "investigacion-real/estudiar_estilos.py",
  "investigacion-real/validar_ventanas.py", "investigacion-real/metodo-estilos.md",
  "investigacion-real/test_estudiar_estilos.py", "pruebas/estilos.test.cjs"]) manifest.files[file] ||= "";

for (const file of ["contexto-colectivo-datos.js", "investigacion-real/estudiar_contexto_colectivo.py",
  "investigacion-real/metodo-contexto-colectivo.md", "investigacion-real/test_contexto_colectivo.py",
  "pruebas/contexto-colectivo.test.cjs"]) manifest.files[file] ||= "";

for (const file of ["ajuste-rival-datos.js", "investigacion-real/evaluar_ajuste_rival.py",
  "investigacion-real/test_ajuste_rival.py", "investigacion-real/metodo-ajuste-rival.md",
  "investigacion-real/protocolo-temporada-reservada.md", "pruebas/ajuste-rival.test.cjs"]) manifest.files[file] ||= "";

for (const file of Object.keys(manifest.files)) {
  manifest.files[file] = crypto.createHash("sha256").update(staged(file)).digest("hex");
}

fs.writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, "utf8");
console.log(`Manifiesto ${version} actualizado con ${Object.keys(manifest.files).length} huellas de Git.`);
