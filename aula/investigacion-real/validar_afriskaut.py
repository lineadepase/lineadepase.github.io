"""Evalúa sin reajuste el modelo de pase en la muestra abierta de Afriskaut."""

from __future__ import annotations

import argparse
import csv
import hashlib
import json
import urllib.parse
import urllib.request
import zipfile
from collections import Counter
from pathlib import Path

import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import brier_score_loss
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

import analizar_pases as base
import validar_dfl


CARPETA = Path(__file__).resolve().parent
RESULTADO = CARPETA / "resultados-validacion-afriskaut.json"
PROTOCOLO = CARPETA / "protocolo-validacion-afriskaut.md"
PROTOCOLO_SHA256 = "8ea8609def1fa45c4e4f56704d4624a7efebbbd55233bf8cf4440df62364795d"
COMMIT = "c972c8cd0b4489b3917516036193f8ed4f4f8f01"
REPOSITORIO = "https://github.com/Afriskaut/dynasty-scouting-league-2024-open-data"
BASE_RAW = f"https://raw.githubusercontent.com/Afriskaut/dynasty-scouting-league-2024-open-data/{COMMIT}"
SEMILLA = 20261212
REPETICIONES = 5000
CAMPO_X = 497.0
CAMPO_Y = 328.0

ARCHIVOS = {
    "Datasets.zip": (8626562, "6a66d32ff3d85fd72f536795d70cb80a20efd42dabb3bdd74dc3f8a79178b6c5"),
    "summary.csv": (8080, "157c2a3fea6901318273565237f2fe7c347ae88167d5c299270caa57a84d5dbf"),
    "LICENSE": (11357, "c71d239df91726fc519c6eb72d318ec65820627232b2f796219e87dcf35d0ab4"),
    "README.md": (4380, "695cdde536bbefe141f41f70ed78285ec65100c6a5ab30e187fa36d8beb00b94"),
    "Afriskaut Event Map - 2024.pdf": (
        5432467,
        "e32dc39c956ca41502a33e1a15a61bcc1135abe4a1b867ca8e9c1139def41769",
    ),
    "Pitch Coordinates For Afriskaut Event Data.pdf": (
        79237,
        "172b91ab025f505a8d6d3194663562fbcad799a7f082c2633136955b2c418e60",
    ),
}


def sha256(archivo: Path) -> str:
    """Calcula la huella en bloques para no cargar el archivo entero en memoria."""
    huella = hashlib.sha256()
    with archivo.open("rb") as entrada:
        for bloque in iter(lambda: entrada.read(1024 * 1024), b""):
            huella.update(bloque)
    return huella.hexdigest()


def comprobar_protocolo() -> str:
    """Detiene el análisis si el documento de reglas ha cambiado."""
    # Normaliza los finales de línea para reproducir la misma huella en Windows y Unix.
    contenido = PROTOCOLO.read_text(encoding="utf-8").replace("\r\n", "\n")
    huella = hashlib.sha256(contenido.encode("utf-8")).hexdigest()
    if huella != PROTOCOLO_SHA256:
        raise RuntimeError("La huella del protocolo Afriskaut no coincide con la versión fijada.")
    return huella


def obtener_archivos(carpeta: Path) -> dict[str, Path]:
    """Descarga la revisión fijada y valida licencia, documentación y datos."""
    carpeta.mkdir(parents=True, exist_ok=True)
    rutas = {}
    for nombre, (bytes_esperados, huella_esperada) in ARCHIVOS.items():
        destino = carpeta / nombre
        if not destino.is_file() or destino.stat().st_size != bytes_esperados or sha256(destino) != huella_esperada:
            temporal = destino.with_suffix(destino.suffix + ".descarga")
            url = f"{BASE_RAW}/{urllib.parse.quote(nombre)}"
            urllib.request.urlretrieve(url, temporal)
            if temporal.stat().st_size != bytes_esperados or sha256(temporal) != huella_esperada:
                temporal.unlink(missing_ok=True)
                raise RuntimeError(f"El archivo {nombre} no coincide con el commit y la huella fijados.")
            temporal.replace(destino)
        rutas[nombre] = destino

    licencia = rutas["LICENSE"].read_text(encoding="utf-8")
    readme = rutas["README.md"].read_text(encoding="utf-8")
    if "Apache License" not in licencia or "Version 2.0" not in licencia or "Apache 2.0 License" not in readme:
        raise RuntimeError("La revisión fijada no confirma Apache 2.0 en su licencia y documentación.")
    return rutas


