"""Añade los metadatos editoriales y comprueba el informe entre competiciones."""

import sys
from pathlib import Path

from pypdf import PdfReader, PdfWriter


TITULO = "Prueba exploratoria entre LaLiga y Premier League 2017/18 · Línea de Pase"
FRASES_ESENCIALES = (
    "¿El patrón de LaLiga también ayuda en la Premier League?",
    "318.722 pases para aprender",
    "328.657 para probar",
    "0,1381",
    "0,1422",
    "0,1441",
    "0,623",
    "2,9 %",
    "82,85 %",
    "0,31 puntos porcentuales",
    "368 de 380",
    "después de conocer el resultado principal",
    "misma temporada",
    "mismo proveedor",
    "no evalúa futbolistas",
    "protocolo",
    "Wyscout",
    "CC BY 4.0",
    "se añadieron después de conocer el resultado principal",
    "El Brier del modelo fue menor en la mayoría de los 380 partidos",
    "No se han usado datos de StatsBomb",
)


def comprobar(ruta: Path) -> PdfReader:
    lector = PdfReader(str(ruta))
    raiz = lector.trailer["/Root"]
    texto = " ".join(" ".join(pagina.extract_text() or "" for pagina in lector.pages).split())
    if not raiz.get("/StructTreeRoot"):
        raise RuntimeError("El PDF no conserva etiquetas para tecnologías de asistencia.")
    if not lector.outline:
        raise RuntimeError("El PDF no contiene marcadores para sus secciones.")
    if len(lector.pages) < 2:
        raise RuntimeError("El informe parece incompleto: se esperaban al menos dos páginas.")
    for frase in FRASES_ESENCIALES:
        if frase.casefold() not in texto.casefold():
            raise RuntimeError(f"El PDF no contiene el texto esencial: {frase}")
    if (lector.metadata or {}).get("/Title") != TITULO:
        raise RuntimeError("El PDF no conserva el título editorial esperado.")
    if (lector.metadata or {}).get("/Author") != "Línea de Pase":
        raise RuntimeError("El PDF no conserva la autoría editorial del proyecto.")
    return lector


argumentos = sys.argv[1:]
verificar = bool(argumentos and argumentos[0] == "--verificar")
if verificar:
    if len(argumentos) != 2:
        raise SystemExit("Uso: actualizar-metadatos-validacion-competicion.py --verificar archivo.pdf")
    archivo = Path(argumentos[1]).resolve()
    comprobar(archivo)
    print(f"PDF de validación verificado: {archivo}")
    raise SystemExit(0)
if len(argumentos) != 1:
    raise SystemExit("Uso: actualizar-metadatos-validacion-competicion.py archivo.pdf")
archivo = Path(argumentos[0]).resolve()
temporal = archivo.with_name(f"{archivo.stem}.metadatos{archivo.suffix}")
lector = PdfReader(str(archivo))
escritor = PdfWriter()
escritor.clone_document_from_reader(lector)
escritor.add_metadata({
    "/Title": TITULO,
    "/Author": "Línea de Pase",
    "/Subject": "Transferencia exploratoria entre dos competiciones de 2017/18 con eventos abiertos",
    "/Keywords": "fútbol; machine learning; pases; validación externa; Wyscout; CC BY 4.0",
    "/Creator": "Línea de Pase",
})
with temporal.open("wb") as salida:
    escritor.write(salida)
comprobar(temporal)
temporal.replace(archivo)
print(f"PDF de validación etiquetado y comprobado: {archivo}")
