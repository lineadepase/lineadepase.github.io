const { spawn } = require("node:child_process");
const fs = require("node:fs/promises");
const path = require("node:path");
const { chromium } = require("@playwright/test");

const root = path.resolve(__dirname, "../../..");
const port = Number(process.env.AULA_HANDOUT_PORT || 4350);
const server = spawn(process.execPath, [path.join(__dirname, "server.cjs")], {
  cwd: root,
  env: { ...process.env, AULA_TEST_PORT: String(port) },
  stdio: "ignore",
  windowsHide: true,
});

async function waitForPage(url) {
  const deadline = Date.now() + 15_000;
  while (Date.now() < deadline) {
    try {
      if ((await fetch(url)).ok) return;
    } catch {
      // El servidor local puede tardar un momento en quedar disponible.
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error("El servidor local no respondió dentro del tiempo previsto.");
}

async function generatePdf() {
  const url = `http://127.0.0.1:${port}/aula/ficha-ejemplo-modelo.html`;
  const output = path.join(root, "output", "pdf", "ficha-ejemplo-modelo.pdf");
  const publicFile = path.join(root, "aula", "ficha-ejemplo-modelo.pdf");
  let browser;
  try {
    await waitForPage(url);
    await fs.mkdir(path.dirname(output), { recursive: true });
    browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    await page.goto(url, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await page.emulateMedia({ media: "print" });
    await page.pdf({ path: output, format: "A4", preferCSSPageSize: true, printBackground: true, tagged: true, outline: true });
    const verify = spawn(
      "python",
      [path.join(__dirname, "actualizar-metadatos-ficha-ejemplo.py"), output],
      { cwd: root, stdio: "inherit", windowsHide: true },
    );
    const result = await new Promise((resolve, reject) => {
      verify.once("error", reject);
      verify.once("exit", (code) => resolve(code));
    });
    if (result !== 0) throw new Error("No se pudo validar la ficha PDF generada.");
    await fs.copyFile(output, publicFile);
    const { size } = await fs.stat(publicFile);
    console.log(`Ficha PDF A4 generada y comprobada: ${publicFile} (${size} bytes).`);
  } finally {
    if (browser) await browser.close();
    server.kill();
  }
}

generatePdf().catch((error) => {
  console.error(error);
  server.kill();
  process.exitCode = 1;
});
