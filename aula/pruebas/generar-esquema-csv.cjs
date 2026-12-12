// Publica como JSON el esquema que utiliza el validador del navegador.
const fs = require("node:fs");
const path = require("node:path");
const esquema = require("../validador-csv-esquema.js");

const destino = path.resolve(__dirname, "../esquema-eventos-csv.json");
fs.writeFileSync(destino, `${JSON.stringify(esquema, null, 2)}\n`, "utf8");
console.log(`Esquema CSV generado: ${destino}`);
