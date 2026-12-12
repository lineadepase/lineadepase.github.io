const { test, expect } = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");

const raiz = path.resolve(__dirname, "../../..");

test("la página enlaza una descarga directa de la guía PDF", async ({ request }) => {
  const respuesta = await request.get("/aula/modelo-paso-a-paso.pdf");
  expect(respuesta.ok()).toBeTruthy();
  expect(respuesta.headers()["content-type"]).toMatch(/application\/pdf/i);
  expect((await respuesta.body()).subarray(0, 4).toString()).toBe("%PDF");
});

test("la guía principal permite abrir el ejemplo y descargar su PDF", async ({ page, request }) => {
  await page.goto("/aula/");
  const seccion = page.locator("#proceso");
  await expect(seccion.getByRole("link", { name: "Seguir el ejemplo del Aula paso a paso" })).toBeVisible();
  const descarga = seccion.getByRole("link", { name: "Descargar el recorrido paso a paso (PDF)" });
  await expect(descarga).toHaveAttribute("download", /\.pdf$/);
  const respuesta = await request.get("/aula/modelo-paso-a-paso.pdf");
  expect(respuesta.ok()).toBeTruthy();
  expect((await respuesta.body()).subarray(0, 4).toString()).toBe("%PDF");
});

test("ofrece imprimir desde el navegador y la descarga queda disponible", async ({ page }) => {
  await page.goto("/aula/modelo-paso-a-paso.html");
  const boton = page.getByRole("button", { name: "Imprimir o guardar como PDF" });
  await expect(boton).toBeVisible();
  await page.evaluate(() => { window.__printLlamado = false; window.print = () => { window.__printLlamado = true; }; });
  await boton.click();
  expect(await page.evaluate(() => window.__printLlamado)).toBe(true);
  await expect(page.getByRole("link", { name: "Descargar guía en PDF" })).toHaveAttribute("download", /\.pdf$/);
});

test("mantiene el recurso y la explicación alternativa sin JavaScript", async ({ browser }) => {
  const contexto = await browser.newContext({ javaScriptEnabled: false });
  const pagina = await contexto.newPage();
  await pagina.goto("/aula/modelo-paso-a-paso.html");
  await expect(pagina.getByRole("link", { name: "Descargar guía en PDF" })).toBeVisible();
  await expect(pagina.locator("#printGuide")).toBeHidden();
  await expect(pagina.locator(".step-list details").first().locator(".step-copy")).toBeVisible();
  await pagina.emulateMedia({ media: "print" });
  await expect(pagina.locator(".step-list details").first().locator(".step-copy")).toBeVisible();
  await contexto.close();
});

test("la versión de impresión oculta los controles y evita cortes en las etapas", async ({ page }) => {
  await page.goto("/aula/modelo-paso-a-paso.html");
  await expect(page.locator(".print-answer")).toBeHidden();
  await page.emulateMedia({ media: "print" });
  await expect(page.locator("body.aula-page main .hero")).toBeVisible();
  await expect(page.locator("#printActions")).toBeHidden();
  await expect(page.locator(".aula-share")).toBeHidden();
  await expect(page.locator(".print-answer")).toBeVisible();
  await page.evaluate(() => window.dispatchEvent(new Event("beforeprint")));
  await expect(page.locator(".step-list details").nth(4).locator(".step-copy")).toBeVisible();
  await expect(page.locator(".glossary-grid")).toBeVisible();
});

test("Chromium genera el PDF etiquetado y conserva sus secciones", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", "La generación de PDF se comprueba en Chromium.");
  await page.goto("/aula/modelo-paso-a-paso.html");
  await page.locator(".step-list details, .print-expand").evaluateAll((secciones) => secciones.forEach((seccion) => { seccion.open = true; }));
  await page.emulateMedia({ media: "print" });
  const temporal = path.join(raiz, "output", "pdf", "revision-modelo-paso-a-paso.pdf");
  fs.mkdirSync(path.dirname(temporal), { recursive: true });
  await page.pdf({ path: temporal, format: "A4", printBackground: true, tagged: true, outline: true });
  const pdf = fs.readFileSync(temporal);
  expect(pdf.subarray(0, 4).toString()).toBe("%PDF");
  expect(pdf.length).toBeGreaterThan(10_000);
});

test("la guía conserva la maquetación en móvil", async ({ page }) => {
  await page.goto("/aula/modelo-paso-a-paso.html");
  const anchuras = await page.evaluate(() => ({
    ventana: document.documentElement.clientWidth,
    pagina: document.documentElement.scrollWidth,
  }));
  expect(anchuras.pagina).toBeLessThanOrEqual(anchuras.ventana + 1);
  await expect(page.getByRole("link", { name: "Descargar guía en PDF" })).toBeVisible();
});
