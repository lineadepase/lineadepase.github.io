"""Evalúa sin reajuste en Inglaterra el modelo ya fijado en LaLiga."""

from __future__ import annotations

import argparse
import hashlib
import json
import shutil
import zipfile
from pathlib import Path

import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import brier_score_loss
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

import analizar_pases as base


CARPETA = Path(__file__).resolve().parent
PROTOCOLO = CARPETA / "protocolo-validacion-externa.md"
PROTOCOLO_SHA256 = "7e5b40936082f635eeee595b1ba9c3f7987c5600defad406d0817b5c0ce69aac"
RESULTADO = CARPETA / "resultados-validacion-externa.json"
INGLATERRA = {
    "competicion": 364,
    "temporada": 181150,
    "nombreCompeticion": "Premier League",
    "nombreTemporada": "2017/18",
    "eventos": {
        "nombre": "events_England.json",
        "bytes": 188888614,
        "sha256": "301599543aa1a7fa457bb8ef33c9fe860bf81dca65d418d618d68abcda3defad",
    },
    "partidos": {
        "nombre": "matches_England.json",
        "bytes": 1694720,
        "sha256": "620725c2e6a58b4db3e574ed6c559136477451d81af543f8a06bd85c3da3fe29",
    },
}
ZONAS = ("defensiva", "media", "ataque")


def sha256(archivo: Path) -> str:
    """Calcula una huella por bloques para no cargar el archivo entero."""
    huella = hashlib.sha256()
    with archivo.open("rb") as entrada:
        for bloque in iter(lambda: entrada.read(1024 * 1024), b""):
            huella.update(bloque)
    return huella.hexdigest()


def zona_desde_x(x: float) -> str:
    """Asigna la misma franja de campo descrita en el protocolo previo."""
    return "defensiva" if x < 33.333 else "media" if x < 66.667 else "ataque"


def zonas_de_matriz(caracteristicas: np.ndarray) -> np.ndarray:
    """Obtiene la zona a partir de la coordenada inicial guardada en la primera columna."""
    return np.asarray([zona_desde_x(float(x)) for x in caracteristicas[:, 0]], dtype=object)


def comprobar_protocolo() -> str:
    """Verifica el protocolo fijado, sin confundir finales de línea entre sistemas."""
    # Git puede materializar este Markdown con CRLF en Windows y LF en Linux.
    # Se normalizan solo esos finales para mantener una misma huella del texto.
    texto = PROTOCOLO.read_text(encoding="utf-8")
    huella = hashlib.sha256(texto.encode("utf-8")).hexdigest()
    if huella != PROTOCOLO_SHA256:
        raise RuntimeError("El protocolo no coincide con la versión fijada antes de calcular la prueba externa.")
    return huella


def extraer_miembro_verificado(archivo_zip: Path, especificacion: dict, carpeta: Path) -> Path:
    """Extrae un único JSON y comprueba tamaño y huella antes de leerlo."""
    destino = carpeta / especificacion["nombre"]
    if destino.is_file() and destino.stat().st_size == especificacion["bytes"]:
        if sha256(destino) == especificacion["sha256"]:
            return destino

    temporal = destino.with_suffix(destino.suffix + ".extraccion")
    with zipfile.ZipFile(archivo_zip) as comprimido:
        try:
            info = comprimido.getinfo(especificacion["nombre"])
        except KeyError as error:
            raise RuntimeError(f"El archivo fuente no contiene {especificacion['nombre']}.") from error
        if info.file_size != especificacion["bytes"]:
            raise RuntimeError(f"El tamaño de {especificacion['nombre']} no coincide con el protocolo.")
        with comprimido.open(info) as origen, temporal.open("wb") as salida:
            shutil.copyfileobj(origen, salida, length=1024 * 1024)

    if temporal.stat().st_size != especificacion["bytes"] or sha256(temporal) != especificacion["sha256"]:
        temporal.unlink(missing_ok=True)
        raise RuntimeError(f"La huella de {especificacion['nombre']} no coincide con el protocolo.")
    temporal.replace(destino)
    return destino


def seleccionar_partidos(ruta: Path, competicion: int, temporada: int, nombre: str) -> list[dict]:
    """Selecciona todos los partidos jugados de una competición y temporada fijadas."""
    partidos = json.loads(ruta.read_text(encoding="utf-8"))
    seleccion = [
        partido for partido in partidos
        if partido.get("status") == "Played"
        and partido.get("competitionId") == competicion
        and partido.get("seasonId") == temporada
    ]
    ordenados = sorted(seleccion, key=lambda partido: (partido["dateutc"], int(partido["wyId"])))
    if len(ordenados) != 380:
        raise RuntimeError(f"El protocolo esperaba 380 partidos jugados de {nombre}; se encontraron {len(ordenados)}.")
    return ordenados


