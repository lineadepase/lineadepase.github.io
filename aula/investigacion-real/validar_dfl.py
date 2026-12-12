"""Ejecuta una prueba exploratoria del modelo con eventos oficiales DFL."""

from __future__ import annotations

import argparse
import hashlib
import json
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime
from pathlib import Path

import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import brier_score_loss, log_loss, roc_auc_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

import analizar_pases as base


CARPETA = Path(__file__).resolve().parent
PROTOCOLO = CARPETA / "protocolo-validacion-dfl.md"
PROTOCOLO_SHA256 = "62b19b1261835158a2525e33bfa2a7ed5e75b74aa1e0006e4b83c19af2e8d63c"
DOI = "10.6084/m9.figshare.28196177.v1"
ARTICULO = "https://doi.org/10.1038/s41597-025-04505-y"
REGISTRO = "https://doi.org/10.6084/m9.figshare.28196177"
ID_ARTICULO = 28196177
RESULTADO = CARPETA / "resultados-validacion-dfl.json"
IDENTIFICADORES = ("J03WMX", "J03WN1", "J03WOH", "J03WOY", "J03WPY", "J03WQQ", "J03WR9")
EVALUACIONES = {"successfullyCompleted": 1, "successful": 1, "unsuccessful": 0}
ZONAS = ("defensiva", "media", "ataque")
SEMILLA = 20261211


def sha256(archivo: Path) -> str:
    """Calcula una huella por bloques sin cargar el archivo entero."""
    huella = hashlib.sha256()
    with archivo.open("rb") as entrada:
        for bloque in iter(lambda: entrada.read(1024 * 1024), b""):
            huella.update(bloque)
    return huella.hexdigest()


def md5(archivo: Path) -> str:
    """Contrasta el archivo descargado con la suma publicada por Figshare."""
    huella = hashlib.md5()
    with archivo.open("rb") as entrada:
        for bloque in iter(lambda: entrada.read(1024 * 1024), b""):
            huella.update(bloque)
    return huella.hexdigest()


def diagnostico_peso_por_partido(brier_por_partido: dict[str, dict]) -> dict:
    """Compara la media por partido y recalcula el total al omitir cada encuentro."""
    if len(brier_por_partido) < 2:
        raise ValueError("Se necesitan al menos dos partidos para revisar la sensibilidad.")

    filas = []
    for identificador, valores in brier_por_partido.items():
        pases = int(valores["pases"])
        modelo = float(valores["modelo"])
        referencia = float(valores["referenciaPorZona"])
        if pases <= 0 or not np.isfinite(modelo + referencia):
            raise ValueError(f"Los datos de Brier no son válidos para {identificador}.")
        filas.append((identificador, pases, modelo, referencia))

    brier_modelo_igual_peso = float(np.mean([fila[2] for fila in filas]))
    brier_referencia_igual_peso = float(np.mean([fila[3] for fila in filas]))
    diferencias_sin_partido = {}
    for omitido, *_ in filas:
        restantes = [fila for fila in filas if fila[0] != omitido]
        total_pases = sum(fila[1] for fila in restantes)
        brier_modelo = sum(fila[1] * fila[2] for fila in restantes) / total_pases
        brier_referencia = sum(fila[1] * fila[3] for fila in restantes) / total_pases
        diferencias_sin_partido[omitido] = float(brier_modelo - brier_referencia)

    extremos = list(diferencias_sin_partido.values())
    return {
        "estado": "diagnóstico exploratorio posterior al resultado principal; no estaba fijado en el protocolo",
        "partidos": len(filas),
        "mediaConElMismoPesoPorPartido": {
            "brierModelo": brier_modelo_igual_peso,
            "brierReferencia": brier_referencia_igual_peso,
            "diferenciaModeloMenosReferencia": brier_modelo_igual_peso - brier_referencia_igual_peso,
        },
        "diferenciaBrierPonderadaAlOmitirCadaPartido": diferencias_sin_partido,
        "rangoDiferenciaAlOmitirUnPartido": {
            "minimo": min(extremos),
            "maximo": max(extremos),
            "omisionesConMenorBrierDeModelo": sum(valor < 0 for valor in extremos),
        },
        "nota": "La sensibilidad solo repondera los siete resultados ya calculados; no es un intervalo de confianza ni una validación independiente.",
    }


