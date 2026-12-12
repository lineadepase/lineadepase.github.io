// Imprime la evaluación web con etiquetas para lectores de pantalla y enlaces conservados.
const { spawn, spawnSync } = require("node:child_process");
const fs = require("node:fs/promises");
const path = require("node:path");
const { chromium } = require("@playwright/test");

const raiz = path.resolve(__dirname, "../../..");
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
      // Damos tiempo a que el servidor local empiece a escuchar.
    }
    await new Promise((resolver) => setTimeout(resolver, 250));
  }
  throw new Error("El servidor local no respondió dentro del tiempo previsto.");
}

async function generarPdf() {
  const url = "http://127.0.0.1:4173/aula/evaluacion.html";
  const carpetaSalida = path.join(raiz, "output", "pdf");
  const pdfTemporal = path.join(carpetaSalida, "evaluacion-aula-linea-de-pase.pdf");
  const pdfPublico = path.join(raiz, "aula", "evaluacion_usuarios.pdf");
  let navegador;

  try {
    await esperarPagina(url);
    await fs.mkdir(carpetaSalida, { recursive: true });
    navegador = await chromium.launch({ headless: true });
    const pagina = await navegador.newPage();
    await pagina.goto(url, { waitUntil: "networkidle" });
    await pagina.evaluate(() => document.fonts.ready);
    await pagina.evaluate(() => {
      document.querySelectorAll(".evaluation-question textarea").forEach((campo) => {
        const lineas = document.createElement("div");
        lineas.className = "evaluation-writing-lines";
        lineas.setAttribute("aria-hidden", "true");
        const cantidad = Number(campo.rows) || 2;
        for (let indice = 0; indice < cantidad; indice += 1) {
          lineas.append(document.createElement("span"));
        }
        campo.after(lineas);
      });
    });
    await pagina.emulateMedia({ media: "print" });
    await pagina.pdf({
      path: pdfTemporal,
      format: "A4",
      printBackground: true,
      preferCSSPageSize: true,
      tagged: true,
      outline: true,
    });

    const metadatos = spawnSync(
      "python",
      [path.join(__dirname, "actualizar-metadatos-evaluacion.py"), pdfTemporal],
      { cwd: raiz, encoding: "utf8", windowsHide: true },
    );
    if (metadatos.status !== 0) {
      throw new Error(metadatos.stderr || "No se pudo validar la estructura del PDF.");
    }

    await fs.copyFile(pdfTemporal, pdfPublico);
    const { size } = await fs.stat(pdfPublico);
    console.log(`PDF etiquetado y listo para imprimir: ${pdfPublico} (${size} bytes).`);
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
