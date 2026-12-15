const { test, expect } = require("@playwright/test");

test("la cuadrícula permite explorar zonas y filtrar perfiles", async ({ page }) => {
  await page.goto("/aula/amenaza.html");
  await expect(page.getByRole("heading", { name: "¿Cuánto acerca un pase al gol?" })).toBeVisible();
  const zonas = page.locator(".zona-amenaza");
  await expect(zonas).toHaveCount(48);
  await zonas.nth(7).click();
  await expect(zonas.nth(7)).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#valor-zona")).toContainText("Valor estimado");
  await page.locator("#rol-amenaza").selectOption("DF");
  await page.locator("#buscar-amenaza").fill("marcelo");
  await expect(page.locator("#filas-amenaza tr")).toHaveCount(1);
  await expect(page.locator("#metricas-amenaza tr")).toHaveCount(2);
  const ancho = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
  expect(ancho[0]).toBeLessThanOrEqual(ancho[1]);
});
