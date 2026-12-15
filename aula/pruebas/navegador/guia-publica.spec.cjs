const { test, expect } = require("@playwright/test");
const fs = require("node:fs");
const localOrigin = `http://127.0.0.1:${process.env.AULA_TEST_PORT || 4173}`;

test("el glosario busca sin tildes, muestra el vacío y permite borrar el filtro", async ({ page }) => {
  await page.goto("/aula/glosario.html");

  const search = page.getByRole("searchbox", { name: "Busca una palabra o una explicación" });
  const result = page.locator("#glossaryResult");
  const clear = page.getByRole("button", { name: "Borrar búsqueda" });

  await expect(page.locator(".glossary-grid > div:visible")).toHaveCount(17);
  await search.fill("calibracion");
  await expect(page.locator("#calibracion")).toBeVisible();
  await expect(page.locator(".glossary-grid > div:visible")).toHaveCount(1);
  await expect(result).toHaveText("1 definición encontrada.");

  await search.fill("palabra-sin-resultados");
  await expect(page.locator("[data-glossary-empty]")).toBeVisible();
  await expect(result).toHaveText("0 definiciones encontradas.");

  await clear.click();
  await expect(search).toHaveValue("");
  await expect(page.locator(".glossary-grid > div:visible")).toHaveCount(17);
  await expect(result).toHaveText("Hay 17 definiciones disponibles.");
});

test("el glosario conserva sus definiciones cuando JavaScript está desactivado", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();

  await page.goto("/aula/glosario.html");
  await expect(page.locator("[data-glossary-search]")).toBeHidden();
  await expect(page.locator(".glossary-grid > div")).toHaveCount(17);
  await expect(page.locator("#calibracion")).toBeVisible();

  await context.close();
});

test("la guía usa blanco, texto oscuro y conserva el aviso beta al imprimir", async ({ page }) => {
  await page.goto("/aula/guia-imprimible.html");
  await expect(page.getByRole("button", { name: "Imprimir o guardar como PDF" })).toBeVisible();

  await page.emulateMedia({ media: "print" });
  const estilos = await page.evaluate(() => ({
    fondo: getComputedStyle(document.body).backgroundColor,
    texto: getComputedStyle(document.querySelector("main h1")).color,
    avisoBeta: getComputedStyle(document.querySelector(".beta-banner")).display,
    navegacion: getComputedStyle(document.querySelector("nav.site-nav")).display,
  }));

  expect(estilos.fondo).toBe("rgb(255, 255, 255)");
  expect(estilos.texto).toBe("rgb(17, 17, 17)");
  expect(estilos.avisoBeta).not.toBe("none");
  expect(estilos.navegacion).toBe("none");
});

test("Chromium genera el PDF de la guía imprimible", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", "page.pdf solo está disponible en Chromium.");
  await page.goto("/aula/guia-imprimible.html");

  const pdf = await page.pdf({
    format: "A4",
    printBackground: true,
    tagged: true,
    outline: true,
  });
  expect(pdf.subarray(0, 5).toString()).toBe("%PDF-");
  expect(pdf.byteLength).toBeGreaterThan(10_000);
});

test("el PDF de descarga directa se sirve como archivo PDF", async ({ request }) => {
  const respuesta = await request.get("/aula/guia-imprimible.pdf");
  expect(respuesta.ok()).toBeTruthy();
  expect(respuesta.headers()["content-type"]).toContain("application/pdf");
  const contenido = await respuesta.body();
  expect(contenido.subarray(0, 5).toString()).toBe("%PDF-");
});

