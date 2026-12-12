const { test, expect } = require("@playwright/test");

const luminancia = (rgb) => {
  const canales = rgb.match(/[\d.]+/g).slice(0, 3).map((canal) => Number(canal) / 255);
  const lineales = canales.map((canal) =>
    canal <= 0.04045 ? canal / 12.92 : ((canal + 0.055) / 1.055) ** 2.4,
  );
  return lineales[0] * 0.2126 + lineales[1] * 0.7152 + lineales[2] * 0.0722;
};

const contrasteSobreBlanco = (rgb) => (1.05 / (luminancia(rgb) + 0.05));

const graficas = [
  ["estudio de pases", "/aula/estudio-pases.html", ".study-chart svg"],
  ["evaluación Afriskaut", "/aula/validacion-afriskaut.html", ".afri-chart svg"],
  ["piloto DFL", "/aula/validacion-dfl.html", ".dfl-chart"],
  ["comparación entre competiciones", "/aula/validacion-competicion.html", "svg[role='img']"],
];

for (const [nombre, ruta, selector] of graficas) {
  test(`la gráfica de ${nombre} expone un nombre y etiquetas legibles`, async ({ page }) => {
    await page.goto(ruta);
    const graficasAccesibles = page.locator(selector);
    await expect(graficasAccesibles.first()).toHaveAttribute("role", "img");

    const resultado = await graficasAccesibles.evaluateAll((elementos) => elementos.map((grafica) => {
      const referencia = grafica.getAttribute("aria-labelledby");
      const nombre = referencia?.split(/\s+/).map((id) => document.getElementById(id)?.textContent?.trim() || "").join(" ").trim();
      const etiquetas = [...grafica.querySelectorAll("text")].map((etiqueta) => ({
        texto: etiqueta.textContent.trim(),
        color: getComputedStyle(etiqueta).fill,
      })).filter((etiqueta) => etiqueta.texto);
      return { nombre, etiquetas };
    }));

    expect(resultado.length).toBeGreaterThan(0);
    for (const grafica of resultado) {
      expect(grafica.nombre).not.toBe("");
      expect(grafica.etiquetas.length).toBeGreaterThan(0);
      for (const etiqueta of grafica.etiquetas) {
        expect(contrasteSobreBlanco(etiqueta.color), `${nombre}: ${etiqueta.texto}`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });
}
