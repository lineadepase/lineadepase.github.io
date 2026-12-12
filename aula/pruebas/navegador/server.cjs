// Sirve la copia local del sitio para que las pruebas no dependan del dominio público.
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "../../..");
const types = {
  ".css": "text/css; charset=utf-8",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".pdf": "application/pdf",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".webp": "image/webp",
  ".zip": "application/zip",
};

http
  .createServer((request, response) => {
    let pathname;
    try {
      pathname = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
    } catch {
      response.writeHead(400).end("Solicitud no válida");
      return;
    }

    const file = path.resolve(root, `.${pathname}`);
    if (file !== root && !file.startsWith(`${root}${path.sep}`)) {
      response.writeHead(403).end("Ruta no permitida");
      return;
    }

    fs.stat(file, (error, info) => {
      const target = !error && info.isDirectory() ? path.join(file, "index.html") : file;
      fs.readFile(target, (readError, contents) => {
        if (readError) {
          response.writeHead(404).end("No encontrado");
          return;
        }
        response.writeHead(200, {
          "Content-Type": types[path.extname(target)] || "application/octet-stream",
          "X-Content-Type-Options": "nosniff",
        });
        response.end(contents);
      });
    });
  })
  .listen(Number(process.env.AULA_TEST_PORT || 4173), "127.0.0.1");