def comprobar_protocolo() -> str:
    """Impide ejecutar si el documento previo ya no coincide con lo fijado."""
    # Git puede convertir finales de línea al preparar los archivos en Windows;
    # el protocolo se valida con saltos LF para obtener la misma huella en cada sistema.
    contenido = PROTOCOLO.read_text(encoding="utf-8")
    huella = hashlib.sha256(contenido.encode("utf-8")).hexdigest()
    if huella != PROTOCOLO_SHA256:
        raise RuntimeError("La huella del protocolo DFL no coincide con la versión fijada.")
    return huella


def descargar_archivos(carpeta: Path) -> dict:
    """Verifica DOI/licencia y descarga solo metadatos y eventos seleccionados."""
    url = f"https://api.figshare.com/v2/articles/{ID_ARTICULO}"
    solicitud = urllib.request.Request(url, headers={"User-Agent": "LineaDePase-Research/1.0"})
    with urllib.request.urlopen(solicitud, timeout=30) as respuesta:
        registro = json.loads(respuesta.read().decode("utf-8"))
    if registro.get("doi") != DOI or registro.get("license", {}).get("name") != "CC BY":
        raise RuntimeError("Figshare no confirma el DOI y la licencia CC BY 4.0 esperados.")
    if registro.get("license", {}).get("url") != "https://creativecommons.org/licenses/by/4.0/":
        raise RuntimeError("El enlace de licencia no coincide con CC BY 4.0.")

    carpeta.mkdir(parents=True, exist_ok=True)
    archivos = {}
    miembros = registro.get("files", [])
    for identificador in IDENTIFICADORES:
        especificaciones = {
            "eventos": [f for f in miembros if f["name"].endswith(f"{identificador}.xml") and "_events_raw_" in f["name"]],
            "partido": [f for f in miembros if f["name"].endswith(f"{identificador}.xml") and "_matchinformation_" in f["name"]],
        }
        for tipo, encontrados in especificaciones.items():
            if len(encontrados) != 1:
                raise RuntimeError(f"No hay un archivo Figshare único de {tipo} para {identificador}.")
            ficha = encontrados[0]
            destino = carpeta / ficha["name"]
            md5_publicado = ficha.get("computed_md5")
            if not md5_publicado:
                raise RuntimeError(f"Figshare no publica una suma MD5 para {ficha['name']}.")
            archivo_correcto = (
                destino.is_file()
                and destino.stat().st_size == ficha["size"]
                and md5(destino) == md5_publicado
            )
            if not archivo_correcto:
                temporal = destino.with_suffix(destino.suffix + ".descarga")
                solicitud = urllib.request.Request(ficha["download_url"], headers={"User-Agent": "LineaDePase-Research/1.0"})
                with urllib.request.urlopen(solicitud, timeout=60) as respuesta, temporal.open("wb") as salida:
                    while bloque := respuesta.read(1024 * 1024):
                        salida.write(bloque)
                if temporal.stat().st_size != ficha["size"] or md5(temporal) != md5_publicado:
                    temporal.unlink(missing_ok=True)
                    raise RuntimeError(f"El tamaño o MD5 descargado de {ficha['name']} no coincide con Figshare.")
                temporal.replace(destino)
            archivos[ficha["name"]] = {
                "tipo": tipo,
                "partido": identificador,
                "bytes": destino.stat().st_size,
                "md5Figshare": md5_publicado,
                "sha256": sha256(destino),
            }
    return {
        "doi": registro["doi"],
        "titulo": registro["title"],
        "licencia": registro["license"],
        "archivos": archivos,
        "nota": "Se descargaron solo siete XML de eventos y siete de información de partido; no se descargó tracking ni vídeo.",
    }


def xml_raiz(ruta: Path) -> ET.Element:
    """Lee un XML del conjunto pequeño de eventos o de metadatos."""
    return ET.parse(ruta).getroot()


def informacion_partido(ruta: Path) -> dict:
    """Extrae dimensiones, temporada y competición sin usar el marcador."""
    raiz = xml_raiz(ruta)
    general = raiz.find(".//General")
    entorno = raiz.find(".//Environment")
    if general is None or entorno is None:
        raise RuntimeError(f"Faltan los datos generales o las dimensiones en {ruta.name}.")
    return {
        "id": general.get("MatchId", ""),
        "competicion": general.get("CompetitionName", ""),
        "competicionId": general.get("CompetitionId", ""),
        "temporada": general.get("Season", ""),
        "largo": float(entorno.get("PitchX", "nan")),
        "ancho": float(entorno.get("PitchY", "nan")),
    }


