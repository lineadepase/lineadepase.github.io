const { test, expect } = require("@playwright/test");

test("el laboratorio actualiza y restablece los destinos", async ({ page }) => {
  const errores = [];
  page.on("pageerror", (e) => errores.push(e.message));
  await page.goto("/aula/decisiones.html");
  await expect(page.getByRole("heading", { name: "¿A quién pasarías el balón?" })).toBeVisible();
  await expect(page.locator("#resultados-decision tr")).toHaveCount(3);
  await expect(page.locator("#metricas-decision tr")).toHaveCount(2);
  const antes = await page.locator("#resultados-decision tr").first().textContent();
  await page.locator("#coord-1-Avance").focus();
  await page.keyboard.press("Home");
  await expect(page.locator("#resultados-decision tr").first()).not.toHaveText(antes);
  await page.getByRole("button", { name: "Restablecer ejemplo" }).click();
  await expect(page.locator("#coord-1-Avance")).toHaveValue("40");
  await expect(page.locator("#resultados-decision tr").first()).toHaveText(antes);
  const dimensiones = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
  expect(dimensiones[0]).toBeLessThanOrEqual(dimensiones[1]);
  expect(errores).toEqual([]);
});

test("la práctica y el contraste histórico funcionan", async ({ page }) => {
  await page.goto("/aula/decisiones.html");
  await page.getByRole("button", { name: "Ver explicación" }).click();
  await expect(page.locator("#respuesta-decision")).toContainText("Elige una opción");
  await page.getByLabel("Necesito conocer la posición").check();
  await page.getByRole("button", { name: "Ver explicación" }).click();
  await expect(page.locator("#respuesta-decision")).toContainText("compañeros");
  await expect(page.locator("#historial-decision tr")).toHaveCount(3);
  await expect(page.locator("#calibracion-tabla tr")).toHaveCount(5);
  await expect(page.locator("#equipos-decision tr")).toHaveCount(20);
  await expect(page.locator("#comparacion-modelos tr")).toHaveCount(5);
  await page.locator("#tipo-liga").selectOption("Germany");
  await expect(page.locator("#tipos-decision tr").first()).toBeVisible();
  const inicial = await page.locator("#resultados-decision tr").first().textContent();
  await page.locator("#modelo-decision").selectOption("logistica");
  await expect(page.locator("#resultados-decision tr").first()).not.toHaveText(inicial);
  await page.locator("#modelo-decision").selectOption("impulso");
  await page.locator("#liga-decision").selectOption("serie_a");
  await expect(page.locator("#equipos-decision tr")).toHaveCount(20);
});

test("el diagnóstico y el caso histórico cambian con los controles", async ({ page }) => {
  await page.goto("/aula/decisiones.html");
  await expect(page.locator("#tabla-diagnostico tr")).toHaveCount(5);
  await page.locator("#liga-diagnostico").selectOption("Germany");
  await page.locator("#grupo-diagnostico").selectOption("apoyo");
  await expect(page.locator("#tabla-diagnostico tr")).toHaveCount(3);
  await page.locator("#caso-distancia").selectOption("3");
  await page.locator("#caso-estimacion").fill("65");
  await page.getByRole("button", { name: "Consultar resultado histórico" }).click();
  await expect(page.locator("#resultado-caso")).toContainText("Tu estimación fue 65");
  await expect(page.locator("#referencia-incertidumbre li")).toHaveCount(3);
});

test("el coste de pérdida modifica el valor y se ofrece el informe", async ({ page }) => {
  await page.goto("/aula/decisiones.html");
  const fila = page.locator("#sensibilidad-tabla tr").first();
  const antes = await fila.textContent();
  await page.locator("#coste-perdida").selectOption("2");
  await expect(fila).not.toHaveText(antes);
  await expect(page.locator("#secuencias-tabla tr")).toHaveCount(5);
  await expect(page.locator("#estabilidad-equipos")).toContainText("LaLiga");
  await expect(page.getByRole("link", { name: "Descargar informe de investigación (PDF)" })).toHaveAttribute("href", "informe-secuencias.pdf");
});

test("los patrones y retornos cambian al seleccionar liga", async ({ page }) => {
  await page.goto("/aula/decisiones.html");
  await expect(page.locator("#ventanas-tabla tr")).toHaveCount(4);
  await expect(page.locator("#patrones-tabla tr")).toHaveCount(3);
  const antes = await page.locator("#recuperaciones-resumen").textContent();
  await page.locator("#liga-estilos").selectOption("Germany");
  await expect(page.locator("#recuperaciones-resumen")).not.toHaveText(antes);
  await expect(page.locator("#ventanas-validacion")).toContainText("Brier");
});

test("el contexto colectivo cambia con la liga", async ({ page }) => {
  await page.goto("/aula/decisiones.html");
  await expect(page.locator("#contexto-tabla tr")).toHaveCount(6);
  const antes = await page.locator("#contexto-resumen").textContent();
  await page.locator("#liga-contexto").selectOption("Germany");
  await expect(page.locator("#contexto-resumen")).not.toHaveText(antes);
  await expect(page.locator("#estabilidad-contexto")).toContainText("18 equipos");
  await expect(page.locator("#ajuste-rival-tabla tr")).toHaveCount(5);
  await expect(page.locator("#amenaza-retorno")).toContainText("zona disponible");
  await expect(page.locator("#intervalo-rival")).toContainText("95 %");
});
