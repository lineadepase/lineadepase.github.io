const { test, expect } = require("@playwright/test");

const luminancia = (hex) => {
  const canales = hex.match(/[\da-f]{2}/gi).map((canal) => parseInt(canal, 16) / 255);
  const lineales = canales.map((canal) =>
    canal <= 0.04045 ? canal / 12.92 : ((canal + 0.055) / 1.055) ** 2.4,
  );
  return lineales[0] * 0.2126 + lineales[1] * 0.7152 + lineales[2] * 0.0722;
};

const colorHex = (rgb) => {
  const canales = rgb.match(/[\d.]+/g).slice(0, 3).map(Number);
  return `#${canales.map((canal) => Math.round(canal).toString(16).padStart(2, "0")).join("")}`;
};

const contraste = (colorA, colorB) => {
  const [claro, oscuro] = [luminancia(colorA), luminancia(colorB)].sort((a, b) => b - a);
  return (claro + 0.05) / (oscuro + 0.05);
};

test("los títulos de cabecera se leen sobre el degradado verde", async ({ page }) => {
  await page.goto("/aula/laboratorio.html");
  const color = await page.locator(".intro h1").evaluate((titulo) => getComputedStyle(titulo).color);

  // El extremo más claro del degradado es el punto más exigente para el texto claro.
  expect(contraste(colorHex(color), "#226449")).toBeGreaterThanOrEqual(4.5);
});

test("el botón secundario de imprimir conserva contraste en la portada", async ({ page }) => {
  await page.goto("/aula/index.html");
  const estilos = await page.locator("#printGuide").evaluate((boton) => {
    const estilo = getComputedStyle(boton);
    return { texto: estilo.color, fondo: estilo.backgroundColor };
  });

  // El fondo translúcido se compone sobre el punto más claro del verde (#226449).
  const fondoCompuesto = "#326f56";
  expect(contraste(colorHex(estilos.texto), fondoCompuesto)).toBeGreaterThanOrEqual(4.5);
  expect(estilos.fondo).toContain("0.07");
});

test("el foco de teclado destaca sobre la cabecera oscura", async ({ page }) => {
  await page.goto("/aula/index.html");
  const anillo = await page.locator("#printGuide").evaluate((boton) => {
    boton.focus();
    return getComputedStyle(boton).outlineColor;
  });

  expect(contraste(colorHex(anillo), "#226449")).toBeGreaterThanOrEqual(3);
});

test("la cabecera conserva contraste en una anchura de tableta", async ({ page }) => {
  await page.setViewportSize({ width: 820, height: 1180 });
  await page.goto("/aula/laboratorio.html");
  const estilo = await page.locator(".intro h1").evaluate((titulo) => {
    const color = getComputedStyle(titulo).color;
    const caja = titulo.getBoundingClientRect();
    return { color, visible: caja.width > 0 && caja.height > 0 };
  });

  expect(estilo.visible).toBe(true);
  expect(contraste(colorHex(estilo.color), "#226449")).toBeGreaterThanOrEqual(4.5);
});

test("la hoja de impresión conserva el título oscuro sobre papel blanco", async ({ page }) => {
  await page.goto("/aula/laboratorio.html");
  await page.emulateMedia({ media: "print" });
  const estilos = await page.locator(".intro h1").evaluate((titulo) => {
    const estilo = getComputedStyle(titulo);
    return { texto: estilo.color, fondo: getComputedStyle(titulo.closest(".intro")).backgroundColor };
  });

  expect(estilos.texto).toBe("rgb(17, 17, 17)");
  expect(estilos.fondo).toBe("rgb(255, 255, 255)");
});
