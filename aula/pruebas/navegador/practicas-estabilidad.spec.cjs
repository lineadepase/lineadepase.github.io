const { test, expect } = require("@playwright/test");

test("explica por separado los valores fuera de rango y el cambio de relación", async ({ page }) => {
  await page.goto("/aula/practicas.html");
  const section = page.locator("#estabilidad");
  await expect(section.getByRole("heading", { level: 2 })).toHaveText("¿El modelo seguirá acertando si cambian los datos?");
  await expect(section.locator("#shiftReferenceValue")).toHaveText("0,42");
  await expect(section.getByRole("status")).toContainText("cinco casos ficticios");

  await section.getByRole("radio", { name: /La entrada queda fuera del rango conocido/ }).check();
  await expect(section.locator("#shiftResultTitle")).toHaveText("Aparecen valores fuera del rango conocido");
  await expect(section.locator("#shiftSelectedValue")).toHaveText("1,89");
  await expect(section.locator("#shiftResultText")).toContainText("fuera del rango de 40–65 %");

  await section.getByRole("radio", { name: /Cambia la relación entre entrada y resultado/ }).check();
  await expect(section.locator("#shiftResultTitle")).toHaveText("Cambió la relación entre las señales y el resultado");
  await expect(section.locator("#shiftSelectedValue")).toHaveText("3,95");
  await section.locator(".shift-examples summary").click();
  await expect(section.locator("#shiftExamples tr")).toHaveCount(5);
  await expect(section.locator("#shiftExamples")).toContainText("40,5");
});

test("conserva una explicación y resultados de ejemplo sin JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/aula/practicas.html");
  const section = page.locator("#estabilidad");
  await expect(section.locator("#shiftControls")).toBeHidden();
  await expect(section.locator("#shiftStatus")).toContainText("0,42 pases por partido");
  await expect(section.locator("#shiftExamples tr")).toHaveCount(5);
  await context.close();
});

test("la actividad no provoca desbordamiento horizontal en móvil", async ({ page }) => {
  await page.goto("/aula/practicas.html#estabilidad");
  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    content: document.documentElement.scrollWidth,
  }));
  expect(dimensions.content).toBeLessThanOrEqual(dimensions.viewport + 1);
  await expect(page.getByRole("radio", { name: /Se parecen a los ejemplos conocidos/ })).toBeVisible();
});
