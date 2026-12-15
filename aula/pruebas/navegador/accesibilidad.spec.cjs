const AxeBuilder = require("@axe-core/playwright").default;
const { test, expect } = require("@playwright/test");

const paginasPrincipales = [
  ["guia", "/aula/index.html"],
  ["ruta breve", "/aula/recorrido.html"],
  ["ruta completa", "/aula/recorrido-completo.html"],
  ["prácticas", "/aula/practicas.html"],
  ["modelo paso a paso", "/aula/modelo-paso-a-paso.html"],
  ["ficha de ejemplo", "/aula/ficha-ejemplo-modelo.html"],
  ["guía docente", "/aula/guia-docente.html"],
  ["ficha de pregunta táctica", "/aula/actividad-pregunta.html"],
  ["autoevaluación", "/aula/autoevaluacion.html"],
  ["laboratorio", "/aula/laboratorio.html"],
  ["glosario", "/aula/glosario.html"],
  ["guía imprimible", "/aula/guia-imprimible.html"],
  ["evaluación web", "/aula/evaluacion.html"],
  ["conclusiones", "/aula/conclusiones.html"],
  ["plan de investigación", "/aula/investigacion.html"],
  ["fuentes de datos", "/aula/fuentes-datos.html"],
  ["transparencia metodológica", "/aula/transparencia.html"],
  ["formulario de revisión externa", "/aula/revision-externa.html"],
  ["consolidación de revisiones", "/aula/consolidar-revisiones.html"],
  ["estudio de pases abiertos", "/aula/estudio-pases.html"],
  ["estudio de goles esperados y 360", "/aula/estudio-xg-360.html"],
  ["transferencia en cinco ligas", "/aula/cinco-ligas.html"],
  ["validación exploratoria DFL", "/aula/validacion-dfl.html"],
  ["evaluación exploratoria Afriskaut", "/aula/validacion-afriskaut.html"],
  ["validación entre competiciones", "/aula/validacion-competicion.html"],
  ["validador local de CSV", "/aula/validar-datos.html"],
  ["guía del validador", "/aula/validador-guia.html"],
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