test("las conclusiones muestran sus límites y permiten imprimir la página", async ({ page, request, browserName }) => {
  const solicitudesExternas = [];
  page.on("request", (solicitud) => {
    if (new URL(solicitud.url()).origin !== localOrigin) solicitudesExternas.push(solicitud.url());
  });
  await page.goto("/aula/conclusiones.html");
  await expect(page.getByRole("heading", { level: 1, name: "¿Qué podemos concluir del experimento?" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Qué se comparó y en qué condiciones" })).toBeVisible();
  await expect(page.getByText("4,68", { exact: true })).toBeVisible();
  await expect(page.getByText("7,17", { exact: true })).toBeVisible();
  await expect(page.getByText(/34 de los 60 perfiles/)).toBeVisible();
  await expect(page.getByRole("heading", { name: "El promedio también puede ocultar diferencias entre grupos" })).toBeVisible();
  const desglose = page.getByRole("table", { name: "Desglose descriptivo: 15 perfiles ficticios de examen por rol" });
  await expect(desglose).toBeVisible();
  await expect(desglose.getByRole("row", { name: /Defensa 4,34 6,75 9 de 15/ })).toBeVisible();
  const anchoDocumento = await page.evaluate(() => ({
    total: document.documentElement.scrollWidth,
    viewport: document.documentElement.clientWidth,
  }));
  expect(anchoDocumento.total).toBeLessThanOrEqual(anchoDocumento.viewport);
  await expect(page.getByRole("heading", { name: "Cómo revisar o reproducir las cifras" })).toBeVisible();
  await expect(page.getByText(/demostración didáctica con datos inventados/i)).toBeVisible();
  await expect(page.getByText(/No es una conclusión sobre jugadores ni clubes/)).toBeVisible();
  const redes = page.getByRole("group", { name: "Compartir esta página" });
  await expect(redes.locator("[data-share-network]")).toHaveCount(6);
  const destinos = await redes.locator("[data-share-network]").evaluateAll((enlaces) => enlaces.map((enlace) => {
    const url = new URL(enlace.href);
    return {
      red: enlace.dataset.shareNetwork,
      destino: url.searchParams.get("url") || url.searchParams.get("u") || url.searchParams.get("text"),
      href: enlace.href,
      etiqueta: enlace.getAttribute("aria-label"),
      nuevaPestana: enlace.target === "_blank",
    };
  }));
  for (const destino of destinos) {
    if (destino.red === "instagram") {
      expect(destino.href).toBe("https://www.instagram.com/");
    } else {
      expect(destino.destino).toContain("https://lineadepase.com/aula/conclusiones.html");
    }
    expect(destino.etiqueta).toContain(destino.red === "x" ? "X" : destino.red === "telegram" ? "Telegram" : destino.red === "whatsapp" ? "WhatsApp" : destino.red === "linkedin" ? "LinkedIn" : destino.red === "instagram" ? "Instagram" : "Facebook");
    expect(destino.nuevaPestana).toBeTruthy();
  }
  expect(solicitudesExternas).toEqual([]);

  const contextoSinJavaScript = await page.context().browser().newContext({ javaScriptEnabled: false });
  const paginaSinJavaScript = await contextoSinJavaScript.newPage();
  await paginaSinJavaScript.goto("/aula/conclusiones.html");
  const destinosSinJavaScript = await paginaSinJavaScript.locator("[data-share-network]").evaluateAll((enlaces) => enlaces.map((enlace) => ({
    red: enlace.dataset.shareNetwork,
    url: enlace.href,
  })));
  for (const destino of destinosSinJavaScript.filter(({ red }) => red !== "instagram")) {
    const url = new URL(destino.url);
    const enlaceCompartido = url.searchParams.get("url") || url.searchParams.get("u") || url.searchParams.get("text");
    expect(enlaceCompartido).toContain("https://lineadepase.com/aula/conclusiones.html");
  }
  expect(destinosSinJavaScript.find(({ red }) => red === "instagram").url).toBe("https://www.instagram.com/");
  await contextoSinJavaScript.close();
  await expect(page.getByRole("link", { name: "Descargar informe de resultados (PDF)" })).toHaveAttribute("download", "Informe-resultados-demostracion-machine-learning-Linea-de-Pase.pdf");

  const pdf = await request.get("/aula/conclusiones.pdf");
  expect(pdf.ok()).toBeTruthy();
  expect(pdf.headers()["content-type"]).toContain("application/pdf");
  expect((await pdf.body()).subarray(0, 5).toString()).toBe("%PDF-");

  const zip = await request.get("/aula/redes/carrusel-linea-de-pase.zip");
  expect(zip.ok()).toBeTruthy();
  expect(zip.headers()["content-type"]).toContain("application/zip");
  expect((await zip.body()).subarray(0, 2).toString()).toBe("PK");

  const socialCard = await request.get("/aula/share-card-conclusiones.png");
  expect(socialCard.ok()).toBeTruthy();
  expect(socialCard.headers()["content-type"]).toContain("image/png");
  const image = await socialCard.body();
  expect(image.readUInt32BE(16)).toBe(1200);
  expect(image.readUInt32BE(20)).toBe(630);

  await expect(page.getByRole("button", { name: "Imprimir o guardar como PDF" })).toBeVisible();
  await page.emulateMedia({ media: "print" });
  const printStyle = await page.locator(".siguiente-paso").evaluate((element) => getComputedStyle(element).breakBefore);
  expect(printStyle).toBe("page");

  test.skip(browserName !== "chromium", "page.pdf solo está disponible en Chromium.");
  const printed = await page.pdf({ format: "A4", printBackground: true, tagged: true, outline: true });
  expect(printed.subarray(0, 5).toString()).toBe("%PDF-");
});

test("la guía de investigación explica los pasos y comparte su URL canónica", async ({ page }) => {
  const solicitudesExternas = [];
  page.on("request", (solicitud) => {
    if (new URL(solicitud.url()).origin !== localOrigin) solicitudesExternas.push(solicitud.url());
  });

  await page.goto("/aula/investigacion.html");
  await expect(page.getByRole("heading", { level: 1, name: "¿Cómo se comprueba si un modelo ayuda en fútbol?" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Antes de presentar una conclusión" })).toBeVisible();
  await expect(page.getByText(/El estudio exploratorio de xG utiliza StatsBomb Open Data/i)).toBeVisible();
  await expect(page.getByRole("link", { name: "Descargar la hoja de planificación" })).toHaveAttribute("download", "");

  const redes = page.getByRole("group", { name: "Compartir esta página" });
  await expect(redes.locator("[data-share-network]")).toHaveCount(6);
  await expect(redes).toHaveAttribute("data-share-url", "https://lineadepase.com/aula/investigacion.html");
  expect(solicitudesExternas).toEqual([]);
});

test("el estudio abierto explica el examen temporal y enlaza las cifras reproducibles", async ({ page, request }) => {
  const solicitudesExternas = [];
  page.on("request", (solicitud) => {
    if (new URL(solicitud.url()).origin !== localOrigin) solicitudesExternas.push(solicitud.url());
  });
  await page.goto("/aula/estudio-pases.html");
  await expect(page.getByRole("heading", { level: 1, name: "¿Se puede estimar el éxito de un pase con su ubicación?" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "318.722 pases de una temporada, separados por fecha" })).toBeVisible();
  await expect(page.getByRole("table", { name: "Examen reservado: resultados descriptivos por zona" })).toBeVisible();
  await expect(page.getByRole("img", { name: "Comparación del error de Brier por zona del campo" })).toBeVisible();
  await expect(page.getByText(/no es una herramienta validada de scouting/i)).toBeVisible();
  await expect(page.getByText(/el resultado del examen se revisó durante el desarrollo/i)).toBeVisible();
  await expect(page.getByRole("link", { name: "Descargar resultados completos (JSON)" })).toHaveAttribute("download", "");
  await expect(page.getByRole("link", { name: "Descargar informe en PDF" })).toHaveAttribute("download", "Estudio-pases-LaLiga-2017-2018-Linea-de-Pase.pdf");
  const json = await request.get("/aula/investigacion-real/resultados-laliga-2017-2018.json");
  expect(json.ok()).toBeTruthy();
  const resultados = await json.json();
  expect(resultados.muestra.partidosExamen).toBe(81);
  expect(resultados.resultados.modelo.brier).toBeLessThan(resultados.resultados.referencia.brier);
  const pdf = await request.get("/aula/estudio-pases.pdf");
  expect(pdf.ok()).toBeTruthy();
  expect(pdf.headers()["content-type"]).toContain("application/pdf");
  expect((await pdf.body()).subarray(0, 5).toString()).toBe("%PDF-");
  await expect(page.getByRole("group", { name: "Compartir esta página" }).locator("[data-share-network]")).toHaveCount(6);
  expect(solicitudesExternas).toEqual([]);
  const dimensiones = await page.evaluate(() => ({
    documento: document.documentElement.scrollWidth,
    ventana: document.documentElement.clientWidth,
  }));
  expect(dimensiones.documento).toBeLessThanOrEqual(dimensiones.ventana);
});

test("la evaluación ofrece archivos descargables y explica el envío anónimo", async ({ page, request }) => {
  await page.goto("/aula/");
  await expect(page.getByText("¿Nos ayudas a mejorar el Aula?")).toBeVisible();
  await expect(page.getByText(/no pedimos tu nombre y puedes dejar preguntas en blanco/i)).toBeVisible();
  await expect(page.getByRole("link", { name: "PDF para imprimir" })).toHaveAttribute("download", "");
  await expect(page.getByRole("link", { name: "Word editable" })).toHaveAttribute("download", "");

  const pdf = await request.get("/aula/evaluacion_usuarios.pdf");
  expect(pdf.ok()).toBeTruthy();
  expect(pdf.headers()["content-type"]).toContain("application/pdf");
  expect((await pdf.body()).subarray(0, 5).toString()).toBe("%PDF-");

  const word = await request.get("/aula/evaluacion_usuarios.docx");
  expect(word.ok()).toBeTruthy();
  expect(word.headers()["content-type"]).toContain("application/vnd.openxmlformats-officedocument.wordprocessingml.document");
  expect((await word.body()).subarray(0, 2).toString()).toBe("PK");
});

test("el formulario web crea respuestas locales sin guardarlas ni enviarlas", async ({ page }) => {
  const solicitudesExternas = [];
  page.on("request", (solicitud) => {
    if (new URL(solicitud.url()).origin !== localOrigin) {
      solicitudesExternas.push(solicitud.url());
    }
  });

  await page.goto("/aula/evaluacion.html");
  await expect(page.getByRole("heading", { name: "Cuéntanos qué se entiende y qué no" })).toBeVisible();
  await page.getByLabel("Tu respuesta a la pregunta 1").fill("Aprende relaciones con ejemplos anteriores y estima casos nuevos.");
  await page.getByLabel("Tu respuesta a la pregunta 4").fill("El ejercicio enseña el método, no permite elegir un jugador real.");
  await page.getByLabel("Se entendió", { exact: true }).first().check();

  const descargaPendiente = page.waitForEvent("download");
  await page.getByRole("button", { name: "Descargar mis respuestas" }).click();
  const descarga = await descargaPendiente;
  expect(descarga.suggestedFilename()).toBe("evaluacion-linea-de-pase-respuestas.txt");
  const ruta = await descarga.path();
  const contenido = fs.readFileSync(ruta, "utf8");
  expect(contenido).toContain("Aprende relaciones con ejemplos anteriores");
  expect(contenido).toContain("Se entendió");
  expect(contenido).not.toContain("Contacto opcional para recibir respuesta");
  await expect(page.locator("#evaluationStatus")).toContainText("no se ha enviado a Línea de Pase");
  expect(solicitudesExternas).toEqual([]);
  expect(await page.evaluate(() => localStorage.length)).toBe(0);

  await page.reload();
  await expect(page.getByLabel("Tu respuesta a la pregunta 1")).toHaveValue("");
});

test("la impresión conserva la entrega y las líneas de respuesta", async ({ page }) => {
  await page.goto("/aula/evaluacion.html");
  await page.emulateMedia({ media: "print" });

  await expect(page.getByRole("heading", { name: "Cómo entregar la respuesta" })).toBeVisible();
  await expect(page.locator(".evaluation-print-only")).toContainText("contacto@lineadepase.com");
  await expect(page.locator(".evaluation-submit")).toBeHidden();
  await expect(page.locator(".evaluation-actions")).toBeHidden();
  await expect(page.getByRole("heading", { name: "Cuéntanos qué podríamos mejorar" })).toBeVisible();
  await expect(page.locator(".clarity-rating")).toHaveCount(4);
});
