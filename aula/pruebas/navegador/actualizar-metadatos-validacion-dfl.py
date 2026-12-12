"""Añade los metadatos editoriales y comprueba el informe del piloto DFL."""

import sys
from pathlib import Path

from pypdf import PdfReader, PdfWriter


TITULO = "Piloto de transferencia a eventos oficiales DFL · Línea de Pase"
FRASES_ESENCIALES = (
    "¿Se mantiene la señal al cambiar de fuente y temporada?",
    "cinco de los siete partidos",
    "0,1563",
    "0,1578",
    "0,588",
    "0,99 %",
    "LaLiga 2017/18",
    "Alemania 2022/23",
    "5.241 pases",
    "etiquetas de pase",
    "siete partidos no representan una temporada",
    "no evalúa jugadores",
    "no se han utilizado datos de StatsBomb",
    "CC BY 4.0",
    "62b19b1261835158a2525e33bfa2a7ed5e75b74aa1e0006e4b83c19af2e8d63c",
    "Bassek",
    "Bundesliga",
    "2. Bundesliga",
    "¿Depende el promedio de cómo pesan los partidos?",
    "0,1586",
    "0,1601",
    "no es un intervalo de confianza",
    "¿Las probabilidades se parecen a lo que ocurrió?",
    "83,0 %",
    "80,3 %",
    "2,7 puntos porcentuales por encima",
    "intervalos fijos de probabilidad",
    "no estaba fijado en el protocolo",
    "un solo pase",
    "5.241 pases pertenecen a solo siete partidos",
)


def comprobar(ruta: Path) -> PdfReader:
    """Revisa que el PDF conserve etiquetas, secciones y contenido esencial."""
    lector = PdfReader(str(ruta))
    raiz = lector.trailer["/Root"]
    texto = " ".join(" ".join(pagina.extract_text() or "" for pagina in lector.pages).split())
    if not raiz.get("/StructTreeRoot"):
        raise RuntimeError("El PDF no conserva etiquetas para tecnologías de asistencia.")
    if not lector.outline:
        raise RuntimeError("El PDF no contiene marcadores para sus secciones.")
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
        raise SystemExit("Uso: actualizar-metadatos-validacion-dfl.py --verificar archivo.pdf")
    archivo = Path(argumentos[1]).resolve()
    comprobar(archivo)
    print(f"PDF del piloto DFL verificado: {archivo}")
    raise SystemExit(0)
if len(argumentos) != 1:
    raise SystemExit("Uso: actualizar-metadatos-validacion-dfl.py archivo.pdf")
archivo = Path(argumentos[0]).resolve()
temporal = archivo.with_name(f"{archivo.stem}.metadatos{archivo.suffix}")
lector = PdfReader(str(archivo))
escritor = PdfWriter()
escritor.clone_document_from_reader(lector)
escritor.add_metadata({
    "/Title": TITULO,
    "/Author": "Línea de Pase",
    "/Subject": "Piloto exploratorio del modelo de pases con datos oficiales DFL de 2022/23",
    "/Keywords": "fútbol; machine learning; pases; validación exploratoria; DFL; CC BY 4.0",
    "/Creator": "Línea de Pase",
})
with temporal.open("wb") as salida:
    escritor.write(salida)
comprobar(temporal)
temporal.replace(archivo)
print(f"PDF del piloto DFL etiquetado y comprobado: {archivo}")
