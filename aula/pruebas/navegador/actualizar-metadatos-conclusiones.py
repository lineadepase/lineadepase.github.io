"""Añade los metadatos editoriales o verifica el informe PDF ya publicado."""

import sys
from pathlib import Path

from pypdf import PdfReader, PdfWriter


TITULO = "Informe de resultados de la demostración de machine learning · Línea de Pase"
FRASES_ESENCIALES = (
    "¿Qué podemos concluir del experimento?",
    "Qué se comparó y en qué condiciones",
    "3,80",
    "5,62",
    "4,68",
    "7,17",
    "34 de los 60 perfiles",
    "El promedio también puede ocultar diferencias entre grupos",
    "Error medio con signo",
    "perfiles inventados",
    "Cómo revisar o reproducir las cifras",
    "No es una conclusión sobre jugadores ni clubes",
)


def comprobar(ruta: Path) -> PdfReader:
    lector = PdfReader(str(ruta))
    raiz = lector.trailer["/Root"]
    texto = "\n".join(pagina.extract_text() or "" for pagina in lector.pages)

    if not raiz.get("/StructTreeRoot"):
        raise RuntimeError("El PDF no conserva etiquetas para tecnologías de asistencia.")
    if not lector.outline:
        raise RuntimeError("El PDF no contiene marcadores para sus secciones.")
    if len(lector.pages) < 3:
        raise RuntimeError("El informe parece incompleto: se esperaban al menos tres páginas.")
    for frase in FRASES_ESENCIALES:
        if frase not in texto:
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
        raise SystemExit("Uso: actualizar-metadatos-conclusiones.py --verificar archivo.pdf")
    archivo = Path(argumentos[1]).resolve()
    comprobar(archivo)
    print(f"Informe PDF verificado: {archivo}")
    raise SystemExit(0)

if len(argumentos) != 1:
    raise SystemExit("Uso: actualizar-metadatos-conclusiones.py archivo.pdf")

archivo = Path(argumentos[0]).resolve()
temporal = archivo.with_name(f"{archivo.stem}.metadatos{archivo.suffix}")
lector = PdfReader(str(archivo))
escritor = PdfWriter()
escritor.clone_document_from_reader(lector)
escritor.add_metadata(
    {
        "/Title": TITULO,
        "/Author": "Línea de Pase",
        "/Subject": "Resultados y diagnósticos por grupo de una demostración con perfiles sintéticos",
        "/Keywords": "machine learning; fútbol; demostración; datos sintéticos; MAE; RMSE; subgrupos; sesgo",
        "/Creator": "Línea de Pase",
    }
)

with temporal.open("wb") as salida:
    escritor.write(salida)

comprobar(temporal)
temporal.replace(archivo)
print(f"Informe PDF etiquetado y validado: {archivo}")
