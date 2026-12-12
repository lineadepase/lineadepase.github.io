const { spawn, spawnSync } = require("node:child_process");
const fs = require("node:fs/promises");
const path = require("node:path");
const { chromium } = require("@playwright/test");

const raiz = path.resolve(__dirname, "../../..");
const puerto = Number(process.env.AULA_TEST_PORT || 4333);
const servidor = spawn(process.execPath, [path.join(__dirname, "server.cjs")], {
  cwd: raiz,
  env: { ...process.env, AULA_TEST_PORT: String(puerto) },
  stdio: "ignore",
  windowsHide: true,
});

async function esperarPaginaDisponible(url) {
  const limite = Date.now() + 15_000;
  while (Date.now() < limite) {
    try {
      const respuesta = await fetch(url);
      if (respuesta.ok) return;
    } catch {
      // El servidor puede tardar un instante en empezar a escuchar.
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error("El servidor local no respondió dentro del tiempo previsto.");
}

async function generarPdf() {
  const url = `http://127.0.0.1:${puerto}/aula/modelo-paso-a-paso.html`;
  const carpetaSalida = path.join(raiz, "output", "pdf");
  const rutaPdf = path.join(carpetaSalida, "guia-modelo-machine-learning-linea-de-pase.pdf");
  const rutaPublica = path.join(raiz, "aula", "modelo-paso-a-paso.pdf");
  let navegador;

  try {
    await esperarPaginaDisponible(url);
    await fs.mkdir(carpetaSalida, { recursive: true });
    navegador = await chromium.launch({ headless: true });
    const pagina = await navegador.newPage();
    await pagina.goto(url, { waitUntil: "networkidle" });
    await pagina.evaluate(() => document.fonts.ready);
    await pagina.locator(".step-list details, .print-expand").evaluateAll((secciones) => secciones.forEach((seccion) => { seccion.open = true; }));
    await pagina.emulateMedia({ media: "print" });
    await pagina.pdf({
      path: rutaPdf,
      format: "A4",
      preferCSSPageSize: true,
      printBackground: true,
      tagged: true,
      outline: true,
    });
    const metadatos = spawnSync(
      "python",
      [path.join(__dirname, "actualizar-metadatos-modelo-pdf.py"), rutaPdf],
      { cwd: raiz, encoding: "utf8", windowsHide: true },
    );
    if (metadatos.status !== 0) {
      throw new Error(metadatos.stderr || "No se pudieron añadir los metadatos al PDF.");
    }
    await fs.copyFile(rutaPdf, rutaPublica);
    const { size } = await fs.stat(rutaPdf);
    console.log(`Guía PDF A4 etiquetada y verificada: ${rutaPublica} (${size} bytes).`);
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
