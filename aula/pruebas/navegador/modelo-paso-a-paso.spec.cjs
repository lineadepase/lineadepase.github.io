const { test, expect } = require("@playwright/test");

test("recorre las seis etapas con cifras y límites del modelo del Aula", async ({ page }) => {
  await page.goto("/aula/modelo-paso-a-paso.html#pasos");
  const steps = page.locator(".step-list details");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("¿Cómo aprende y se examina un modelo?");
  await expect(steps).toHaveCount(6);
  await expect(steps.nth(0).locator(".step-copy")).toBeVisible();
  await steps.nth(4).locator("summary").click();
  await expect(steps.nth(4).locator(".step-copy")).toBeVisible();
  await expect(steps.nth(4)).toContainText("60 perfiles");
  await expect(steps.nth(4)).toContainText("3,80 pases por 90");
  await expect(steps.nth(4)).toContainText("5,62");
  await steps.nth(5).locator("summary").click();
  await expect(steps.nth(5)).toContainText("no aplica el modelo a jugadores");
  await expect(steps.nth(5)).toContainText("Analista");
  await expect(steps.nth(5)).toContainText("Scout");
  await expect(steps.nth(5)).toContainText("Entrenador o responsable deportivo");
});

test("comprueba la interpretación del MAE sin enviar las respuestas", async ({ page }) => {
  await page.goto("/aula/modelo-paso-a-paso.html#quiz-title");
  const form = page.locator("#maeQuiz");
  await form.getByRole("button", { name: "Comprobar respuesta" }).click();
  await expect(page.locator("#maeFeedback")).toContainText("Selecciona una respuesta");
  await form.locator('input[value="percent"]').check();
  await form.getByRole("button", { name: "Comprobar respuesta" }).click();
  await expect(page.locator("#maeFeedback")).toContainText("No es un porcentaje");
  await form.locator('input[value="right"]').check();
  await form.getByRole("button", { name: "Comprobar respuesta" }).click();
  await expect(page.locator("#maeFeedback")).toContainText("Correcto");
  await expect(page.locator("#maeFeedback")).toContainText("perfiles ficticios");
  await expect(page).toHaveURL(/modelo-paso-a-paso\.html#quiz-title$/);
});

test("mantiene el recorrido y la respuesta razonada sin JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/aula/modelo-paso-a-paso.html");
  await expect(page.locator(".step-list details")).toHaveCount(6);
  await expect(page.locator(".answer-fallback")).toBeVisible();
  await page.locator(".answer-fallback summary").click();
  await expect(page.locator(".answer-fallback p")).toContainText(/no es un porcentaje/i);
  await expect(page.locator("#maeQuiz")).toBeVisible();
  await expect(page.locator(".glossary-card .glossary-grid")).toBeHidden();
  await page.locator("#glossary-title").click();
  await expect(page.locator(".glossary-card .glossary-grid")).toBeVisible();
  await context.close();
});

test("mantiene el glosario plegado en pantalla y lo abre solo durante la impresión", async ({ page }) => {
  await page.goto("/aula/modelo-paso-a-paso.html");
  const glosario = page.locator(".print-expand");
  await expect(glosario).not.toHaveAttribute("open", "");
  await expect(page.locator(".glossary-grid")).toBeHidden();
  await page.evaluate(() => window.dispatchEvent(new Event("beforeprint")));
  await expect(glosario).toHaveAttribute("open", "");
  await expect(page.locator(".glossary-grid")).toBeVisible();
  await page.evaluate(() => window.dispatchEvent(new Event("afterprint")));
  await expect(glosario).not.toHaveAttribute("open", "");
  await expect(page.locator(".glossary-grid")).toBeHidden();
});

test("explica con un perfil ficticio las entradas, la estimación y el error del caso", async ({ page }) => {
  await page.goto("/aula/modelo-paso-a-paso.html#example-title");
  const example = page.locator(".example-card");
  await expect(example).toContainText("Perfil ficticio 005 · defensa");
  await expect(example).toContainText("87 %");
  await expect(example).toContainText("8 por 90");
  await expect(example).toContainText("71,31 pases por 90 minutos");
  await expect(example).toContainText("Valor registrado: 68 pases por 90");
  await expect(example).toContainText("|71,31 − 68| = 3,31");
  await expect(example).toContainText("no representa al conjunto");
  await expect(example.getByRole("link", { name: "Descargar las cifras exactas del ejemplo (JSON)" }))
    .toHaveAttribute("download", "ficha-modelo-linea-de-pase.json");
});