def inicio_mitades(raiz: ET.Element) -> list[tuple[datetime, str, str, str]]:
    """Lee los equipos de cada lado solo de los saques iniciales de cada mitad."""
    mitades = []
    for evento in raiz.findall("Event"):
        saque = evento.find("KickOff")
        if saque is None or saque.get("GameSection") not in {"firstHalf", "secondHalf"}:
            continue
        mitades.append((
            datetime.fromisoformat(evento.attrib["EventTime"]),
            saque.attrib["GameSection"],
            saque.attrib["TeamLeft"],
            saque.attrib["TeamRight"],
        ))
    mitades.sort(key=lambda registro: registro[0])
    if {registro[1] for registro in mitades} != {"firstHalf", "secondHalf"}:
        raise RuntimeError("No se pudieron fijar ambos lados del campo para las dos mitades.")
    return mitades


def lado_en_instante(instante: datetime, mitades: list[tuple[datetime, str, str, str]]) -> tuple[str, str]:
    """Devuelve quién ocupa cada lado del campo en la mitad correspondiente."""
    vigentes = [registro for registro in mitades if registro[0] <= instante]
    if not vigentes:
        raise ValueError("El evento precede al saque inicial que fija la orientación.")
    _, _, equipo_izquierda, equipo_derecha = vigentes[-1]
    return equipo_izquierda, equipo_derecha


def leer_pases(ruta_eventos: Path, info: dict) -> tuple[list[dict], dict]:
    """Convierte solo pases con resultado conocido a coordenadas atacante-centradas."""
    raiz = xml_raiz(ruta_eventos)
    mitades = inicio_mitades(raiz)
    incluidos = []
    descartes = {"sin_etiqueta_reconocida": 0, "sin_coordenada": 0, "equipo_sin_orientacion": 0, "sin_fecha": 0}
    total_pases = 0
    for evento in raiz.findall("Event"):
        juego = evento.find("Play")
        if juego is None or juego.find("Pass") is None:
            continue
        total_pases += 1
        resultado = EVALUACIONES.get(juego.get("Evaluation", ""))
        if resultado is None:
            descartes["sin_etiqueta_reconocida"] += 1
            continue
        try:
            x = float(evento.attrib["X-Position"])
            y = float(evento.attrib["Y-Position"])
            instante = datetime.fromisoformat(evento.attrib["EventTime"])
        except (KeyError, ValueError):
            descartes["sin_coordenada"] += 1
            continue
        izquierda, derecha = lado_en_instante(instante, mitades)
        equipo = juego.get("Team", "")
        if equipo == izquierda:
            x_porcentaje = x / info["largo"] * 100
            y_porcentaje = y / info["ancho"] * 100
        elif equipo == derecha:
            x_porcentaje = (info["largo"] - x) / info["largo"] * 100
            y_porcentaje = (info["ancho"] - y) / info["ancho"] * 100
        else:
            descartes["equipo_sin_orientacion"] += 1
            continue
        if not (0 <= x_porcentaje <= 100 and 0 <= y_porcentaje <= 100):
            descartes["sin_coordenada"] += 1
            continue
        incluidos.append({
            "partido": info["id"].removeprefix("DFL-MAT-"),
            "division": "primera" if info["competicionId"] == "DFL-COM-000001" else "segunda",
            "x": x_porcentaje,
            "y": y_porcentaje,
            "objetivo": resultado,
        })
    descartes["total_eventos_Pass"] = total_pases
    descartes["pases_incluidos"] = len(incluidos)
    return incluidos, descartes


def tasas_por_zona(caracteristicas: np.ndarray, etiquetas: np.ndarray) -> dict[str, float]:
    """Calcula las referencias por zona exclusivamente en el entrenamiento español."""
    tasas = {}
    zonas = np.where(caracteristicas[:, 0] < 33.333, "defensiva", np.where(caracteristicas[:, 0] < 66.667, "media", "ataque"))
    for zona in ZONAS:
        mascara = zonas == zona
        if not mascara.any():
            raise RuntimeError(f"LaLiga no contiene una tasa de referencia para {zona}.")
        tasas[zona] = float(etiquetas[mascara].mean())
    return tasas


