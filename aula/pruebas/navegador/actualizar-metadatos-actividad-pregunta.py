"""Añade los metadatos editoriales y comprueba la ficha táctica A4."""

import sys
from collections import Counter
from pathlib import Path
from urllib.parse import urlsplit, urlunsplit

from pypdf import PdfReader, PdfWriter
from pypdf.generic import ArrayObject, NameObject, TextStringObject

solo_verificar = sys.argv[1] == "--verificar"
archivo = Path(sys.argv[2] if solo_verificar else sys.argv[1]).resolve()
temporal = archivo.with_name(f"{archivo.stem}.metadatos{archivo.suffix}")
lector = PdfReader(str(archivo))
escritor = PdfWriter()
escritor.clone_document_from_reader(lector)

if not solo_verificar:
    escritor.add_metadata({
        "/Title": "Ficha para plantear una pregunta táctica · Línea de Pase",
        "/Author": "Ángel Marqueta Alonso",
        "/Subject": "Actividad imprimible para ordenar una pregunta futbolística y su comprobación",
        "/Keywords": "fútbol; machine learning; pregunta táctica; ficha didáctica; datos sintéticos",
        "/Creator": "Línea de Pase",
    })
    # Chromium crea los enlaces desde una dirección local; aquí se sustituyen por destinos públicos.
    for pagina in escritor.pages:
        for referencia in pagina.get("/Annots", ArrayObject()):
            accion = referencia.get_object().get("/A")
            if not accion:
                continue
            accion = accion.get_object()
            if accion.get("/S") != "/URI":
                continue
            destino = str(accion.get("/URI", ""))
            partes = urlsplit(destino)
            if partes.hostname in {"127.0.0.1", "localhost"}:
                if partes.path == "/":
                    nuevo = urlunsplit(("https", "lineadepase.com", "/", partes.query, partes.fragment))
                elif partes.path.startswith("/aula/"):
                    nuevo = urlunsplit(("https", "lineadepase.com", partes.path, partes.query, partes.fragment))
                else:
                    raise RuntimeError(f"El PDF contiene un enlace local ajeno al Aula: {destino}")
                accion[NameObject("/URI")] = TextStringObject(nuevo)
    with temporal.open("wb") as salida:
        escritor.write(salida)
    documento = PdfReader(str(temporal))
else:
    documento = lector

raiz = documento.trailer["/Root"]
metadatos = documento.metadata or {}
estructura = raiz.get("/StructTreeRoot")
if len(documento.pages) != 1:
    raise RuntimeError(f"La ficha debe ocupar una página A4; se generaron {len(documento.pages)}.")
if not raiz.get("/MarkInfo", {}).get("/Marked") or not estructura:
    raise RuntimeError("La ficha debe conservar las etiquetas de accesibilidad del PDF.")
if str(raiz.get("/Lang", "")) != "es":
    raise RuntimeError("El idioma del documento debe estar declarado como español.")
if metadatos.get("/Author") != "Ángel Marqueta Alonso" or metadatos.get("/Creator") != "Línea de Pase":
    raise RuntimeError("Faltan los metadatos editoriales previstos.")
def contar_marcadores(nodos) -> int:
    """Cuenta títulos y subtítulos también cuando están anidados."""
    return sum(contar_marcadores(nodo) if isinstance(nodo, list) else 1 for nodo in nodos)

if contar_marcadores(documento.outline) < 8:
    raise RuntimeError("La ficha debe incluir marcadores para sus secciones.")

pagina = documento.pages[0]
caja = pagina.mediabox
if abs(float(caja.width) - 595) > 2 or abs(float(caja.height) - 842) > 2:
    raise RuntimeError("La ficha no tiene tamaño A4.")
texto = " ".join(" ".join((pagina.extract_text() or "").split()).split())
for frase in (
    "VERSIÓN BETA",
    "De una situación futbolística a una pregunta",
    "Escribe tu pregunta",
    "Aclara las palabras clave",
    "Piensa qué habría que observar",
    "Diseña una comprobación",
    "Anota límites y revisión",
    "no analiza partidos ni entrena un modelo",
):
    if frase not in texto:
        raise RuntimeError(f"La ficha PDF no contiene el texto esperado: {frase}")

enlaces = []
for referencia in pagina.get("/Annots", ArrayObject()):
    accion = referencia.get_object().get("/A")
    if accion and accion.get_object().get("/S") == "/URI":
        enlaces.append(str(accion.get_object().get("/URI", "")))
if not any(url == "mailto:contacto@lineadepase.com" for url in enlaces):
    raise RuntimeError("La ficha PDF debe conservar el enlace de contacto.")
if not any(url.startswith("https://lineadepase.com/aula/guia-docente.html") for url in enlaces):
    raise RuntimeError("La ficha PDF debe enlazar con la guía docente.")
if any("localhost" in url or "127.0.0.1" in url for url in enlaces):
    raise RuntimeError("La ficha conserva enlaces locales de pruebas.")

etiquetas = Counter()

def recorrer(nodo, vistos: set[int]) -> None:
    """Cuenta encabezados, listas y enlaces en la estructura etiquetada."""
    if hasattr(nodo, "get_object"):
        nodo = nodo.get_object()
    if not hasattr(nodo, "get") or id(nodo) in vistos:
        return
    vistos.add(id(nodo))
    etiqueta = nodo.get("/S")
    if etiqueta:
        etiquetas[str(etiqueta)] += 1
    hijos = nodo.get("/K")
    if isinstance(hijos, (ArrayObject, list)):
        for hijo in hijos:
            recorrer(hijo, vistos)
    elif hijos is not None:
        recorrer(hijos, vistos)

recorrer(estructura.get("/K"), set())
if etiquetas["/H1"] < 1 or etiquetas["/H2"] < 4 or etiquetas["/Form"] < 6 or etiquetas["/Link"] < 2:
    raise RuntimeError(f"La estructura etiquetada está incompleta: {dict(etiquetas)}")

if not solo_verificar:
    temporal.replace(archivo)
print(f"Ficha PDF verificada: {archivo} (1 página A4, {len(enlaces)} enlaces, etiquetas {dict(etiquetas)}).")
