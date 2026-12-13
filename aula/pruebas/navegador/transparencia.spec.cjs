const { test, expect } = require("@playwright/test");

test("la página de transparencia distingue datos, resultados y revisión pendiente", async ({ page, request }) => {
  await page.goto("/aula/transparencia.html");
  await expect(page.getByRole("heading", { level: 1, name: "Qué sabemos de estos análisis y qué falta comprobar" })).toBeVisible();
  await expect(page.getByText("Revisión humana pendiente")).toBeVisible();
  await expect(page.getByRole("rowheader", { name: "StatsBomb Open Data" })).toBeVisible();
  await expect(page.getByRole("rowheader", { name: "Afriskaut · Dynasty Scouting League 2024" })).toBeVisible();
  await expect(page.getByRole("rowheader", { name: "Afriskaut · 2024" }).locator("..")).toContainText("0,1809 frente a 0,1767");
  await expect(page.getByRole("rowheader", { name: "Afriskaut · 2024" }).locator("..")).toContainText("0,1751");
  await expect(page.getByText("El Brier resume el error de las probabilidades: cuanto menor, mejor.")).toBeVisible();
  await expect(page.locator("#comparacion-rapida tbody tr")).toHaveCount(4);
  await expect(page.getByRole("table", { name: "Qué se evaluó, qué cifras se obtuvieron y qué permiten decir" })).toBeVisible();
  await expect(page.getByRole("rowheader", { name: "DFL · 2022/23" }).locator(".." )).toContainText("Sin intervalo; comparación descriptiva");
  await expect(page.getByRole("rowheader", { name: "Afriskaut · 2024" }).locator(".." )).toContainText("El modelo tuvo más error que las dos referencias");
  await expect(page.locator("#comparacion-rapida").getByRole("link", { name: "Brier" })).toHaveAttribute("href", "glosario.html#brier");
  await expect(page.locator("#comparacion-rapida").getByRole("link", { name: "bootstrap" })).toHaveAttribute("href", "glosario.html#bootstrap");
  await expect(page.getByRole("complementary", { name: "Cómo leer los intervalos de incertidumbre" })).toContainText("tomando encuentros completos");
  await expect(page.getByRole("link", { name: "Descargar el registro detallado de revisión" })).toHaveAttribute("download", "");
  await expect(page.getByRole("link", { name: "DFL · 2022/23" })).toHaveAttribute("href", "validacion-dfl.html");
  const pdf = await request.get("/aula/transparencia.pdf");
  expect(pdf.ok()).toBeTruthy();
  expect(pdf.headers()["content-type"]).toContain("application/pdf");
  expect((await pdf.body()).subarray(0, 5).toString()).toBe("%PDF-");
  await expect(page.getByRole("link", { name: "Descargar informe de transparencia (PDF)" })).toHaveAttribute("download", /Transparencia-de-analisis-Linea-de-Pase\.pdf/);
  await expect(page.getByRole("link", { name: "Consolidar respuestas recibidas" })).toHaveAttribute("href", "consolidar-revisiones.html");
  await expect(page.getByRole("heading", { name: "Registro público de revisiones y decisiones" })).toBeVisible();
  await expect(page.getByText("No hay revisiones independientes aprobadas para publicación en este registro.")).toBeVisible();
  const registro = await request.get("/aula/registro-revisiones-publicas.json");
  expect(registro.ok()).toBeTruthy();
  expect((await registro.json()).revisiones).toEqual([]);
});

test("las tablas y fichas de resultados se pueden leer en móvil sin ensanchar la página", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/aula/transparencia.html");
  const dimensiones = await page.evaluate(() => ({
    documento: document.documentElement.scrollWidth,
    ventana: document.documentElement.clientWidth,
    tabla: document.querySelector(".comparison-quick .transparency-table-wrap").scrollWidth,
    fichas: document.querySelector(".comparison-quick").scrollWidth,
  }));
  expect(dimensiones.documento).toBe(dimensiones.ventana);
  expect(dimensiones.tabla).toBeGreaterThan(dimensiones.ventana);
  expect(dimensiones.fichas).toBeLessThanOrEqual(dimensiones.ventana);
  await expect(page.locator("#comparacion-rapida tbody tr").first()).toBeVisible();
  await expect(page.getByText("En una pantalla estrecha, desplaza la tabla horizontalmente para leer todas las columnas.")).toBeVisible();
});

test("la impresión conserva el título y el estado de revisión", async ({ page }) => {
  await page.goto("/aula/transparencia.html");
  await page.emulateMedia({ media: "print" });
  await expect(page.getByRole("heading", { level: 1, name: "Qué sabemos de estos análisis y qué falta comprobar" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "Qué se ha comprobado" })).toBeVisible();
});
