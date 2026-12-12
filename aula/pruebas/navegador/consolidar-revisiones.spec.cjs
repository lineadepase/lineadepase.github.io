const fs = require("node:fs/promises");
const { test, expect } = require("@playwright/test");

function revision({ area, ajuste, nota, recomendacion }) {
  return {
    formato: "linea-de-pase.revision-externa.v1",
    versionAula: "10.66.0",
    fecha: "2026-12-12",
    revisor: { area, identificadorOpcional: "Identidad privada de prueba", relacionesDeclaradas: "Entidad confidencial" },
    metodoYEstadistica: {
      preguntaYEtiqueta: ajuste ? "Requiere ajuste" : "Correcto para este alcance",
      separacionDeMuestras: "No evaluado",
      referenciasYMetricas: "No evaluado",
      incertidumbreYLimites: "No evaluado",
      observaciones: nota,
    },
    interpretacionFutbolistica: {
      eventosYOrientacion: "No evaluado",
      preguntaYAlcance: "No evaluado",
      contextoNecesario: "",
      observaciones: "",
    },
    fuentesYDerechos: {
      fuentesYCondiciones: "No evaluado",
      elementosDeTerceros: "No evaluado",
      recomendaciones: "",
    },
    recomendacionGeneral: recomendacion,
    cambiosPrioritarios: "",
  };
}

test("agrupa archivos, permite leer comentarios y exporta un resumen sin datos personales", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === "movil-pixel-chromium", "La emulación móvil del navegador no habilita descargas; se verifica la interfaz en la prueba de vista estrecha.");
  const solicitudesExternas = [];
  page.on("request", (solicitud) => {
    if (!solicitud.url().startsWith("http://127.0.0.1:")) solicitudesExternas.push(solicitud.url());
  });
  const primero = revision({ area: "Métodos cuantitativos", ajuste: true, nota: "Comentario privado para prueba <img src=x onerror=alert(1)>", recomendacion: "Debe corregirse antes de difundirse" });
  const segundo = revision({ area: "Análisis de fútbol", ajuste: false, nota: "", recomendacion: "La evidencia no permite recomendar" });
  await page.goto("/aula/consolidar-revisiones.html");
  await page.locator("#reviewFiles").setInputFiles([
    { name: "respuesta-personal.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(primero)) },
    { name: "segunda-respuesta.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(segundo)) },
  ]);
  await expect(page.getByRole("status")).toContainText("2 archivos válidos importados");
  await expect(page.getByText(/2 revisiones importadas/)).toBeVisible();
  await page.locator(".review-details details summary").first().click();
  await expect(page.locator(".review-comment").first()).toHaveText("Comentario privado para prueba <img src=x onerror=alert(1)>");
  await expect(page.locator(".review-details img")).toHaveCount(0);

  const descargaResumen = page.waitForEvent("download");
  await page.getByRole("button", { name: "Descargar resumen anónimo (JSON)" }).click();
  const archivoResumen = await descargaResumen;
  const textoResumen = await fs.readFile(await archivoResumen.path(), "utf8");
  const resumen = JSON.parse(textoResumen);
  expect(resumen.totalRevisiones).toBe(2);
  expect(resumen.coberturaPorArea["Método y estadística"]).toBe(2);
  expect(resumen.respuestasPorCriterio[0].recuentos["Requiere ajuste"]).toBe(1);
  expect(textoResumen).not.toContain("Identidad privada de prueba");
  expect(textoResumen).not.toContain("Entidad confidencial");
  expect(textoResumen).not.toContain("Comentario privado para prueba");
  expect(textoResumen).not.toContain("respuesta-personal.json");

  const tarjeta = page.locator(".decision-card").first();
  await tarjeta.locator('[data-field="prioridad"]').selectOption("Alta");
  await tarjeta.locator('[data-field="decision"]').selectOption("Aplicar cambio");
  await tarjeta.locator('[data-field="estado"]').selectOption("En curso");
  await tarjeta.locator('[data-field="motivo"]').fill("La explicación del criterio necesita mayor precisión.");
  await tarjeta.locator('[data-field="evidencia"]').fill('=HYPERLINK("https://example.invalid","abre")');
  await page.locator("#reviewSynthesis").fill("Una revisión detectó una mejora concreta; la otra dejó este aspecto sin evaluar.");
  await page.locator("#reviewConclusion").fill("El cambio se mantiene pendiente hasta completar la comprobación metodológica.");

  const descargaCsv = page.waitForEvent("download");
  await page.getByRole("button", { name: "Descargar matriz de decisiones (CSV)" }).click();
  const archivoCsv = await descargaCsv;
  const textoCsv = await fs.readFile(await archivoCsv.path(), "utf8");
  expect(textoCsv).toContain("O01");
  expect(textoCsv).toContain("Aplicar cambio");
  expect(textoCsv).toContain("La explicación del criterio necesita mayor precisión.");
  expect(textoCsv).toContain("'=HYPERLINK");
  expect(textoCsv).toContain("En curso");
  expect(textoCsv).not.toContain("Identidad privada de prueba");
  expect(textoCsv).not.toContain("Entidad confidencial");
  expect(textoCsv).not.toContain("Comentario privado para prueba");

  const descargaInforme = page.waitForEvent("download");
  await page.getByRole("button", { name: "Descargar borrador de informe (Markdown)" }).click();
  const archivoInforme = await descargaInforme;
  const textoInforme = await fs.readFile(await archivoInforme.path(), "utf8");
  expect(textoInforme).toContain("Borrador de síntesis de revisión externa");
  expect(textoInforme).toContain("Formularios importados: 2");
  expect(textoInforme).toContain("La explicación del criterio necesita mayor precisión.");
  expect(textoInforme).toContain("El cambio se mantiene pendiente hasta completar la comprobación metodológica.");
  expect(textoInforme).toContain("no son representativos ni confirman por sí mismos un hallazgo");
  expect(textoInforme).not.toContain("Identidad privada de prueba");
  expect(textoInforme).not.toContain("Entidad confidencial");
  expect(textoInforme).not.toContain("Comentario privado para prueba");
  expect(solicitudesExternas).toEqual([]);
});

