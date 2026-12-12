"""Añade los metadatos editoriales y comprueba la guía para docentes."""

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
        "/Title": "Guía para docentes y talleres · Línea de Pase",
        "/Author": "Ángel Marqueta Alonso",
        "/Subject": "Propuesta didáctica de 45 minutos sobre machine learning con perfiles sintéticos",
        "/Keywords": "fútbol; machine learning; guía docente; actividad didáctica; datos sintéticos",
        "/Creator": "Línea de Pase",
    })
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
                if not partes.path.startswith("/aula/"):
                    raise RuntimeError(f"El PDF contiene un enlace local ajeno al Aula: {destino}")
                accion[NameObject("/URI")] = TextStringObject(urlunsplit(("https", "lineadepase.com", partes.path, partes.query, partes.fragment)))
    with temporal.open("wb") as salida:
        escritor.write(salida)
    documento = PdfReader(str(temporal))
else:
    documento = lector

raiz = documento.trailer["/Root"]
metadatos = documento.metadata or {}
estructura = raiz.get("/StructTreeRoot")
if not 2 <= len(documento.pages) <= 3:
    raise RuntimeError(f"La guía debe ocupar dos o tres páginas; se generaron {len(documento.pages)}.")
if not raiz.get("/MarkInfo", {}).get("/Marked") or not estructura:
    raise RuntimeError("La guía debe conservar las etiquetas de accesibilidad del PDF.")
if str(raiz.get("/Lang", "")) != "es":
    raise RuntimeError("El idioma del documento debe estar declarado como español.")
if metadatos.get("/Author") != "Ángel Marqueta Alonso" or metadatos.get("/Creator") != "Línea de Pase":
    raise RuntimeError("Faltan los metadatos editoriales previstos.")
def contar_marcadores(nodos) -> int:
    """Cuenta títulos y subtítulos, también los anidados en el panel."""
    return sum(contar_marcadores(nodo) if isinstance(nodo, list) else 1 for nodo in nodos)

if contar_marcadores(documento.outline) < 8:
    raise RuntimeError("La guía debe incluir marcadores para sus secciones.")
for numero, pagina in enumerate(documento.pages, start=1):
    caja = pagina.mediabox
    if abs(float(caja.width) - 595) > 2 or abs(float(caja.height) - 842) > 2:
        raise RuntimeError(f"La página {numero} no tiene tamaño A4.")
    if len((pagina.extract_text() or "").strip()) < 120:
        raise RuntimeError(f"La página {numero} parece vacía o incompleta.")
texto = " ".join(" ".join((pagina.extract_text() or "").split()) for pagina in documento.pages)
for frase in ("SESIÓN DE 45 MINUTOS", "0–5 min", "180", "60", "error medio absoluto", "Respuestas orientativas", "perfiles inventados", "Primera aproximación", "Para profundizar", "Construye una pregunta táctica", "Pregunta de ejemplo", "ficha imprimible", "VERSIÓN BETA"):
    if frase not in texto:
        raise RuntimeError(f"La guía PDF no contiene el texto esperado: {frase}")
enlaces = []
for pagina in documento.pages:
    for referencia in pagina.get("/Annots", ArrayObject()):
        accion = referencia.get_object().get("/A")
        if accion and accion.get_object().get("/S") == "/URI":
            enlaces.append(str(accion.get_object().get("/URI", "")))
if not any(url.startswith("https://lineadepase.com/aula/modelo-paso-a-paso.html") for url in enlaces):
    raise RuntimeError("Falta el enlace público a la guía interactiva.")
if "mailto:contacto@lineadepase.com" not in enlaces:
    raise RuntimeError("Falta el enlace de contacto.")
if any("localhost" in url or "127.0.0.1" in url for url in enlaces):
    raise RuntimeError("El PDF conserva un enlace de pruebas local.")
cuenta = Counter()
def recorrer(nodo, vistos: set[int]) -> None:
    if hasattr(nodo, "get_object"):
        nodo = nodo.get_object()
    if not hasattr(nodo, "get") or id(nodo) in vistos:
        return
    vistos.add(id(nodo))
    etiqueta = nodo.get("/S")
    if etiqueta:
        cuenta[str(etiqueta)] += 1
    hijos = nodo.get("/K")
    if isinstance(hijos, (ArrayObject, list)):
        for hijo in hijos:
            recorrer(hijo, vistos)
    elif hijos is not None:
        recorrer(hijos, vistos)
recorrer(estructura.get("/K"), set())
if cuenta["/H1"] < 1 or cuenta["/H2"] < 3 or cuenta["/L"] < 1 or cuenta["/Link"] < 2:
    raise RuntimeError(f"La estructura etiquetada está incompleta: {dict(cuenta)}")
if not solo_verificar:
    temporal.replace(archivo)
print(f"Guía docente verificada: {archivo} ({len(documento.pages)} páginas A4, {len(enlaces)} enlaces, etiquetas {dict(cuenta)}).")
