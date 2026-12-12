const { test, expect } = require("@playwright/test");

test("el piloto DFL muestra su resultado, fuente, límites y descargas", async ({ page, request }) => {
  const externos = [];
  page.on("request", (solicitud) => {
    if (new URL(solicitud.url()).origin !== "http://127.0.0.1:" + (process.env.AULA_TEST_PORT || 4173)) {
      externos.push(solicitud.url());
    }
  });
  await page.goto("/aula/validacion-dfl.html");
  await page.emulateMedia({ media: "print" });
  await expect(page.locator("footer > a[href='#top']")).toBeHidden();
  await page.emulateMedia({ media: "screen" });
  const marca = page.locator(".brand-original");
  await expect(marca).toBeVisible();
  await expect.poll(() => marca.evaluate((imagen) => imagen.naturalWidth)).toBeGreaterThan(0);
  await expect.poll(() => marca.evaluate((imagen) => imagen.getBoundingClientRect().width)).toBeGreaterThan(200);
  await expect(page.getByRole("heading", { level: 1, name: "¿Se mantiene la señal al cambiar de fuente y temporada?" })).toBeVisible();
  const metricas = page.locator(".study-metrics .study-metric .study-number");
  await expect(metricas.nth(0)).toHaveText("0,1563");
  await expect(metricas.nth(1)).toHaveText("0,1578");
  await expect(metricas.nth(2)).toHaveText("0,588");
  await expect(page.getByRole("heading", { level: 3, name: "¿Depende el promedio de cómo pesan los partidos?" })).toBeVisible();
  await expect(page.getByText(/0,1586/)).toBeVisible();
  await expect(page.getByText(/0,1601/)).toBeVisible();
  await expect(page.getByText(/siete recálculos siguió siendo negativa/)).toBeVisible();
  await expect(page.getByRole("heading", { level: 3, name: "¿Las probabilidades se parecen a lo que ocurrió?" })).toBeVisible();
  await expect(page.getByText(/83,0 % de probabilidad/)).toBeVisible();
  await expect(page.getByText(/2,7 puntos porcentuales por encima/)).toBeVisible();
  await expect(page.getByRole("table", { name: "Calibración descriptiva en intervalos fijos de probabilidad" })).toBeVisible();
  await expect(page.getByText(/se añadió después de la evaluación principal y no estaba fijado en el protocolo/)).toBeVisible();
  await expect(page.getByText(/cinco de los siete partidos/i)).toBeVisible();
  await expect(page.getByRole("table", { name: "Error probabilístico en cada partido DFL" })).toBeVisible();
  await expect(page.getByText(/No se han utilizado datos de StatsBomb/)).toBeVisible();
  await expect(page.getByRole("link", { name: "Descargar informe en PDF" })).toHaveAttribute("download", "Piloto-DFL-Linea-de-Pase.pdf");
  await expect(page.getByRole("link", { name: "Descargar resultados completos (JSON)" })).toHaveAttribute("download", "");

  const resultado = await (await request.get("/aula/investigacion-real/resultados-validacion-dfl.json")).json();
  expect(resultado.hashProtocoloSHA256).toBe("62b19b1261835158a2525e33bfa2a7ed5e75b74aa1e0006e4b83c19af2e8d63c");
  expect(resultado.muestra.prueba.partidos).toBe(7);
  expect(resultado.muestra.prueba.pases).toBe(5241);
  expect(resultado.resultados.modelo.brier).toBeLessThan(resultado.resultados.referenciaPorZona.brier);
  expect(resultado.resultados.calibracionModelo.pases).toBe(5241);
  expect(resultado.resultados.calibracionModelo.nota).toMatch(/después de la evaluación principal/);
  expect(resultado.resultados.calibracionModelo.porTramo.reduce((total, tramo) => total + tramo.pases, 0)).toBe(5241);
  expect(Object.keys(resultado.fuente.archivos)).toHaveLength(14);
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /share-card-dfl\.png/);
  await expect(page.getByRole("link", { name: "Compartir en Telegram" })).toHaveAttribute("href", /^https:\/\/t\.me\/share\/url/);

  const imagen = await request.get("/aula/share-card-dfl.png");
  expect(imagen.ok()).toBeTruthy();
  expect(imagen.headers()["content-type"]).toContain("image/png");
  const pdf = await request.get("/aula/validacion-dfl.pdf");
  expect(pdf.ok()).toBeTruthy();
  expect(pdf.headers()["content-type"]).toContain("application/pdf");
  expect((await pdf.body()).subarray(0, 5).toString()).toBe("%PDF-");
  expect(externos).toEqual([]);
});
