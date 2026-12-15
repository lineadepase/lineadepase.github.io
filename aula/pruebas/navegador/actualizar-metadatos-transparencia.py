"""Añade metadatos editoriales y contrasta el PDF con los resultados publicados."""

import json
import sys
from pathlib import Path
from urllib.parse import urlsplit, urlunsplit

from pypdf import PdfReader, PdfWriter
from pypdf.generic import ArrayObject, NameObject, TextStringObject


RAIZ = Path(__file__).resolve().parents[2]
TITULO = "Transparencia de los análisis · Línea de Pase"


def numero(valor: float, decimales: int = 4) -> str:
    """Formatea una cifra como aparece en las páginas españolas del Aula."""
    return f"{valor:.{decimales}f}".replace(".", ",")


def cifras_fuente() -> list[str]:
    """Lee las métricas agregadas y prepara cifras que deben aparecer en el informe."""
    carpeta = RAIZ / "investigacion-real"
    archivos = [
        "resultados-laliga-2017-2018.json",
        "resultados-validacion-externa.json",
        "resultados-validacion-dfl.json",
        "resultados-validacion-afriskaut.json",
    ]
    laliga, externa, dfl, afri = [
        json.loads((carpeta / archivo).read_text(encoding="utf-8")) for archivo in archivos
    ]
    agrupador = lambda valor: f"{valor:,}".replace(",", ".")
    return [
        agrupador(laliga["muestra"]["pasesExamen"]),
        numero(laliga["resultados"]["modelo"]["brier"]),
        numero(laliga["resultados"]["referencia"]["brier"]),
        agrupador(externa["muestra"]["pruebaExterna"]["pases"]),
        numero(externa["resultados"]["modelo"]["brier"]),
        numero(externa["resultados"]["referenciaPorZona"]["brier"]),
        agrupador(dfl["muestra"]["prueba"]["pases"]),
        str(dfl["muestra"]["prueba"]["partidos"]),
        numero(dfl["resultados"]["modelo"]["brier"]),
        numero(dfl["resultados"]["referenciaPorZona"]["brier"]),
        agrupador(afri["muestra"]["pases"]["incluidos"]),
        str(afri["muestra"]["partidosConOrientacionYDatosUtilizables"]),
        numero(afri["resultados"]["modelo"]["brier"]),
        numero(afri["resultados"]["referenciaPorZona"]["brier"]),
        numero(afri["resultados"]["referenciaGlobal"]["brier"]),
    ]


def comprobar(ruta: Path) -> PdfReader:
    """Comprueba estructura etiquetada y que los números coincidan con los JSON fuente."""
    lector = PdfReader(str(ruta))
    catalogo = lector.trailer["/Root"]
    marca = catalogo.get("/MarkInfo")
    if not marca or not marca.get("/Marked") or not catalogo.get("/StructTreeRoot"):
        raise RuntimeError("El informe debe conservar etiquetas para tecnologías de asistencia.")
    if str(catalogo.get("/Lang", "")).casefold() not in {"es", "es-es"}:
        raise RuntimeError("El idioma del informe debe estar declarado como español.")
    if not lector.outline:
        raise RuntimeError("El informe no contiene marcadores para navegar por secciones.")
    if len(lector.pages) < 3:
        raise RuntimeError("El informe parece incompleto: faltan secciones o resultados.")

    texto = " ".join(" ".join(pagina.extract_text() or "" for pagina in lector.pages).split())
    esenciales = [
        "Qué sabemos de estos análisis y qué falta comprobar",
        "Revisión humana pendiente",
        "StatsBomb Open Data",
        "Afriskaut",
        "El estudio exploratorio de xG utiliza datos abiertos con atribución",
        "Revisión futbolística",
        "Revisión estadística",
        "Derechos y atribución",
        "Registro público de revisiones y decisiones",
        "No hay revisiones independientes aprobadas para publicación",
    ]
    for frase in esenciales + cifras_fuente():
        if frase.casefold() not in texto.casefold():
            raise RuntimeError("El informe no contiene el texto o la cifra fuente: " + frase)
    if (lector.metadata or {}).get("/Title") != TITULO:
        raise RuntimeError("El informe no conserva el título esperado.")
    if (lector.metadata or {}).get("/Author") != "Línea de Pase":
        raise RuntimeError("El informe no conserva la autoría editorial del proyecto.")

    destinos = []
    for pagina in lector.pages:
        for referencia in pagina.get("/Annots", ArrayObject()):
            accion = referencia.get_object().get("/A")
            if not accion:
                continue
            accion = accion.get_object()
            if accion.get("/S") == "/URI":
                destinos.append(str(accion.get("/URI", "")))
    if any("127.0.0.1" in destino or "localhost" in destino for destino in destinos):
        raise RuntimeError("El PDF conserva enlaces al servidor de pruebas.")
    return lector


def actualizar(archivo: Path) -> None:
    """Añade metadatos y transforma las rutas locales en enlaces web públicos."""
    temporal = archivo.with_name(f"{archivo.stem}.metadatos{archivo.suffix}")
    lector = PdfReader(str(archivo))
    escritor = PdfWriter()
    escritor.clone_document_from_reader(lector)
    escritor.add_metadata({
        "/Title": TITULO,
        "/Author": "Línea de Pase",
        "/Subject": "Fuentes, resultados, permisos declarados y límites del Aula",
        "/Keywords": "Línea de Pase; fútbol; transparencia; método; licencias; análisis exploratorio",
        "/Creator": "Línea de Pase",
    })
    for pagina in escritor.pages:
        for referencia in pagina.get("/Annots", ArrayObject()):
            accion = referencia.get_object().get("/A")
            if not accion or accion.get_object().get("/S") != "/URI":
                continue
            accion = accion.get_object()
            destino = str(accion.get("/URI", ""))
            partes = urlsplit(destino)
            if partes.hostname not in {"127.0.0.1", "localhost"}:
                continue
            if partes.path == "/":
                ruta_publica = "/"
            elif partes.path.startswith("/aula/"):
                ruta_publica = partes.path
            elif partes.path.startswith("/") and ".." not in partes.path.split("/"):
                recurso = (RAIZ.parent / partes.path.lstrip("/")).resolve()
                if not recurso.is_relative_to(RAIZ.parent.resolve()) or not recurso.is_file():
                    raise RuntimeError("El PDF contiene una ruta local no reconocida: " + destino)
                ruta_publica = partes.path
            else:
                raise RuntimeError("El PDF contiene una ruta local no reconocida: " + destino)
            accion[NameObject("/URI")] = TextStringObject(
                urlunsplit(("https", "lineadepase.com", ruta_publica, partes.query, partes.fragment))
            )
    with temporal.open("wb") as salida:
        escritor.write(salida)
    documento = comprobar(temporal)
    temporal.replace(archivo)
    print(f"PDF de transparencia validado: {archivo} ({len(documento.pages)} páginas).")


if len(sys.argv) > 1 and sys.argv[1] == "--verificar":
    if len(sys.argv) != 3:
        raise SystemExit("Uso: actualizar-metadatos-transparencia.py --verificar archivo.pdf")
    documento = comprobar(Path(sys.argv[2]).resolve())
    print(f"PDF de transparencia verificado: {sys.argv[2]} ({len(documento.pages)} páginas).")
elif len(sys.argv) == 2:
    actualizar(Path(sys.argv[1]).resolve())
else:
    raise SystemExit("Uso: actualizar-metadatos-transparencia.py archivo.pdf")