def puntuacion(objetivo: np.ndarray, probabilidades: np.ndarray) -> dict:
    """Devuelve puntuaciones probabilísticas y discrimina si hay dos clases."""
    return {
        "brier": float(brier_score_loss(objetivo, probabilidades)),
        "logLoss": float(log_loss(objetivo, probabilidades, labels=[0, 1])),
        "auc": float(roc_auc_score(objetivo, probabilidades)) if len(np.unique(objetivo)) == 2 else None,
    }


def diagnostico_calibracion(objetivo: np.ndarray, probabilidad: np.ndarray, tramos: int = 5) -> dict:
    """Compara las probabilidades previstas con los resultados observados.

    Los intervalos se fijan entre 0 y 1 antes de resumir los datos. El
    diagnóstico describe pases de los siete partidos y no estima por sí solo
    cómo se comportaría el modelo en una temporada o competición distinta.
    """
    if len(objetivo) == 0 or len(objetivo) != len(probabilidad):
        raise ValueError("La calibración requiere objetivos y probabilidades del mismo tamaño.")
    if tramos < 1 or np.any(~np.isfinite(probabilidad)) or np.any((probabilidad < 0) | (probabilidad > 1)):
        raise ValueError("Los tramos deben ser positivos y las probabilidades estar entre cero y uno.")

    limites = np.linspace(0.0, 1.0, tramos + 1)
    filas = []
    for indice in range(tramos):
        mascara = (probabilidad >= limites[indice]) & (
            probabilidad < limites[indice + 1] if indice < tramos - 1 else probabilidad <= limites[indice + 1]
        )
        if not mascara.any():
            continue
        predicha = float(probabilidad[mascara].mean())
        observada = float(objetivo[mascara].mean())
        filas.append({
            "desde": float(limites[indice]),
            "hasta": float(limites[indice + 1]),
            "pases": int(mascara.sum()),
            "probabilidadMedia": predicha,
            "tasaObservada": observada,
            "diferenciaObservadaMenosPredichaPuntos": (observada - predicha) * 100,
        })

    media_predicha = float(probabilidad.mean())
    tasa_observada = float(objetivo.mean())
    return {
        "pases": int(len(objetivo)),
        "probabilidadMediaPredicha": media_predicha,
        "tasaObservada": tasa_observada,
        "diferenciaObservadaMenosPredichaPuntos": (tasa_observada - media_predicha) * 100,
        "tramosFijos": tramos,
        "porTramo": filas,
        "nota": "Diagnóstico descriptivo añadido después de la evaluación principal; no estaba fijado en el protocolo. Los pases se agrupan en siete partidos; los tramos no son observaciones independientes ni una estimación de calibración para otras muestras.",
    }


