const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");

const repo = path.resolve(__dirname, "../..");
const aula = path.join(repo, "aula");
const paginaBase = "https://lineadepase.com/aula/";
const htmls = fs.readdirSync(aula).filter((archivo) => archivo.endsWith(".html"));
let checkoutEsParcial = false;
try {
  checkoutEsParcial = execFileSync("git", ["config", "--bool", "core.sparseCheckout"], {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "ignore"],
  }).trim() === "true";
} catch {
  // En un checkout completo esta opción puede no estar configurada.
}

function buscarDestino(referencia, pagina) {
  const normalizada = referencia.replaceAll("&amp;", "&");
  let url;
  try {
    url = new URL(normalizada, new URL(pagina, paginaBase));
  } catch {
    return { error: `referencia mal formada: ${referencia}` };
  }

  if (url.origin !== new URL(paginaBase).origin) return null;
  // El aula controla sus propios documentos y recursos; la navegación a otras
  // secciones del sitio se revisa desde el control general de la web.
  if (!url.pathname.startsWith("/aula/") && !url.pathname.startsWith("/assets/")) return null;

  let archivo = path.resolve(repo, `.${decodeURIComponent(url.pathname)}`);
  if (!archivo.startsWith(`${repo}${path.sep}`)) {
    return { error: `la ruta sale de la web: ${referencia}` };
  }
  if (fs.existsSync(archivo) && fs.statSync(archivo).isDirectory()) {
    archivo = path.join(archivo, "index.html");
  }
  if (!fs.existsSync(archivo) || !fs.statSync(archivo).isFile()) {
    // En un checkout parcial el árbol local puede no incluir assets compartidos
    // que sí están presentes en GitHub Actions y en el sitio publicado.
    if (checkoutEsParcial && url.pathname.startsWith("/assets/")) return null;
    return { error: `no existe el destino local: ${referencia}` };
  }

  if (url.hash && archivo.endsWith(".html")) {
    const contenido = fs.readFileSync(archivo, "utf8");
    const fragmento = decodeURIComponent(url.hash.slice(1));
    const idExiste = new RegExp(`\\bid=["']${escaparRegex(fragmento)}["']`).test(contenido);
    const nameExiste = new RegExp(`\\bname=["']${escaparRegex(fragmento)}["']`).test(contenido);
    if (!idExiste && !nameExiste) {
      return { error: `no existe el ancla #${fragmento} en ${url.pathname}` };
    }
  }

  return null;
}

function escaparRegex(texto) {
  return texto.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

test("los enlaces y recursos internos del aula llevan a archivos y anclas existentes", () => {
  const problemas = [];

  for (const pagina of htmls) {
    const contenido = fs.readFileSync(path.join(aula, pagina), "utf8");
    const referencias = [
      ...contenido.matchAll(/\b(?:href|src)=["']([^"']+)["']/gi),
    ];
    for (const coincidencia of referencias) {
      const referencia = coincidencia[1].trim();
      if (!referencia || referencia.startsWith("#")) {
        if (referencia.startsWith("#")) {
          const error = buscarDestino(referencia, pagina);
          if (error) problemas.push(`${pagina}: ${error.error}`);
        }
        continue;
      }
      const error = buscarDestino(referencia, pagina);
      if (error) problemas.push(`${pagina}: ${error.error}`);
    }
  }

  assert.deepEqual(problemas, []);
});
