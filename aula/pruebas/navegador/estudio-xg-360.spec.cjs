const { test, expect } = require("@playwright/test");

test("el estudio xG explica los resultados y conserva las fuentes", async ({ page, request }) => {
  const externos = [];
  page.on("request", (solicitud) => {
    if (new URL(solicitud.url()).origin !== "http://127.0.0.1:" + (process.env.AULA_TEST_PORT || 4173)) {
      externos.push(solicitud.url());
    }
  });
  await page.goto("/aula/estudio-xg-360.html");
  await expect(page.getByRole("heading", { level: 1, name: /posición de los defensores/ })).toBeVisible();
  await expect(page.getByRole("table", { name: /Comparación sobre los mismos remates/ })).toBeVisible();
  await expect(page.getByRole("row", { name: /Eventos y 360/ })).toContainText("0,0667");
  await expect(page.getByText(/intervalo incluye cero/)).toBeVisible();
  await expect(page.getByText(/Datos: StatsBomb/).first()).toBeVisible();
  for (const imagen of await page.locator(".study-chart img").all()) {
    await expect.poll(() => imagen.evaluate((elemento) => elemento.naturalWidth)).toBeGreaterThan(0);
  }
  await expect(page.getByRole("link", { name: /Leer el protocolo/ })).toHaveAttribute("href", /protocolo-xg-360/);
  expect((await request.get("/aula/logo-statsbomb.png")).ok()).toBeTruthy();
  expect(externos).toEqual([]);
});
