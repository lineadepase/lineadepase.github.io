const { test, expect } = require("@playwright/test");

const paginas = [
  ["guía", "/aula/index.html"],
  ["laboratorio", "/aula/laboratorio.html"],
  ["gráficas del estudio", "/aula/estudio-pases.html"],
  ["informe DFL", "/aula/validacion-dfl.html"],
];

for (const [nombre, ruta] of paginas) {
  test(`${nombre}: el enlace para saltar y el foco funcionan con teclado`, async ({ page, browserName }) => {
    await page.goto(ruta);
    const salto = page.locator("a.skip");
    if (browserName === "webkit") {
      // WebKit del entorno de pruebas no avanza al primer enlace con Tab; se comprueba el foco directo.
      await salto.focus();
    } else {
      await page.keyboard.press("Tab");
    }
    await expect(salto).toBeFocused();

    const destino = await salto.getAttribute("href");
    expect(destino).toMatch(/^#[\w-]+$/);
    expect(await page.locator(destino).count()).toBe(1);
    expect(await salto.evaluate((enlace) => {
      const estilo = getComputedStyle(enlace);
      const caja = enlace.getBoundingClientRect();
      return estilo.opacity === "1" && estilo.outlineStyle !== "none" && caja.width > 0 && caja.height > 0;
    })).toBe(true);

    await salto.press("Enter");
    await expect(page).toHaveURL(new RegExp(`${destino.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`));
    if (browserName !== "webkit") await page.keyboard.press("Tab");

    const foco = await page.evaluate(() => {
      const elemento = document.activeElement;
      const rect = elemento.getBoundingClientRect();
      const nombreAccesible = elemento.getAttribute("aria-label") || elemento.innerText?.trim() || elemento.querySelector("img")?.alt || elemento.getAttribute("title") || "";
      const estilo = getComputedStyle(elemento);
      return {
        visible: rect.width > 0 && rect.height > 0,
        nombre: nombreAccesible,
        indicador: estilo.outlineStyle !== "none" && estilo.outlineWidth !== "0px",
      };
    });

    expect(foco.visible).toBe(true);
    expect(foco.nombre).not.toBe("");
    if (browserName !== "webkit") expect(foco.indicador).toBe(true);
  });
}