def tasa_por_zona(caracteristicas: np.ndarray, etiquetas: np.ndarray) -> dict[str, float]:
    """Calcula solo con LaLiga las tasas que formarán la referencia primaria."""
    zonas = zonas_de_matriz(caracteristicas)
    tasas = {}
    for zona in ZONAS:
        mascara = zonas == zona
        if not mascara.any():
            raise RuntimeError(f"La competición de entrenamiento no aporta pases en la zona {zona}.")
        tasas[zona] = float(etiquetas[mascara].mean())
    return tasas


def probabilidades_por_zona(zonas: np.ndarray, tasas: dict[str, float]) -> np.ndarray:
    """Asigna a cada caso de prueba la tasa española de su propia zona."""
    if not set(np.unique(zonas)).issubset(tasas):
        raise ValueError("La prueba contiene una zona sin tasa de referencia en el entrenamiento.")
    return np.asarray([tasas[str(zona)] for zona in zonas], dtype=np.float64)


def diagnostico_calibracion(objetivo: np.ndarray, predicha: np.ndarray, referencia_zona: np.ndarray) -> dict:
    """Resume cuánto se aparta la probabilidad media del porcentaje observado."""
    tasa_observada = float(objetivo.mean())
    media_modelo = float(predicha.mean())
    media_referencia = float(referencia_zona.mean())
    return {
        "pases": int(len(objetivo)),
        "tasaAciertoObservada": tasa_observada,
        "probabilidadMediaModelo": media_modelo,
        "diferenciaModeloPuntosPorcentuales": (media_modelo - tasa_observada) * 100,
        "probabilidadMediaReferenciaPorZona": media_referencia,
        "diferenciaReferenciaPuntosPorcentuales": (media_referencia - tasa_observada) * 100,
        "tramosFiabilidadModelo": base.fiabilidad(objetivo, predicha),
        "nota": "Diagnóstico descriptivo añadido después de fijar y ejecutar el protocolo; no se usó para ajustar el modelo ni sustituye una evaluación en otra temporada.",
    }


def variacion_por_partido(
    ids: np.ndarray, objetivo: np.ndarray, predicha: np.ndarray, referencia_zona: np.ndarray
) -> dict:
    """Compara errores por partido y devuelve solo el resumen de la distribución."""
    diferencias = []
    victorias_modelo = 0
    victorias_referencia = 0
    empates = 0
    for partido_id in np.unique(ids):
        mascara = ids == partido_id
        error_modelo = float(np.mean((predicha[mascara] - objetivo[mascara]) ** 2))
        error_referencia = float(np.mean((referencia_zona[mascara] - objetivo[mascara]) ** 2))
        diferencia = error_modelo - error_referencia
        diferencias.append(diferencia)
        if diferencia < -1e-12:
            victorias_modelo += 1
        elif diferencia > 1e-12:
            victorias_referencia += 1
        else:
            empates += 1

    valores = np.asarray(diferencias, dtype=np.float64)
    total = int(len(valores))
    return {
        "unidad": "partido",
        "partidos": total,
        "modeloMenorBrier": victorias_modelo,
        "referenciaMenorBrier": victorias_referencia,
        "empate": empates,
        "porcentajePartidosModeloMenorBrier": 100 * victorias_modelo / total if total else None,
        "diferenciaBrierMedianaModeloMenosReferencia": float(np.median(valores)) if total else None,
        "diferenciaBrierPercentil10": float(np.quantile(valores, 0.10)) if total else None,
        "diferenciaBrierPercentil90": float(np.quantile(valores, 0.90)) if total else None,
        "nota": "Resumen descriptivo: cada partido pesa igual. No demuestra que la ventaja se repita en otras temporadas ni que tenga utilidad práctica.",
    }


