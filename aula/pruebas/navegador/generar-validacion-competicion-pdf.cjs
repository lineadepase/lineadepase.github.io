// Genera el informe imprimible desde la página pública del estudio y lo valida.
const { spawn, spawnSync } = require("node:child_process");
const fs = require("node:fs/promises");
const path = require("node:path");
const { chromium } = require("@playwright/test");

const raiz = path.resolve(__dirname, "../../..");
const puerto = Number(process.env.AULA_TEST_PORT || 4173);
const servidor = spawn(process.execPath, [path.join(__dirname, "server.cjs")], {
  cwd: raiz,
  stdio: "ignore",
  windowsHide: true,
});

async function esperarPagina(url) {
  const limite = Date.now() + 15_000;
  while (Date.now() < limite) {
    try {
      const respuesta = await fetch(url);
      if (respuesta.ok) return;
    } catch {
      // Espera breve mientras el servidor termina de arrancar.
    }
    await new Promise((resolver) => setTimeout(resolver, 250));
  }
  throw new Error("El servidor local no respondió dentro del tiempo previsto.");
}

async function generarPdf() {
  const url = `http://127.0.0.1:${puerto}/aula/validacion-competicion.html`;
  const carpetaSalida = path.join(raiz, "output", "pdf");
  const pdfTemporal = path.join(carpetaSalida, "validacion-competicion.pdf");
  const pdfPublico = path.join(raiz, "aula", "validacion-competicion.pdf");
  let navegador;

  try {
    await esperarPagina(url);
    await fs.mkdir(carpetaSalida, { recursive: true });
    navegador = await chromium.launch({ headless: true });
    const pagina = await navegador.newPage();
    await pagina.goto(url, { waitUntil: "networkidle" });
    await pagina.evaluate(() => document.fonts.ready);
    await pagina.emulateMedia({ media: "print" });
    const portada = await pagina.locator(".study-hero h1").evaluate((titulo) => ({
      texto: titulo.textContent,
      display: getComputedStyle(titulo).display,
      visibility: getComputedStyle(titulo).visibility,
      rect: titulo.getBoundingClientRect().toJSON(),
    }));
    if (portada.display === "none" || portada.visibility === "hidden" || portada.rect.width === 0) {
      throw new Error("El título de la validación no aparece en la versión imprimible.");
    }
    await pagina.pdf({
      path: pdfTemporal,
      format: "A4",
      preferCSSPageSize: true,
      printBackground: true,
      tagged: true,
      outline: true,
    });

    const validacion = spawnSync(
      "python",
      [path.join(__dirname, "actualizar-metadatos-validacion-competicion.py"), pdfTemporal],
      { cwd: raiz, encoding: "utf8", windowsHide: true },
    );
    if (validacion.status !== 0) {
      throw new Error(validacion.stderr || "El PDF no superó la validación de estructura y contenido.");
    }

    await fs.copyFile(pdfTemporal, pdfPublico);
    const { size } = await fs.stat(pdfPublico);
    console.log(`PDF de validación etiquetado y listo para descarga: ${pdfPublico} (${size} bytes).`);
  } finally {
    if (navegador) await navegador.close();
    servidor.kill();
  }
}

generarPdf().catch((error) => {
  console.error(error);
  servidor.kill();
  process.exitCode = 1;
});
