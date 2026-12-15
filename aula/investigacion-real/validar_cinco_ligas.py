"""Evalúa la transferencia de pases entre cinco ligas con el protocolo fijado."""

from __future__ import annotations

import argparse
import hashlib
import json
import platform
import zipfile
from pathlib import Path

import ijson
import numpy as np
import sklearn
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from threadpoolctl import threadpool_limits

import analizar_pases as base
from validar_competicion import tasa_por_zona, probabilidades_por_zona, zonas_de_matriz


CARPETA = Path(__file__).resolve().parent
PROTOCOLO = CARPETA / "protocolo-transferencia-cinco-ligas.md"
HUELLA_PROTOCOLO = "ddb73bc5e3d9e3804d68ccaaabfb7cb62bce52fbe693d63972304222f2210432"
LIGAS = (("LaLiga", "Spain", 795, 181144, 380), ("Premier League", "England", 364, 181150, 380),
         ("Serie A", "Italy", 524, 181248, 380), ("Bundesliga", "Germany", 426, 181137, 306),
         ("Ligue 1", "France", 412, 181189, 380))
SEMILLA = 20261213


def cargar_liga(archivo: Path, liga: tuple) -> dict:
    """Lee una liga desde los ZIP verificados y conserva solo variables necesarias."""
    nombre, pais, competicion, temporada, esperado = liga
    with zipfile.ZipFile(archivo / "matches.zip") as paquete:
        partidos = json.load(paquete.open(f"matches_{pais}.json"))
    seleccion = {int(p["wyId"]): p["dateutc"] for p in partidos if p.get("status") == "Played"
                 and p.get("competitionId") == competicion and p.get("seasonId") == temporada}
    if len(seleccion) != esperado:
        raise RuntimeError(f"{nombre} tiene {len(seleccion)} partidos y se esperaban {esperado}.")
    variables, etiquetas, grupos = [], [], []
    excluidos = {"sin_etiqueta": 0, "conflictivas": 0, "posicion_invalida": 0}
    with zipfile.ZipFile(archivo / "events.zip") as paquete:
        with paquete.open(f"events_{pais}.json") as fuente:
            for evento in ijson.items(fuente, "item", use_float=True):
                if evento.get("eventName") != "Pass" or int(evento.get("matchId", -1)) not in seleccion:
                    continue
                ids = {int(t["id"]) for t in evento.get("tags", []) if "id" in t}
                if base.ETIQUETA_ACIERTO in ids and base.ETIQUETA_FALLO in ids:
                    excluidos["conflictivas"] += 1
                    continue
                etiqueta = base.etiqueta_pase(evento.get("tags", []))
                if etiqueta is None:
                    excluidos["sin_etiqueta"] += 1
                    continue
                posiciones = evento.get("positions") or []
                try:
                    x, y = float(posiciones[0]["x"]), float(posiciones[0]["y"])
                    if not (0 <= x <= 100 and 0 <= y <= 100):
                        raise ValueError
                except (IndexError, KeyError, TypeError, ValueError):
                    excluidos["posicion_invalida"] += 1
                    continue
                variables.append(base.variables_desde_origen(x, y))
                etiquetas.append(etiqueta)
                grupos.append(int(evento["matchId"]))
    if len(set(etiquetas)) != 2 or set(grupos) != set(seleccion):
        raise RuntimeError(f"Faltan partidos o clases de resultado en {nombre}.")
    return {"X": np.asarray(variables, dtype=np.float64), "y": np.asarray(etiquetas, dtype=np.int8),
            "grupos": np.asarray(grupos, dtype=np.int64), "excluidos": excluidos,
            "partidos": esperado, "fecha_inicio": min(seleccion.values()), "fecha_fin": max(seleccion.values())}


def diferencia_por_partido(grupos: np.ndarray, y: np.ndarray, modelo: np.ndarray, referencia: np.ndarray) -> dict:
    """Remuestrea diferencias medias de partidos con el mismo peso por encuentro."""
    errores = (modelo - y) ** 2 - (referencia - y) ** 2
    _, indices = np.unique(grupos, return_inverse=True)
    diferencias = np.bincount(indices, weights=errores) / np.bincount(indices)
    generador = np.random.default_rng(SEMILLA)
    medias = np.empty(5000)
    for i in range(len(medias)):
        medias[i] = generador.choice(diferencias, size=len(diferencias), replace=True).mean()
    return {"diferencia_media_por_partido": float(diferencias.mean()),
            "intervalo_95": [float(v) for v in np.quantile(medias, [0.025, 0.975])],
            "partidos": len(diferencias), "remuestras": 5000}


