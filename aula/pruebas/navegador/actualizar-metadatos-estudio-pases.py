"""Añade los metadatos editoriales o verifica el informe PDF del estudio abierto."""

import sys
from pathlib import Path

from pypdf import PdfReader, PdfWriter


TITULO = "Estudio exploratorio de pases de LaLiga 2017/18 · Línea de Pase"
FRASES_ESENCIALES = (
    "¿Se puede estimar el éxito de un pase con su ubicación?",
    "318.722 pases de una temporada, separados por fecha",
    "Brier",
    "AUC",
    "LaLiga 2017/18",
    "0,1301",
    "0,1358",
    "0,623",
    "no una temporada futura",
    "Pappalardo",
    "Wyscout",
    "CC BY 4.0",
    "El resultado del examen se revisó durante el desarrollo",
    "El resultado del examen se revisó durante el desarrollo",
)


def comprobar(ruta: Path) -> PdfReader:
    lector = PdfReader(str(ruta))
    raiz = lector.trailer["/Root"]
    # La extracción suele insertar saltos donde una línea impresa se parte.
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
        raise SystemExit("Uso: actualizar-metadatos-estudio-pases.py --verificar archivo.pdf")
    archivo = Path(argumentos[1]).resolve()
    comprobar(archivo)
    print(f"PDF del estudio verificado: {archivo}")
    raise SystemExit(0)

if len(argumentos) != 1:
    raise SystemExit("Uso: actualizar-metadatos-estudio-pases.py archivo.pdf")

archivo = Path(argumentos[0]).resolve()
temporal = archivo.with_name(f"{archivo.stem}.metadatos{archivo.suffix}")
lector = PdfReader(str(archivo))
escritor = PdfWriter()
escritor.clone_document_from_reader(lector)
escritor.add_metadata(
    {
        "/Title": TITULO,
        "/Author": "Línea de Pase",
        "/Subject": "Análisis exploratorio con eventos abiertos agregados de LaLiga 2017/18",
        "/Keywords": "fútbol; machine learning; pases; LaLiga; análisis exploratorio; CC BY 4.0",
        "/Creator": "Línea de Pase",
    }
)

with temporal.open("wb") as salida:
    escritor.write(salida)

comprobar(temporal)
temporal.replace(archivo)
print(f"PDF del estudio etiquetado y validado: {archivo}")