def leer_inventario(ruta: Path) -> list[dict[str, str]]:
    """Lee el inventario público de partidos sin conservar nombres de equipos o personas."""
    with ruta.open(encoding="utf-8-sig", newline="") as archivo:
        filas = list(csv.DictReader(archivo))
    if len(filas) != 136 or len({fila["match_id"] for fila in filas}) != 136:
        raise RuntimeError("El inventario fijado debe contener 136 identificadores de partido únicos.")
    return filas


def buscar_entrada(nombres: list[str], identificador: str, archivo: str) -> str:
    """Encuentra una entrada del archivo comprimido en cualquiera de sus dos rutas."""
    candidatos = [
        nombre for nombre in nombres
        if nombre.endswith(f"/{identificador}/{archivo}")
        and nombre.split("/")[-2] == identificador
    ]
    if len(candidatos) != 2:
        raise RuntimeError(f"El archivo debe tener dos copias del mismo {archivo} para cada partido.")
    return candidatos[0]


def obtener_equipo(metadatos: dict, identificador_evento: str) -> str | None:
    """Identifica local/visitante por su clave técnica, sin conservar sus nombres."""
    if identificador_evento == metadatos.get("home_team"):
        return "home"
    if identificador_evento == metadatos.get("away_team"):
        return "away"
    return None


def direccion_en_mitad(direccion_inicial: str, mitad: int) -> str:
    """Devuelve hacia dónde ataca el equipo según la convención del proveedor."""
    if direccion_inicial not in {"left", "right"} or mitad not in {1, 2}:
        raise ValueError("La orientación requiere un sentido inicial conocido y una mitad válida.")
    # Afriskaut define left como ataque de izquierda a derecha (véase
    # parse_direction en su afriskaut_utils.py). El equipo cambia de campo
    # después del descanso.
    ataca_derecha_primera_mitad = direccion_inicial == "left"
    ataca_derecha = ataca_derecha_primera_mitad if mitad == 1 else not ataca_derecha_primera_mitad
    return "right" if ataca_derecha else "left"


def auditar_orientacion_goles(comprimido: zipfile.ZipFile, filas: list[dict[str, str]]) -> dict:
    """Contrasta el sentido leído en el código fuente con la portería de los goles."""
    coinciden = total = 0
    sin_coordenada = 0
    for fila in filas:
        identificador = fila["match_id"]
        candidatas = [
            nombre for nombre in comprimido.namelist()
            if nombre.endswith(f"/{identificador}/match.json") and nombre.split("/")[-2] == identificador
        ]
        meta = json.loads(comprimido.read(candidatas[0]))
        if (meta.get("home_team_starting_direction"), meta.get("away_team_starting_direction")) not in (
            ("left", "right"), ("right", "left")
        ):
            continue
        ruta_eventos = buscar_entrada(comprimido.namelist(), identificador, "events.jsonl")
        with comprimido.open(ruta_eventos) as entrada:
            for linea in entrada:
                if not linea.strip():
                    continue
                evento = json.loads(linea)
                if evento.get("event_name") != "GOAL":
                    continue
                equipo = obtener_equipo(meta, str(evento.get("team_id", "")))
                try:
                    mitad = int(evento.get("event_half"))
                    x_final = float(evento.get("event_end_x"))
                    sentido = direccion_en_mitad(str(meta[f"{equipo}_team_starting_direction"]), mitad)
                except (TypeError, ValueError, KeyError):
                    sin_coordenada += 1
                    continue
                total += 1
                coincide = x_final > CAMPO_X / 2 if sentido == "right" else x_final < CAMPO_X / 2
                coinciden += int(coincide)
    proporcion = coinciden / total if total else 0.0
    if total < 100 or proporcion < 0.90:
        raise RuntimeError("La auditoría independiente de goles no confirma la orientación usada en el análisis.")
    return {
        "criterio": "el extremo del evento GOAL queda en la mitad de campo hacia la que ataca ese equipo",
        "eventosGolConOrientacionYCoordenada": total,
        "coincidencias": coinciden,
        "sinOrientacionOCoordenada": sin_coordenada,
        "proporcionCoincidente": proporcion,
        "umbralOperativo": 0.90,
        "lecturaFuente": "la función parse_direction del código del proveedor interpreta left como ataque de izquierda a derecha y right como ataque de derecha a izquierda",
        "limitacion": "control de coherencia de la orientación, no validación del modelo ni revisión independiente del proveedor",
    }


