const { test, expect } = require("@playwright/test");

test("permite comparar remuestras de 5, 15 y 60 casos", async ({ page }) => {
  await page.goto("/aula/practicas.html#muestra");
  const section = page.locator("#muestra");
  await expect(section.getByRole("heading", { level: 2 })).toHaveText("¿Por qué cambia una cifra cuando hay pocos casos?");
  await expect(section.locator("#sampleControls")).toBeVisible();
  await expect(section.locator("#sampleResults tr")).toHaveCount(3);
  await expect(section.locator("#sampleSummary")).toContainText("Con 5 casos y 200 remuestras");
  await expect(section.locator("#sampleChart circle")).toHaveCount(3);

  await section.locator("#sampleSize").selectOption("60");
  await expect(section.locator("#sampleResults tr.sample-selected th")).toHaveText("60");
  await expect(section.locator("#sampleSummary")).toContainText("El MAE observado en los 60 casos es 3,80");
  await expect(section.locator("#sampleSummary")).toContainText("3,77");
  await expect(section.locator("#sampleChart desc")).toContainText("3,29 a 4,22");
});

test("permite repetir el remuestreo con otra semilla", async ({ page }) => {
  await page.goto("/aula/practicas.html#muestra");
  await page.locator("#repeatSample").click();
  await expect(page.locator("#sampleStatus")).toContainText("semilla 20261211");
  await expect(page.locator("#sampleResults tr")).toHaveCount(3);
  await expect(page.locator("#sampleChart circle")).toHaveCount(3);
});

test("conserva la tabla y la explicación si JavaScript está desactivado", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/aula/practicas.html#muestra");
  const section = page.locator("#muestra");
  await expect(section.locator("#sampleControls")).toBeHidden();
  await expect(section.locator("#sampleResults tr")).toHaveCount(3);
  await expect(section.locator(".takeaway")).toContainText("no es un intervalo de confianza");
  await expect(section.locator("#sampleSummary")).toContainText("MAE observado en los 60 casos es 3,80");
  await context.close();
});

test("la actividad no provoca desbordamiento horizontal en móvil", async ({ page }) => {
  await page.goto("/aula/practicas.html#muestra");
  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    content: document.documentElement.scrollWidth,
  }));
  expect(dimensions.content).toBeLessThanOrEqual(dimensions.viewport + 1);
  await expect(page.locator("#sampleSize")).toBeVisible();
  await expect(page.locator("#sampleChart")).toBeVisible();
});
