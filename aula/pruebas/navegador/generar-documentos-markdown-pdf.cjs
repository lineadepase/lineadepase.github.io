// Regenera los PDF editoriales desde su fuente Markdown y conserva etiquetas accesibles.
const { spawn, spawnSync } = require("node:child_process");
const fs = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium } = require("@playwright/test");

const raiz = path.resolve(__dirname, "../../..");
const temporal = path.join(os.tmpdir(), `lineadepase-pdf-${process.pid}`);
const documentos = [
  {
    fuente: "manual-uso.md",
    salida: "manual-uso.pdf",
    titulo: "Manual de uso · Aula de datos · Línea de Pase",
    asunto: "Recorrido, ejercicios, funciones y resultados didácticos esperados del Aula",
  },
  {
    fuente: "guia-rapida-cifras.md",
    salida: "guia-rapida-cifras.pdf",
    titulo: "Antes de creer una cifra, haz estas cinco preguntas · Línea de Pase",
    asunto: "Hoja de lectura crítica de cifras y estadísticas de fútbol",
  },
];

async function esperarFuentes(pagina) {
  await pagina.evaluate(() => document.fonts.ready);
}

async function generar() {
  await fs.mkdir(temporal, { recursive: true });
  const navegador = await chromium.launch({ headless: true });
  try {
    for (const documento of documentos) {
      const entrada = path.join(raiz, "aula", documento.fuente);
      const html = path.join(temporal, `${path.parse(documento.fuente).name}.html`);
      const pdf = path.join(temporal, documento.salida);
      const preparado = spawnSync(
        "python",
        [path.join(raiz, "aula/pruebas/renderizar-markdown-pdf.py"), entrada, html, documento.titulo],
        { cwd: raiz, encoding: "utf8", windowsHide: true },
      );
      if (preparado.status !== 0) throw new Error(preparado.stderr || `No se pudo preparar ${documento.fuente}.`);

      const pagina = await navegador.newPage();
      await pagina.goto(pathToFileURL(html).href, { waitUntil: "load" });
      await esperarFuentes(pagina);
      await pagina.emulateMedia({ media: "print" });
      await pagina.pdf({
        path: pdf,
        format: "A4",
        preferCSSPageSize: true,
        printBackground: true,
        tagged: true,
        outline: true,
      });
      await pagina.close();

      const actualizar = spawnSync(
        "python",
        [
          path.join(raiz, "aula/pruebas/auditar-pdfs.py"),
          "--actualizar",
          pdf,
          documento.titulo,
          "Ángel Marqueta Alonso",
          documento.asunto,
        ],
        { cwd: raiz, encoding: "utf8", windowsHide: true },
      );
      if (actualizar.status !== 0) throw new Error(actualizar.stderr || `No pasó la revisión ${documento.salida}.`);
      await fs.copyFile(pdf, path.join(raiz, "aula", documento.salida));
      process.stdout.write(actualizar.stdout);
    }
  } finally {
    await navegador.close();
    await fs.rm(temporal, { recursive: true, force: true });
  }
}

generar().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
