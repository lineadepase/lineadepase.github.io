const { test, expect } = require("@playwright/test");

test("la ficha técnica del modelo se descarga como JSON vigente y legible", async ({ page, request }) => {
  await page.goto("/aula/conclusiones.html");
  const enlace = page.getByRole("link", { name: "ficha técnica en JSON" });
  await expect(enlace).toBeVisible();
  await expect(enlace).toHaveAttribute("download");
  await expect(enlace).toHaveAttribute("href", "ficha-modelo.json");

  const respuesta = await request.get("/aula/ficha-modelo.json");
  expect(respuesta.ok()).toBeTruthy();
  expect(respuesta.headers()["content-type"]).toMatch(/application\/json/i);
  const ficha = await respuesta.json();
  const configuracion = await (await request.get("/aula/site-config.js")).text();
  expect(ficha.version).toBe(configuracion.match(/version:\s*"([^"]+)"/)?.[1]);
  expect(ficha.datos.tipo).toBe("sintéticos e inventados");
  expect(ficha.resultados.examen.modelo.mae).toBeCloseTo(3.8001270337043924, 10);
  expect(ficha.resultados.examen.referencia.mae).toBeCloseTo(5.618888888888891, 10);
  expect(ficha.metodo.huellaModeloSha256).toMatch(/^[a-f0-9]{64}$/);
});
