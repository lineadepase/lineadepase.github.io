const fs = require("node:fs/promises");
const { test, expect } = require("@playwright/test");

test("la revisión externa exporta las observaciones sin transmitirlas", async ({ page }) => {
  const solicitudesExternas = [];
  page.on("request", (solicitud) => {
    if (!solicitud.url().startsWith("http://127.0.0.1:")) solicitudesExternas.push(solicitud.url());
  });
  await page.goto("/aula/revision-externa.html");
  await expect(page.getByRole("heading", { level: 1, name: "Formulario para una revisión independiente" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Abrir la herramienta de consolidación" })).toHaveAttribute("href", "consolidar-revisiones.html");
  await expect(page.getByText(/El estudio exploratorio de xG utiliza StatsBomb Open Data/)).toBeVisible();
  await page.getByLabel("Área o experiencia profesional (opcional)").fill("Métodos cuantitativos");
  await page.getByLabel("¿La pregunta, la etiqueta de pase completado y las exclusiones están definidas con claridad?").selectOption("Requiere ajuste");
  await page.getByLabel("Observaciones metodológicas y evidencia concreta").fill("Aclarar cómo se asigna el resultado del pase.");

  const descarga = page.waitForEvent("download");
  await page.getByRole("button", { name: "Descargar la revisión" }).click();
  const archivo = await descarga;
  expect(archivo.suggestedFilename()).toMatch(/^revision-externa-linea-de-pase-\d{4}-\d{2}-\d{2}\.json$/);
  const contenido = JSON.parse(await fs.readFile(await archivo.path(), "utf8"));
  expect(contenido.formato).toBe("linea-de-pase.revision-externa.v1");
  expect(contenido.revisor.area).toBe("Métodos cuantitativos");
  expect(contenido.metodoYEstadistica.preguntaYEtiqueta).toBe("Requiere ajuste");
  expect(contenido.metodoYEstadistica.observaciones).toBe("Aclarar cómo se asigna el resultado del pase.");
  expect(contenido.interpretacionFutbolistica.eventosYOrientacion).toBe("No evaluado");
  await expect(page.getByRole("status")).toContainText("no lo ha enviado ni guardado");
  expect(solicitudesExternas).toEqual([]);
});

test("el formulario cabe en móvil y se puede reiniciar en pantalla", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/aula/revision-externa.html");
  await page.getByLabel("Observaciones metodológicas y evidencia concreta").fill("Comentario temporal");
  await page.getByRole("button", { name: "Borrar las respuestas de esta sesión" }).click();
  await expect(page.getByLabel("Observaciones metodológicas y evidencia concreta")).toHaveValue("");
  const dimensiones = await page.evaluate(() => ({
    documento: document.documentElement.scrollWidth,
    ventana: document.documentElement.clientWidth,
  }));
  expect(dimensiones.documento).toBe(dimensiones.ventana);
});
