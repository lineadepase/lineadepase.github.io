const { test, expect } = require("@playwright/test");

test("la guía docente propone objetivos y una secuencia de 45 minutos", async ({ page }) => {
  await page.goto("/aula/guia-docente.html");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Explicar cómo aprende y se examina un modelo");
  await expect(page.locator(".plan-row")).toHaveCount(7);
  await expect(page.locator(".plan-row").nth(2)).toContainText("240 → 180 + 60");
  await expect(page.locator(".plan-row").nth(3)).toContainText("no aparece un nuevo valor observado");
  await expect(page.locator(".answer-key")).toContainText("No es un porcentaje");
  await expect(page.locator(".facilitator-notes")).toContainText("no recojas nombres ni datos personales");
  await expect(page.locator(".teacher-limit")).toContainText(/no demuestra que el modelo sirva/i);
});

test("la guía docente enlaza el recorrido y ofrece el PDF", async ({ page, request }) => {
  await page.goto("/aula/guia-docente.html");
  await expect(page.getByRole("link", { name: "Abrir la guía interactiva" })).toHaveAttribute("href", "modelo-paso-a-paso.html");
  const respuesta = await request.get("/aula/guia-docente.pdf");
  expect(respuesta.ok()).toBeTruthy();
  expect(respuesta.headers()["content-type"]).toMatch(/application\/pdf/i);
  expect((await respuesta.body()).subarray(0, 4).toString()).toBe("%PDF");
});

test("la ficha docente permanece disponible sin scripts externos", async ({ page }) => {
  const solicitudesExternas = [];
  page.on("request", (solicitud) => { if (!solicitud.url().startsWith("http://127.0.0.1")) solicitudesExternas.push(solicitud.url()); });
  await page.goto("/aula/guia-docente.html");
  await expect(page.getByRole("heading", { name: "Propuesta de sesión" })).toBeVisible();
  expect(solicitudesExternas).toEqual([]);
});


test("la guía adapta la profundidad sin asignar niveles por edad fija", async ({ page }) => {
  await page.goto("/aula/guia-docente.html#levels-title");
  const levels = page.locator(".level-grid details");
  await expect(levels).toHaveCount(2);
  await expect(levels.nth(0)).toContainText("Primera aproximación");
  await expect(levels.nth(0)).toContainText("receta");
  await expect(levels.nth(1)).toContainText("generalización");
  await expect(page.locator(".level-note")).toContainText("no la edad por sí sola");
});

test("construye una pregunta táctica local y enumera qué habría que medir", async ({ page }) => {
  await page.goto("/aula/guia-docente.html#builder-title");
  const resultado = page.locator("#questionText");
  await expect(resultado).toContainText("salida desde campo propio");
  await page.locator("#phaseSelect").selectOption("una transición defensa-ataque");
  await page.locator("#contextSelect").selectOption("contra bloque bajo");
  await page.locator("#outcomeSelect").selectOption("un pase recibido por un compañero entre líneas");
  await page.getByRole("button", { name: "Redactar mi pregunta" }).click();
  await expect(resultado).toHaveText("Durante una transición defensa-ataque contra bloque bajo, ¿qué proporción de las acciones termina con un pase recibido por un compañero entre líneas?");
  await expect(page.locator("#questionResult")).toHaveAttribute("role", "status");
  await expect(page.locator(".question-checklist")).toContainText("posiciones de seguimiento");
  await expect(page.locator(".question-limit")).toContainText("No carga, guarda ni envía");
  expect(await page.evaluate(() => localStorage.length)).toBe(0);
});

test("el glosario de la pregunta define los términos desde el ejemplo", async ({ page }) => {
  await page.goto("/aula/guia-docente.html#builder-title");
  const glosario = page.locator(".question-glossary");
  await glosario.locator("summary").click();
  await expect(glosario).toContainText("Momento general del juego");
  await expect(glosario).toContainText("Condición que ayuda a situar la acción");
  await expect(glosario).toContainText("La regla concreta que indica cuándo una acción cuenta");
});
