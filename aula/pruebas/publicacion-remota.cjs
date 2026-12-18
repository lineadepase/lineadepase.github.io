// Contrasta la versión publicada y las huellas públicas con el manifiesto del commit.
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

const root = path.resolve(__dirname, "..");
const manifestPath = process.env.AULA_MANIFEST_PATH || path.join(root, "MANIFIESTO.json");
const expected = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
// Cloudflare restringe algunas solicitudes de GitHub Actions al dominio principal.
// El dominio público sirve la versión publicada. El Worker alternativo puede
// conservar una compilación anterior y se consulta solo si el dominio bloquea la petición.
const alternateOrigin = "https://lineadepase-github-io.dealonso1.workers.dev/aula/";
const publicOrigin = "https://lineadepase.com/aula/";
let origin = publicOrigin;
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function metaContent(html, key, value) {
  const etiqueta = [...html.matchAll(/<meta\b[^>]*>/gi)]
    .map(([tag]) => tag)
    .find((tag) => new RegExp(`\\b${key}="${value}"`, "i").test(tag));
  return etiqueta?.match(/\bcontent="([^"]*)"/i)?.[1] || null;
}

async function get(url) {
  let response;
  for (let intento = 0; intento < 3; intento++) {
    const consulta = new URL(url);
    consulta.searchParams.set("consulta", Date.now() + "-" + intento);
    response = await fetch(consulta, {
      cache: "no-store", headers: { "Cache-Control": "no-cache" },
      redirect: "follow", signal: AbortSignal.timeout(15_000),
    });
    if (response.status < 500) return response;
    await pause(500 * (intento + 1));
  }
  return response;
}

async function publishedManifest() {
  let lastVersion = "sin respuesta";
  for (let attempt = 1; attempt <= 20; attempt += 1) {
    try {
      const response = await get(`${origin}MANIFIESTO.json?revision=${expected.version}`);
      if (origin === publicOrigin && response.status === 403) {
        console.warn("El dominio público bloquea la consulta. Se comprueba el Worker alternativo.");
        origin = alternateOrigin;
        continue;
      }
      if (response.ok) {
        const remote = await response.json();
        lastVersion = remote.version || "versión ausente";
        if (remote.version === expected.version) return remote;
      } else {
        lastVersion = `HTTP ${response.status}`;
      }
    } catch (error) {
      lastVersion = error.message;
    }
    console.log(`Esperando despliegue ${expected.version}: ${lastVersion} (${attempt}/20)`);
    await pause(10_000);
  }
  throw new Error(`La web no publicó ${expected.version}; la última versión observada fue ${lastVersion}.`);
}

async function verifyAsset(name, expectedHash) {
  const response = await get(`${origin}${encodeURIComponent(name).replaceAll("%2F", "/")}?revision=${expected.version}`);
  if (!response.ok) throw new Error(`${name}: HTTP ${response.status}`);
  const body = Buffer.from(await response.arrayBuffer());
  const actualHash = crypto.createHash("sha256").update(body).digest("hex");
  if (actualHash !== expectedHash) throw new Error(`${name}: SHA-256 distinto al manifiesto`);
}

async function verifyTestAsset(name, expectedHash) {
  const response = await get(`${origin}${encodeURIComponent(name).replaceAll("%2F", "/")}?revision=${expected.version}`);
  // GitHub Pages puede servir el código de pruebas del repositorio público.
  if ([403, 404].includes(response.status)) return;
  if (!response.ok) throw new Error(`${name}: HTTP ${response.status} al comprobar las pruebas.`);
  const hash = crypto.createHash("sha256").update(Buffer.from(await response.arrayBuffer())).digest("hex");
  if (hash !== expectedHash) throw new Error(`${name}: el código público de pruebas no coincide con Git.`);
}

async function verifyRawDataPrivate() {
  for (const name of ["events.zip", "matches.zip", "players.json", "teams.json"]) {
    const response = await get(`${origin}investigacion-real/datos/${name}?revision=${expected.version}`);
    if (![403, 404].includes(response.status)) {
      throw new Error(`${name}: una ruta de datos originales responde HTTP ${response.status}.`);
    }
  }
}

async function processInBatches(items, operation, limit = 6) {
  let next = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) await operation(items[next++]);
  });
  await Promise.all(workers);
}

async function main() {
  const remote = await publishedManifest();
  if (remote.model_sha256 !== expected.model_sha256) {
    throw new Error("La huella del modelo público no coincide con la versión del repositorio.");
  }

  if (origin !== publicOrigin) try {
    const publicResponse = await get(`${publicOrigin}MANIFIESTO.json?revision=${expected.version}`);
    if (publicResponse.status === 403) {
      console.warn("Aviso: Cloudflare bloquea las solicitudes desde GitHub Actions al dominio principal; el Worker de producción sí se verifica directamente.");
    } else if (!publicResponse.ok) {
      throw new Error(`El dominio principal respondió HTTP ${publicResponse.status}.`);
    } else {
      const publicManifest = await publicResponse.json();
      if (publicManifest.version !== expected.version) {
        throw new Error(`El dominio principal aún sirve ${publicManifest.version || "sin versión"}.`);
      }
    }
  } catch (error) {
    if (error.message.includes("respondió HTTP") || error.message.includes("aún sirve")) throw error;
    console.warn(`Aviso: no se pudo contrastar el dominio principal desde CI (${error.message}); se sigue con el Worker de producción.`);
  }

  const htmlFiles = Object.keys(expected.files).filter((name) => name.endsWith(".html"));
  for (const file of htmlFiles) {
    const url = file === "index.html" ? origin : `${origin}${file}`;
    const response = await get(`${url}?revision=${expected.version}`);
    if (!response.ok) throw new Error(`${file}: HTTP ${response.status}`);
    const html = await response.text();
    const canonical = file === "index.html" ? publicOrigin : `${publicOrigin}${file}`;
    if (!html.includes(`<link rel="canonical" href="${canonical}">`)) {
      throw new Error(`${file}: falta o no coincide su URL canónica`);
    }
    for (const [clave, valor] of [["property", "og:image"], ["name", "twitter:image"]]) {
      const recurso = metaContent(html, clave, valor);
      if (!recurso) throw new Error(`${file}: falta la imagen de vista previa ${valor}`);
      const imagen = new URL(recurso);
      if (imagen.origin !== "https://lineadepase.com" || !imagen.pathname.startsWith("/aula/") || imagen.searchParams.get("v") !== expected.version) {
        throw new Error(`${file}: ${valor} debe ser una imagen del Aula versionada con ${expected.version}`);
      }
    }
  }

  // Los despliegues pueden excluir las pruebas o servirlas desde el repositorio público.
  const assets = Object.entries(expected.files).filter(([name]) => name !== "_headers" && !name.startsWith("pruebas/"));
  const internalFiles = Object.entries(expected.files).filter(([name]) => name.startsWith("pruebas/"));
  await processInBatches(assets, ([name, hash]) => verifyAsset(name, hash));
  await processInBatches(internalFiles, ([name, hash]) => verifyTestAsset(name, hash));
  await verifyRawDataPrivate();
  console.log(`Producción correcta: versión ${expected.version}; ${htmlFiles.length} páginas, ${assets.length} recursos y ${internalFiles.length} rutas de pruebas comprobadas. Datos originales excluidos.`);
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