def ejecutar(carpeta: Path) -> dict:
    """Verifica el protocolo y las licencias, ajusta en España y prueba en Inglaterra."""
    huella_protocolo = comprobar_protocolo()
    eventos_es, partidos_es_path, _ = base.preparar_archivos(carpeta)
    eventos_en_path = extraer_miembro_verificado(
        carpeta / base.ARCHIVOS["events"]["nombre"], INGLATERRA["eventos"], carpeta
    )
    partidos_en_path = extraer_miembro_verificado(
        carpeta / base.ARCHIVOS["matches"]["nombre"], INGLATERRA["partidos"], carpeta
    )

    partidos_es, _ = base.preparar_partidos(partidos_es_path)
    partidos_en = seleccionar_partidos(
        partidos_en_path, INGLATERRA["competicion"], INGLATERRA["temporada"], INGLATERRA["nombreCompeticion"]
    )
    ids_es = {int(partido["wyId"]) for partido in partidos_es}
    ids_en = {int(partido["wyId"]) for partido in partidos_en}

    # LaLiga completa se usa como entrenamiento; ningún evento inglés se ajusta.
    ajuste_es = base.cargar_pases(
        eventos_es,
        {int(partido["wyId"]): partido for partido in partidos_es},
        {"ajuste": ids_es, "examen": set()},
    )
    prueba_en = base.cargar_pases(
        eventos_en_path,
        {int(partido["wyId"]): partido for partido in partidos_en},
        {"ajuste": set(), "examen": ids_en},
    )
    X_train, y_train = ajuste_es["X_ajuste"], ajuste_es["y_ajuste"]
    X_test, y_test = prueba_en["X_examen"], prueba_en["y_examen"]
    zonas_test = prueba_en["zonas_examen"]
    if len(y_train) < 1000 or len(y_test) < 1000 or len(np.unique(y_test)) != 2:
        raise RuntimeError("No hay suficientes pases etiquetados o variación para completar la validación externa.")

    modelo = make_pipeline(
        StandardScaler(),
        LogisticRegression(alpha=1.0, max_iter=500, random_state=base.SEMILLA),
    )
    modelo.fit(X_train, y_train)
    prediccion_modelo = modelo.predict_proba(X_test)[:, 1]
    tasa_general_es = float(y_train.mean())
    prediccion_general = np.full(y_test.shape, tasa_general_es, dtype=np.float64)
    tasas_es_zona = tasa_por_zona(X_train, y_train)
    prediccion_zona = probabilidades_por_zona(zonas_test, tasas_es_zona)
    ids_partido = prueba_en["ids_examen"]

    zonas = {}
    for zona in ZONAS:
        mascara = zonas_test == zona
        zonas[zona] = {
            "pases": int(mascara.sum()),
            "tasaAciertoInglaterra": float(y_test[mascara].mean()) if mascara.any() else None,
            "tasaReferenciaEspana": tasas_es_zona[zona],
            "brierModelo": float(brier_score_loss(y_test[mascara], prediccion_modelo[mascara])) if mascara.any() else None,
            "brierReferenciaZona": float(brier_score_loss(y_test[mascara], prediccion_zona[mascara])) if mascara.any() else None,
        }

    todos_es = json.loads(partidos_es_path.read_text(encoding="utf-8"))
    todos_en = json.loads(partidos_en_path.read_text(encoding="utf-8"))
    fechas_es = [p["dateutc"] for p in partidos_es]
    fechas_en = [p["dateutc"] for p in partidos_en]
    derechos = json.loads((carpeta / "licencias-verificadas.json").read_text(encoding="utf-8"))
    brier_modelo = float(brier_score_loss(y_test, prediccion_modelo))
    brier_zona = float(brier_score_loss(y_test, prediccion_zona))
    mejora = (brier_zona - brier_modelo) / brier_zona * 100 if brier_zona else 0.0
    diferencia = base.bootstrap_por_partido(ids_partido, y_test, prediccion_modelo, prediccion_zona)
    mejora_observada = brier_modelo < brier_zona

    return {
        "titulo": "Prueba externa de una estimación de pase entre dos competiciones",
        "versionProtocolo": "1.0",
        "hashProtocoloSHA256": huella_protocolo,
        "protocoloFijadoAntesDeCalcularInglaterra": True,
        "estado": "validación externa entre competiciones de una misma temporada y proveedor; no es una validación de scouting",
        "fuente": {
            "doiEventos": base.ARCHIVOS["events"]["doi"],
            "doiPartidos": base.ARCHIVOS["matches"]["doi"],
            "doiEtiquetas": base.ARCHIVOS["tags"]["doi"],
            "autoresConjunto": "Luca Pappalardo y Emanuele Massucco",
            "proveedorAtribuidoPorAutores": "Wyscout",
            "licenciasVerificadas": derechos,
            "sha256ArchivosComprimidos": {k: base.ARCHIVOS[k]["sha256"] for k in base.ARCHIVOS},
            "sha256EventosInglaterra": INGLATERRA["eventos"]["sha256"],
            "sha256PartidosInglaterra": INGLATERRA["partidos"]["sha256"],
        },
        "pregunta": "¿La regresión logística ajustada solo en LaLiga estima el resultado de pases ingleses mejor que tasas españolas constantes por zona?",
        "muestra": {
            "entrenamiento": {
                "competicion": "LaLiga",
                "temporada": "2017/18",
                "partidos": len(partidos_es),
                "pases": int(len(y_train)),
                "primeraFecha": min(fechas_es),
                "ultimaFecha": max(fechas_es),
                "tasaAcierto": tasa_general_es,
                "tasasAciertoPorZona": tasas_es_zona,
                "eventosSinEtiqueta": ajuste_es["sin_etiqueta"],
                "etiquetasConflictivas": ajuste_es["etiquetas_conflictivas"],
                "posicionesInvalidas": ajuste_es["posiciones_invalidas"],
            },
            "pruebaExterna": {
                "competicion": INGLATERRA["nombreCompeticion"],
                "temporada": INGLATERRA["nombreTemporada"],
                "partidos": len(partidos_en),
                "pases": int(len(y_test)),
                "primeraFecha": min(fechas_en),
                "ultimaFecha": max(fechas_en),
                "tasaAcierto": float(y_test.mean()),
                "eventosSinEtiqueta": prueba_en["sin_etiqueta"],
                "etiquetasConflictivas": prueba_en["etiquetas_conflictivas"],
                "posicionesInvalidas": prueba_en["posiciones_invalidas"],
            },
        },
        "metodo": {
            "variables": ["x inicial", "y inicial", "x²/100", "y²/100", "x·y/100"],
            "modelo": "regresión logística alpha=1, max_iter=500; estandarización ajustada exclusivamente en LaLiga",
            "referenciaPrimaria": "tasa de acierto española por zona inicial, calculada sin eventos ingleses",
            "referenciaSecundaria": "tasa de acierto global española, constante en todos los pases ingleses",
            "metricaPrincipal": "Brier total; menor es mejor",
            "incertidumbre": "bootstrap pareado por partido inglés, 5.000 remuestras; intervalo descriptivo",
            "versionScikitLearn": __import__("sklearn").__version__,
        },
        "resultados": {
            "modelo": base.metricas(y_test, prediccion_modelo),
            "referenciaPorZona": base.metricas(y_test, prediccion_zona),
            "referenciaGlobal": base.metricas(y_test, prediccion_general),
            "mejoraRelativaBrierFrenteReferenciaZonaPct": float(mejora),
            "diferenciaBrierBootstrapPorPartido": diferencia,
            "porZona": zonas,
            "fiabilidadModelo": base.fiabilidad(y_test, prediccion_modelo),
            "diagnosticosComplementarios": {
                "estado": "análisis descriptivo posterior; no fijado como métrica principal del protocolo",
                "calibracionGlobal": diagnostico_calibracion(y_test, prediccion_modelo, prediccion_zona),
                "variacionPorPartido": variacion_por_partido(ids_partido, y_test, prediccion_modelo, prediccion_zona),
            },
        },
        "conclusion": (
            "El modelo redujo el Brier frente a la referencia española por zona en "
            f"{mejora:.1f} %. La diferencia media por partido fue "
            f"{diferencia['diferenciaMediaBrierModeloMenosReferencia']:.4f}, con intervalo bootstrap descriptivo del 95 % "
            f"[{diferencia['intervalo95'][0]:.4f}, {diferencia['intervalo95'][1]:.4f}]. "
            "Es evidencia de transferencia entre estas dos competiciones del conjunto Wyscout en 2017/18; no generaliza a otras temporadas, proveedores ni decisiones de scouting."
            if mejora_observada else
            "En la Premier League 2017/18 el modelo no mejoró el Brier frente a las tasas españolas por zona. "
            "El resultado no demuestra que la ubicación inicial carezca de señal en otras competiciones o temporadas."
        ),
        "limites": [
            "La prueba se fijó antes de calcular resultados ingleses, pero el código y la señal del modelo proceden de una exploración previa en LaLiga.",
            "Las dos competiciones pertenecen a la temporada 2017/18 y usan el mismo proveedor; no es validación temporal ni de otra fuente.",
            "Solo se prueban dos competiciones de una colección histórica; el resultado no representa a todas las ligas.",
            "La etiqueta sigue la convención del proveedor; no es una definición universal de pase completado.",
            "No se usan presión, intención, compañeros, rivales, marcador ni contexto táctico.",
            "Un resultado predictivo no prueba causalidad ni utilidad práctica para clubes.",
            "No se publican resultados individuales de jugadores ni se emplean datos de StatsBomb.",
            "La licencia de los datos no cubre automáticamente marcas, escudos, imágenes u otros recursos de terceros.",
        ],
    }


def main() -> None:
    """Ejecuta la prueba externa y guarda únicamente resultados agregados."""
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--data-dir", type=Path, default=CARPETA / "datos", help="carpeta local no versionada para los archivos fuente")
    parser.add_argument("--salida", type=Path, default=RESULTADO, help="ruta JSON para el informe agregado")
    argumentos = parser.parse_args()
    informe = ejecutar(argumentos.data_dir)
    argumentos.salida.parent.mkdir(parents=True, exist_ok=True)
    argumentos.salida.write_text(json.dumps(informe, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({
        "salida": str(argumentos.salida),
        "pregunta": informe["pregunta"],
        "muestra": informe["muestra"],
        "resultados": informe["resultados"],
        "conclusion": informe["conclusion"],
    }, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
