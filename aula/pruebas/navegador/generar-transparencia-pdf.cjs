// Genera el informe descargable desde la página pública de transparencia.
const { spawn, spawnSync } = require("node:child_process");
const fs = require("node:fs/promises");
const path = require("node:path");
const { chromium } = require("@playwright/test");

const raiz = path.resolve(__dirname, "../../..");
const puerto = Number(process.env.AULA_TEST_PORT || 4298);
const url = "http://127.0.0.1:" + puerto + "/aula/transparencia.html";
const servidor = spawn(process.execPath, [path.join(__dirname, "server.cjs")], {
  cwd: raiz,
  env: { ...process.env, AULA_TEST_PORT: String(puerto) },
  stdio: "ignore",
  windowsHide: true,
});

async function esperarPagina() {
  const limite = Date.now() + 15_000;
  while (Date.now() < limite) {
    const disponible = await new Promise((resolver) => {
      const peticion = require("node:http").get(url, (respuesta) => {
        respuesta.resume();
        respuesta.on("end", () => resolver(respuesta.statusCode === 200));
      });
      peticion.on("error", () => resolver(false));
      peticion.setTimeout(1000, () => peticion.destroy());
    });
    if (disponible) return;
    await new Promise((resolver) => setTimeout(resolver, 250));
  }
  throw new Error("El servidor local no respondió dentro del tiempo previsto.");
}

async function generarPdf() {
  const carpetaSalida = path.join(raiz, "output", "pdf");
  const temporal = path.join(carpetaSalida, "transparencia-linea-de-pase.pdf");
  const publico = path.join(raiz, "aula", "transparencia.pdf");
  let navegador;
  try {
    await esperarPagina();
    await fs.mkdir(carpetaSalida, { recursive: true });
    navegador = await chromium.launch({ headless: true });
    const pagina = await navegador.newPage();
    await pagina.goto(url, { waitUntil: "networkidle" });
    await pagina.evaluate(() => document.fonts.ready);
    await pagina.emulateMedia({ media: "print" });
    await pagina.pdf({
      path: temporal,
      format: "A4",
      preferCSSPageSize: true,
      printBackground: true,
      tagged: true,
      outline: true,
    });
    const comprobacion = spawnSync(
      "python",
      [path.join(__dirname, "actualizar-metadatos-transparencia.py"), temporal],
      { cwd: raiz, encoding: "utf8", windowsHide: true },
    );
    if (comprobacion.status !== 0) {
      throw new Error(comprobacion.stderr || "El informe no superó la revisión de contenido y accesibilidad.");
    }
    await fs.copyFile(temporal, publico);
    const { size } = await fs.stat(publico);
    console.log("Informe de transparencia etiquetado y validado: " + publico + " (" + size + " bytes).");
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