def ejecutar(carpeta_datos: Path, carpeta_dfl: Path) -> dict:
    """Ajusta en LaLiga y puntúa una única vez los siete partidos DFL fijados."""
    huella_protocolo = comprobar_protocolo()
    fuente = descargar_archivos(carpeta_dfl)
    eventos_es, partidos_es_path, _ = base.preparar_archivos(carpeta_datos)
    partidos_es, _ = base.preparar_partidos(partidos_es_path)
    division = {"ajuste": {int(p["wyId"]) for p in partidos_es}, "examen": set()}
    entrenamiento = base.cargar_pases(
        eventos_es,
        {int(partido["wyId"]): partido for partido in partidos_es},
        division,
    )
    X_train, y_train = entrenamiento["X_ajuste"], entrenamiento["y_ajuste"]
    modelo = make_pipeline(
        StandardScaler(),
        LogisticRegression(alpha=1.0, max_iter=500, random_state=base.SEMILLA),
    )
    modelo.fit(X_train, y_train)
    referencias = tasas_por_zona(X_train, y_train)
    tasa_global = float(y_train.mean())

    especificaciones = {}
    for nombre in fuente["archivos"]:
        fila = fuente["archivos"][nombre]
        especificaciones[(fila["partido"], fila["tipo"])] = carpeta_dfl / nombre
    casos = []
    exclusiones = {}
    datos_partidos = []
    for identificador in IDENTIFICADORES:
        ruta_info = especificaciones[(identificador, "partido")]
        ruta_eventos = especificaciones[(identificador, "eventos")]
        info = informacion_partido(ruta_info)
        if info["id"] != f"DFL-MAT-{identificador}" or info["temporada"] != "2022/2023":
            raise RuntimeError(f"El XML de información no corresponde a la muestra fijada: {identificador}.")
        if not np.isfinite(info["largo"] + info["ancho"]) or min(info["largo"], info["ancho"]) <= 0:
            raise RuntimeError(f"Las dimensiones del campo no son válidas en {identificador}.")
        pases, conteos = leer_pases(ruta_eventos, info)
        if not pases:
            raise RuntimeError(f"No se encontró ningún pase comparable en {identificador}.")
        casos.extend(pases)
        exclusiones[identificador] = conteos
        datos_partidos.append({
            "id": identificador,
            "competicion": info["competicion"],
            "competicionId": info["competicionId"],
            "pasesIncluidos": len(pases),
            "tasaAcierto": float(np.mean([p["objetivo"] for p in pases])),
        })

    X_test = np.asarray([base.variables_desde_origen(p["x"], p["y"]) for p in casos], dtype=np.float64)
    y_test = np.asarray([p["objetivo"] for p in casos], dtype=np.int8)
    prediccion_modelo = modelo.predict_proba(X_test)[:, 1]
    x_test = np.asarray([p["x"] for p in casos], dtype=np.float64)
    zonas_test = np.where(x_test < 33.333, "defensiva", np.where(x_test < 66.667, "media", "ataque"))
    prediccion_zona = np.asarray([referencias[str(zona)] for zona in zonas_test], dtype=np.float64)
    prediccion_global = np.full(y_test.shape, tasa_global, dtype=np.float64)
    grupos = np.asarray([p["division"] for p in casos], dtype=object)
    ids_partido = np.asarray([p["partido"] for p in casos], dtype=object)

    por_zona = {}
    for zona in ZONAS:
        mascara = zonas_test == zona
        por_zona[zona] = {
            "pases": int(mascara.sum()),
            "tasaObservada": float(y_test[mascara].mean()) if mascara.any() else None,
            "brierModelo": float(brier_score_loss(y_test[mascara], prediccion_modelo[mascara])) if mascara.any() else None,
            "brierReferencia": float(brier_score_loss(y_test[mascara], prediccion_zona[mascara])) if mascara.any() else None,
        }
    por_division = {}
    for division_nombre, etiqueta in (("primera", "Bundesliga"), ("segunda", "2. Bundesliga")):
        mascara = grupos == division_nombre
        por_division[etiqueta] = {
            "partidos": len({str(x) for x in ids_partido[mascara]}),
            "pases": int(mascara.sum()),
            "tasaObservada": float(y_test[mascara].mean()) if mascara.any() else None,
            "brierModelo": float(brier_score_loss(y_test[mascara], prediccion_modelo[mascara])) if mascara.any() else None,
            "brierReferencia": float(brier_score_loss(y_test[mascara], prediccion_zona[mascara])) if mascara.any() else None,
            "nota": "Subgrupo descriptivo; cinco o dos partidos no bastan para generalizar por división.",
        }
    brier_modelo = float(brier_score_loss(y_test, prediccion_modelo))
    brier_referencia = float(brier_score_loss(y_test, prediccion_zona))
    brier_por_partido = {
        partido: {
            "pases": int(np.sum(ids_partido == partido)),
            "modelo": float(brier_score_loss(y_test[ids_partido == partido], prediccion_modelo[ids_partido == partido])),
            "referenciaPorZona": float(brier_score_loss(y_test[ids_partido == partido], prediccion_zona[ids_partido == partido])),
        }
        for partido in IDENTIFICADORES
    }
    diagnostico_peso = diagnostico_peso_por_partido(brier_por_partido)
    return {
        "titulo": "Piloto de transferencia del modelo de pases a eventos oficiales DFL",
        "versionProtocolo": "1.1",
        "hashProtocoloSHA256": huella_protocolo,
        "evaluacionPosteriorAlCierreDelProtocolo": True,
        "estado": "piloto exploratorio de transferencia entre temporada, competición y proveedor; solo siete partidos",
        "fuente": {
            "doi": DOI,
            "articulo": ARTICULO,
            "registro": REGISTRO,
            "autores": "Manuel Bassek, Robert Rein, Hendrik Weber y Daniel Memmert",
            "atribucion": "Datos oficiales de la DFL, publicados por Bassek et al. (2025), CC BY 4.0",
            "licenciaVerificadaViaFigshare": fuente["licencia"],
            "archivos": fuente["archivos"],
            "archivosNoDescargados": "vídeo y datos de posiciones/tracking",
        },
        "muestra": {
            "entrenamiento": {
                "competicion": "LaLiga",
                "temporada": "2017/18",
                "partidos": len(partidos_es),
                "pases": len(y_train),
                "tasaAcierto": tasa_global,
                "tasasPorZona": referencias,
            },
            "prueba": {
                "temporada": "2022/23",
                "partidos": len(IDENTIFICADORES),
                "pases": len(y_test),
                "tasaAcierto": float(y_test.mean()),
                "porPartido": datos_partidos,
                "exclusiones": exclusiones,
            },
        },
        "metodo": {
            "objetivo": "evento Play con subelemento Pass; Evaluation successfullyCompleted/successful=1, unsuccessful=0",
            "coordenadas": "X-Position/Y-Position normalizadas por PitchX/PitchY y rotadas para orientar a cada equipo hacia x=100",
            "variables": ["x inicial", "y inicial", "x²/100", "y²/100", "x·y/100"],
            "modelo": "Regresión logística con StandardScaler entrenado en LaLiga 2017/18; sin reajuste en DFL",
            "referenciaPrincipal": "Tasa de éxito de LaLiga por tres zonas de inicio del campo",
            "advertenciaEtiquetas": "La equivalencia de etiquetas entre proveedores es aproximada y puede producir diferencias de medición.",
        },
        "resultados": {
            "modelo": puntuacion(y_test, prediccion_modelo),
            "referenciaPorZona": puntuacion(y_test, prediccion_zona),
            "referenciaGlobal": puntuacion(y_test, prediccion_global),
            "diferenciaBrierModeloMenosReferencia": brier_modelo - brier_referencia,
            "reduccionRelativaBrierPorcentaje": ((brier_referencia - brier_modelo) / brier_referencia * 100) if brier_referencia else 0.0,
            "porZona": por_zona,
            "porDivision": por_division,
            "brierPorPartido": brier_por_partido,
            "calibracionModelo": diagnostico_calibracion(y_test, prediccion_modelo),
            "diagnosticoSensibilidadPesoPartido": diagnostico_peso,
        },
        "limites": [
            "Siete partidos no representan una temporada ni permiten separar de forma fiable temporada, competición y proveedor.",
            "Las etiquetas de pase de DFL y Wyscout son parecidas, pero no idénticas por definición o proceso de anotación.",
            "El resultado no demuestra utilidad para un club, causalidad ni valor de scouting.",
            "La validación entre ligas de 2017/18 sigue siendo una prueba distinta; este piloto añade una fuente posterior pequeña.",
        ],
        "nota": "La huella se fijó antes de calcular las predicciones. La inspección estructural inicial de los XML se documenta en la versión 1.1 del protocolo.",
    }


def main() -> None:
    """Procesa los archivos y guarda solo métricas agregadas y huellas."""
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--data-dir", type=Path, default=CARPETA / "datos", help="Carpeta local con los archivos Wyscout ya descargados o descargables.")
    parser.add_argument("--dfl-dir", type=Path, default=CARPETA / "datos-dfl", help="Carpeta local, excluida de Git, para XML DFL.")
    parser.add_argument("--salida", type=Path, default=RESULTADO, help="Ruta del JSON agregado de resultados.")
    argumentos = parser.parse_args()
    resultado = ejecutar(argumentos.data_dir, argumentos.dfl_dir)
    argumentos.salida.parent.mkdir(parents=True, exist_ok=True)
    argumentos.salida.write_text(json.dumps(resultado, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({
        "salida": str(argumentos.salida),
        "protocolo": resultado["hashProtocoloSHA256"],
        "pasesDFL": resultado["muestra"]["prueba"]["pases"],
        "brierModelo": resultado["resultados"]["modelo"]["brier"],
        "brierReferencia": resultado["resultados"]["referenciaPorZona"]["brier"],
    }, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