test("la exploración cambia una sola entrada y no presenta el resultado como observado", async ({ page }) => {
  await page.goto("/aula/modelo-paso-a-paso.html#explorador");
  const controles = page.locator("#explorerControls");
  const slider = page.locator("#precisionRange");
  const resultado = page.locator("#sensitivityResult");
  await expect(controles).toBeVisible();
  await expect(slider).toHaveAttribute("min", "62");
  await expect(slider).toHaveAttribute("max", "91");
  await expect(slider).toHaveValue("87");
  await expect(resultado).toContainText("71,31 pases ficticios por 90 minutos");
  await slider.focus();
  await slider.press("Home");
  await expect(page.locator("#precisionValue")).toHaveText("62 %");
  await expect(resultado).toContainText("57,65 pases ficticios por 90 minutos");
  await expect(resultado).toContainText("Baja 13,66");
  await expect(resultado).toContainText("No equivale a un resultado observado");
  await page.getByRole("button", { name: "Restablecer el perfil inicial" }).click();
  await expect(slider).toHaveValue("87");
  await expect(resultado).toContainText("71,31 pases ficticios por 90 minutos");
  await expect(page.getByRole("link", { name: "Descargar la ficha de una página para talleres (PDF)" }))
    .toHaveAttribute("download", "Ficha-ejemplo-machine-learning-Linea-de-Pase.pdf");
});

test("la ficha PDF breve se ofrece como descarga A4", async ({ page, request }) => {
  await page.goto("/aula/ficha-ejemplo-modelo.html");
  const enlace = page.getByRole("link", { name: "Descargar esta ficha en PDF" });
  await expect(enlace).toHaveAttribute("download", /.pdf$/);
  const respuesta = await request.get("/aula/ficha-ejemplo-modelo.pdf");
  expect(respuesta.ok()).toBeTruthy();
  expect(respuesta.headers()["content-type"]).toMatch(/application\/pdf/i);
  expect((await respuesta.body()).subarray(0, 4).toString()).toBe("%PDF");
});

test("se adapta a móvil sin desplazamiento horizontal", async ({ page }) => {
  await page.goto("/aula/modelo-paso-a-paso.html");
  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    content: document.documentElement.scrollWidth,
  }));
  expect(dimensions.content).toBeLessThanOrEqual(dimensions.viewport + 1);
  await expect(page.locator(".route-overview li")).toHaveCount(6);
  await expect(page.locator("#maeQuiz button")).toBeVisible();
});


test("la ilustración separa el entrenamiento y el examen y respeta movimiento reducido", async ({ page }) => {
  await page.goto("/aula/modelo-paso-a-paso.html#split-title");
  await expect(page.locator(".split-source")).toContainText("240");
  await expect(page.locator(".train-stage")).toContainText("180");
  await expect(page.locator(".exam-stage")).toContainText("60");
  await expect(page.locator(".split-caution")).toContainText("la prueba deja de ser independiente");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect.poll(() => page.locator(".train-stage").evaluate((node) => getComputedStyle(node).animationName)).toBe("none");
});

test("la comparación muestra perfiles sintéticos sin ordenarlos por calidad", async ({ page }) => {
  await page.goto("/aula/modelo-paso-a-paso.html#role-comparison-title");
  const tabla = page.getByRole("table", { name: /valores inventados/i });
  await expect(tabla).toBeVisible();
  await expect(tabla).toContainText("Perfil 005 · defensa");
  await expect(tabla).toContainText("Perfil 185 · delantero");
  await expect(tabla).toContainText("Pases de creación");
  await expect(page.locator(".role-reading")).toContainText("no describe el fútbol real");
  await expect(page.locator(".role-reading")).toContainText("revisión de vídeo");
});