def convertir_pase(evento: dict, metadatos: dict) -> tuple[dict | None, str | None]:
    """Conserva únicamente los campos necesarios y devuelve un motivo de exclusión."""
    resultado = str(evento.get("event_outcome", "")).upper()
    if resultado not in {"SUCCESSFUL", "UNSUCCESSFUL"}:
        return None, "resultado_ambiguo"
    try:
        mitad = int(evento.get("event_half"))
        x = float(evento.get("event_start_x"))
        y = float(evento.get("event_start_y"))
    except (TypeError, ValueError):
        return None, "coordenada_o_mitad_invalida"
    if mitad not in {1, 2}:
        return None, "mitad_desconocida"
    if not (0 <= x <= CAMPO_X and 0 <= y <= CAMPO_Y):
        return None, "coordenada_fuera_del_campo"

    equipo = obtener_equipo(metadatos, str(evento.get("team_id", "")))
    if equipo is None:
        return None, "equipo_no_reconocido"
    sentido = direccion_en_mitad(str(metadatos[f"{equipo}_team_starting_direction"]), mitad)
    if sentido == "left":
        x, y = CAMPO_X - x, CAMPO_Y - y
    x_pct, y_pct = 100 * x / CAMPO_X, 100 * y / CAMPO_Y

    return {
        "x": x_pct,
        "y": y_pct,
        "objetivo": int(resultado == "SUCCESSFUL"),
    }, None


def bootstrap_por_partido(
    ids: np.ndarray, objetivo: np.ndarray, modelo: np.ndarray, referencia: np.ndarray
) -> dict:
    """Remuestrea partidos completos y conserva el peso de sus pases."""
    partidos = np.unique(ids)
    if len(partidos) < 2:
        raise ValueError("El bootstrap necesita al menos dos partidos.")
    delta_pase = (modelo - objetivo) ** 2 - (referencia - objetivo) ** 2
    suma_delta_por_partido = np.asarray([delta_pase[ids == partido].sum() for partido in partidos])
    numero_pases_por_partido = np.asarray([(ids == partido).sum() for partido in partidos])
    generador = np.random.default_rng(SEMILLA)
    muestras = generador.integers(0, len(partidos), size=(REPETICIONES, len(partidos)))
    numeradores = suma_delta_por_partido[muestras].sum(axis=1)
    denominadores = numero_pases_por_partido[muestras].sum(axis=1)
    diferencias = numeradores / denominadores
    return {
        "unidadRemuestreo": "partido completo",
        "partidos": int(len(partidos)),
        "remuestras": REPETICIONES,
        "semilla": SEMILLA,
        "intervalo95DiferenciaBrierPonderadaPorPases": [
            float(np.quantile(diferencias, 0.025)),
            float(np.quantile(diferencias, 0.975)),
        ],
        "nota": "Intervalo descriptivo para los partidos interpretables de esta publicación; no estima otras competiciones ni corrige la selección de fuente.",
    }


