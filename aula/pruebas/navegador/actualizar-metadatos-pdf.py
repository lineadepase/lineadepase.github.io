"""Añade los metadatos editoriales al PDF generado desde la guía web."""

import sys
from pathlib import Path

from pypdf import PdfReader, PdfWriter


archivo = Path(sys.argv[1]).resolve()
temporal = archivo.with_name(f"{archivo.stem}.metadatos{archivo.suffix}")
lector = PdfReader(str(archivo))
escritor = PdfWriter()
escritor.clone_document_from_reader(lector)
escritor.add_metadata(
    {
        "/Title": "Machine learning en el fútbol: guía rápida",
        "/Author": "Ángel Marqueta Alonso",
        "/Subject": "Guía educativa sobre aprendizaje automático, fútbol y análisis de datos",
        "/Keywords": "machine learning; fútbol; scouting; análisis táctico; datos sintéticos",
        "/Creator": "Línea de Pase",
    }
)

with temporal.open("wb") as salida:
    escritor.write(salida)

verificado = PdfReader(str(temporal))
metadatos = verificado.metadata or {}
estructura = verificado.trailer["/Root"].get("/StructTreeRoot")
if not estructura:
    raise RuntimeError("El PDF generado no conserva su estructura accesible etiquetada.")
if not verificado.outline:
    raise RuntimeError("El PDF generado no contiene marcadores de navegación.")
if metadatos.get("/Author") != "Ángel Marqueta Alonso":
    raise RuntimeError("No se guardó la autoría editorial indicada para el documento.")
if len(verificado.pages) < 3:
    raise RuntimeError("El PDF parece incompleto: faltan páginas de la guía.")
texto = "\n".join(pagina.extract_text() or "" for pagina in verificado.pages)
for frase in ("Machine learning en el fútbol", "Scouting", "Fuentes y siguiente paso", "Escanea el código"):
    if frase not in texto:
        raise RuntimeError(f"El PDF no contiene el texto esperado: {frase}")

temporal.replace(archivo)
print(f"Metadatos editoriales añadidos: {archivo}")
