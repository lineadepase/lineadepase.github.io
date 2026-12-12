const { test, expect } = require("@playwright/test");

test("la evaluación Afriskaut explica el resultado, la corrección y sus límites", async ({ page, request }) => {
  const externos = [];
  page.on("request", (solicitud) => {
    if (new URL(solicitud.url()).origin !== "http://127.0.0.1:" + (process.env.AULA_TEST_PORT || 4173)) externos.push(solicitud.url());
  });
  await page.goto("/aula/validacion-afriskaut.html");
  await expect(page.getByRole("heading", { level: 1, name: "¿Se transfiere el modelo a otra fuente de datos?" })).toBeVisible();
  await expect(page.getByText(/al revisar el sentido de ataque.*primera ejecución/i)).toBeVisible();
  const metricas = page.locator(".study-metrics .study-metric .study-number");
  await expect(metricas.nth(0)).toHaveText("0,1809");
  await expect(metricas.nth(1)).toHaveText("0,1767");
  await expect(metricas.nth(2)).toHaveText("0,1751");
  await expect(page.getByText(/275 de 276 goles utilizables \(99,6 %\)/)).toBeVisible();
  await expect(page.getByText(/85 partidos interpretables de los 136 publicados/)).toBeVisible();
  await expect(page.getByText(/83,0 %.*77,8 %.*5,1 puntos porcentuales/)).toBeVisible();
  await expect(page.getByText(/StatsBomb no se ha utilizado/)).toBeVisible();
  await expect(page.getByRole("link", { name: "Descargar informe en PDF" })).toHaveAttribute("download", "Evaluacion-Afriskaut-Linea-de-Pase.pdf");
  const resultado = await (await request.get("/aula/investigacion-real/resultados-validacion-afriskaut.json")).json();
  expect(resultado.versionProtocolo).toBe("1.1");
  expect(resultado.protocoloCorregidoAntesDeRecalcular).toBe(true);
  expect(resultado.muestra.partidosConOrientacionYDatosUtilizables).toBe(85);
  expect(resultado.muestra.pases.incluidos).toBe(26815);
  expect(resultado.resultados.modelo.brier).toBeGreaterThan(resultado.resultados.referenciaPorZona.brier);
  expect(resultado.resultados.modelo.brier).toBeGreaterThan(resultado.resultados.referenciaGlobal.brier);
  expect(resultado.auditoriaOrientacion.proporcionCoincidente).toBeGreaterThan(0.99);
  expect((await request.get("/aula/validacion-afriskaut.pdf")).headers()["content-type"]).toContain("application/pdf");
  expect(externos).toEqual([]);
});
