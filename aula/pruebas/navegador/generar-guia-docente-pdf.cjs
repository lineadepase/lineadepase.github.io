const { spawn, spawnSync } = require("node:child_process");
const fs = require("node:fs/promises");
const path = require("node:path");
const { chromium } = require("@playwright/test");

const root = path.resolve(__dirname, "../../..");
const port = Number(process.env.AULA_TEACHER_PORT || 4355);
const server = spawn(process.execPath, [path.join(__dirname, "server.cjs")], {
  cwd: root,
  env: { ...process.env, AULA_TEST_PORT: String(port) },
  stdio: "ignore",
  windowsHide: true,
});

async function waitForPage(url) {
  const deadline = Date.now() + 15_000;
  while (Date.now() < deadline) {
    try { if ((await fetch(url)).ok) return; } catch { /* El servidor local puede tardar un momento. */ }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error("El servidor local no respondió dentro del tiempo previsto.");
}

async function generatePdf() {
  const url = `http://127.0.0.1:${port}/aula/guia-docente.html`;
  const output = path.join(root, "output", "pdf", "guia-docente.pdf");
  const published = path.join(root, "aula", "guia-docente.pdf");
  let browser;
  try {
    await waitForPage(url);
    await fs.mkdir(path.dirname(output), { recursive: true });
    browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    await page.goto(url, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await page.locator(".answer-key details, .level-grid details").evaluateAll((items) => items.forEach((item) => { item.open = true; }));
    await page.emulateMedia({ media: "print" });
    await page.pdf({ path: output, format: "A4", preferCSSPageSize: true, printBackground: true, tagged: true, outline: true });
    const metadata = spawnSync("python", [path.join(__dirname, "actualizar-metadatos-guia-docente.py"), output], { cwd: root, encoding: "utf8", windowsHide: true });
    if (metadata.status !== 0) throw new Error(metadata.stderr || "No se pudo validar la guía para docentes.");
    await fs.copyFile(output, published);
    console.log(`Guía docente A4 generada y validada: ${published} (${(await fs.stat(published)).size} bytes).`);
  } finally {
    if (browser) await browser.close();
    server.kill();
  }
}

generatePdf().catch((error) => { console.error(error); server.kill(); process.exitCode = 1; });
