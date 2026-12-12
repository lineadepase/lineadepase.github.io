// Genera el informe imprimible Afriskaut desde la página pública del Aula.
const { spawn, spawnSync } = require("node:child_process");
const fs = require("node:fs/promises");
const path = require("node:path");
const { chromium } = require("@playwright/test");
const raiz = path.resolve(__dirname, "../../..");
const puerto = Number(process.env.AULA_TEST_PORT || 4173);
const servidor = spawn(process.execPath, [path.join(__dirname, "server.cjs")], { cwd: raiz, stdio: "ignore", windowsHide: true });

async function esperarPagina(url) {
  const limite = Date.now() + 15_000;
  while (Date.now() < limite) {
    try { if ((await fetch(url)).ok) return; } catch { /* el servidor aún arranca */ }
    await new Promise((resolver) => setTimeout(resolver, 250));
  }
  throw new Error("El servidor local no respondió dentro del tiempo previsto.");
}

async function generarPdf() {
  const url = `http://127.0.0.1:${puerto}/aula/validacion-afriskaut.html`;
  const temporal = path.join(raiz, "output", "pdf", "validacion-afriskaut.pdf");
  const publico = path.join(raiz, "aula", "validacion-afriskaut.pdf");
  let navegador;
  try {
    await esperarPagina(url);
    await fs.mkdir(path.dirname(temporal), { recursive: true });
    navegador = await chromium.launch({ headless: true });
    const pagina = await navegador.newPage();
    await pagina.goto(url, { waitUntil: "networkidle" });
    await pagina.evaluate(() => document.fonts.ready);
    await pagina.emulateMedia({ media: "print" });
    const titulo = await pagina.locator(".study-hero h1").evaluate((nodo) => ({
      texto: nodo.textContent.trim(),
      display: getComputedStyle(nodo).display,
      visibilidad: getComputedStyle(nodo).visibility,
      ancho: nodo.getBoundingClientRect().width,
    }));
    if (!titulo.texto || titulo.ancho === 0 || titulo.display === "none" || titulo.visibilidad === "hidden") {
      throw new Error(`El título no aparece en la versión imprimible: ${JSON.stringify(titulo)}`);
    }
    await pagina.pdf({ path: temporal, format: "A4", preferCSSPageSize: true, printBackground: true, tagged: true, outline: true });
    const revision = spawnSync("python", [path.join(__dirname, "actualizar-metadatos-validacion-afriskaut.py"), temporal], { cwd: raiz, encoding: "utf8", windowsHide: true });
    if (revision.status !== 0) throw new Error(revision.stderr || "El PDF no superó la revisión de contenido y estructura.");
    await fs.copyFile(temporal, publico);
    console.log(`PDF Afriskaut listo: ${publico} (${(await fs.stat(publico)).size} bytes).`);
  } finally {
    if (navegador) await navegador.close();
    servidor.kill();
  }
}

generarPdf().catch((error) => { console.error(error); servidor.kill(); process.exitCode = 1; });
