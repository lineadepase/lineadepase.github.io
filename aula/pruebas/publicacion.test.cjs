const test = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");

test("el laboratorio carga una sola vez sus módulos en el orden esperado", () => {
  const html = read("laboratorio.html");
  const scripts = [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"[^>]*>/g)]
    .map((match) => match[1]);
  const localScripts = scripts.filter((src) => !src.startsWith("/assets/"));
  assert.deepEqual(localScripts, ["site-config.js", "data.js", "core.js", "app.js"]);
  for (const sharedScript of [
    "/assets/linea2-scrolltop.js",
    "/assets/linea2-compartir.js",
    "/assets/linea2-navigation.js",
  ]) {
    assert.equal(scripts.filter((src) => src === sharedScript).length, 1, sharedScript);
  }
});

test("la guía pública enlaza la ficha metodológica y los documentos descargables", () => {
  const guide = read("index.html");
  const lab = read("laboratorio.html");
  assert.match(guide, /href="ficha-modelo\.md"/);
  assert.match(lab, /href="manual-uso\.pdf"[^>]*download/);
  for (const asset of ["data.js", "core.js", "app.js", "ficha-modelo.md", "manual-uso.pdf"]) {
    assert.ok(fs.statSync(path.join(root, asset)).isFile(), `${asset} debe existir`);
  }
});

test("las páginas HTML del aula conservan idioma, título y enlace canónico", () => {
  const pages = fs.readdirSync(root).filter((file) => file.endsWith(".html"));
  assert.ok(pages.length >= 8, "se esperan al menos las páginas principales del aula");
  for (const page of pages) {
    const html = read(page);
    assert.match(html, /<html\s+lang="es"/i, `${page}: idioma`);
    assert.match(html, /<title>[^<]+<\/title>/i, `${page}: título`);
    assert.match(html, /<link\s+rel="canonical"\s+href="https:\/\/lineadepase\.com\/aula\//i, `${page}: URL canónica`);
  }
});

test("las huellas del manifiesto coinciden con los bytes preparados para Git", () => {
  const manifest = JSON.parse(read("MANIFIESTO.json"));
  for (const [file, expectedHash] of Object.entries(manifest.files)) {
    const stagedBytes = execFileSync("git", ["show", `:aula/${file}`]);
    const actualHash = crypto.createHash("sha256").update(stagedBytes).digest("hex");
    assert.equal(actualHash, expectedHash, `${file}: actualizar el manifiesto desde el contenido de Git`);
  }
});