test("rechaza archivos con esquema desconocido y permite borrar la sesión", async ({ page }) => {
  await page.goto("/aula/consolidar-revisiones.html");
  await page.locator("#reviewFiles").setInputFiles({
    name: "desconocido.json",
    mimeType: "application/json",
    buffer: Buffer.from('{"formato":"ajeno"}'),
  });
  await expect(page.getByRole("status")).toContainText("no se reconoce como una revisión válida");
  await expect(page.locator("#reviewResults")).toBeHidden();
  await expect(page.locator("#reviewFiles")).toHaveValue("");

  await page.locator("#reviewFiles").setInputFiles({
    name: "valida.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(revision({ area: "Estadística", ajuste: true, nota: "", recomendacion: "Sin recomendación" }))),
  });
  await expect(page.locator("#reviewResults")).toBeVisible();
  await page.getByRole("button", { name: "Quitar archivos y borrar el resumen" }).click();
  await expect(page.locator("#reviewResults")).toBeHidden();
  await expect(page.locator("#reviewDetails")).toBeEmpty();
  await expect(page.locator("#decisionTracker")).toBeEmpty();
  await expect(page.locator("#countsTable")).toBeEmpty();
  await expect(page.getByRole("status")).toContainText("Se quitaron los archivos de esta sesión");

  const archivoDuplicado = Buffer.from(JSON.stringify(revision({ area: "Estadística", ajuste: true, nota: "", recomendacion: "Sin recomendación" })));
  await page.locator("#reviewFiles").setInputFiles([
    { name: "copia-uno.json", mimeType: "application/json", buffer: archivoDuplicado },
    { name: "copia-dos.json", mimeType: "application/json", buffer: archivoDuplicado },
  ]);
  await expect(page.getByRole("status")).toContainText("duplica otro archivo seleccionado");
  await expect(page.locator("#reviewResults")).toBeHidden();
  await expect(page.locator("#reviewFiles")).toHaveValue("");
});

test("el resumen se adapta a una pantalla estrecha sin desbordarla", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/aula/consolidar-revisiones.html");
  await page.locator("#reviewFiles").setInputFiles({
    name: "movil.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(revision({ area: "Especialista", ajuste: false, nota: "", recomendacion: "Sin recomendación" }))),
  });
  const medidas = await page.evaluate(() => ({
    documento: document.documentElement.scrollWidth,
    ventana: document.documentElement.clientWidth,
    tabla: document.querySelector(".counts-table-wrap").scrollWidth,
  }));
  expect(medidas.documento).toBe(medidas.ventana);
  expect(medidas.tabla).toBeGreaterThan(medidas.ventana);
});
