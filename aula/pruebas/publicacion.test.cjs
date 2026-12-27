const test = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");

test("la marca compartida está disponible para la vista local del Aula", () => {
  const logo = path.resolve(root, "..", "assets/marca/logo-intro.webp");
  const servidor = read("pruebas/navegador/server.cjs");
  assert.ok(fs.statSync(logo).size > 1000, "Debe estar presente el logotipo compartido del sitio");
  assert.match(read("index.html"), /src="\/assets\/marca\/logo-intro\.webp"/);
  assert.match(servidor, /"\.webp": "image\/webp"/);
});

test("las vistas previas sociales de todas las páginas llevan imágenes actuales del Aula", () => {
  const manifest = JSON.parse(read("MANIFIESTO.json"));
  const paginas = Object.keys(manifest.files).filter((file) => file.endsWith(".html"));
  for (const file of paginas) {
    const html = read(file);
    for (const [atributo, valor] of [["property", "og:image"], ["name", "twitter:image"]]) {
      const meta = [...html.matchAll(/<meta\b[^>]*>/gi)].map(([tag]) => tag)
        .find((tag) => new RegExp(`\\b${atributo}="${valor}"`, "i").test(tag));
      assert.ok(meta, `${file} debe incluir ${valor}`);
      const url = new URL(meta.match(/\bcontent="([^"]*)"/i)?.[1] || "");
      assert.equal(url.origin, "https://lineadepase.com", `${file}: dominio de ${valor}`);
      assert.ok(url.pathname.startsWith("/aula/"), `${file}: ruta de ${valor}`);
      assert.equal(url.searchParams.get("v"), manifest.version, `${file}: versión de ${valor}`);
    }
  }
});

