"""Reproduce un examen exploratorio de pases con datos abiertos citados."""

from __future__ import annotations

import argparse
import csv
import hashlib
import json
import math
import shutil
import urllib.request
import zipfile
from pathlib import Path

import ijson
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import brier_score_loss, log_loss, roc_auc_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler


RAIZ = Path(__file__).resolve().parent
RESULTADO = RAIZ / "resultados-laliga-2017-2018.json"
ARCHIVOS = {
    "events": {
        "doi": "10.6084/m9.figshare.7770599.v1",
        "figshare_id": 7770599,
        "nombre": "events.zip",
        "bytes": 77323413,
        "sha256": "877e015b716ffdeea18f04418e3f24fed307ed03c37ff305cabe1f47c4822a45",
        "extraer": "events_Spain.json",
        "sha256_extraido": "b55fabec6624e469b9396100de915eaca334d4457de2c61a887a7a67de79a154",
    },
    "matches": {
        "doi": "10.6084/m9.figshare.7770422.v1",
        "figshare_id": 7770422,
        "nombre": "matches.zip",
        "bytes": 645097,
        "sha256": "c8f92bb7533e5c127e043cee764c991b5c25b4f5e70a65be931baae0b1765ce9",
        "extraer": "matches_Spain.json",
        "sha256_extraido": "9787475e64c496d44dc394f98def2610cc31809637fc10c13ec151b37b6118ce",
    },
    "tags": {
        "doi": "10.6084/m9.figshare.11743818.v1",
        "figshare_id": 11743818,
        "nombre": "tags2name.csv",
        "bytes": 1754,
        "sha256": "e0bc1bd8ff6ea5339586fdfc3e8e9b285a4a18f1ae2f5868ccc9ec9cecc8a922",
        "extraer": None,
    },
}
PORCENTAJE_ENTRENAMIENTO = 0.80
ETIQUETA_ACIERTO = 1801
ETIQUETA_FALLO = 1802
SEMILLA = 20261211


def sha256(archivo: Path) -> str:
    """Calcula la huella sin cargar el archivo entero en memoria."""
    huella = hashlib.sha256()
    with archivo.open("rb") as entrada:
        for bloque in iter(lambda: entrada.read(1024 * 1024), b""):
            huella.update(bloque)
    return huella.hexdigest()


def comprobar_licencia(doi: str) -> dict:
    """Exige que el registro del DOI declare CC BY 4.0 antes de descargar."""
    url = f"https://api.datacite.org/dois/{doi}"
    with urllib.request.urlopen(url, timeout=30) as respuesta:
        registro = json.load(respuesta)["data"]["attributes"]
    derechos = registro.get("rightsList") or []
    permiso = next(
        (item for item in derechos if item.get("rightsIdentifier", "").lower() == "cc-by-4.0"),
        None,
    )
    if permiso is None:
        raise RuntimeError(f"El DOI {doi} no declara CC BY 4.0 en DataCite; se detiene el análisis.")
    return permiso


def obtener_archivo(especificacion: dict, carpeta: Path) -> Path:
    """Descarga el archivo de la versión fijada y comprueba su tamaño y huella."""
    destino = carpeta / especificacion["nombre"]
    if destino.exists() and destino.stat().st_size == especificacion["bytes"]:
        if sha256(destino) == especificacion["sha256"]:
            return destino

    api = f"https://api.figshare.com/v2/articles/{especificacion['figshare_id']}"
    with urllib.request.urlopen(api, timeout=30) as respuesta:
        articulo = json.load(respuesta)
    if articulo.get("doi") != especificacion["doi"]:
        raise RuntimeError("Figshare devolvió una versión distinta a la citada en el protocolo.")
    archivo = next((f for f in articulo.get("files", []) if f.get("name") == especificacion["nombre"]), None)
    if not archivo or archivo.get("size") != especificacion["bytes"]:
        raise RuntimeError("El nombre o tamaño publicado del archivo no coincide con la versión revisada.")

    temporal = destino.with_suffix(destino.suffix + ".descarga")
    urllib.request.urlretrieve(archivo["download_url"], temporal)
    if temporal.stat().st_size != especificacion["bytes"] or sha256(temporal) != especificacion["sha256"]:
        temporal.unlink(missing_ok=True)
        raise RuntimeError(f"No coincide la huella SHA-256 del archivo {especificacion['nombre']}.")
    temporal.replace(destino)
    return destino


