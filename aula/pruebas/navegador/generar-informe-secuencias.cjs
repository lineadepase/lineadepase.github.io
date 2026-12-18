const { chromium } = require("@playwright/test");
const { spawn, spawnSync } = require("node:child_process");
const path = require("node:path");
const raiz = path.resolve(__dirname, "../../..");
const puerto = 49137;
const servidor = spawn(process.execPath, [path.join(__dirname, "server.cjs")], {
  cwd: raiz, env: { ...process.env, AULA_TEST_PORT: String(puerto) }, stdio: "ignore", windowsHide: true
});
(async () => {
  let navegador;
  try {
    const url = "http://127.0.0.1:" + puerto + "/aula/informe-secuencias.html";
    let listo = false;
    for (let i=0; i<60; i++) {
      try { const r = await fetch(url); if (r.ok && (await r.text()).includes("Contexto y valor de los pases")) { listo=true; break; } } catch {}
      await new Promise(r=>setTimeout(r,250));
    }
    if (!listo) throw new Error("El informe HTML no está disponible.");
    navegador = await chromium.launch();
    const pagina = await navegador.newPage();
    const respuesta = await pagina.goto(url);
    if (!respuesta.ok() || !(await pagina.title()).includes("Contexto y valor")) throw new Error("Informe no disponible.");
    const pdf = path.join(raiz, "aula/informe-secuencias.pdf");
    await pagina.pdf({path:pdf, format:"A4", preferCSSPageSize:true, tagged:true, outline:true, printBackground:true});
    const script = "from pypdf import PdfReader,PdfWriter; from pypdf.generic import NameObject,TextStringObject; import sys; from pathlib import Path; p=Path(sys.argv[1]); w=PdfWriter(); w.clone_document_from_reader(PdfReader(p)); w.root_object[NameObject('/Lang')]=TextStringObject('es'); q=p.with_suffix('.temporal.pdf'); f=q.open('wb'); w.write(f); f.close(); q.replace(p)";
    const idioma = spawnSync("python", ["-c", script, pdf], {cwd:raiz, encoding:"utf8"});
    if (idioma.status !== 0) throw new Error(idioma.stderr);
    const r = spawnSync("python", ["aula/pruebas/auditar-pdfs.py", "--actualizar", pdf,
      "Contexto y valor de los pases", "Ángel G. Marqueta Alonso", "Informe exploratorio de Línea de Pase"], {cwd:raiz, encoding:"utf8"});
    if (r.status !== 0) throw new Error(r.stderr || r.stdout);
    console.log(r.stdout);
  } finally { if (navegador) await navegador.close(); servidor.kill(); }
})().catch(e=>{ console.error(e); process.exitCode=1; });
