"""Añade metadatos editoriales y comprueba la guía PDF del validador."""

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
        "/Title": "Cómo revisar un CSV de fútbol · Línea de Pase",
        "/Author": "Ángel Marqueta Alonso",
        "/Subject": "Guía para preparar datos de eventos y entender los límites del validador local",
        "/Keywords": "fútbol; CSV; eventos; datos; validación; machine learning",
        "/Creator": "Línea de Pase",
    }
)

with temporal.open("wb") as salida:
    escritor.write(salida)

verificado = PdfReader(str(temporal))
raiz = verificado.trailer["/Root"]
texto = "\n".join(pagina.extract_text() or "" for pagina in verificado.pages)
texto_normalizado = " ".join(texto.casefold().split())

if not raiz.get("/StructTreeRoot"):
    raise RuntimeError("El PDF no conserva etiquetas para tecnologías de asistencia.")
if not verificado.outline:
    raise RuntimeError("El PDF no contiene marcadores para sus secciones.")
if len(verificado.pages) < 2:
    raise RuntimeError("La guía parece incompleta: debe tener al menos dos páginas.")
for frase in (
    "Cómo revisar un CSV de fútbol",
    "No entrena un modelo",
    "Comprueba tus derechos",
    "Un resultado sin errores no es un aprobado deportivo",
):
    if frase.casefold() not in texto_normalizado:
        raise RuntimeError(f"El PDF no contiene la explicación esperada: {frase}")
if (verificado.metadata or {}).get("/Author") != "Ángel Marqueta Alonso":
    raise RuntimeError("No se guardaron los metadatos editoriales indicados.")

temporal.replace(archivo)
print(f"Guía PDF del validador etiquetada y validada: {archivo}")
