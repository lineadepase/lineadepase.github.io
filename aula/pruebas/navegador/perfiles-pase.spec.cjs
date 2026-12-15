const { test, expect } = require("@playwright/test");

test("el explorador filtra, ordena y amplía perfiles sin enviar datos", async ({ page }) => {
  const externos = [];
  page.on("request", (r) => {
    if (new URL(r.url()).origin !== "http://127.0.0.1:" + (process.env.AULA_TEST_PORT || 4173)) externos.push(r.url());
  });
  await page.goto("/aula/perfiles-pase.html");
  await expect(page.getByRole("heading", { name: "¿Qué futbolistas destacan en el pase?" })).toBeVisible();
  const filas = page.locator("#filas-perfiles tr");
  await expect(filas).toHaveCount(15);
  await expect(filas.first()).toContainText("T. Kroos");
  await page.getByRole("button", { name: "Mostrar más perfiles" }).click();
  await expect(filas).toHaveCount(30);
  await page.getByLabel("Buscar nombre").fill("modric");
  await expect(filas).toHaveCount(1);
  await expect(filas.first()).toContainText("Modrić");
  await page.locator("select#rol").selectOption("GK");
  await expect(page.locator("#estado-perfiles")).toContainText("No hay perfiles");
  await page.getByLabel("Buscar nombre").fill("");
  await page.getByLabel("Ordenar por").selectOption("minutos");
  await expect(filas).toHaveCount(15);
  expect(externos).toEqual([]);
});

test("el comparador cambia de referencia y muestra métricas de contexto", async ({ page }) => {
  await page.goto("/aula/perfiles-pase.html");
  await expect(page.locator("#comparaciones tr")).toHaveCount(6);
  await page.locator("#rol-comparador").selectOption("GK");
  await expect(page.locator("#comparaciones tr")).toHaveCount(6);
  await page.locator("#referencia").selectOption({ index: 1 });
  await page.locator("#enfoque").selectOption("progresion");
  await expect(page.locator("#comparaciones tr").first()).toContainText("Referencia");
  await expect(page.locator("#metricas-contexto tr")).toHaveCount(2);
  await expect(page.locator("#diferencia-contexto")).toContainText("Intervalo");
  await page.getByRole("button", { name: "Añadir referencia a la lista" }).click();
  await expect(page.locator("#lista-observacion li")).toHaveCount(1);
  await page.locator("#lista-observacion textarea").fill("Revisar decisiones bajo presión");
  await expect(page.locator("#lista-impresion")).toContainText("Revisar decisiones bajo presión");
  await page.getByRole("button", { name: "Vaciar lista" }).click();
  await expect(page.locator("#lista-observacion li")).toHaveCount(0);
  const ancho = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
  expect(ancho[0]).toBeLessThanOrEqual(ancho[1]);
});
