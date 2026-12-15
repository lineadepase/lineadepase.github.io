const { test, expect } = require("@playwright/test");

test("la página de cinco ligas coincide con los resultados agregados", async ({ page, request }) => {
  await page.goto("/aula/cinco-ligas.html");
  await expect(page.getByRole("heading", { level: 1, name: /cambiar de liga/ })).toBeVisible();
  const respuesta = await request.get("/aula/investigacion-real/resultados-transferencia-cinco-ligas.json");
  expect(respuesta.ok()).toBeTruthy();
  const informe = await respuesta.json();
  const filas = page.getByRole("table", { name: /Resultados de cada liga/ }).locator("tbody tr");
  await expect(filas).toHaveCount(5);
  for (let i = 0; i < informe.evaluaciones.length; i++) {
    const brier = informe.evaluaciones[i].metricas.modelo.brier.toFixed(4).replace(".", ",");
    await expect(filas.nth(i)).toContainText(brier);
  }
  await expect(page.getByText(/comparten proveedor y temporada/)).toBeVisible();
});
