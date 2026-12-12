"""Contrasta las cifras de páginas y PDF con los resultados JSON publicados."""

import json
import re
from html import unescape
from pathlib import Path

from pypdf import PdfReader


RAIZ = Path(__file__).resolve().parents[1]


def texto_html(ruta: Path) -> str:
    """Extrae texto sencillo de una página estática para revisar sus cifras."""
    contenido = ruta.read_text(encoding="utf-8")
    contenido = re.sub(r"<(script|style)\b[^>]*>.*?</\1>", " ", contenido, flags=re.I | re.S)
    return " ".join(unescape(re.sub(r"<[^>]+>", " ", contenido)).split())


def agrupado(valor: int) -> str:
    """Usa el separador de miles empleado en las páginas en español."""
    return f"{valor:,}".replace(",", ".")


def decimal(valor: float, posiciones: int) -> str:
    """Redondea las métricas al número de decimales visible en los informes."""
    return f"{valor:.{posiciones}f}".replace(".", ",")


def buscar(ruta: Path, texto: str, esperado: str, pieza: str) -> None:
    """Falla con el archivo y la cifra concretos si una publicación quedó vieja."""
    if esperado not in texto:
        raise ValueError(f"{ruta.relative_to(RAIZ)}: falta {pieza} ({esperado})")


def verificar_estudio(
    nombre: str,
    cantidad: int,
    partidos: int,
    briers: list[float],
    auc: float,
    interpretacion_favorable: str,
    interpretacion_desfavorable: str,
) -> None:
    """Comprueba la página y el PDF contra la muestra y métricas de su JSON."""
    pagina = RAIZ / f"{nombre}.html"
    pdf = RAIZ / f"{nombre}.pdf"
    fuente = RAIZ / "investigacion-real" / f"{nombre_json(nombre)}"
    contenidos = {
        pagina: texto_html(pagina),
        pdf: " ".join((hoja.extract_text() or "") for hoja in PdfReader(str(pdf)).pages),
    }
    numeros = [agrupado(cantidad), agrupado(partidos), *(decimal(valor, 4) for valor in briers), decimal(auc, 3)]
    etiquetas = ["pases", "partidos", "Brier del modelo", "Brier de referencia 1", "Brier de referencia 2", "AUC"][: len(numeros)]
    for ruta, contenido in contenidos.items():
        for esperado, etiqueta in zip(numeros, etiquetas):
            buscar(ruta, contenido, esperado, etiqueta)
    frase = interpretacion_favorable if briers[0] < briers[1] else interpretacion_desfavorable
    buscar(pagina, contenidos[pagina].casefold(), frase.casefold(), "interpretación coherente con la comparación Brier")
    print(f"OK {nombre}: muestra, métricas e interpretación coinciden con {fuente.name}.")


def nombre_json(nombre: str) -> str:
    """Relaciona cada página con su archivo agregado, sin leer datos brutos."""
    return {
        "estudio-pases": "resultados-laliga-2017-2018.json",
        "validacion-competicion": "resultados-validacion-externa.json",
        "validacion-dfl": "resultados-validacion-dfl.json",
        "validacion-afriskaut": "resultados-validacion-afriskaut.json",
    }[nombre]


def cargar(nombre: str) -> dict:
    """Lee solo el JSON agregado de resultados correspondiente al estudio."""
    ruta = RAIZ / "investigacion-real" / nombre_json(nombre)
    return json.loads(ruta.read_text(encoding="utf-8"))


def main() -> None:
    laliga = cargar("estudio-pases")
    verificar_estudio(
        "estudio-pases",
        laliga["muestra"]["pasesExamen"],
        laliga["muestra"]["partidosExamen"],
        [laliga["resultados"]["modelo"]["brier"], laliga["resultados"]["referencia"]["brier"]],
        laliga["resultados"]["modelo"]["auc"],
        "probabilidades algo más ajustadas que la referencia constante",
        "el modelo no mejoró la referencia constante",
    )

    inglesa = cargar("validacion-competicion")
    verificar_estudio(
        "validacion-competicion",
        inglesa["muestra"]["pruebaExterna"]["pases"],
        inglesa["muestra"]["pruebaExterna"]["partidos"],
        [inglesa["resultados"]["modelo"]["brier"], inglesa["resultados"]["referenciaPorZona"]["brier"], inglesa["resultados"]["referenciaGlobal"]["brier"]],
        inglesa["resultados"]["modelo"]["auc"],
        "probabilidades del modelo quedaron algo más cerca de los resultados registrados",
        "el modelo no mejoró la referencia por zona",
    )

    dfl = cargar("validacion-dfl")
    verificar_estudio(
        "validacion-dfl",
        dfl["muestra"]["prueba"]["pases"],
        dfl["muestra"]["prueba"]["partidos"],
        [dfl["resultados"]["modelo"]["brier"], dfl["resultados"]["referenciaPorZona"]["brier"]],
        dfl["resultados"]["modelo"]["auc"],
        "modelo quedó algo más cerca de los resultados observados",
        "modelo quedó más lejos de los resultados observados",
    )

    afri = cargar("validacion-afriskaut")
    verificar_estudio(
        "validacion-afriskaut",
        afri["muestra"]["pases"]["incluidos"],
        afri["muestra"]["partidosConOrientacionYDatosUtilizables"],
        [afri["resultados"]["modelo"]["brier"], afri["resultados"]["referenciaPorZona"]["brier"], afri["resultados"]["referenciaGlobal"]["brier"]],
        afri["resultados"]["modelo"]["auc"],
        "el modelo mostró una ventaja",
        "referencias sencillas tuvieron menos error",
    )


if __name__ == "__main__":
    main()
