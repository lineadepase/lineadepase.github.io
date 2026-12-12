const { test, expect } = require("@playwright/test");

test("la ficha explica y ordena los pasos antes de elegir un modelo", async ({ page }) => {
  await page.goto("/aula/actividad-pregunta.html");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("De una situación futbolística a una pregunta");
  await expect(page.getByRole("heading", { level: 2 })).toHaveCount(6);
  await expect(page.locator("#answerQuestion")).toBeVisible();
  await expect(page.locator("#answerDefinitions")).toBeVisible();
  await expect(page.locator("#answerRecords")).toBeVisible();
  await expect(page.locator(".worksheet-reminder")).toContainText("No hay botón de envío");
  await expect(page.locator("form")).toHaveCount(0);
});

test("la ficha permite rellenar las respuestas en el navegador sin transmitirlas", async ({ page }) => {
  const solicitudesExternas = [];
  page.on("request", (solicitud) => {
    if (!solicitud.url().startsWith("http://127.0.0.1")) solicitudesExternas.push(solicitud.url());
  });
  await page.goto("/aula/actividad-pregunta.html");
  await page.locator("#answerQuestion").fill("¿Qué porcentaje de salidas supera la presión?");
  await page.locator("#answerDefinitions").fill("Definir salida y presión alta.");
  await expect(page.locator("#answerQuestion")).toHaveValue("¿Qué porcentaje de salidas supera la presión?");
  expect(solicitudesExternas).toEqual([]);
  expect(await page.evaluate(() => localStorage.length)).toBe(0);
});

test("la descarga directa de la ficha responde con un PDF", async ({ page, request }) => {
  await page.goto("/aula/actividad-pregunta.html");
  await expect(page.getByRole("link", { name: "Descargar o imprimir esta ficha (PDF)" })).toHaveAttribute("download", "Ficha-pregunta-tactica-Linea-de-Pase.pdf");
  const respuesta = await request.get("/aula/actividad-pregunta.pdf");
  expect(respuesta.ok()).toBeTruthy();
  expect(respuesta.headers()["content-type"]).toMatch(/application\/pdf/i);
  expect((await respuesta.body()).subarray(0, 4).toString()).toBe("%PDF");
});

test("la ficha se adapta a móvil sin desplazamiento horizontal", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto("/aula/actividad-pregunta.html");
  const medidas = await page.evaluate(() => ({
    anchoDocumento: document.documentElement.scrollWidth,
    anchoVentana: document.documentElement.clientWidth,
  }));
  expect(medidas.anchoDocumento).toBeLessThanOrEqual(medidas.anchoVentana);
  await expect(page.locator("#answerQuestion")).toBeVisible();
});
