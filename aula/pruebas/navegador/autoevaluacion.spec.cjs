const { test, expect } = require("@playwright/test");

test("presenta seis preguntas comprensibles con respuestas etiquetadas", async ({ page }) => {
  await page.goto("/aula/autoevaluacion.html");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("¿Qué te llevas del recorrido?");
  await expect(page.locator("[data-question]")).toHaveCount(6);
  await expect(page.getByRole("button", { name: "Ver mis respuestas" })).toBeVisible();
  await expect(page.getByText("no guarda las respuestas, no las envía", { exact: false })).toBeVisible();
});

test("corrige respuestas y explica también las preguntas sin contestar", async ({ page }) => {
  await page.goto("/aula/autoevaluacion.html");
  await page.getByLabel(/Una regla matemática/).check();
  await page.getByRole("button", { name: "Ver mis respuestas" }).click();
  await expect(page.locator("#overallFeedback")).toContainText("Has respondido 1 de 6");
  await expect(page.locator("[data-question]").nth(0).locator(".answer-feedback")).toContainText("Correcto.");
  await expect(page.locator("[data-question]").nth(1).locator(".answer-feedback")).toContainText("Te falta responder.");
  await expect(page.locator("#overallFeedback")).toBeFocused();
});

test("las respuestas no se guardan ni generan solicitudes externas y se pueden reiniciar", async ({ page }) => {
  const externas = [];
  page.on("request", (solicitud) => {
    if (!solicitud.url().startsWith("http://127.0.0.1")) externas.push(solicitud.url());
  });
  await page.addInitScript(() => localStorage.setItem("aula-test", "sin-cambios"));
  await page.goto("/aula/autoevaluacion.html");
  await page.getByLabel(/Una regla matemática/).check();
  await page.getByRole("button", { name: "Ver mis respuestas" }).click();
  await expect(page.locator("#overallFeedback")).toContainText("1 de 6");
  await page.getByRole("button", { name: "Empezar de nuevo" }).click();
  await expect(page.locator("input:checked")).toHaveCount(0);
  await expect(page.locator(".answer-feedback:visible")).toHaveCount(0);
  const almacenamiento = await page.evaluate(() => [localStorage.getItem("aula-test"), sessionStorage.length]);
  expect(almacenamiento).toEqual(["sin-cambios", 0]);
  expect(externas).toEqual([]);
});

test("el cuestionario no desborda el ancho en móvil", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/aula/autoevaluacion.html");
  const medidas = await page.evaluate(() => ({
    documento: document.documentElement.scrollWidth,
    ventana: document.documentElement.clientWidth,
  }));
  expect(medidas.documento).toBeLessThanOrEqual(medidas.ventana);
});