def evaluar(ligas: list[dict], indice: int) -> dict:
    """Ajusta con cuatro ligas y evalúa en la liga apartada."""
    ajuste = [l for i, l in enumerate(ligas) if i != indice]
    examen = ligas[indice]
    X = np.concatenate([l["X"] for l in ajuste])
    y = np.concatenate([l["y"] for l in ajuste])
    modelo = make_pipeline(StandardScaler(), LogisticRegression(alpha=1.0, max_iter=500, random_state=base.SEMILLA))
    modelo.fit(X, y)
    pred = modelo.predict_proba(examen["X"])[:, 1]
    general = np.full(len(pred), y.mean())
    tasas = tasa_por_zona(X, y)
    zonas = zonas_de_matriz(examen["X"])
    por_zona = probabilidades_por_zona(zonas, tasas)
    observado = examen["y"]
    return {"liga": LIGAS[indice][0], "metricas": {"modelo": base.metricas(observado, pred),
                "general": base.metricas(observado, general), "zona": base.metricas(observado, por_zona)},
            "calibracion_modelo": base.fiabilidad(observado, pred),
            "diferencia_modelo_zona": diferencia_por_partido(examen["grupos"], observado, pred, por_zona),
            "diferencia_modelo_general": diferencia_por_partido(examen["grupos"], observado, pred, general),
            "zonas": {zona: {"pases": int((zonas == zona).sum()),
                       "modelo": base.metricas(observado[zonas == zona], pred[zonas == zona]),
                       "referencia": base.metricas(observado[zonas == zona], por_zona[zonas == zona])}
                      for zona in tasas if (zonas == zona).any()}}


def main() -> None:
    """Verifica las fuentes y guarda solo resultados agregados."""
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--datos", type=Path, default=CARPETA / "datos")
    args = parser.parse_args()
    if hashlib.sha256(PROTOCOLO.read_text(encoding="utf-8").encode()).hexdigest() != HUELLA_PROTOCOLO:
        raise RuntimeError("El protocolo cambió desde que se fijó la evaluación.")
    for clave, especificacion in base.ARCHIVOS.items():
        base.comprobar_licencia(especificacion["doi"])
        if base.sha256(args.datos / especificacion["nombre"]) != especificacion["sha256"]:
            raise RuntimeError(f"La huella de {clave} no coincide.")
    base.comprobar_diccionario_tags(args.datos / base.ARCHIVOS["tags"]["nombre"])
    ligas = []
    for liga in LIGAS:
        ligas.append(cargar_liga(args.datos, liga))
        print(f"Fuente procesada para {liga[0]}", flush=True)
    with threadpool_limits(limits=2):
        resultados = [evaluar(ligas, i) for i in range(len(ligas))]
    informe = {"protocolo_sha256": HUELLA_PROTOCOLO, "fuentes_sha256": {k: v["sha256"] for k, v in base.ARCHIVOS.items()},
               "entorno": {"python": platform.python_version(), "numpy": np.__version__, "scikit_learn": sklearn.__version__,
                           "ijson": ijson.__version__}, "semilla": SEMILLA,
               "muestra": [{"liga": liga[0], "partidos": l["partidos"], "pases": len(l["y"]),
                   "tasa_acierto": float(l["y"].mean()), "excluidos": l["excluidos"],
                   "fecha_inicio": l["fecha_inicio"], "fecha_fin": l["fecha_fin"]} for liga, l in zip(LIGAS, ligas)],
               "evaluaciones": resultados,
               "media_igual_por_liga": {nombre: {metrica: float(np.mean([r["metricas"][nombre][metrica] for r in resultados]))
                  for metrica in ("brier", "logLoss", "auc")} for nombre in ("modelo", "general", "zona")}}
    salida = CARPETA / "resultados-transferencia-cinco-ligas.json"
    salida.write_text(json.dumps(informe, ensure_ascii=False, indent=2, allow_nan=False) + "\n", encoding="utf-8")
    print(f"Resumen agregado guardado en {salida}", flush=True)


if __name__ == "__main__":
    main()
