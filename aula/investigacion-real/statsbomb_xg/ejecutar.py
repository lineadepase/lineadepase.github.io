"""Ejecuta el protocolo de xG y escribe únicamente resultados agregados."""

from __future__ import annotations

import argparse
import json
import platform
from importlib.metadata import version
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

import numpy as np
import pandas as pd
import sklearn
from threadpoolctl import threadpool_limits

from datos import REVISION_DATOS, eventos, frames_360, partidos
from inspeccionar_muestra import AJUSTE, EXAMEN
from modelo import (crear_modelo, diferencia_brier_por_partido, intervalos_calibracion,
                    metricas, preparar, validar_ajuste)
from variables import construir_remates


def cargar_partido(match_id: int) -> tuple[pd.DataFrame, dict]:
    """Extrae variables en memoria y devuelve un resumen de cobertura del partido."""
    eventos_partido = eventos(match_id)
    tiros = eventos_partido[(eventos_partido["type"] == "Shot") & (eventos_partido["period"] != 5)]
    frames = frames_360(match_id, set(tiros["id"].astype(str)))
    tabla = construir_remates(eventos_partido, frames)
    resumen = {"partidos": 1, "partidos_con_360": int(not frames.empty), "remates_evento": len(tiros),
               "remates_validos": len(tabla), "remates_con_360": int(tabla["tiene_360"].sum()) if len(tabla) else 0}
    return tabla, resumen


def cargar_grupo(selecciones: tuple, grupo: str, trabajadores: int) -> tuple[pd.DataFrame, list[dict]]:
    """Carga partidos fijados y comprueba los recuentos de cada temporada."""
    tablas, resumenes = [], []
    for competicion, temporada, nombre, etiqueta, esperado in selecciones:
        indice = partidos(competicion, temporada)
        if len(indice) != esperado:
            raise RuntimeError(f"El índice de {nombre} {etiqueta} cambió. Se esperaba {esperado} y hay {len(indice)}.")
        ids = sorted(indice["match_id"].astype(int).tolist())
        if len(set(ids)) != len(ids):
            raise RuntimeError("El índice contiene identificadores de partido repetidos.")
        totales = {"partidos": 0, "partidos_con_360": 0, "remates_evento": 0,
                   "remates_validos": 0, "remates_con_360": 0}
        with ThreadPoolExecutor(max_workers=trabajadores) as ejecutor:
            tareas = {ejecutor.submit(cargar_partido, identificador): identificador for identificador in ids}
            for numero, tarea in enumerate(as_completed(tareas), start=1):
                try:
                    tabla, resumen = tarea.result()
                except Exception as error:
                    raise RuntimeError(f"No se pudo procesar el partido {tareas[tarea]}. Se detiene la ejecución.") from error
                if len(tabla):
                    tablas.append(tabla.assign(grupo=grupo, competicion=nombre, temporada=etiqueta))
                for clave in totales:
                    totales[clave] += resumen[clave]
                if numero % 10 == 0 or numero == len(ids):
                    print(f"{grupo} · {nombre} {etiqueta} · {numero}/{len(ids)}", flush=True)
        resumenes.append({"competicion": nombre, "temporada": etiqueta, **totales})
    if not tablas:
        raise RuntimeError("No se encontraron remates válidos.")
    tabla = pd.concat(tablas, ignore_index=True).sort_values(["match_id", "shot_event_id"]).reset_index(drop=True)
    return preparar(tabla), resumenes


