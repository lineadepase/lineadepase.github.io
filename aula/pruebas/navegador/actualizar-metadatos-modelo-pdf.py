"""Añade los metadatos editoriales y comprueba la guía PDF antes de publicarla."""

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
    escritor.add_metadata(
        {
            "/Title": "Cómo se entrena y se prueba un modelo · Línea de Pase",
            "/Author": "Ángel Marqueta Alonso",
            "/Subject": "Guía educativa de machine learning en fútbol con datos sintéticos",
            "/Keywords": "machine learning; fútbol; scouting; datos sintéticos; MAE",
            "/Creator": "Línea de Pase",
        }
    )


def url_publica(uri: str) -> str:
    """Sustituye el servidor de pruebas por la dirección pública de la guía."""
    partes = urlsplit(uri)
    if partes.hostname not in {"127.0.0.1", "localhost"}:
        return uri
    if not partes.path.startswith("/aula/"):
        raise RuntimeError(f"El PDF contiene un enlace local ajeno al Aula: {uri}")
    return urlunsplit(("https", "lineadepase.com", partes.path, partes.query, partes.fragment))


def enlazar_a_produccion(paginas) -> list[str]:
    """Normaliza los enlaces creados por Chromium al imprimir el sitio local."""
    destinos = []
    for pagina in paginas:
        anotaciones = pagina.get("/Annots", ArrayObject())
        for referencia in anotaciones:
            anotacion = referencia.get_object()
            if anotacion.get("/Subtype") != "/Link":
                continue
            accion = anotacion.get("/A")
            if not accion:
                continue
            accion = accion.get_object()
            if accion.get("/S") != "/URI":
                continue
            destino = url_publica(str(accion.get("/URI", "")))
            accion[NameObject("/URI")] = TextStringObject(destino)
            destinos.append(destino)
    return destinos


def contar_etiquetas(nodo, cuenta: Counter, visitados: set[int]) -> None:
    """Recorre el árbol de estructura para verificar los encabezados y enlaces."""
    if hasattr(nodo, "get_object"):
        nodo = nodo.get_object()
    if not hasattr(nodo, "get") or id(nodo) in visitados:
        return
    visitados.add(id(nodo))
    etiqueta = nodo.get("/S")
    if etiqueta:
        cuenta[str(etiqueta)] += 1
    hijos = nodo.get("/K")
    if isinstance(hijos, (ArrayObject, list)):
        for hijo in hijos:
            contar_etiquetas(hijo, cuenta, visitados)
    elif hijos is not None:
        contar_etiquetas(hijos, cuenta, visitados)


if solo_verificar:
    verificado = lector
else:
    destinos_generados = enlazar_a_produccion(escritor.pages)
    if not any(destino == "mailto:contacto@lineadepase.com" for destino in destinos_generados):
        raise RuntimeError("La guía generada perdió su enlace de contacto.")
    with temporal.open("wb") as salida:
        escritor.write(salida)
    verificado = PdfReader(str(temporal))
raiz = verificado.trailer["/Root"]
metadatos = verificado.metadata or {}
estructura = raiz.get("/StructTreeRoot")
if not raiz.get("/MarkInfo", {}).get("/Marked"):
    raise RuntimeError("El PDF debe conservar la marca de documento etiquetado.")
if not estructura:
    raise RuntimeError("El PDF no conserva su árbol de estructura accesible.")
if str(raiz.get("/Lang", "")) != "es":
    raise RuntimeError("El idioma del documento debe estar declarado como español.")
if metadatos.get("/Author") != "Ángel Marqueta Alonso":
    raise RuntimeError("No se guardaron los metadatos editoriales previstos.")
if metadatos.get("/Creator") != "Línea de Pase":
    raise RuntimeError("El PDF no conserva la entidad editora prevista.")

marcadores = verificado.outline
if len(marcadores) < 2:
    raise RuntimeError("El PDF debe incluir marcadores para sus secciones principales.")

etiquetas = Counter()
contar_etiquetas(estructura.get("/K"), etiquetas, set())
if (
    etiquetas["/H1"] < 1
    or etiquetas["/H2"] < 3
    or etiquetas["/L"] < 1
    or etiquetas["/Link"] < 1
):
    raise RuntimeError(f"La estructura etiquetada está incompleta: {dict(etiquetas)}")

if len(verificado.pages) < 4:
    raise RuntimeError("El PDF parece incompleto: debe contener el recorrido y el ejercicio.")
for numero, pagina in enumerate(verificado.pages, start=1):
    caja = pagina.mediabox
    if abs(float(caja.width) - 595) > 2 or abs(float(caja.height) - 842) > 2:
        raise RuntimeError(f"La página {numero} no tiene tamaño A4.")
    if len((pagina.extract_text() or "").strip()) < 150:
        raise RuntimeError(f"La página {numero} parece vacía o incompleta.")

texto = " ".join(" ".join((pagina.extract_text() or "").split()) for pagina in verificado.pages)
for frase in (
    "aprende y se examina un modelo",
    "Convertir una duda en una pregunta concreta",
    "Reunir ejemplos y comprobar de dónde vienen",
    "Elegir qué información verá el modelo",
    "Enseñarle relaciones con una parte de los casos",
    "Examinarlo con casos que no vio al aprender",
    "Interpretar el resultado y decidir qué hacer",
    "60 perfiles",
    "3,80 pases por 90",
    "5,62",
    "Entrenador o responsable deportivo",
    "StatsBomb no forma parte de este ejemplo",
    "Conjunto de datos",
    "Variable o entrada",
    "Regresión lineal",
    "Examen o conjunto de prueba",
    "error medio absoluto",
    "Sobreajuste",
    "Generalización",
    "Datos sintéticos",
    "Por 90 minutos",
    "Los ejemplos se separan antes de evaluar",
    "Una cifra parecida no convierte dos perfiles en equivalentes",
    "Perfil 185",
    "Guía para docentes",
    "Perfil ficticio 005",
    "87 %",
    "71,31 pases por 90 minutos",
    "Valor registrado: 68 pases por 90",
    "3,31",
    "MAE de 3,80",
    "no representa al conjunto",
    "Descargar las cifras exactas del ejemplo (JSON)",
):
    if frase not in texto:
        raise RuntimeError(f"El PDF no contiene el texto esperado: {frase}")
if "BETA" not in texto or "Estamos probando el aula" not in texto:
    raise RuntimeError("El PDF debe conservar el aviso de beta.")

enlaces_verificados = []
for pagina in verificado.pages:
    for referencia in pagina.get("/Annots", []):
        accion = referencia.get_object().get("/A")
        if not accion:
            continue
        accion = accion.get_object()
        if accion.get("/S") == "/URI":
            enlaces_verificados.append(str(accion.get("/URI", "")))
if "mailto:contacto@lineadepase.com" not in enlaces_verificados:
    raise RuntimeError("Falta el enlace de contacto en el PDF.")
if any("127.0.0.1" in destino or "localhost" in destino for destino in enlaces_verificados):
    raise RuntimeError("El PDF contiene enlaces que solo funcionan en el servidor local.")
if any(
    not (destino.startswith("https://lineadepase.com/aula/") or destino == "mailto:contacto@lineadepase.com")
    for destino in enlaces_verificados
):
    raise RuntimeError(f"El PDF contiene un destino fuera de la lista permitida: {enlaces_verificados}")

if not solo_verificar:
    temporal.replace(archivo)
print(
    f"PDF verificado: {archivo} ({len(verificado.pages)} páginas, "
    f"{len(enlaces_verificados)} enlaces públicos, etiquetas {dict(etiquetas)})."
)
