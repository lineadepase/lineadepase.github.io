const { spawn } = require("node:child_process");
const fs = require("node:fs/promises");
const path = require("node:path");
const { chromium } = require("@playwright/test");

const root = path.resolve(__dirname, "../../..");
const port = Number(process.env.AULA_QUESTION_SHEET_PORT || 4367);
const server = spawn(process.execPath, [path.join(__dirname, "server.cjs")], {
  cwd: root,
  env: { ...process.env, AULA_TEST_PORT: String(port) },
  stdio: "ignore",
  windowsHide: true,
});

async function esperarPagina(url) {
  const limite = Date.now() + 15_000;
  while (Date.now() < limite) {
    try {
      if ((await fetch(url)).ok) return;
    } catch {
      // El servidor local puede tardar un momento en arrancar.
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error("El servidor local no respondió dentro del tiempo previsto.");
}

async function generarPdf() {
  const url = `http://127.0.0.1:${port}/aula/actividad-pregunta.html`;
  const salida = path.join(root, "output", "pdf", "actividad-pregunta.pdf");
  const publico = path.join(root, "aula", "actividad-pregunta.pdf");
  let navegador;
  try {
    await esperarPagina(url);
    await fs.mkdir(path.dirname(salida), { recursive: true });
    navegador = await chromium.launch({ headless: true });
    const pagina = await navegador.newPage();
    await pagina.goto(url, { waitUntil: "networkidle" });
    await pagina.evaluate(() => document.fonts.ready);
    await pagina.emulateMedia({ media: "print" });
    await pagina.pdf({ path: salida, format: "A4", preferCSSPageSize: true, printBackground: true, tagged: true, outline: true });
    const comprobacion = spawn("python", [path.join(__dirname, "actualizar-metadatos-actividad-pregunta.py"), salida], {
      cwd: root,
      stdio: "inherit",
      windowsHide: true,
    });
    const codigo = await new Promise((resolve, reject) => {
      comprobacion.once("error", reject);
      comprobacion.once("exit", resolve);
    });
    if (codigo !== 0) throw new Error("No se pudo validar la ficha PDF generada.");
    await fs.copyFile(salida, publico);
    console.log(`Ficha de pregunta táctica A4 generada y validada: ${publico} (${(await fs.stat(publico)).size} bytes).`);
  } finally {
    if (navegador) await navegador.close();
    server.kill();
  }
}

generarPdf().catch((error) => {
  console.error(error);
  server.kill();
  process.exitCode = 1;
});
