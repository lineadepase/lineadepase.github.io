"""Comprueba la estructura básica de accesibilidad y la integridad de los PDF del Aula."""

import argparse
import sys
from pathlib import Path

from pypdf import PdfReader, PdfWriter


RAIZ = Path(__file__).resolve().parents[1]


def revisar(archivo: Path) -> tuple[int, int]:
    """Exige etiquetas, idioma, marcadores, metadatos y texto legible en cada página."""
    lector = PdfReader(str(archivo))
    catalogo = lector.trailer["/Root"]
    marca = catalogo.get("/MarkInfo")
    if not marca or not marca.get("/Marked"):
        raise ValueError("el documento no declara que su contenido esté etiquetado")
    if not catalogo.get("/StructTreeRoot"):
        raise ValueError("falta el árbol de estructura para tecnologías de asistencia")
    if str(catalogo.get("/Lang", "")).casefold() not in {"es", "es-es"}:
        raise ValueError("el idioma del documento no está declarado como español")
    if not lector.outline:
        raise ValueError("faltan marcadores de navegación por secciones")

    metadatos = lector.metadata or {}
    if not metadatos.get("/Title") or not metadatos.get("/Author"):
        raise ValueError("faltan el título o la autoría editorial en los metadatos")

    textos = [(pagina.extract_text() or "").strip() for pagina in lector.pages]
    vacias = [indice + 1 for indice, texto in enumerate(textos) if len(texto) < 80]
    if vacias:
        raise ValueError(f"hay páginas vacías o casi vacías: {vacias}")
    if not textos:
        raise ValueError("el archivo no contiene páginas")
    if archivo.name == "guia-rapida-cifras.pdf" and len(textos) != 1:
        raise ValueError("la hoja rápida está diseñada para imprimirse en una sola página A4")
    return len(textos), sum(map(len, textos))


def actualizar(archivo: Path, titulo: str, autor: str, asunto: str) -> None:
    """Añade metadatos sin perder las etiquetas creadas por Chromium y vuelve a comprobar."""
    temporal = archivo.with_name(f"{archivo.stem}.metadatos{archivo.suffix}")
    lector = PdfReader(str(archivo))
    escritor = PdfWriter()
    escritor.clone_document_from_reader(lector)
    escritor.add_metadata({
        "/Title": titulo,
        "/Author": autor,
        "/Subject": asunto,
        "/Keywords": "Línea de Pase; fútbol; guía didáctica; accesibilidad",
        "/Creator": "Línea de Pase",
    })
    with temporal.open("wb") as salida:
        escritor.write(salida)
    paginas, _ = revisar(temporal)
    temporal.replace(archivo)
    print(f"PDF etiquetado y validado: {archivo} ({paginas} páginas)")


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--todos", action="store_true", help="revisa los PDF públicos de aula/*.pdf")
    parser.add_argument("--actualizar", nargs=4, metavar=("PDF", "TÍTULO", "AUTOR", "ASUNTO"))
    parser.add_argument("archivos", nargs="*", type=Path)
    args = parser.parse_args()

    if args.actualizar:
        ruta, titulo, autor, asunto = args.actualizar
        actualizar(Path(ruta).resolve(), titulo, autor, asunto)
        return 0

    archivos = sorted(RAIZ.glob("*.pdf")) if args.todos else [ruta.resolve() for ruta in args.archivos]
    if not archivos:
        parser.error("indica uno o más PDF o utiliza --todos")

    errores = []
    for archivo in archivos:
        try:
            paginas, caracteres = revisar(archivo)
            print(f"OK {archivo.name}: {paginas} páginas, {caracteres} caracteres extraíbles")
        except Exception as error:  # Se informa del fallo concreto de cada archivo.
            errores.append((archivo, error))
            print(f"ERROR {archivo.name}: {error}", file=sys.stderr)

    if errores:
        print(f"Falló la auditoría de {len(errores)} de {len(archivos)} PDF.", file=sys.stderr)
        return 1
    print(f"Auditoría superada: {len(archivos)} PDF.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
