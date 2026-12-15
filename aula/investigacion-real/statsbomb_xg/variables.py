"""Construye variables previas al remate y resúmenes espaciales 360."""

from __future__ import annotations

import math
from collections.abc import Mapping

import pandas as pd
import numpy as np


ANCHO_CAMPO = 80.0
LARGO_CAMPO = 120.0
CENTRO_PORTERIA_Y = ANCHO_CAMPO / 2
POSTE_INFERIOR_Y = CENTRO_PORTERIA_Y - 4.0
POSTE_SUPERIOR_Y = CENTRO_PORTERIA_Y + 4.0


def _coordenada(valor: object) -> tuple[float, float] | None:
    """Valida una posición de dos coordenadas dentro del campo StatsBomb."""
    if not isinstance(valor, (list, tuple, np.ndarray)) or len(valor) < 2:
        return None
    try:
        x, y = float(valor[0]), float(valor[1])
    except (TypeError, ValueError):
        return None
    if not (math.isfinite(x) and math.isfinite(y) and 0 <= x <= LARGO_CAMPO and 0 <= y <= ANCHO_CAMPO):
        return None
    return x, y


def distancia_a_porteria(x: float, y: float) -> float:
    """Mide distancia en unidades del campo StatsBomb, no en metros exactos."""
    return math.hypot(LARGO_CAMPO - x, CENTRO_PORTERIA_Y - y)


def angulo_a_porteria(x: float, y: float) -> float:
    """Calcula el ángulo visible entre los dos postes, expresado en radianes."""
    ax, ay = LARGO_CAMPO - x, POSTE_INFERIOR_Y - y
    bx, by = LARGO_CAMPO - x, POSTE_SUPERIOR_Y - y
    producto = ax * bx + ay * by
    determinante = ax * by - ay * bx
    return abs(math.atan2(determinante, producto))


def dentro_del_triangulo(
    punto: tuple[float, float],
    origen: tuple[float, float],
    poste_a: tuple[float, float] = (LARGO_CAMPO, POSTE_INFERIOR_Y),
    poste_b: tuple[float, float] = (LARGO_CAMPO, POSTE_SUPERIOR_Y),
) -> bool:
    """Comprueba si un jugador visible queda dentro del corredor geométrico al arco."""
    px, py = punto
    ax, ay = origen
    bx, by = poste_a
    cx, cy = poste_b

    def signo(x1: float, y1: float, x2: float, y2: float, x3: float, y3: float) -> float:
        return (x1 - x3) * (y2 - y3) - (x2 - x3) * (y1 - y3)

    d1 = signo(px, py, ax, ay, bx, by)
    d2 = signo(px, py, bx, by, cx, cy)
    d3 = signo(px, py, cx, cy, ax, ay)
    negativo = d1 < 0 or d2 < 0 or d3 < 0
    positivo = d1 > 0 or d2 > 0 or d3 > 0
    return not (negativo and positivo)


def _es_verdadero(valor: object) -> bool:
    """Convierte valores nulos de pandas en False sin cambiar booleanos válidos."""
    return False if pd.isna(valor) else bool(valor)


