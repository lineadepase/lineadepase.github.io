// Calcula las huellas con los bytes que Git tiene preparados para el siguiente commit.
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { execFileSync } = require("node:child_process");

const root = path.resolve(__dirname, "..");
const manifestPath = path.join(root, "MANIFIESTO.json");
const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
const staged = (file) => execFileSync("git", ["show", `:aula/${file}`]);
const config = staged("site-config.js").toString("utf8");
const version = config.match(/version:\s*"([^"]+)"/)?.[1];

if (!version) throw new Error("No se encontró la versión en site-config.js.");
manifest.version = version;
manifest.date = new Date().toISOString().slice(0, 10);

for (const file of Object.keys(manifest.files)) {
  manifest.files[file] = crypto.createHash("sha256").update(staged(file)).digest("hex");
}

fs.writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, "utf8");
console.log(`Manifiesto ${version} actualizado con ${Object.keys(manifest.files).length} huellas de Git.`);
