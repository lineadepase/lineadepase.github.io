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
  await page.getByLabel("Demarcación").selectOption("GK");
  await expect(page.getByRole("status")).toContainText("No hay perfiles");
  await page.getByLabel("Buscar nombre").fill("");
  await page.getByLabel("Ordenar por").selectOption("minutos");
  await expect(filas).toHaveCount(15);
  expect(externos).toEqual([]);
});