def diagnostico_calibracion(objetivo: np.ndarray, probabilidad: np.ndarray) -> dict:
    """Resume calibración en diez tramos sin mezclar resultados de otros pilotos."""
    media_predicha = float(probabilidad.mean())
    tasa_observada = float(objetivo.mean())
    return {
        "pases": int(len(objetivo)),
        "probabilidadMediaPredicha": media_predicha,
        "tasaObservada": tasa_observada,
        "diferenciaObservadaMenosPredichaPuntos": (tasa_observada - media_predicha) * 100,
        "tramosFijos": 10,
        "porTramo": base.fiabilidad(objetivo, probabilidad, tramos=10),
        "nota": "Lectura descriptiva posterior a la corrección de orientación; los pases están agrupados en partidos y no representan observaciones independientes. No es una estimación de calibración para otras competiciones.",
    }


def ejecutar(carpeta_datos: Path, carpeta_fuente: Path) -> dict:
    """Ajusta en LaLiga una vez y evalúa los partidos Afriskaut interpretables."""
    huella_protocolo = comprobar_protocolo()
    archivos = obtener_archivos(carpeta_fuente)
    eventos_es, partidos_es_path, _ = base.preparar_archivos(carpeta_datos)
    partidos_es, _ = base.preparar_partidos(partidos_es_path)
    entrenamiento = base.cargar_pases(
        eventos_es,
        {int(partido["wyId"]): partido for partido in partidos_es},
        {"ajuste": {int(partido["wyId"]) for partido in partidos_es}, "examen": set()},
    )
    X_train, y_train = entrenamiento["X_ajuste"], entrenamiento["y_ajuste"]
    modelo = make_pipeline(
        StandardScaler(),
        LogisticRegression(alpha=1.0, max_iter=500, random_state=base.SEMILLA),
    )
    modelo.fit(X_train, y_train)
    tasas_zona = validar_dfl.tasas_por_zona(X_train, y_train)
    tasa_global = float(y_train.mean())

    inventario = leer_inventario(archivos["summary.csv"])
    total_eventos = Counter()
    total_pases = Counter()
    pases_x_partido: list[tuple[str, list[dict]]] = []
    partidos_excluidos_orientacion = Counter()
    ids_archivo = set()

    with zipfile.ZipFile(archivos["Datasets.zip"]) as comprimido:
        nombres = comprimido.namelist()
        auditoria_orientacion = auditar_orientacion_goles(comprimido, inventario)
        for fila in inventario:
            identificador = fila["match_id"]
            rutas = {
                "eventos": buscar_entrada(nombres, identificador, "events.jsonl"),
                "partido": buscar_entrada(nombres, identificador, "match.json"),
            }
            ids_archivo.add(identificador)
            for tipo, ruta in rutas.items():
                # El archivo tiene dos copias anidadas. No se permite continuar
                # si la copia alternativa contiene otro contenido.
                copias = [n for n in nombres if n.endswith(f"/{identificador}/{ruta.split('/')[-1]}") and n.split("/")[-2] == identificador]
                if len(copias) != 2 or comprimido.read(copias[0]) != comprimido.read(copias[1]):
                    raise RuntimeError(f"Las copias de {tipo} no coinciden para un partido del inventario.")
            meta = json.loads(comprimido.read(rutas["partido"]))
            direcciones = (meta.get("home_team_starting_direction"), meta.get("away_team_starting_direction"))
            if direcciones not in (("left", "right"), ("right", "left")):
                partidos_excluidos_orientacion["orientacion_inicial_ausente_o_incoherente"] += 1
                continue

            eventos_partido = []
            total_en_archivo = 0
            descartes = Counter()
            with comprimido.open(rutas["eventos"]) as entrada:
                for linea in entrada:
                    if not linea.strip():
                        continue
                    evento = json.loads(linea)
                    total_en_archivo += 1
                    if evento.get("event_name") != "PASS":
                        continue
                    total_pases["evento_pase"] += 1
                    pase, motivo = convertir_pase(evento, meta)
                    if motivo:
                        descartes[motivo] += 1
                        continue
                    eventos_partido.append(pase)
            if total_en_archivo != int(fila["events_exported"]):
                raise RuntimeError("El recuento de eventos no coincide con el inventario de la revisión fijada.")
            total_eventos["partidos_revisados"] += 1
            for motivo, cantidad in descartes.items():
                total_pases[motivo] += cantidad
            if not eventos_partido:
                partidos_excluidos_orientacion["sin_pases_interpretables"] += 1
                continue
            pases_x_partido.append(("match-" + str(len(pases_x_partido) + 1), eventos_partido))

    if ids_archivo != {fila["match_id"] for fila in inventario}:
        raise RuntimeError("El inventario y los ficheros del archivo comprimido no coinciden.")

    X_test = np.asarray([
        base.variables_desde_origen(pase["x"], pase["y"])
        for _, pases in pases_x_partido for pase in pases
    ], dtype=np.float64)
    y_test = np.asarray([
        pase["objetivo"] for _, pases in pases_x_partido for pase in pases
    ], dtype=np.int8)
    ids_test = np.asarray([
        identificador for identificador, pases in pases_x_partido for _ in pases
    ], dtype=object)
    x_test = X_test[:, 0]
    zonas = np.where(x_test < 33.333, "defensiva", np.where(x_test < 66.667, "media", "ataque"))
    prediccion_modelo = modelo.predict_proba(X_test)[:, 1]
    prediccion_zona = np.asarray([tasas_zona[str(zona)] for zona in zonas], dtype=np.float64)
    prediccion_global = np.full(y_test.shape, tasa_global, dtype=np.float64)
    if len(pases_x_partido) < 20 or len(y_test) < 1000 or len(np.unique(y_test)) != 2:
        raise RuntimeError("La muestra interpretable no supera el mínimo operativo fijado en el protocolo.")

    brier_modelo = float(brier_score_loss(y_test, prediccion_modelo))
    brier_zona = float(brier_score_loss(y_test, prediccion_zona))
    por_zona = {}
    for nombre in ("defensiva", "media", "ataque"):
        mascara = zonas == nombre
        por_zona[nombre] = {
            "pases": int(mascara.sum()),
            "tasaObservada": float(y_test[mascara].mean()) if mascara.any() else None,
            "brierModelo": float(brier_score_loss(y_test[mascara], prediccion_modelo[mascara])) if mascara.any() else None,
            "brierReferencia": float(brier_score_loss(y_test[mascara], prediccion_zona[mascara])) if mascara.any() else None,
        }

    brier_partido = {}
    for identificador in np.unique(ids_test):
        mascara = ids_test == identificador
        brier_partido[str(identificador)] = {
            "pases": int(mascara.sum()),
            "modelo": float(brier_score_loss(y_test[mascara], prediccion_modelo[mascara])),
            "referenciaPorZona": float(brier_score_loss(y_test[mascara], prediccion_zona[mascara])),
        }
    wins_modelo = sum(fila["modelo"] < fila["referenciaPorZona"] for fila in brier_partido.values())
    bootstrap = bootstrap_por_partido(ids_test, y_test, prediccion_modelo, prediccion_zona)
    calibracion = diagnostico_calibracion(y_test, prediccion_modelo)

    return {
        "titulo": "Evaluación exploratoria del modelo de pases en eventos Afriskaut",
        "versionProtocolo": "1.1",
        "hashProtocoloSHA256": huella_protocolo,
        "protocoloCorregidoAntesDeRecalcular": True,
        "revisionCiega": False,
        "fuente": {
            "repositorio": REPOSITORIO,
            "commit": COMMIT,
            "licenciaDeclarada": "Apache License 2.0",
            "sha256": {nombre: huella for nombre, (_, huella) in ARCHIVOS.items()},
            "notaPrivacidad": "El archivo original incluye campos de participantes; el análisis los ignora y no conserva nombres, identificadores ni resultados individuales.",
        },
        "estado": "evaluación exploratoria revisada tras corregir una interpretación de orientación; no es una validación ciega",
        "auditoriaOrientacion": auditoria_orientacion,
        "muestra": {
            "entrenamiento": {
                "competicion": "LaLiga 2017/18",
                "partidos": len(partidos_es),
                "pases": int(len(y_train)),
                "tasaAcierto": tasa_global,
            },
            "inventario": 136,
            "partidosConOrientacionYDatosUtilizables": len(pases_x_partido),
            "partidosExcluidos": dict(partidos_excluidos_orientacion),
            "pases": {
                "eventosPassEnPartidosConOrientacion": int(total_pases["evento_pase"]),
                "incluidos": int(len(y_test)),
                "tasaObservada": float(y_test.mean()),
                "exclusiones": {clave: int(valor) for clave, valor in total_pases.items() if clave != "evento_pase"},
            },
        },
        "metodo": {
            "objetivo": "evento PASS con event_outcome SUCCESSFUL=1 o UNSUCCESSFUL=0; otras etiquetas se excluyen",
            "orientacion": "convención left=ataque hacia la derecha y right=ataque hacia la izquierda, según parse_direction del código Afriskaut; cambio de campo en segunda mitad; normalización 497×328 a 0–100. Coherencia comprobada con eventos GOAL, sin usar el rendimiento del modelo para decidir el sentido",
            "variables": ["x inicial", "y inicial", "x²/100", "y²/100", "x·y/100"],
            "modelo": "Regresión logística y StandardScaler ajustados exclusivamente en LaLiga 2017/18; sin reajuste en Afriskaut",
            "referenciaPrincipal": "Tasa de éxito Wyscout de LaLiga 2017/18 por tres zonas de inicio",
            "limitacionEtiquetas": "Afriskaut separa SUCCESSFUL/UNSUCCESSFUL de KEY_PASS/ASSIST; solo se usan las dos etiquetas de resultado explícitas.",
        },
        "resultados": {
            "modelo": validar_dfl.puntuacion(y_test, prediccion_modelo),
            "referenciaPorZona": validar_dfl.puntuacion(y_test, prediccion_zona),
            "referenciaGlobal": validar_dfl.puntuacion(y_test, prediccion_global),
            "diferenciaBrierModeloMenosReferencia": brier_modelo - brier_zona,
            "reduccionRelativaBrierPorcentaje": ((brier_zona - brier_modelo) / brier_zona * 100) if brier_zona else 0.0,
            "partidosConMenorBrierModelo": int(wins_modelo),
            "partidosConMenorBrierReferencia": int(len(brier_partido) - wins_modelo),
            "porZona": por_zona,
            "calibracionModelo": calibracion,
            "bootstrapPorPartido": bootstrap,
        },
        "limites": [
            "El torneo y su contexto no equivalen a una liga profesional de primera división.",
            "Cambian proveedor, competición y nivel/contexto; no se puede atribuir el efecto a un solo cambio.",
            "Se excluyen partidos sin orientación inicial completa y resultados de pase ambiguos.",
            "La primera puntuación usó por error una interpretación invertida de la dirección; se invalidó. La corrección y su auditoría se documentaron antes de recalcular, por lo que este resultado revisado es exploratorio y no ciego.",
            "No mide calidad individual, causalidad ni utilidad para decisiones de scouting.",
        ],
    }


def main() -> None:
    """Ejecuta el flujo y guarda exclusivamente un resumen agregado."""
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--data-dir", type=Path, default=CARPETA / "datos")
    parser.add_argument("--source-dir", type=Path, default=CARPETA / "datos-afriskaut")
    parser.add_argument("--salida", type=Path, default=RESULTADO)
    argumentos = parser.parse_args()
    resultado = ejecutar(argumentos.data_dir, argumentos.source_dir)
    argumentos.salida.parent.mkdir(parents=True, exist_ok=True)
    argumentos.salida.write_text(json.dumps(resultado, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({
        "salida": str(argumentos.salida),
        "partidos": resultado["muestra"]["partidosConOrientacionYDatosUtilizables"],
        "pases": resultado["muestra"]["pases"]["incluidos"],
        "brierModelo": resultado["resultados"]["modelo"]["brier"],
        "brierReferencia": resultado["resultados"]["referenciaPorZona"]["brier"],
    }, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