def resumen_360(
    ubicacion_remate: tuple[float, float],
    filas_frame: pd.DataFrame,
) -> dict[str, float | int | None]:
    """Resume rivales y portero visibles sin usar nombres ni identificadores."""
    rivales: list[tuple[float, float]] = []
    porteros: list[tuple[float, float]] = []
    ubicacion_actor: tuple[float, float] | None = None

    for fila in filas_frame.itertuples(index=False):
        punto = _coordenada(getattr(fila, "location", None))
        if punto is None:
            continue
        if _es_verdadero(getattr(fila, "actor", False)):
            ubicacion_actor = punto
        if _es_verdadero(getattr(fila, "keeper", False)) and not _es_verdadero(getattr(fila, "teammate", False)):
            porteros.append(punto)
        if not _es_verdadero(getattr(fila, "teammate", False)) and not _es_verdadero(getattr(fila, "actor", False)):
            rivales.append(punto)

    if ubicacion_actor is None:
        ubicacion_actor = ubicacion_remate

    distancias = [math.dist(ubicacion_actor, rival) for rival in rivales]
    portero = porteros[0] if porteros else None
    return {
        "360_actor_visible": int(any(_es_verdadero(getattr(fila, "actor", False)) for fila in filas_frame.itertuples(index=False))),
        "360_jugadores_visibles": len(filas_frame),
        "360_numero_rivales_visibles": len(rivales),
        "360_rivales_en_corredor_a_porteria": sum(
            dentro_del_triangulo(rival, ubicacion_actor) for rival in rivales
        ),
        "360_distancia_al_rival_mas_cercano": min(distancias) if distancias else None,
        "360_portero_visible": int(portero is not None),
        "360_portero_distancia_a_porteria": distancia_a_porteria(*portero) if portero else None,
        "360_portero_distancia_al_remate": math.dist(portero, ubicacion_actor) if portero else None,
        "360_portero_desplazamiento_lateral": abs(portero[1] - CENTRO_PORTERIA_Y) if portero else None,
    }


def construir_fila_remate(evento: Mapping, frames_partido: pd.DataFrame | None = None) -> dict | None:
    """Crea una fila de análisis por tiro; no conserva nombres de jugador o equipo."""
    # Las tandas tienen reglas distintas del juego y quedan fuera del estudio.
    if evento.get("type") != "Shot" or evento.get("period") == 5:
        return None

    posicion = _coordenada(evento.get("location"))
    resultado = evento.get("shot_outcome")
    if posicion is None or not isinstance(resultado, str) or not resultado.strip():
        return None

    x, y = posicion
    fila = {
        "match_id": int(evento["match_id"]),
        "shot_event_id": str(evento["id"]),
        "gol": int(resultado == "Goal"),
        "distancia_porteria": distancia_a_porteria(x, y),
        "angulo_porteria": angulo_a_porteria(x, y),
        "shot_type": evento.get("shot_type"),
        "shot_body_part": evento.get("shot_body_part"),
        "shot_technique": evento.get("shot_technique"),
        "play_pattern": evento.get("play_pattern"),
        "under_pressure": evento.get("under_pressure"),
        "shot_first_time": evento.get("shot_first_time"),
        "shot_one_on_one": evento.get("shot_one_on_one"),
        "shot_open_goal": evento.get("shot_open_goal"),
        "penalti": int(evento.get("shot_type") == "Penalty"),
        "shot_statsbomb_xg": evento.get("shot_statsbomb_xg"),
        "tiene_360": 0,
    }

    if frames_partido is not None and not frames_partido.empty:
        coincidentes = frames_partido[frames_partido["id"].astype(str) == str(evento["id"])]
        if not coincidentes.empty:
            fila.update(resumen_360(posicion, coincidentes))
            fila["tiene_360"] = 1

    return fila


def construir_remates(eventos: pd.DataFrame, frames: pd.DataFrame | None = None) -> pd.DataFrame:
    """Transforma eventos y, cuando existen, fotogramas en una tabla efímera."""
    filas = []
    tiros = eventos[eventos["type"] == "Shot"]
    # Se agrupan los fotogramas una sola vez para evitar recorrer todas las filas
    # de jugadores visibles cada vez que se procesa un remate.
    grupos = {} if frames is None or frames.empty else {
        str(identificador): grupo for identificador, grupo in frames.groupby("id", sort=False)
    }
    for evento in tiros.to_dict(orient="records"):
        fila = construir_fila_remate(evento)
        if fila is not None and (grupo := grupos.get(str(evento["id"]))) is not None:
            fila.update(resumen_360((
                # La posición ya se ha validado al construir la fila.
                float(evento["location"][0]), float(evento["location"][1])
            ), grupo))
            fila["tiene_360"] = 1
        if fila is not None:
            filas.append(fila)
    return pd.DataFrame(filas)
