const { test, expect } = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");

const localOrigin = `http://127.0.0.1:${process.env.AULA_TEST_PORT || 4173}`;

test("la guía del validador ofrece un PDF legible para descarga directa", async ({ request }) => {
  const respuesta = await request.get("/aula/validador-guia.pdf");
  expect(respuesta.ok()).toBe(true);
  expect(respuesta.headers()["content-type"]).toContain("application/pdf");
  const archivo = await respuesta.body();
  expect(archivo.subarray(0, 5).toString()).toBe("%PDF-");
});

test("el validador publica el esquema JSON que carga en el navegador", async ({ page, request }) => {
  const respuesta = await request.get("/aula/esquema-eventos-csv.json");
  expect(respuesta.ok()).toBe(true);
  expect(respuesta.headers()["content-type"]).toContain("application/json");
  const esquemaPublicado = await respuesta.json();
  expect(esquemaPublicado.schemaVersion).toBe("1.0.0");

  await page.goto("/aula/validar-datos.html");
  const enlaceEsquema = page.getByRole("link", { name: /Descargar esquema JSON/ });
  expect(await enlaceEsquema.getAttribute("download")).not.toBeNull();
  const esquemaCargado = await page.evaluate(() => window.ValidadorCsvEsquema);
  expect(esquemaCargado).toEqual(esquemaPublicado);
});

test("valida la muestra sintética en local y permite borrar el resultado", async ({ page }) => {
  const peticionesExternas = [];
  page.on("request", (peticion) => {
    if (new URL(peticion.url()).origin !== localOrigin) peticionesExternas.push(peticion.url());
  });

  await page.goto("/aula/validar-datos.html");
  await page.locator("#csvFile").setInputFiles(path.resolve(__dirname, "../../validador-muestra.csv"));
  await page.getByRole("button", { name: "Comprobar archivo" }).click();

  await expect(page.locator("#csvStatus")).toContainText("8 filas de eventos");
  await expect(page.locator("#csvStatus")).toHaveAttribute("data-state", "success");
  await expect(page.locator("#resultSummary")).toContainText("0 errores");
  await expect(page.locator("#issueList")).toContainText("No se detectaron errores");
  await expect(page.getByRole("button", { name: "Imprimir o guardar el informe como PDF" })).toBeVisible();
  await page.evaluate(() => { window.print = () => { window.__informeImpreso = true; }; });
  await page.getByRole("button", { name: "Imprimir o guardar el informe como PDF" }).click();
  expect(await page.evaluate(() => window.__informeImpreso)).toBe(true);
  expect(peticionesExternas).toEqual([]);

  await page.getByRole("button", { name: "Quitar archivo y resultado" }).click();
  await expect(page.locator("#csvStatus")).toHaveText("Aún no has seleccionado ningún archivo.");
  await expect(page.locator("#csvResults")).toBeHidden();
  await expect(page.getByRole("button", { name: "Imprimir o guardar el informe como PDF" })).toBeHidden();
  await expect(page.locator("#csvFile")).toHaveValue("");
});

test("Chromium crea un informe PDF limpio que no imprime el archivo original", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", "La exportación a PDF de Playwright solo está disponible en Chromium.");
  await page.goto("/aula/validar-datos.html");
  const csv = [
    "match_id,event_id,period,minute,team,event_type,x,y,provider_grade",
    "M1,1,1,2,EQUIPO-PRIVADO,pass,999,20,dato-privado",
  ].join("\n");
  await page.locator("#csvFile").setInputFiles({
    name: "datos-privados.csv",
    mimeType: "text/csv",
    buffer: Buffer.from(csv),
  });
  await page.getByRole("button", { name: "Comprobar archivo" }).click();
  await page.emulateMedia({ media: "print" });
  await expect(page.locator(".hero")).toBeHidden();
  await expect(page.locator(".beta-banner")).toBeHidden();
  await expect(page.locator("#csvResults")).toBeVisible();
  await expect(page.locator(".print-report-heading")).toBeVisible();

  const pdf = await page.pdf({ format: "A4", printBackground: true, tagged: true });
  expect(pdf.subarray(0, 5).toString()).toBe("%PDF-");
  expect(pdf.byteLength).toBeGreaterThan(5_000);
  expect(pdf.includes(Buffer.from("EQUIPO-PRIVADO"))).toBe(false);
  expect(pdf.includes(Buffer.from("dato-privado"))).toBe(false);
});

test("muestra errores estructurales sin exponer los valores importados", async ({ page }) => {
  await page.goto("/aula/validar-datos.html");
  const csv = [
    "match_id,event_id,period,minute,team,event_type,x,y",
    "M1,1,1,2,EQUIPO-PRIVADO,pass,999,20",
  ].join("\n");
  await page.locator("#csvFile").setInputFiles({
    name: "muestra.csv",
    mimeType: "text/csv",
    buffer: Buffer.from(csv),
  });
  await page.getByRole("button", { name: "Comprobar archivo" }).click();

  await expect(page.locator("#csvStatus")).toContainText(/error(?:es)? que debes revisar/);
  await expect(page.locator("#issueList")).toContainText("x» debe estar entre 0 y 105 metros");
  await expect(page.locator("#csvResults")).not.toContainText("EQUIPO-PRIVADO");
});

test("explica las columnas no revisadas y conserva totales cuando limita los detalles", async ({ page }) => {
  await page.goto("/aula/validar-datos.html");
  const filas = ["match_id,event_id,period,minute,team,event_type,x,y,provider_grade"];
  for (let i = 1; i <= 30; i += 1) filas.push(`M1,${i},,,,,,,dato-privado`);
  await page.locator("#csvFile").setInputFiles({
    name: "muestra.csv",
    mimeType: "text/csv",
    buffer: Buffer.from(filas.join("\n")),
  });
  await page.getByRole("button", { name: "Comprobar archivo" }).click();

  await expect(page.locator("#resultSummary")).toContainText("210 errores · 1 aviso");
  await expect(page.locator("#issueList")).toContainText("provider_grade");
  await expect(page.locator("#issueList")).toContainText("primeras 12 descripciones de 211 incidencias");
  await expect(page.locator("#issueList")).toContainText("no se guardaron 11 descripciones");
  await expect(page.locator("#csvResults")).not.toContainText("dato-privado");
});

test("rechaza archivos grandes antes de leerlos", async ({ page }) => {
  await page.goto("/aula/validar-datos.html");
  await page.locator("#csvFile").setInputFiles({
    name: "grande.csv",
    mimeType: "text/csv",
    buffer: Buffer.alloc(5 * 1024 * 1024 + 1, 32),
  });
  await page.getByRole("button", { name: "Comprobar archivo" }).click();
  await expect(page.locator("#csvStatus")).toContainText("supera el límite de 5 MB");
  await expect(page.locator("#csvResults")).toBeHidden();
});
