// Genera el PDF público desde la misma guía HTML y verifica sus metadatos.
const { spawn, spawnSync } = require("node:child_process");
const fs = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
const { chromium } = require("@playwright/test");

process.env.AULA_TEST_PORT ||= "4293";
const puerto = Number(process.env.AULA_TEST_PORT);
const raiz = path.resolve(__dirname, "../../..");
const url = `http://127.0.0.1:${puerto}/aula/validador-guia.html`;
const pdfTemporal = path.join(os.tmpdir(), `lineadepase-validador-guia-${process.pid}.pdf`);
const pdfPublico = path.join(raiz, "aula", "validador-guia.pdf");
const servidor = spawn(process.execPath, [path.join(__dirname, "server.cjs")], {
  cwd: raiz,
  env: process.env,
  stdio: "ignore",
  windowsHide: true,
});

async function esperarPagina() {
  const limite = Date.now() + 15_000;
  while (Date.now() < limite) {
    try {
      const respuesta = await fetch(url);
      if (respuesta.ok) return;
    } catch {
      // Espera a que el servidor local comience a escuchar.
    }
    await new Promise((resolver) => setTimeout(resolver, 250));
  }
  throw new Error("El servidor local no respondió dentro del tiempo previsto.");
}

async function generarPdf() {
  let navegador;
  try {
    await esperarPagina();
    navegador = await chromium.launch({ headless: true });
    const pagina = await navegador.newPage();
    await pagina.goto(url, { waitUntil: "networkidle" });
    await pagina.evaluate(() => document.fonts.ready);
    await pagina.emulateMedia({ media: "print" });
    await pagina.pdf({
      path: pdfTemporal,
      format: "A4",
      preferCSSPageSize: true,
      printBackground: true,
      tagged: true,
      outline: true,
    });

    const metadatos = spawnSync(
      "python",
      [path.join(__dirname, "actualizar-metadatos-validador.py"), pdfTemporal],
      { cwd: raiz, encoding: "utf8", windowsHide: true },
    );
    if (metadatos.status !== 0) {
      throw new Error(metadatos.stderr || "El PDF no superó la revisión de contenido y accesibilidad.");
    }

    await fs.copyFile(pdfTemporal, pdfPublico);
    const { size } = await fs.stat(pdfPublico);
    console.log(`Guía PDF generada y validada: ${pdfPublico} (${size} bytes).`);
  } finally {
    if (navegador) await navegador.close();
    servidor.kill();
    await fs.rm(pdfTemporal, { force: true });
  }
}

generarPdf().catch((error) => {
  console.error(error);
  servidor.kill();
  process.exitCode = 1;
});
