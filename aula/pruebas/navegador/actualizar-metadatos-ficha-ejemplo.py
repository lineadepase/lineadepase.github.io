"""Añade los metadatos editoriales y comprueba la ficha PDF de una página."""

import sys
from collections import Counter
from pathlib import Path

from pypdf import PdfReader, PdfWriter
from pypdf.generic import ArrayObject, NameObject, TextStringObject
from urllib.parse import urlsplit, urlunsplit


solo_verificar = sys.argv[1] == "--verificar"
archivo = Path(sys.argv[2] if solo_verificar else sys.argv[1]).resolve()
temporal = archivo.with_name(f"{archivo.stem}.metadatos{archivo.suffix}")
lector = PdfReader(str(archivo))
escritor = PdfWriter()
escritor.clone_document_from_reader(lector)
if not solo_verificar:
    escritor.add_metadata(
        {
            "/Title": "Ficha de aula · De cuatro datos a una estimación",
            "/Author": "Ángel Marqueta Alonso",
            "/Subject": "Ficha educativa de machine learning con datos sintéticos",
            "/Keywords": "machine learning; fútbol; ficha didáctica; datos sintéticos; MAE",
            "/Creator": "Línea de Pase",
        }
    )
    # Chromium imprime desde localhost; los enlaces deben seguir funcionando en la web publicada.
    for pagina in escritor.pages:
        for referencia in pagina.get("/Annots", ArrayObject()):
            anotacion = referencia.get_object()
            accion = anotacion.get("/A")
            if not accion:
                continue
            accion = accion.get_object()
            if accion.get("/S") != "/URI":
                continue
            destino = str(accion.get("/URI", ""))
            partes = urlsplit(destino)
            if partes.hostname in {"127.0.0.1", "localhost"}:
                if not partes.path.startswith("/aula/"):
                    raise RuntimeError(f"El PDF contiene un enlace local ajeno al Aula: {destino}")
                destino = urlunsplit(("https", "lineadepase.com", partes.path, partes.query, partes.fragment))
                accion[NameObject("/URI")] = TextStringObject(destino)
    with temporal.open("wb") as salida:
        escritor.write(salida)
    verificado = PdfReader(str(temporal))
else:
    verificado = lector

raiz = verificado.trailer["/Root"]
metadatos = verificado.metadata or {}
estructura = raiz.get("/StructTreeRoot")
if len(verificado.pages) != 1:
    raise RuntimeError("La ficha de taller debe caber en una sola página.")
if not raiz.get("/MarkInfo", {}).get("/Marked") or not estructura:
    raise RuntimeError("La ficha debe conservar las etiquetas de accesibilidad del PDF.")
if str(raiz.get("/Lang", "")) != "es":
    raise RuntimeError("El idioma del documento debe estar declarado como español.")
if metadatos.get("/Author") != "Ángel Marqueta Alonso" or metadatos.get("/Creator") != "Línea de Pase":
    raise RuntimeError("No se guardaron los metadatos editoriales previstos.")
if len(verificado.outline) < 2:
    raise RuntimeError("La ficha debe incluir marcadores para sus secciones.")

caja = verificado.pages[0].mediabox
if abs(float(caja.width) - 595) > 2 or abs(float(caja.height) - 842) > 2:
    raise RuntimeError("La ficha no tiene tamaño A4.")
texto = " ".join(" ".join((verificado.pages[0].extract_text() or "").split()).split())
for frase in (
    "Perfil ficticio 005",
    "87 %",
    "71,31 pases por 90 minutos",
    "68 pases por 90 minutos",
    "3,31",
    "error medio absoluto (MAE) de 3,80",
    "Pregunta para conversar",
    "Los datos de esta ficha son sintéticos",
    "BETA",
):
    if frase not in texto:
        raise RuntimeError(f"La ficha PDF no contiene el texto esperado: {frase}")

anotaciones = verificado.pages[0].get("/Annots", ArrayObject())
enlaces = []
for referencia in anotaciones:
    anotacion = referencia.get_object()
    accion = anotacion.get("/A")
    if accion and accion.get_object().get("/S") == "/URI":
        enlaces.append(str(accion.get_object().get("/URI", "")))
if not any(url == "mailto:contacto@lineadepase.com" for url in enlaces):
    raise RuntimeError("La ficha PDF no conserva el enlace de contacto.")
if not any(url.startswith("https://lineadepase.com/aula/modelo-paso-a-paso.html") for url in enlaces):
    raise RuntimeError("La ficha PDF no conserva el enlace a la guía completa.")

etiquetas = Counter()

def recorrer(nodo, vistos: set[int]) -> None:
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
if etiquetas["/H1"] < 1 or etiquetas["/H2"] < 2 or etiquetas["/L"] < 1 or etiquetas["/Link"] < 2:
    raise RuntimeError(f"La estructura etiquetada está incompleta: {dict(etiquetas)}")

if not solo_verificar:
    temporal.replace(archivo)
print(f"Ficha PDF verificada: {archivo} (1 página A4, {len(enlaces)} enlaces, etiquetas {dict(etiquetas)}).")