test("la autoevaluación está integrada y deja las respuestas solo en pantalla", () => {
  const pagina = read("autoevaluacion.html");
  const script = read("autoevaluacion.js");
  const guia = read("index.html");
  const recorrido = read("modelo-paso-a-paso.html");
  assert.match(pagina, /<html lang="es"/);
  assert.match(pagina, /connect-src 'none'/);
  assert.equal((pagina.match(/data-question/g) || []).length, 6);
  assert.match(pagina, /no guarda las respuestas, no las envía/i);
  assert.match(guia, /href="autoevaluacion\.html">Repasar lo aprendido en seis preguntas/);
  assert.match(recorrido, /href="autoevaluacion\.html">Abrir la autoevaluación/);
  assert.match(read("privacidad.html"), /repaso interactivo de seis preguntas también se corrige en la memoria/);
  assert.doesNotMatch(script, /fetch\(|XMLHttpRequest|sendBeacon|localStorage|sessionStorage/);
  assert.ok(fs.statSync(path.join(root, "autoevaluacion.css")).isFile());
  assert.ok(fs.statSync(path.join(root, "pruebas/navegador/autoevaluacion.spec.cjs")).isFile());
});

test("el laboratorio carga una sola vez sus módulos en el orden esperado", () => {
  const html = read("laboratorio.html");
  const scripts = [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"[^>]*>/g)]
    .map((match) => match[1]);
  const localScripts = scripts.filter((src) => !src.startsWith("/assets/"));
  assert.deepEqual(localScripts, ["site-config.js", "data.js", "core.js", "app.js"]);
  for (const sharedScript of [
    "/assets/linea2-scrolltop.js",
    "/assets/linea2-compartir.js",
    "/assets/linea2-navigation.js",
  ]) {
    assert.equal(scripts.filter((src) => src === sharedScript).length, 1, sharedScript);
  }
});

test("la guía pública enlaza la ficha metodológica y los documentos descargables", () => {
  const guide = read("index.html");
  const lab = read("laboratorio.html");
  const evaluation = read("evaluacion.html");
  const printGuide = read("guia-imprimible.html");
  const pilotProtocol = read("protocolo-piloto.md");
  const researchGuide = read("investigacion.html");
  const dataSources = read("fuentes-datos.html");
  const transparency = read("transparencia.html");
  const csvValidator = read("validar-datos.html");
  const teacherGuide = read("guia-docente.html");
  const tacticalWorksheet = read("actividad-pregunta.html");
  assert.match(guide, /href="ficha-modelo\.md"/);
  assert.match(guide, /href="modelo-paso-a-paso\.html">Seguir el ejemplo del Aula paso a paso/);
  assert.match(guide, /href="guia-docente\.html">Abrir guía para docentes y talleres/);
  assert.match(guide, /href="actividad-pregunta\.html">Probar la actividad para plantear una pregunta táctica/);
  assert.match(guide, /href="actividad-pregunta\.pdf"[^>]*download/);
  assert.match(teacherGuide, /Glosario breve de esta actividad/);
  assert.match(teacherGuide, /href="actividad-pregunta\.html">Abrir la ficha imprimible/);
  assert.match(teacherGuide, /href="actividad-pregunta\.pdf"[^>]*download/);
  assert.match(tacticalWorksheet, /De una situación futbolística a una pregunta/);
  assert.match(tacticalWorksheet, /no analiza partidos ni entrena un modelo/);
  assert.match(guide, /href="modelo-paso-a-paso\.pdf" download="Guia-modelo-machine-learning-Linea-de-Pase\.pdf">Descargar el recorrido paso a paso \(PDF\)/);
  assert.match(guide, /href="evaluacion\.html"/);
  assert.match(guide, /href="evaluacion_usuarios\.pdf"[^>]*download/);
  assert.match(guide, /href="evaluacion_usuarios\.docx"[^>]*download/);
  assert.match(lab, /href="manual-uso\.pdf"[^>]*download/);
  assert.match(lab, /href="evaluacion_usuarios\.pdf"[^>]*download/);
  assert.match(lab, /href="evaluacion_usuarios\.docx"[^>]*download/);
  assert.match(lab, /href="evaluacion\.html"/);
  assert.match(printGuide, /href="guia-imprimible\.pdf"[^>]*download/);
  assert.match(guide, /href="investigacion\.html">Cómo plantear una investigación/);
  assert.match(read("conclusiones.html"), /href="investigacion\.html">Cómo plantear una investigación/);
  assert.match(researchGuide, /https:\/\/lineadepase\.com\/aula\/investigacion\.html/);
  assert.match(researchGuide, /datos sintéticos|perfiles inventados/i);
  assert.match(researchGuide, /StatsBomb Open Data bajo sus condiciones públicas/i);
  assert.match(researchGuide, /href="fuentes-datos\.html"/);
  assert.match(dataSources, /perfiles sintéticos/i);
  assert.match(dataSources, /Licencia MIT/);
  assert.match(dataSources, /CC BY-NC 4\.0/);
  assert.match(dataSources, /solicitud de autorización/i);
  assert.match(dataSources, /prohíbe facilitar los datos a terceros y explotar comercialmente tanto los datos como los análisis derivados/i);
  assert.match(dataSources, /no se publicarán los eventos de StatsBomb en CSV, JSON/i);
  assert.match(dataSources, /href="https:\/\/github\.com\/hudl\/open-data\/blob\/master\/LICENSE\.pdf"/);
  assert.match(dataSources, /estudio exploratorio de xG utiliza datos abiertos/i);
  assert.match(dataSources, /href="transparencia\.html">Ver el estado de método y revisión/);
  assert.match(guide, /href="transparencia\.html">Método, resultados y revisiones pendientes/);
  assert.match(transparency, /revisión externa futbolística y estadística/);
  assert.match(transparency, /StatsBomb Open Data/);
  assert.match(transparency, /0,1809 frente a 0,1767/);
  assert.match(transparency, /Referencia por zona; global: 0,1751/);
  assert.match(transparency, /StatsBomb.*estudio exploratorio de xG/);
  assert.match(transparency, /href="registro-revision-metodologica-licencias\.md" download/);
  assert.match(transparency, /href="transparencia\.pdf" download/);
  assert.equal(fs.readFileSync(path.join(root, "transparencia.pdf")).subarray(0, 5).toString(), "%PDF-");
  assert.ok(fs.statSync(path.join(root, "pruebas/auditar-resultados-publicados.py")).isFile());
  assert.match(transparency, /href="revision-externa\.html">Abrir el formulario de revisión independiente/);
  const peerReview = read("revision-externa.html");
  const peerReviewScript = read("revision-externa.js");
  assert.match(peerReview, /estudio exploratorio de xG utiliza StatsBomb Open Data/i);
  assert.match(peerReview, /El formulario no lo envía, no lo guarda/);
  assert.match(peerReview, /connect-src 'none'/);
  assert.doesNotMatch(peerReviewScript, /fetch\(|XMLHttpRequest|sendBeacon|localStorage|sessionStorage/);
  assert.match(peerReviewScript, /revision-externa\.v1/);
  assert.match(read("pruebas/navegador/accesibilidad.spec.cjs"), /formulario de revisión externa/);
  assert.match(read("pruebas/navegador/revision-externa.spec.cjs"), /exporta las observaciones sin transmitirlas/);
  assert.match(dataSources, /href="https:\/\/github\.com\/hudl\/open-data\/blob\/master\/README\.md"/);
  assert.match(dataSources, /href="https:\/\/github\.com\/metrica-sports\/sample-data"/);
  assert.match(dataSources, /href="https:\/\/github\.com\/SkillCorner\/opendata"/);
  assert.match(dataSources, /href="https:\/\/github\.com\/fm-devlab\/11footy-dataset"/);
  assert.match(csvValidator, /El análisis se realiza en tu navegador/);
  assert.match(csvValidator, /no entrena un modelo/i);
  assert.match(csvValidator, /src="validar-datos\.js(?:\?v=[^"]+)?"/);
  assert.match(csvValidator, /href="validador-muestra\.csv"/);
  assert.match(csvValidator, /href="esquema-eventos-csv\.json"[^>]*download/);
  assert.match(csvValidator, /src="validador-csv-esquema\.js\?v=10\.36\.0"/);
  assert.match(csvValidator, /href="fuentes-datos\.html"/);
  assert.match(csvValidator, /href="validador-guia\.html"/);
  assert.match(csvValidator, /href="validador-guia\.pdf"[^>]*download/);
  assert.match(csvValidator, /id="printReport"/);
  assert.match(csvValidator, /otras columnas, las señalaremos como no revisadas/i);
  assert.match(csvValidator, /No interpretamos sus valores/i);
  assert.match(csvValidator, /Guia de interpretación|guía de interpretación/i);
  assert.match(read("validador-guia.html"), /validador-guia\.pdf/);
  assert.match(read("validador-guia.html"), /esquema-eventos-csv\.json/);
  assert.match(read("validador-guia.html"), /Comprueba tus derechos/);
  assert.match(read("validador-guia.html"), /El resumen cuenta todos los errores y avisos/);
  assert.match(read("validar-datos.js"), /window\.print\(\)/);
  assert.match(read("privacidad.html"), /validador de CSV procesa el archivo en memoria/);
  assert.match(read("privacidad.html"), /informe imprimible contiene solo recuentos y mensajes/);
  assert.match(read("privacidad.html"), /La ficha para plantear una pregunta táctica.*no envía ni guarda sus respuestas/);
  assert.match(read("index.html"), /href="validar-datos\.html"/);
  assert.match(fs.readFileSync(path.resolve(root, "..", "sitemap.xml"), "utf8"), /https:\/\/lineadepase\.com\/aula\/investigacion\.html/);
  assert.match(fs.readFileSync(path.resolve(root, "..", "sitemap.xml"), "utf8"), /https:\/\/lineadepase\.com\/aula\/fuentes-datos\.html/);
  assert.match(fs.readFileSync(path.resolve(root, "..", "sitemap.xml"), "utf8"), /https:\/\/lineadepase\.com\/aula\/transparencia\.html/);
  for (const asset of ["transparencia.html", "transparencia.css", "pruebas/navegador/transparencia.spec.cjs", "registro-revision-metodologica-licencias.md"]) assert.ok(fs.statSync(path.join(root, asset)).isFile(), `${asset} debe existir`);
  assert.match(fs.readFileSync(path.resolve(root, "..", "sitemap.xml"), "utf8"), /https:\/\/lineadepase\.com\/aula\/transparencia\.html/);
  assert.match(fs.readFileSync(path.resolve(root, "..", "sitemap.xml"), "utf8"), /https:\/\/lineadepase\.com\/aula\/validador-guia\.html/);
  assert.match(fs.readFileSync(path.resolve(root, "..", "sitemap.xml"), "utf8"), /https:\/\/lineadepase\.com\/aula\/modelo-paso-a-paso\.html/);
  assert.match(fs.readFileSync(path.resolve(root, "..", "sitemap.xml"), "utf8"), /https:\/\/lineadepase\.com\/aula\/ficha-ejemplo-modelo\.html/);
  assert.match(fs.readFileSync(path.resolve(root, "..", "sitemap.xml"), "utf8"), /https:\/\/lineadepase\.com\/aula\/guia-docente\.html/);
  assert.match(fs.readFileSync(path.resolve(root, "..", "sitemap.xml"), "utf8"), /https:\/\/lineadepase\.com\/aula\/actividad-pregunta\.html/);
  assert.match(pilotProtocol, /el piloto no se ha realizado/i);
  assert.match(pilotProtocol, /no para calcular una proporción representativa/i);
  assert.match(pilotProtocol, /No grabes ni apuntes nombres/i);
  for (const asset of ["data.js", "core.js", "app.js", "ficha-modelo.md", "ficha_investigacion.md", "investigacion.html", "fuentes-datos.html", "validar-datos.html", "validar-datos.js", "validador-csv-core.js", "validador-csv-esquema.js", "esquema-eventos-csv.json", "pruebas/generar-esquema-csv.cjs", "validador-muestra.csv", "datos-locales.css", "validador-guia.html", "validador-guia.css", "validador-guia.pdf", "pruebas/validador-csv.test.cjs", "pruebas/navegador/validador-csv.spec.cjs", "pruebas/navegador/generar-validador-guia-pdf.cjs", "pruebas/navegador/actualizar-metadatos-validador.py", "manual-uso.pdf", "guia-imprimible.pdf", "qr-guia.svg", "evaluacion_usuarios.pdf", "evaluacion_usuarios.docx", "evaluacion.html", "evaluacion.js", "evaluacion-web.css", "protocolo-piloto.md", "pruebas/navegador/generar-evaluacion-pdf.cjs", "pruebas/navegador/actualizar-metadatos-evaluacion.py", "modelo-paso-a-paso.html", "modelo-paso-a-paso.css", "modelo-paso-a-paso.js", "modelo-paso-a-paso.pdf", "pruebas/navegador/modelo-paso-a-paso.spec.cjs", "pruebas/navegador/modelo-paso-a-paso-pdf.spec.cjs", "pruebas/navegador/generar-modelo-pdf.cjs", "pruebas/navegador/actualizar-metadatos-modelo-pdf.py", "ficha-ejemplo-modelo.html", "ficha-ejemplo-modelo.css", "ficha-ejemplo-modelo.pdf", "pruebas/navegador/generar-ficha-ejemplo-pdf.cjs", "pruebas/navegador/actualizar-metadatos-ficha-ejemplo.py", "guia-docente.html", "guia-docente.css", "pregunta-tactica.js", "guia-docente.pdf", "actividad-pregunta.html", "actividad-pregunta.css", "actividad-pregunta.pdf", "pruebas/navegador/actividad-pregunta.spec.cjs", "pruebas/navegador/generar-actividad-pregunta-pdf.cjs", "pruebas/navegador/actualizar-metadatos-actividad-pregunta.py", "pruebas/navegador/guia-docente.spec.cjs", "pruebas/navegador/generar-guia-docente-pdf.cjs", "pruebas/navegador/actualizar-metadatos-guia-docente.py"]) {
    assert.ok(fs.statSync(path.join(root, asset)).isFile(), `${asset} debe existir`);
  }
});

test("el estudio abierto publica resultados agregados, método, fuentes y límites", () => {
  const pagina = read("estudio-pases.html");
  const resultados = JSON.parse(read("investigacion-real/resultados-laliga-2017-2018.json"));
  const script = read("investigacion-real/analizar_pases.py");
  const workflow = fs.readFileSync(path.resolve(root, "..", ".github/workflows/aula-sintetica.yml"), "utf8");
  assert.match(pagina, /318\.722 pases de una temporada/);
  assert.match(pagina, /no es una herramienta validada de scouting/i);
  assert.match(pagina, /CC BY 4\.0/);
  assert.match(pagina, /El resultado del examen se revisó durante el desarrollo/i);
  assert.match(pagina, /aria-labelledby="brier-chart-title brier-chart-description"/);
  assert.match(pagina, new RegExp(`estudio-pases\\.css\\?v=${JSON.parse(read("MANIFIESTO.json")).version.replaceAll(".", "\\.")}`));
  assert.match(pagina, /resultados-laliga-2017-2018\.json/);
  assert.match(pagina, /href="estudio-pases\.pdf" download/);
  assert.match(script, /LogisticRegression\(alpha=1\.0/);
  assert.match(script, /sha256/);
  assert.equal(resultados.muestra.partidosExamen, 81);
  assert.equal(resultados.muestra.pasesExamen, 68973);
  assert.match(pagina, new RegExp(resultados.resultados.modelo.brier.toFixed(4).replace(".", ",")));
  assert.match(pagina, new RegExp(resultados.resultados.referencia.brier.toFixed(4).replace(".", ",")));
  assert.match(pagina, new RegExp(resultados.resultados.modelo.auc.toFixed(3).replace(".", ",")));
  assert.match(resultados.conclusion, /el grupo de examen se revisó durante el desarrollo/);
  assert.ok(resultados.resultados.modelo.brier < resultados.resultados.referencia.brier);
  assert.equal(resultados.resultados.diferenciaBrierBootstrapPorPartido.remuestras, 5000);
  assert.match(workflow, /unittest discover -s aula\/investigacion-real/);
  for (const asset of [
    "estudio-pases.html", "estudio-pases.css", "investigacion-real/README.md",
    "investigacion-real/analizar_pases.py", "investigacion-real/requirements.txt",
    "investigacion-real/resultados-laliga-2017-2018.json", "investigacion-real/test_analizar_pases.py",
    "estudio-pases.pdf", "pruebas/navegador/generar-estudio-pases-pdf.cjs",
    "pruebas/navegador/actualizar-metadatos-estudio-pases.py",
  ]) assert.ok(fs.statSync(path.join(root, asset)).isFile(), `${asset} debe existir`);
  const sitemap = fs.readFileSync(path.resolve(root, "..", "sitemap.xml"), "utf8");
  assert.match(sitemap, /https:\/\/lineadepase\.com\/aula\/estudio-pases\.html/);
});

test("la guía paso a paso sigue el modelo sintético y publica sus límites", () => {
  const page = read("modelo-paso-a-paso.html");
  const script = read("modelo-paso-a-paso.js");
  assert.match(page, /seis etapas|Seis pasos/i);
  assert.match(page, /240 perfiles generados por código/);
  assert.match(page, /180 perfiles/);
  assert.match(page, /60 perfiles/);
  assert.match(page, /3,80 pases por 90/);
  assert.match(page, /5,62/);
  assert.match(page, /Perfil ficticio 005 · defensa/);
  assert.match(page, /71,31 pases por 90 minutos/);
  assert.match(page, /\|71,31 − 68\| = <strong>3,31<\/strong>/);
  assert.match(page, /no representa al conjunto/);
  assert.match(page, /Los ejemplos se separan antes de evaluar/);
  assert.match(read("modelo-paso-a-paso.css"), /prefers-reduced-motion:reduce/);
  assert.match(page, /Una cifra parecida no convierte dos perfiles en equivalentes/);
  assert.match(page, /Perfil 185 · delantero/);
  assert.match(page, /no sirve para decidir quién juega mejor/);
  assert.match(page, /href="guia-docente\.html">Guía para docentes y talleres/);
  assert.match(page, /href="ficha-modelo\.json" download="ficha-modelo-linea-de-pase\.json">Descargar las cifras exactas del ejemplo \(JSON\)<\/a>/);
  assert.match(page, /StatsBomb no forma parte de este ejemplo/);
  assert.match(read("index.html"), /href="ficha-ejemplo-modelo\.pdf"[^>]*download/);
  assert.match(page, /no aplica el modelo a jugadores/);
  assert.match(page, /Analista:<\/strong>/);
  assert.match(page, /Scout:<\/strong>/);
  assert.match(page, /Entrenador o responsable deportivo:/);
  assert.match(page, /data-share-url="https:\/\/lineadepase\.com\/aula\/modelo-paso-a-paso\.html"/);
  assert.match(page, /href="modelo-paso-a-paso\.pdf" download/);
  assert.match(page, /id="printGuide"/);
  assert.match(page, /print-answer/);
  const pdf = fs.readFileSync(path.join(root, "modelo-paso-a-paso.pdf"));
  assert.equal(pdf.subarray(0, 4).toString(), "%PDF");
  assert.ok(pdf.length > 10_000, "el PDF debe contener la guía completa");
  assert.match(page, /data-share-network="whatsapp"/);
  assert.match(page, /href="practicas\.html"/);
  assert.match(script, /preventDefault/);
  assert.match(page, /no se guarda ni se envía/);
  assert.match(read("index.html"), /modelo-paso-a-paso\.html/);
  assert.match(fs.readFileSync(path.resolve(root, "..", "sitemap.xml"), "utf8"), /modelo-paso-a-paso\.html/);
});

test("las conclusiones presentan el experimento como sintético y enlazan el PDF", () => {
  const guide = read("index.html");
  const lab = read("laboratorio.html");
  const page = read("conclusiones.html");
  const socialCopy = read("publicacion-redes.md");
  assert.match(guide, /href="conclusiones\.html"/);
  assert.match(guide, /href="conclusiones\.pdf"[^>]*download/);
  assert.match(lab, /href="conclusiones\.html"/);
  assert.match(page, /datos inventados/);
  assert.match(page, /no una prueba de que funcione con futbolistas reales/i);
  assert.match(page, /Qué se comparó y en qué condiciones/);
  assert.match(page, /34 de los 60 perfiles/);
  assert.match(page, /Desglose descriptivo: 15 perfiles ficticios de examen por rol/);
  assert.match(page, /Defensa/);
  assert.match(page, /el promedio global no cuenta toda la historia/);
  assert.match(page, /4,68/);
  assert.match(page, /7,17/);
  assert.match(page, /La regresión recuperó parte de la relación programada/);
  assert.match(page, /node aula\/pruebas\/generar-ficha-modelo\.cjs/);
  assert.match(page, /no debe usarse para fichar, seleccionar o evaluar futbolistas/);
  assert.match(page, /Esta demostración no contiene datos ni derivados de StatsBomb/i);
  assert.match(page, /href="estudio-xg-360\.html"/);
  assert.match(socialCopy, /perfiles inventados|perfiles sintéticos/i);
  assert.match(page, /share-card-conclusiones\.png/);
  assert.match(page, /href="ficha-modelo\.json" download/);
  assert.match(page, /href="data\.js"/);
  assert.match(page, /href="core\.js"/);
  assert.match(page, /carrusel-linea-de-pase\.zip/);
  assert.match(page, /data-share-title="Conclusiones del experimento de Línea de Pase"/);
  assert.match(page, /data-share-url="https:\/\/lineadepase\.com\/aula\/conclusiones\.html"/);
  assert.match(page, /data-share-network="facebook"/);
  assert.match(page, /data-share-network="x"/);
  assert.match(page, /data-share-network="linkedin"/);
  assert.match(page, /data-share-network="whatsapp"/);
  assert.match(page, /data-share-network="instagram"/);
  assert.match(page, /data-share-network="telegram"/);
  assert.match(page, /src="\/assets\/linea2-compartir\.js"/);
  for (const asset of [
    "conclusiones.html",
    "conclusiones.css",
    "conclusiones.js",
    "conclusiones.pdf",
    "ficha-modelo.json",
    "pruebas/generar-ficha-modelo.cjs",
    "publicacion-redes.md",
    "pruebas/navegador/generar-conclusiones-pdf.cjs",
    "pruebas/navegador/actualizar-metadatos-conclusiones.py",
    "pruebas/navegador/generar-carrusel-redes.cjs",
    "share-card-conclusiones.png",
    "share-card-conclusiones.svg",
    "redes/carrusel-linea-de-pase.zip",
  ]) {
    assert.ok(fs.statSync(path.join(root, asset)).isFile(), `${asset} debe existir`);
  }
  for (let numero = 1; numero <= 6; numero += 1) {
    const nombre = `redes/machine-learning-futbol-${String(numero).padStart(2, "0")}`;
    const png = fs.readFileSync(path.join(root, `${nombre}.png`));
    const svg = read(`${nombre}.svg`);
    assert.equal(png.subarray(1, 4).toString(), "PNG", `${nombre}: formato PNG`);
    assert.equal(png.readUInt32BE(16), 1080, `${nombre}: ancho`);
    assert.equal(png.readUInt32BE(20), 1350, `${nombre}: alto`);
    assert.match(svg, /aria-labelledby="titulo descripcion"/, `${nombre}: descripción accesible`);
  }
  assert.equal(fs.readFileSync(path.join(root, "redes/carrusel-linea-de-pase.zip")).subarray(0, 2).toString(), "PK");
});

test("la evaluación explica la participación anónima y ofrece formatos claros", () => {
  const markdown = read("evaluacion_usuarios.md");
  const guide = read("index.html");
  const lab = read("laboratorio.html");
  const page = read("evaluacion.html");
  const script = read("evaluacion.js");
  assert.doesNotMatch(markdown, /prueba pendiente/i);
  assert.match(markdown, /puedes responder sin identificarte/i);
  assert.match(markdown, /dirección remitente/i);
  assert.match(markdown, /¿Qué hace un modelo de machine learning/i);
  assert.match(markdown, /Entrenamiento y examen/i);
  assert.match(markdown, /partidos y cifras inventados/i);
  assert.match(guide, /evaluacion_usuarios\.pdf/);
  assert.match(guide, /evaluacion_usuarios\.docx/);
  assert.match(lab, /evaluacion_usuarios\.pdf/);
  assert.match(lab, /evaluacion_usuarios\.docx/);
  assert.match(page, /connect-src 'none'/);
  assert.match(page, /¿Qué hace un modelo de machine learning/);
  assert.match(page, /Tus respuestas se quedan en tu dispositivo/);
  assert.match(page, /Cómo entregar la respuesta/);
  assert.match(page, /Cuéntanos qué podríamos mejorar/);
  assert.match(read("pruebas/navegador/generar-evaluacion-pdf.cjs"), /tagged: true/);
  assert.match(read("pruebas/navegador/actualizar-metadatos-evaluacion.py"), /StructTreeRoot/);
  assert.doesNotMatch(script, /fetch\(|XMLHttpRequest|sendBeacon|localStorage|sessionStorage/);
});

test("las páginas HTML del aula conservan idioma, título y enlace canónico", () => {
  const pages = fs.readdirSync(root).filter((file) => file.endsWith(".html"));
  assert.ok(pages.length >= 8, "se esperan al menos las páginas principales del aula");
  for (const page of pages) {
    const html = read(page);
    assert.match(html, /<html\s+lang="es"/i, `${page}: idioma`);
    assert.match(html, /<title>[^<]+<\/title>/i, `${page}: título`);
    assert.match(html, /<link\s+rel="canonical"\s+href="https:\/\/lineadepase\.com\/aula\//i, `${page}: URL canónica`);
  }
});

test("las prácticas distinguen cambio de rango y cambio de relación", () => {
  const page = read("practicas.html");
  assert.match(page, /Cinco ideas para entender y poner a prueba un modelo/);
  assert.match(page, /id="estabilidad"/);
  assert.match(page, /name="shiftScenario" value="newRange"/);
  assert.match(page, /name="shiftScenario" value="changedRelation"/);
  assert.match(page, /error medio absoluto/i);
  assert.match(page, /todos fabricados para mostrar una idea/);
  assert.match(page, /href="practicas-estabilidad\.css\?v=10\.39\.0"/);
  assert.match(page, /objetivo: pases completados por partido/);
  assert.match(read("practicas.js"), /C\.contextShift\(\)/);
  assert.match(read("practicas.js"), /Pases por partido \(inventados\)/);
  assert.match(read("index.html"), /Probar xG, contexto, muestras y sobreajuste/);
  assert.ok(fs.statSync(path.join(root, "practicas-estabilidad.css")).isFile());
  assert.ok(fs.statSync(path.join(root, "pruebas/navegador/practicas-estabilidad.spec.cjs")).isFile());
});

test("el ejercicio de tamaño de muestra declara el remuestreo y sus límites", () => {
  const page = read("practicas.html");
  assert.match(page, /id="muestra"/);
  assert.match(page, /error medio absoluto fue de <strong>3,80 pases por 90/);
  assert.match(page, /permitiendo que un caso salga más de una vez/);
  assert.match(page, /Este rango no es un intervalo de confianza/);
  assert.match(page, /La media de 200 remuestras puede diferir unas centésimas del MAE de los 60 casos/);
  assert.match(page, /name="sampleSize"|id="sampleSize"/);
  assert.match(read("practicas.js"), /C\.sampleVariability\(window\.SCOUT_PUBLIC_DATA/);
  assert.match(page, /<script src="data\.js"><\/script><script src="practicas-core\.js"><\/script>/);
  assert.match(read("index.html"), /Probar xG, contexto, muestras y sobreajuste/);
  assert.ok(fs.statSync(path.join(root, "pruebas/navegador/practicas-muestra.spec.cjs")).isFile());
});

test("la verificación remota comprueba recursos y protege los datos originales", () => {
  const remoteCheck = read("pruebas/publicacion-remota.cjs");
  assert.match(remoteCheck, /name !== "_headers" && !name\.startsWith\("pruebas\/"\)/);
  assert.match(remoteCheck, /async function verifyTestAsset\(name, expectedHash\)/);
  assert.match(remoteCheck, /async function verifyRawDataPrivate\(\)/);
  assert.match(remoteCheck, /\[403, 404\]\.includes\(response\.status\)/);
});

test("las huellas del manifiesto coinciden con los bytes preparados para Git", () => {
  const manifest = JSON.parse(read("MANIFIESTO.json"));
  for (const [file, expectedHash] of Object.entries(manifest.files)) {
    const stagedBytes = execFileSync("git", ["show", `:aula/${file}`]);
    const actualHash = crypto.createHash("sha256").update(stagedBytes).digest("hex");
    assert.equal(actualHash, expectedHash, `${file}: actualizar el manifiesto desde el contenido de Git`);
  }
});

test("el resumen del manifiesto coincide con la versión, la fecha y el modelo preparado", () => {
  const vm = require("node:vm");
  const manifiesto = JSON.parse(read("MANIFIESTO.json"));
  const configuracion = execFileSync("git", ["show", ":aula/site-config.js"], { encoding: "utf8" });
  const version = configuracion.match(/version:\s*"([^"]+)"/)?.[1];
  const fecha = configuracion.match(/releaseDate:\s*"(\d{4}-\d{2}-\d{2})"/)?.[1];
  const sandbox = {};
  vm.runInNewContext(execFileSync("git", ["show", ":aula/data.js"], { encoding: "utf8" }), sandbox);
  const datos = sandbox.SCOUT_PUBLIC_DATA;
  const totalPerfiles = datos.catalogs.reduce((total, catalogo) => total + catalogo.players.length, 0);
  assert.equal(manifiesto.version, version);
  assert.equal(manifiesto.date, fecha);
  assert.equal(manifiesto.profiles, totalPerfiles);
  assert.equal(manifiesto.model_sha256, datos.model.sha256);
  assert.equal(manifiesto.syntheticOnly, true);
  assert.ok(datos.catalogs.every((catalogo) => catalogo.synthetic && catalogo.players.every((perfil) => perfil.synthetic)));
});


test("la prueba entre competiciones mantiene cifras, protocolo y límites públicos", () => {
  const html = read("validacion-competicion.html");
  const resultado = JSON.parse(read("investigacion-real/resultados-validacion-externa.json"));
  const protocolo = read("investigacion-real/protocolo-validacion-externa.md");
  const diagnosticos = read("investigacion-real/diagnosticos-validacion-externa.md");
  const script = read("investigacion-real/validar_competicion.py");
  const manifest = JSON.parse(read("MANIFIESTO.json"));
  assert.match(html, /Brier · modelo/);
  assert.match(html, /0,1422/);
  assert.match(html, /0,1441/);
  assert.match(html, /Ambas competiciones son de 2017\/18 y proceden del mismo conjunto de eventos/);
  assert.match(html, /no valida otras temporadas, proveedores ni decisiones de scouting/);
  assert.match(html, /validacion-competicion\.pdf[^>]*download/);
  assert.equal(resultado.protocoloFijadoAntesDeCalcularInglaterra, true);
  const protocoloNormalizado = protocolo.replace(/\r\n/g, "\n");
  assert.equal(crypto.createHash("sha256").update(protocoloNormalizado).digest("hex"), resultado.hashProtocoloSHA256);
  assert.ok(html.includes(resultado.hashProtocoloSHA256), "La huella mostrada debe coincidir con la del protocolo ejecutado.");
  assert.equal(resultado.muestra.pruebaExterna.partidos, 380);
  assert.equal(resultado.muestra.pruebaExterna.pases, 328657);
  assert.ok(resultado.resultados.modelo.brier < resultado.resultados.referenciaPorZona.brier);
  assert.ok(resultado.resultados.modelo.brier < resultado.resultados.referenciaGlobal.brier);
  const adicionales = resultado.resultados.diagnosticosComplementarios;
  assert.match(adicionales.estado, /posterior; no fijado como m[eé]trica principal/);
  assert.equal(adicionales.calibracionGlobal.pases, 328657);
  assert.ok(Math.abs(adicionales.calibracionGlobal.diferenciaModeloPuntosPorcentuales - 0.3108578364) < 1e-8);
  assert.equal(adicionales.variacionPorPartido.modeloMenorBrier, 368);
  assert.equal(adicionales.variacionPorPartido.referenciaMenorBrier, 12);
  assert.match(diagnosticos, /después de conocer el resultado principal/i);
  assert.match(diagnosticos, /no sustituyen el examen en otra temporada/i);
  assert.match(script, /comprobar_protocolo/);
  assert.match(protocolo, /prueba en una temporada futura/i);
  assert.match(read("correcciones.html"), /versión 10\.54\.0/);
  assert.match(read("correcciones.html"), /versión 10\.55\.0/);
  assert.match(fs.readFileSync(path.join(root, "..", "sitemap.xml"), "utf8"), /aula\/validacion-competicion\.html/);
  for (const archivo of ["validacion-competicion.html", "validacion-competicion.pdf", "investigacion-real/protocolo-validacion-externa.md", "investigacion-real/diagnosticos-validacion-externa.md", "investigacion-real/resultados-validacion-externa.json", "investigacion-real/validar_competicion.py", "pruebas/navegador/validacion-competicion.spec.cjs"]) {
    assert.ok(Object.hasOwn(manifest.files, archivo), `Falta en el manifiesto: ${archivo}`);
  }
});

test("el piloto DFL muestra la evidencia, licencia, alcance y huellas fijadas", () => {
  const html = read("validacion-dfl.html");
  const resultado = JSON.parse(read("investigacion-real/resultados-validacion-dfl.json"));
  const protocolo = read("investigacion-real/protocolo-validacion-dfl.md");
  const script = read("investigacion-real/validar_dfl.py");
  const fuentes = read("fuentes-datos.html");
  const manifest = JSON.parse(read("MANIFIESTO.json"));
  assert.match(html, /Brier · modelo/);
  assert.match(html, /0,1563/);
  assert.match(html, /0,1578/);
  assert.match(html, /0,588/);
  assert.match(html, /83,0 %/);
  assert.match(html, /80,3 %/);
  assert.match(html, /2,7 puntos porcentuales por encima/);
  assert.equal(resultado.resultados.calibracionModelo.pases, 5241);
  assert.equal(resultado.resultados.calibracionModelo.porTramo.reduce((total, tramo) => total + tramo.pases, 0), 5241);
  assert.match(html, /cinco de los siete partidos/i);
  assert.match(html, /siete partidos no representan una temporada/i);
  assert.match(html, /La aclaración de versión 1\.1 fija los campos XML después de revisar su estructura/i);
  assert.match(html, /share-card-dfl\.png/);
  assert.match(html, /No se han utilizado datos de StatsBomb/);
  const protocoloNormalizado = protocolo.replace(/\r\n/g, "\n");
  assert.equal(crypto.createHash("sha256").update(protocoloNormalizado).digest("hex"), resultado.hashProtocoloSHA256);
  assert.ok(html.includes(resultado.hashProtocoloSHA256));
  assert.equal(resultado.muestra.prueba.partidos, 7);
  assert.equal(resultado.muestra.prueba.pases, 5241);
  assert.equal(Object.keys(resultado.fuente.archivos).length, 14);
  assert.equal(resultado.fuente.licenciaVerificadaViaFigshare.name, "CC BY");
  assert.ok(resultado.resultados.modelo.brier < resultado.resultados.referenciaPorZona.brier);
  const sensibilidad = resultado.resultados.diagnosticoSensibilidadPesoPartido;
  assert.equal(sensibilidad.partidos, 7);
  assert.equal(sensibilidad.rangoDiferenciaAlOmitirUnPartido.omisionesConMenorBrierDeModelo, 7);
  assert.match(sensibilidad.estado, /posterior al resultado principal/);
  assert.match(sensibilidad.nota, /no es un intervalo de confianza/);
  assert.ok(Math.abs(sensibilidad.mediaConElMismoPesoPorPartido.brierModelo - 0.1585913573) < 1e-9);
  assert.ok(Math.abs(sensibilidad.mediaConElMismoPesoPorPartido.brierReferencia - 0.1601263484) < 1e-9);
  assert.match(html, /¿Depende el promedio de cómo pesan los partidos\?/);
  assert.match(html, /0,1586/);
  assert.match(html, /0,1601/);
  assert.match(script, /comprobar_protocolo/);
  assert.match(script, /computed_md5/);
  assert.match(fuentes, /autorizó la publicación del conjunto bajo CC BY 4\.0/);
  assert.match(fs.readFileSync(path.join(root, "..", "sitemap.xml"), "utf8"), /aula\/validacion-dfl\.html/);
  for (const archivo of [
    "validacion-dfl.html",
    "validacion-dfl.css",
    "validacion-dfl.pdf",
    "share-card-dfl.png",
    "investigacion-real/protocolo-validacion-dfl.md",
    "investigacion-real/resultados-validacion-dfl.json",
    "investigacion-real/validar_dfl.py",
    "investigacion-real/test_validar_dfl.py",
    "pruebas/navegador/validacion-dfl.spec.cjs",
  ]) {
    assert.ok(Object.hasOwn(manifest.files, archivo), `Falta en el manifiesto: ${archivo}`);
  }
});

test("la evaluación Afriskaut publica resultados revisados y documenta la orientación", () => {
  const html = read("validacion-afriskaut.html");
  const resultado = JSON.parse(read("investigacion-real/resultados-validacion-afriskaut.json"));
  const protocolo = read("investigacion-real/protocolo-validacion-afriskaut.md").replace(/\r\n/g, "\n");
  const manifest = JSON.parse(read("MANIFIESTO.json"));
  assert.match(html, /Brier · modelo/);
  assert.match(html, /0,1809/);
  assert.match(html, /0,1767/);
  assert.match(html, /0,1751/);
  assert.match(html, /275 de 276 goles utilizables/);
  assert.match(html, /exploratoria y no ciega/);
  assert.equal(crypto.createHash("sha256").update(protocolo).digest("hex"), resultado.hashProtocoloSHA256);
  assert.equal(resultado.versionProtocolo, "1.1");
  assert.equal(resultado.muestra.partidosConOrientacionYDatosUtilizables, 85);
  assert.equal(resultado.muestra.pases.incluidos, 26815);
  assert.ok(resultado.resultados.modelo.brier > resultado.resultados.referenciaPorZona.brier);
  assert.ok(resultado.resultados.modelo.brier > resultado.resultados.referenciaGlobal.brier);
  assert.equal(resultado.auditoriaOrientacion.eventosGolConOrientacionYCoordenada, 276);
  assert.match(read("fuentes-datos.html"), /Eventos abiertos de Afriskaut/);
  assert.match(fs.readFileSync(path.join(root, "..", "sitemap.xml"), "utf8"), /aula\/validacion-afriskaut\.html/);
  for (const archivo of [
    "validacion-afriskaut.html", "validacion-afriskaut.css", "validacion-afriskaut.pdf", "share-card-afriskaut.png",
    "investigacion-real/protocolo-validacion-afriskaut.md",
    "investigacion-real/resultados-validacion-afriskaut.json",
    "investigacion-real/validar_afriskaut.py", "investigacion-real/test_validar_afriskaut.py",
    "pruebas/navegador/validacion-afriskaut.spec.cjs", "pruebas/generar-share-card-afriskaut.py",
  ]) assert.ok(Object.hasOwn(manifest.files, archivo), `Falta en el manifiesto: ${archivo}`);
});

test("el formulario de revisión externa está enlazado, documentado y versionado", () => {
  const pagina = read("revision-externa.html");
  const transparencias = read("transparencia.html");
  const manifiesto = JSON.parse(read("MANIFIESTO.json"));
  const sitemap = fs.readFileSync(path.resolve(root, "../sitemap.xml"), "utf8");
  assert.match(transparencias, /href="revision-externa\.html">Abrir el formulario de revisión independiente/);
  assert.match(sitemap, /aula\/revision-externa\.html/);
  for (const archivo of [
    "revision-externa.html", "revision-externa.css", "revision-externa.js",
    "pruebas/navegador/revision-externa.spec.cjs", "pruebas/navegador/accesibilidad.spec.cjs",
  ]) assert.ok(Object.hasOwn(manifiesto.files, archivo), `Falta en el manifiesto: ${archivo}`);
  assert.match(pagina, /Método y estadística/);
  assert.match(pagina, /Interpretación futbolística/);
  assert.match(pagina, /Fuentes, licencias y atribución/);
  assert.match(pagina, /no lo guarda en el navegador/);
});

test("la herramienta de consolidación protege la identidad y documenta decisiones humanas", () => {
  const pagina = read("consolidar-revisiones.html");
  const codigo = read("consolidar-revisiones.js");
  const manifiesto = JSON.parse(read("MANIFIESTO.json"));
  assert.match(pagina, /Los archivos permanecen en este dispositivo/);
  assert.match(pagina, /omiten nombres, entidades, relaciones declaradas y comentarios/);
  assert.match(read("transparencia.html"), /href="consolidar-revisiones\.html">Consolidar respuestas recibidas/);
  assert.match(read("revision-externa.html"), /href="consolidar-revisiones\.html">Abrir la herramienta de consolidación/);
  assert.match(fs.readFileSync(path.resolve(root, "../sitemap.xml"), "utf8"), /aula\/consolidar-revisiones\.html/);
  assert.doesNotMatch(codigo, /fetch\(|XMLHttpRequest|sendBeacon|localStorage|sessionStorage/);
  assert.match(codigo, /datosOmitidos/);
  assert.match(codigo, /Pendiente de valoración humana/);
  assert.match(pagina, /Síntesis tras leer las revisiones/);
  assert.match(pagina, /Conclusión y límites/);
  assert.match(codigo, /function exportarInforme/);
  assert.match(codigo, /texto aportado manualmente/);
  assert.match(codigo, /No son representativos ni sustituyen la lectura/);
  for (const archivo of [
    "consolidar-revisiones.html", "consolidar-revisiones.css", "consolidar-revisiones.js",
    "pruebas/navegador/consolidar-revisiones.spec.cjs", "pruebas/navegador/accesibilidad.spec.cjs",
  ]) assert.ok(Object.hasOwn(manifiesto.files, archivo), `Falta en el manifiesto: ${archivo}`);
});

test("el registro público no presenta borradores como revisiones independientes", () => {
  const registro = JSON.parse(read("registro-revisiones-publicas.json"));
  const manifiesto = JSON.parse(read("MANIFIESTO.json"));
  const salida = execFileSync(process.execPath, [path.join(root, "pruebas/auditar-registro-revisiones.cjs")], { encoding: "utf8" });
  assert.equal(registro.estado, "sin-revisiones-publicadas");
  assert.deepEqual(registro.revisiones, []);
  assert.match(salida, /0 revisiones públicas/);
  assert.match(read("pruebas/auditar-registro-revisiones.cjs"), /Revisión humana necesaria/);
  assert.match(read("transparencia.html"), /No hay revisiones independientes aprobadas para publicación/);
  assert.match(read("transparencia.html"), /href="registro-revisiones-publicas\.json"/);
  assert.ok(Object.hasOwn(manifiesto.files, "registro-revisiones-publicas.json"));
  assert.ok(Object.hasOwn(manifiesto.files, "pruebas/auditar-registro-revisiones.cjs"));
  assert.ok(Object.hasOwn(manifiesto.files, "pruebas/registro-revisiones-publicas.cjs"));
  assert.ok(Object.hasOwn(manifiesto.files, "pruebas/generar-registro-revisiones.cjs"));
  assert.ok(Object.hasOwn(manifiesto.files, "pruebas/registro-publico.test.cjs"));
});

test("la comparación de transparencia coincide con las muestras y métricas fuente", () => {
  const pagina = read("transparencia.html");
  const lalaiga = JSON.parse(read("investigacion-real/resultados-laliga-2017-2018.json"));
  const premier = JSON.parse(read("investigacion-real/resultados-validacion-externa.json"));
  const dfl = JSON.parse(read("investigacion-real/resultados-validacion-dfl.json"));
  const afriskaut = JSON.parse(read("investigacion-real/resultados-validacion-afriskaut.json"));
  const miles = (valor) => String(valor).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const decimal = (valor) => valor.toFixed(4).replace(".", ",");
  const diferencia = (modelo, referencia) => decimal(
    Number(decimal(modelo).replace(",", ".")) - Number(decimal(referencia).replace(",", ".")),
  ).replace("-", "−");

  assert.equal((pagina.match(/<tr><th scope="row"><a href="(?:estudio-pases|validacion-competicion|validacion-dfl|validacion-afriskaut)\.html">/g) || []).length, 4);
  for (const fragmento of [
    `${miles(lalaiga.muestra.pasesExamen)} pases<br>${lalaiga.muestra.partidosExamen} partidos`,
    `${miles(premier.muestra.pruebaExterna.pases)} pases<br>${premier.muestra.pruebaExterna.partidos} partidos`,
    `${miles(dfl.muestra.prueba.pases)} pases<br>${dfl.muestra.prueba.partidos} partidos`,
    `${miles(afriskaut.muestra.pases.incluidos)} pases<br>${afriskaut.muestra.partidosConOrientacionYDatosUtilizables} de ${afriskaut.muestra.inventario} partidos`,
    decimal(lalaiga.resultados.modelo.brier), decimal(lalaiga.resultados.referencia.brier),
    decimal(premier.resultados.modelo.brier), decimal(premier.resultados.referenciaPorZona.brier),
    decimal(dfl.resultados.modelo.brier), decimal(dfl.resultados.referenciaPorZona.brier),
    decimal(afriskaut.resultados.modelo.brier), decimal(afriskaut.resultados.referenciaPorZona.brier),
    decimal(afriskaut.resultados.referenciaGlobal.brier),
    diferencia(lalaiga.resultados.modelo.brier, lalaiga.resultados.referencia.brier),
    diferencia(premier.resultados.modelo.brier, premier.resultados.referenciaPorZona.brier),
    diferencia(dfl.resultados.modelo.brier, dfl.resultados.referenciaPorZona.brier),
    diferencia(afriskaut.resultados.modelo.brier, afriskaut.resultados.referenciaPorZona.brier),
  ]) assert.ok(pagina.includes(fragmento), `Falta en la tabla comparativa el dato fuente «${fragmento}».`);

  assert.match(pagina, /Intervalo 95 %:/);
  assert.match(pagina, /Sin intervalo; comparación descriptiva/);
  assert.match(pagina, /El modelo tuvo más error que las dos referencias/);
  assert.match(pagina, /se consultó durante el desarrollo/i);
  assert.match(pagina, /href="glosario\.html#brier">Brier/);
  assert.match(pagina, /href="glosario\.html#bootstrap">bootstrap/);
  assert.match(pagina, /href="plantilla-revision-externa\.md" download/);
  const glosario = read("glosario.html");
  for (const id of ["brier", "bootstrap", "intervalo-incertidumbre", "prueba-externa"]) {
    assert.match(glosario, new RegExp(`id="${id}"`));
  }
  assert.match(read("plantilla-revision-externa.md"), /Empieza en blanco|dejar claro qué material/i);
});