def preparar_archivos(carpeta: Path) -> tuple[Path, Path, Path]:
    """Valida los tres registros de licencia y deja solo copias locales."""
    carpeta.mkdir(parents=True, exist_ok=True)
    derechos = {clave: comprobar_licencia(valor["doi"]) for clave, valor in ARCHIVOS.items()}
    archivos = {clave: obtener_archivo(valor, carpeta) for clave, valor in ARCHIVOS.items()}

    for clave in ("events", "matches"):
        especificacion = ARCHIVOS[clave]
        ruta_json = carpeta / especificacion["extraer"]
        if not ruta_json.exists():
            with zipfile.ZipFile(archivos[clave]) as comprimido:
                miembro = especificacion["extraer"]
                if miembro not in comprimido.namelist():
                    raise RuntimeError(f"El archivo {miembro} no está dentro del ZIP descargado.")
                with comprimido.open(miembro) as origen, ruta_json.open("wb") as destino:
                    shutil.copyfileobj(origen, destino, length=1024 * 1024)
        if not ruta_json.is_file() or sha256(ruta_json) != especificacion["sha256_extraido"]:
            raise RuntimeError(f"La huella del archivo extraído {ruta_json.name} no coincide.")

    comprobar_diccionario_tags(archivos["tags"])

    (carpeta / "licencias-verificadas.json").write_text(
        json.dumps(derechos, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    return carpeta / "events_Spain.json", carpeta / "matches_Spain.json", archivos["tags"]


def comprobar_diccionario_tags(ruta: Path) -> None:
    """Confirma en el diccionario publicado los dos resultados del objetivo."""
    with ruta.open(encoding="utf-8-sig", newline="") as archivo:
        etiquetas = {fila["Tag"]: fila["Label"].strip().lower() for fila in csv.DictReader(archivo)}
    if etiquetas.get(str(ETIQUETA_ACIERTO)) != "accurate" or etiquetas.get(str(ETIQUETA_FALLO)) != "not accurate":
        raise RuntimeError("El diccionario no confirma las etiquetas de pase 1801 y 1802.")


def preparar_partidos(ruta: Path) -> tuple[list[dict], dict[int, dict]]:
    """Selecciona partidos jugados de Primera División española 2017/18."""
    partidos = json.loads(ruta.read_text(encoding="utf-8"))
    seleccion = [
        partido for partido in partidos
        if partido.get("status") == "Played"
        and partido.get("competitionId") == 795
        and partido.get("seasonId") == 181144
    ]
    ordenados = sorted(seleccion, key=lambda partido: (partido["dateutc"], int(partido["wyId"])))
    if len(ordenados) != 380:
        raise RuntimeError(f"Se esperaban 380 partidos jugados de LaLiga 2017/18; hay {len(ordenados)}.")
    return ordenados, separar_por_fecha(ordenados)


def separar_por_fecha(partidos: list[dict], proporcion: float = PORCENTAJE_ENTRENAMIENTO) -> dict:
    """Reserva los días más recientes y mantiene juntos los partidos de un día."""
    dias = sorted({partido["dateutc"][:10] for partido in partidos})
    if len(dias) < 2 or not 0 < proporcion < 1:
        raise ValueError("La separación necesita dos o más días y una proporción entre 0 y 1.")
    corte = dias[math.floor(len(dias) * proporcion)]
    ajuste = [partido for partido in partidos if partido["dateutc"][:10] < corte]
    examen = [partido for partido in partidos if partido["dateutc"][:10] >= corte]
    if not ajuste or not examen:
        raise ValueError("La separación temporal dejó un grupo vacío.")
    return {
        "corte": corte,
        "ajuste": {int(partido["wyId"]) for partido in ajuste},
        "examen": {int(partido["wyId"]) for partido in examen},
        "fechasUnicas": len(dias),
    }


def variables_desde_origen(x: float, y: float) -> list[float]:
    """Resume la ubicación inicial sin usar el destino posterior del pase."""
    return [x, y, x * x / 100, y * y / 100, x * y / 100]


def etiqueta_pase(tags: list[dict]) -> int | None:
    """Traduce las dos etiquetas documentadas; descarta casos ambiguos."""
    ids = {int(tag["id"]) for tag in tags if "id" in tag}
    tiene_acierto = ETIQUETA_ACIERTO in ids
    tiene_fallo = ETIQUETA_FALLO in ids
    if tiene_acierto == tiene_fallo:
        return None
    return int(tiene_acierto)


def cargar_pases(ruta: Path, partidos: dict[int, dict], division: dict) -> dict:
    """Lee eventos de forma incremental y etiqueta solo pases inequívocos."""
    X_ajuste, y_ajuste, X_examen, y_examen = [], [], [], []
    ids_examen, zonas_examen = [], []
    sin_etiqueta = etiquetas_conflictivas = posiciones_invalidas = 0
    ids_validos = division["ajuste"] | division["examen"]

    with ruta.open("rb") as fuente:
        for evento in ijson.items(fuente, "item", use_float=True):
            if evento.get("eventName") != "Pass":
                continue
            partido_id = int(evento.get("matchId", -1))
            if partido_id not in ids_validos:
                continue

            etiqueta = etiqueta_pase(evento.get("tags", []))
            ids_etiquetas = {int(tag["id"]) for tag in evento.get("tags", []) if "id" in tag}
            tiene_acierto = ETIQUETA_ACIERTO in ids_etiquetas
            tiene_fallo = ETIQUETA_FALLO in ids_etiquetas
            if tiene_acierto and tiene_fallo:
                etiquetas_conflictivas += 1
                continue
            if etiqueta is None:
                sin_etiqueta += 1
                continue

            posiciones = evento.get("positions") or []
            if not posiciones or "x" not in posiciones[0] or "y" not in posiciones[0]:
                posiciones_invalidas += 1
                continue
            x, y = float(posiciones[0]["x"]), float(posiciones[0]["y"])
            if not (0 <= x <= 100 and 0 <= y <= 100):
                posiciones_invalidas += 1
                continue

            variables = variables_desde_origen(x, y)
            if partido_id in division["ajuste"]:
                X_ajuste.append(variables)
                y_ajuste.append(etiqueta)
            else:
                X_examen.append(variables)
                y_examen.append(etiqueta)
                ids_examen.append(partido_id)
                zonas_examen.append("defensiva" if x < 33.333 else "media" if x < 66.667 else "ataque")

    return {
        "X_ajuste": np.asarray(X_ajuste, dtype=np.float64),
        "y_ajuste": np.asarray(y_ajuste, dtype=np.int8),
        "X_examen": np.asarray(X_examen, dtype=np.float64),
        "y_examen": np.asarray(y_examen, dtype=np.int8),
        "ids_examen": np.asarray(ids_examen, dtype=np.int64),
        "zonas_examen": np.asarray(zonas_examen, dtype=object),
        "sin_etiqueta": sin_etiqueta,
        "etiquetas_conflictivas": etiquetas_conflictivas,
        "posiciones_invalidas": posiciones_invalidas,
        "partidos": partidos,
    }


def metricas(objetivo: np.ndarray, probabilidad: np.ndarray) -> dict:
    """Devuelve medidas probabilísticas; no usa exactitud como cifra principal."""
    acotada = np.clip(probabilidad, 1e-12, 1 - 1e-12)
    return {
        "brier": float(brier_score_loss(objetivo, acotada)),
        "logLoss": float(log_loss(objetivo, acotada, labels=[0, 1])),
        "auc": float(roc_auc_score(objetivo, acotada)),
    }


def bootstrap_por_partido(
    ids: np.ndarray, objetivo: np.ndarray, modelo: np.ndarray, referencia: np.ndarray
) -> dict:
    """Intervalo bootstrap pareado por partido para la diferencia en Brier."""
    deltas = []
    for partido_id in np.unique(ids):
        mascara = ids == partido_id
        delta = np.mean((modelo[mascara] - objetivo[mascara]) ** 2) - np.mean(
            (referencia[mascara] - objetivo[mascara]) ** 2
        )
        deltas.append(float(delta))
    valores = np.asarray(deltas)
    generador = np.random.default_rng(SEMILLA)
    remuestras = generador.choice(valores, size=(5000, len(valores)), replace=True).mean(axis=1)
    return {
        "unidad": "partido",
        "partidos": len(valores),
        "diferenciaMediaBrierModeloMenosReferencia": float(valores.mean()),
        "intervalo95": [float(np.quantile(remuestras, 0.025)), float(np.quantile(remuestras, 0.975))],
        "remuestras": 5000,
        "semilla": SEMILLA,
        "nota": "Intervalo descriptivo por partidos del examen; no cubre otras temporadas ni la elección del modelo.",
    }


def fiabilidad(objetivo: np.ndarray, probabilidad: np.ndarray, tramos: int = 10) -> list[dict]:
    """Resume la calibración en diez intervalos de probabilidad fijados."""
    resultados = []
    limites = np.linspace(0, 1, tramos + 1)
    for indice in range(tramos):
        incluido = (probabilidad >= limites[indice]) & (
            probabilidad < limites[indice + 1] if indice < tramos - 1 else probabilidad <= limites[indice + 1]
        )
        if incluido.any():
            resultados.append({
                "desde": float(limites[indice]),
                "hasta": float(limites[indice + 1]),
                "casos": int(incluido.sum()),
                "probabilidadMedia": float(probabilidad[incluido].mean()),
                "aciertoObservado": float(objetivo[incluido].mean()),
            })
    return resultados


def ejecutar(carpeta: Path, descargar: bool = True) -> dict:
    """Descarga o usa los archivos ya verificados y genera el informe reproducible."""
    if descargar:
        eventos_path, partidos_path, _ = preparar_archivos(carpeta)
    else:
        eventos_path = carpeta / "events_Spain.json"
        partidos_path = carpeta / "matches_Spain.json"
        tags_path = carpeta / ARCHIVOS["tags"]["nombre"]
        if not eventos_path.is_file() or not partidos_path.is_file() or not tags_path.is_file():
            raise FileNotFoundError("Faltan los JSON españoles o el diccionario de etiquetas; omite --sin-descarga solo si ya existen.")
        for clave, ruta in (("events", carpeta / ARCHIVOS["events"]["nombre"]), ("matches", carpeta / ARCHIVOS["matches"]["nombre"]), ("tags", tags_path)):
            if not ruta.is_file() or sha256(ruta) != ARCHIVOS[clave]["sha256"]:
                raise RuntimeError(f"La huella del archivo local {ruta.name} no coincide con la fuente fijada.")
        for clave in ("events", "matches"):
            ruta_json = carpeta / ARCHIVOS[clave]["extraer"]
            if not ruta_json.is_file() or sha256(ruta_json) != ARCHIVOS[clave]["sha256_extraido"]:
                raise RuntimeError(f"La huella del JSON extraído {ruta_json.name} no coincide con el ZIP de la fuente.")
        comprobar_diccionario_tags(tags_path)

    partidos, division = preparar_partidos(partidos_path)
    datos = cargar_pases(eventos_path, {int(p["wyId"]): p for p in partidos}, division)
    X_train, y_train = datos["X_ajuste"], datos["y_ajuste"]
    X_test, y_test = datos["X_examen"], datos["y_examen"]
    if len(y_train) < 1000 or len(y_test) < 1000 or len(np.unique(y_test)) != 2:
        raise RuntimeError("No hay suficientes pases etiquetados o variación de resultado para evaluar.")

    modelo = make_pipeline(
        StandardScaler(),
        # alpha expresa la intensidad de penalización en scikit-learn actual.
        LogisticRegression(alpha=1.0, max_iter=500, random_state=SEMILLA),
    )
    modelo.fit(X_train, y_train)
    probabilidad_modelo = modelo.predict_proba(X_test)[:, 1]
    tasa_base = float(y_train.mean())
    probabilidad_base = np.full(y_test.shape, tasa_base, dtype=np.float64)

    por_zona = {}
    for zona in ("defensiva", "media", "ataque"):
        mascara = datos["zonas_examen"] == zona
        por_zona[zona] = {
            "pases": int(mascara.sum()),
            "tasaAcierto": float(y_test[mascara].mean()) if mascara.any() else None,
            "brierModelo": float(brier_score_loss(y_test[mascara], probabilidad_modelo[mascara])) if mascara.any() else None,
            "brierReferencia": float(brier_score_loss(y_test[mascara], probabilidad_base[mascara])) if mascara.any() else None,
        }

    fecha_ajuste = sorted(p["dateutc"] for p in partidos if int(p["wyId"]) in division["ajuste"])
    fecha_examen = sorted(p["dateutc"] for p in partidos if int(p["wyId"]) in division["examen"])
    resultados = {
        "titulo": "Probabilidad de completar un pase según su punto de inicio",
        "estado": "análisis exploratorio con eventos abiertos; no es una herramienta de scouting validada",
        "fuente": {
            "autores": "Luca Pappalardo y Emanuele Massucco",
            "titulo": "A public data set of spatio-temporal match events in soccer competitions",
            "publicacion": "Scientific Data 6, 236 (2019)",
            "doiEventos": ARCHIVOS["events"]["doi"],
            "doiPartidos": ARCHIVOS["matches"]["doi"],
            "doiDiccionarioEtiquetas": ARCHIVOS["tags"]["doi"],
            "proveedorAtribuidoPorAutores": "Wyscout",
            "licencia": "CC BY 4.0; comprobada por DOI en DataCite antes de descargar",
            "licenciaURL": "https://creativecommons.org/licenses/by/4.0/legalcode",
            "atribucion": "Pappalardo, L. & Massucco, E. (2019). A public data set of spatio-temporal match events in soccer competitions. Scientific Data 6, 236. https://doi.org/10.1038/s41597-019-0247-7. Datos de eventos recopilados por Wyscout.",
            "huellasSHA256": {clave: valor["sha256"] for clave, valor in ARCHIVOS.items()},
        },
        "pregunta": "¿Aporta una regresión logística información probabilística sobre el éxito del pase frente a predecir siempre la tasa de acierto del grupo de ajuste, usando solo la ubicación inicial?",
        "muestra": {
            "competicion": "LaLiga (Primera División española)",
            "temporada": "2017/18",
            "idCompeticionFuente": 795,
            "idTemporadaFuente": 181144,
            "partidosJugados": len(partidos),
            "pasesEtiquetados": len(y_train) + len(y_test),
            "pasesAjuste": len(y_train),
            "pasesExamen": len(y_test),
            "partidosAjuste": len(division["ajuste"]),
            "partidosExamen": len(division["examen"]),
            "primeraFechaAjuste": fecha_ajuste[0],
            "ultimaFechaAjuste": fecha_ajuste[-1],
            "primeraFechaExamen": fecha_examen[0],
            "ultimaFechaExamen": fecha_examen[-1],
            "fechaCorte": division["corte"],
            "tasaAciertoAjuste": tasa_base,
            "tasaAciertoExamen": float(y_test.mean()),
            "sinEtiqueta": datos["sin_etiqueta"],
            "etiquetasConflictivas": datos["etiquetas_conflictivas"],
            "posicionesInvalidas": datos["posiciones_invalidas"],
        },
        "metodo": {
            "objetivo": "evento de pase con etiqueta 1801 (accurate) frente a 1802 (not accurate)",
            "variables": ["x inicial", "y inicial", "x²", "y²", "x·y"],
            "coordenadas": "porcentajes 0–100 desde la perspectiva del equipo atacante; solo se usa el primer punto del evento",
            "motivoSinDestino": "el destino anotado ocurre después del inicio y podría filtrar información del resultado del pase",
            "modelo": "regresión logística con variables espaciales polinómicas de segundo grado y estandarización ajustada solo en entrenamiento",
            "referencia": "tasa de acierto media de los pases de entrenamiento, constante para cada pase del examen",
            "separacion": "cronológica por día de partido; todos los eventos de un partido permanecen en el mismo grupo; los últimos días forman el examen",
            "metricas": "Brier y log loss: menor es mejor. AUC: 0,5 equivale a ordenar al azar; 1,0, a separar perfectamente.",
            "incertidumbre": "bootstrap pareado de 5.000 remuestras de partidos del examen, semilla fijada; resume la diferencia media de Brier por partido",
            "versionScikitLearn": __import__("sklearn").__version__,
        },
        "resultados": {
            "modelo": metricas(y_test, probabilidad_modelo),
            "referencia": metricas(y_test, probabilidad_base),
            "mejoraRelativaBrierPct": float((brier_score_loss(y_test, probabilidad_base) - brier_score_loss(y_test, probabilidad_modelo)) / brier_score_loss(y_test, probabilidad_base) * 100),
            "diferenciaBrierBootstrapPorPartido": bootstrap_por_partido(
                datos["ids_examen"], y_test, probabilidad_modelo, probabilidad_base
            ),
            "porZonaDeInicio": por_zona,
            "fiabilidad": fiabilidad(y_test, probabilidad_modelo),
        },
        "conclusion": "",
        "limites": [
            "Análisis exploratorio; la pregunta y la especificación no se registraron antes de explorar estos datos.",
            "Los resultados del grupo de examen se revisaron durante el desarrollo; no es una validación confirmatoria con un conjunto que los analistas nunca hayan visto.",
            "Un único torneo y una temporada; el examen cubre partidos posteriores de la misma competición, no una temporada futura ni otras ligas.",
            "La etiqueta describe el registro de eventos y su convención de proveedor; no es una definición universal de pase completado.",
            "La ubicación inicial es una señal limitada. No incluye presión, compañeros, rivales, intención del pase ni estado táctico.",
            "El intervalo por partido no captura la incertidumbre de elegir otro modelo, otro corte temporal o una temporada distinta.",
            "Un resultado predictivo no demuestra causalidad, utilidad para un club ni mejora de decisiones de scouting.",
            "No se publican nombres, rankings ni estimaciones individuales de futbolistas.",
            "La licencia de estos archivos no cubre marcas, escudos, imágenes u otros recursos de terceros.",
        ],
    }
    delta = resultados["resultados"]["diferenciaBrierBootstrapPorPartido"]
    if resultados["resultados"]["modelo"]["brier"] < resultados["resultados"]["referencia"]["brier"]:
        resultados["conclusion"] = (
            f"En los {len(division['examen'])} partidos posteriores de esta temporada, el modelo redujo el Brier "
            f"del examen en {resultados['resultados']['mejoraRelativaBrierPct']:.1f}% frente a la tasa constante. "
            f"El AUC fue {resultados['resultados']['modelo']['auc']:.3f}. La diferencia media de Brier por partido "
            f"fue {delta['diferenciaMediaBrierModeloMenosReferencia']:.4f} (intervalo bootstrap del 95%: "
            f"{delta['intervalo95'][0]:.4f} a {delta['intervalo95'][1]:.4f}). Es un resultado exploratorio de LaLiga 2017/18; el grupo de examen se revisó durante el desarrollo, no valida otras temporadas ni respalda recomendaciones de scouting."
        )
    else:
        resultados["conclusion"] = (
            "En este examen temporal el modelo no redujo el Brier frente a la referencia constante. "
            "Con esta señal espacial sencilla no se observa una mejora predictiva en la muestra reservada."
        )
    return resultados


def main() -> None:
    """Expone una ejecución local y guarda solo resultados agregados."""
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--data-dir", type=Path, default=RAIZ / "datos", help="carpeta local no versionada para los archivos fuente")
    parser.add_argument("--sin-descarga", action="store_true", help="usa archivos españoles ya extraídos en la carpeta local")
    parser.add_argument("--salida", type=Path, default=RESULTADO, help="ruta JSON para el informe agregado")
    argumentos = parser.parse_args()
    informe = ejecutar(argumentos.data_dir, descargar=not argumentos.sin_descarga)
    argumentos.salida.parent.mkdir(parents=True, exist_ok=True)
    argumentos.salida.write_text(json.dumps(informe, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({"salida": str(argumentos.salida), "pregunta": informe["pregunta"], "muestra": informe["muestra"], "resultados": informe["resultados"], "conclusion": informe["conclusion"]}, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
