"""Añade metadatos editoriales y comprueba el informe Afriskaut."""

import sys
from pathlib import Path
from pypdf import PdfReader, PdfWriter

TITULO = "Evaluación exploratoria con eventos abiertos de Afriskaut · Línea de Pase"
FRASES_ESENCIALES = (
    "Se transfiere el modelo",
    "0,1809", "0,1767", "0,1751", "83,0 %", "77,8 %", "5,1 puntos porcentuales", "0,507", "26.815 pases", "85 partidos",
    "275 de 276 goles utilizables", "99,6 %", "orientación invertida",
    "exploratoria y no ciega", "StatsBomb no se ha utilizado",
    "Apache License 2.0", "LaLiga 2017/18", "scouting",
)


def comprobar(ruta: Path) -> PdfReader:
    lector = PdfReader(str(ruta))
    raiz = lector.trailer["/Root"]
    texto = " ".join(" ".join(p.extract_text() or "" for p in lector.pages).split())
    if not raiz.get("/StructTreeRoot") or not lector.outline:
        raise RuntimeError("El PDF debe conservar etiquetas accesibles y marcadores de sección.")
    for frase in FRASES_ESENCIALES:
        if frase.casefold() not in texto.casefold():
            raise RuntimeError(f"El PDF no contiene el texto esencial: {frase}")
    if (lector.metadata or {}).get("/Title") != TITULO:
        raise RuntimeError("El PDF no conserva el título editorial esperado.")
    if (lector.metadata or {}).get("/Author") != "Línea de Pase":
        raise RuntimeError("El PDF no conserva la autoría editorial del proyecto.")
    return lector


argumentos = sys.argv[1:]
if argumentos and argumentos[0] == "--verificar":
    if len(argumentos) != 2:
        raise SystemExit("Uso: actualizar-metadatos-validacion-afriskaut.py --verificar archivo.pdf")
    archivo = Path(argumentos[1]).resolve()
    comprobar(archivo)
    print(f"PDF Afriskaut verificado: {archivo}")
    raise SystemExit(0)
if len(argumentos) != 1:
    raise SystemExit("Uso: actualizar-metadatos-validacion-afriskaut.py archivo.pdf")
archivo = Path(argumentos[0]).resolve()
temporal = archivo.with_name(f"{archivo.stem}.metadatos{archivo.suffix}")
lector = PdfReader(str(archivo))
escritor = PdfWriter()
escritor.clone_document_from_reader(lector)
escritor.add_metadata({
    "/Title": TITULO,
    "/Author": "Línea de Pase",
    "/Subject": "Evaluación exploratoria de transferencia del modelo con eventos abiertos de Afriskaut",
    "/Keywords": "fútbol; machine learning; pases; evaluación exploratoria; orientación del campo; Afriskaut",
    "/Creator": "Línea de Pase",
})
with temporal.open("wb") as salida:
    escritor.write(salida)
comprobar(temporal)
temporal.replace(archivo)
print(f"PDF Afriskaut etiquetado y comprobado: {archivo}")
