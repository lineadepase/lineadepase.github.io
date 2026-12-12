"""Añade los metadatos y comprueba la estructura del PDF de evaluación."""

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
        "/Title": "Evaluación del Aula de Línea de Pase",
        "/Author": "Línea de Pase",
        "/Subject": "Formulario voluntario para mejorar la claridad del Aula",
        "/Keywords": "evaluación; machine learning; fútbol; accesibilidad; Línea de Pase",
        "/Creator": "Línea de Pase",
    }
)

with temporal.open("wb") as salida:
    escritor.write(salida)

verificado = PdfReader(str(temporal))
metadatos = verificado.metadata or {}
estructura = verificado.trailer["/Root"].get("/StructTreeRoot")
texto = "\n".join(pagina.extract_text() or "" for pagina in verificado.pages)

if not estructura:
    raise RuntimeError("El PDF no conserva etiquetas de estructura para tecnologías de asistencia.")
if not verificado.outline:
    raise RuntimeError("El PDF no contiene marcadores para sus secciones.")
if metadatos.get("/Author") != "Línea de Pase":
    raise RuntimeError("No se guardaron los metadatos editoriales del documento.")
if len(verificado.pages) < 2:
    raise RuntimeError("El PDF parece incompleto: faltan preguntas o instrucciones.")
for frase in (
    "Cuéntanos qué se entiende y qué no",
    "¿Qué hace un modelo de machine learning?",
    "¿Qué significa un error medio de 4 pases por 90?",
    "Contacto opcional",
):
    if frase not in texto:
        raise RuntimeError(f"El PDF no contiene el texto esperado: {frase}")

temporal.replace(archivo)
print(f"PDF de evaluación etiquetado y validado: {archivo}")
