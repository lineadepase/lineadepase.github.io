const AxeBuilder = require("@axe-core/playwright").default;
const { test, expect } = require("@playwright/test");

const paginasPrincipales = [
  ["guia", "/aula/index.html"],
  ["ruta breve", "/aula/recorrido.html"],
  ["ruta completa", "/aula/recorrido-completo.html"],
  ["prácticas", "/aula/practicas.html"],
  ["laboratorio", "/aula/laboratorio.html"],
  ["glosario", "/aula/glosario.html"],
  ["privacidad", "/aula/privacidad.html"],
  ["versiones", "/aula/correcciones.html"],
];

for (const [nombre, ruta] of paginasPrincipales) {
  test(`accesibilidad WCAG 2.2 AA: ${nombre}`, async ({ page }) => {
    await page.goto(ruta);
    await expect(page.locator("main")).toHaveCount(1);

    const resultado = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();

    expect(
      resultado.violations.map(({ id, impact, description, nodes }) => ({
        id,
        impact,
        description,
        elementos: nodes.map(({ target, failureSummary }) => ({ target, failureSummary })),
      })),
    ).toEqual([]);
  });
}
