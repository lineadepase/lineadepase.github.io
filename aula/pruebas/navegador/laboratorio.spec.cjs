const { test, expect } = require("@playwright/test");
const localOrigin = `http://127.0.0.1:${process.env.AULA_TEST_PORT || 4173}`;

test("carga los datos ficticios y filtra perfiles en pantalla", async ({ page }) => {
  const externalRequests = [];
  page.on("request", (request) => {
    if (new URL(request.url()).origin !== localOrigin) {
      externalRequests.push(request.url());
    }
  });

  await page.goto("/aula/laboratorio.html");
  await expect(page.locator("#profileCount")).toHaveText("240");
  await expect(page.locator("#dataNotice")).toContainText("inventados");
  await expect(page.locator("#modelError")).not.toHaveText("—");
  await expect(page.locator("#rows [data-player]").first()).toBeVisible();
  const width = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    content: document.documentElement.scrollWidth,
  }));
  expect(width.content).toBeLessThanOrEqual(width.viewport + 1);

  await page.getByLabel("Jugador o equipo").fill("Perfil ficticio 003");
  await expect(page.locator("#count")).toContainText("1 resultados");
  await expect(page.locator("#rows")).toContainText("Perfil ficticio 003");

  await page.locator("#position").selectOption({ label: "Centrocampista" });
  await expect(page.locator("#count")).toContainText("0 resultados");
  await expect(page.locator("#rows")).toContainText("No hay perfiles");

  expect(externalRequests).toEqual([]);
});

test("navega por pestañas con teclado y mantiene la preferencia local", async ({ page }) => {
  await page.goto("/aula/laboratorio.html");
  const exploreTab = page.getByRole("tab", { name: "Explorar" });
  const videoTab = page.getByRole("tab", { name: "Revisar vídeo" });

  await exploreTab.focus();
  await exploreTab.press("ArrowRight");
  await expect(videoTab).toBeFocused();
  await expect(videoTab).toHaveAttribute("aria-selected", "true");
  await expect(page.locator("#video")).toBeVisible();

  await page.getByLabel("Guardar mi trabajo en este navegador").check();
  await expect(page.getByRole("status").first()).toContainText("Guardado local activado");
  await page.reload();

  await expect(page.getByLabel("Guardar mi trabajo en este navegador")).toBeChecked();
  await expect(page.locator("#message")).toContainText("inventados");
});

test("crea una lista local y limita la tabla a sus perfiles", async ({ page }) => {
  await page.goto("/aula/laboratorio.html");
  await page.locator("#projectName").fill("Lista de revisión");
  await page.locator("#projectForm button").click();
  await expect(page.locator("#listCount")).toHaveText("1");

  await page.locator('#rows [data-player="perfil-001"]').click();
  await page.locator("#addToProject").selectOption({ label: "Lista de revisión" });
  await page.getByRole("button", { name: "Cambiar pertenencia" }).click();
  await expect(page.locator("#message")).toContainText("Lista actualizada");

  const projectId = await page
    .locator("#projectFilter option")
    .filter({ hasText: "Lista de revisión" })
    .getAttribute("value");
  await page.locator("#projectFilter").selectOption(projectId);
  await expect(page.locator("#count")).toContainText("1 resultados");
  await expect(page.locator("#rows")).toContainText("Perfil ficticio 001");
});