def evaluar(entrenamiento: pd.DataFrame, examen: pd.DataFrame) -> dict:
    """Compara modelos fijados en la misma muestra de examen con 360."""
    if set(entrenamiento["match_id"]) & set(examen["match_id"]):
        raise RuntimeError("Hay partidos compartidos entre ajuste y examen.")
    entrenamiento = entrenamiento[entrenamiento["tiene_360"] == 1].copy()
    examen = examen[examen["tiene_360"] == 1].copy()
    if entrenamiento["gol"].nunique() != 2 or examen["gol"].nunique() != 2:
        raise RuntimeError("La muestra necesita goles y remates sin gol en ambos grupos.")
    y = entrenamiento["gol"].to_numpy(dtype=int)
    observado = examen["gol"].to_numpy(dtype=int)
    with threadpool_limits(limits=2):
        validacion = validar_ajuste(entrenamiento)
        elegido = min(("base", "eventos", "360", "boosting"), key=lambda n: validacion[n]["brier"])
        predicciones = {}
        coeficientes = []
        for nombre in ("base", "eventos", "360", "boosting"):
            modelo = crear_modelo(nombre)
            modelo.fit(entrenamiento, y)
            predicciones[nombre] = modelo.predict_proba(examen)[:, 1]
            if nombre == "360":
                nombres = modelo.named_steps["variables"].get_feature_names_out()
                valores = modelo.named_steps["modelo"].coef_[0]
                coeficientes = [{"variable": str(v), "coeficiente": float(c)} for v, c in
                    sorted(zip(nombres, valores), key=lambda par: abs(par[1]), reverse=True)]
    # La referencia externa se compara en las filas donde el proveedor publica xG.
    disponible = pd.to_numeric(examen["shot_statsbomb_xg"], errors="coerce").between(0, 1).to_numpy()
    referencia = {}
    if disponible.any():
        referencia = {"remates": int(disponible.sum()), "statsbomb": metricas(observado[disponible],
            examen.loc[disponible, "shot_statsbomb_xg"].to_numpy(dtype=float)),
            "modelos": {nombre: metricas(observado[disponible], p[disponible]) for nombre, p in predicciones.items()}}
    sin_penaltis = examen["penalti"].to_numpy() == 0
    return {"ajuste": {"remates": len(entrenamiento), "goles": int(y.sum()), "partidos": int(entrenamiento.match_id.nunique())},
            "examen": {"remates": len(examen), "goles": int(observado.sum()), "partidos": int(examen.match_id.nunique())},
            "modelo_elegido_en_ajuste": elegido,
            "coeficientes_logistica_360": coeficientes,
            "validacion_agrupada_ajuste": validacion,
            "metricas_examen": {n: metricas(observado, p) for n, p in predicciones.items()},
            "sin_penaltis_examen": {"remates": int(sin_penaltis.sum()), "goles": int(observado[sin_penaltis].sum()),
                "modelos": {n: metricas(observado[sin_penaltis], p[sin_penaltis]) for n, p in predicciones.items()}},
            "referencia_statsbomb": referencia,
            "calibracion_examen": {n: intervalos_calibracion(observado, p) for n, p in predicciones.items()},
            "diferencia_brier_360_eventos": diferencia_brier_por_partido(examen, predicciones["eventos"], predicciones["360"])}


def main() -> None:
    """Guarda un informe agregado en una carpeta local excluida de Git."""
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--trabajadores", type=int, default=4, choices=range(1, 7))
    args = parser.parse_args()
    ajuste, cobertura_ajuste = cargar_grupo(AJUSTE, "ajuste", args.trabajadores)
    examen, cobertura_examen = cargar_grupo((EXAMEN,), "examen", args.trabajadores)
    informe = {"fuente": "Datos: StatsBomb", "revision_datos": REVISION_DATOS, "semilla": 42,
               "entorno": {"python": platform.python_version(), "numpy": np.__version__,
                           "pandas": pd.__version__, "scikit_learn": sklearn.__version__,
                           "statsbombpy": version("statsbombpy")},
               "cobertura": {"ajuste": cobertura_ajuste, "examen": cobertura_examen},
               "evaluacion": evaluar(ajuste, examen)}
    salida = Path(__file__).parent / "resultados-locales" / "resumen-xg.json"
    salida.parent.mkdir(exist_ok=True)
    salida.write_text(json.dumps(informe, ensure_ascii=False, indent=2, allow_nan=False), encoding="utf-8")
    print(f"Informe agregado guardado en {salida}", flush=True)


if __name__ == "__main__":
    main()
