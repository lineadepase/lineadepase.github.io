"""Carga eventos abiertos y fotogramas 360 sin guardar datos originales."""

from __future__ import annotations

import warnings

import pandas as pd
import requests
from statsbombpy import sb
from statsbombpy.config import OPEN_DATA_PATHS


# Se fija el estado del repositorio para que una actualización del proveedor
# no cambie silenciosamente las muestras de una reproducción posterior.
REVISION_DATOS = "4b73468fc5b0f1950f9f66fada70ad3a4f9327cb"
for clave, ruta in OPEN_DATA_PATHS.items():
    OPEN_DATA_PATHS[clave] = ruta.replace("/master/", f"/{REVISION_DATOS}/")


def competiciones() -> pd.DataFrame:
    """Devuelve el índice abierto de competiciones y temporadas."""
    # statsbombpy avisa de que no se han pasado credenciales. Aquí es lo esperado:
    # el proyecto consulta únicamente el repositorio público, sin API de pago.
    with warnings.catch_warnings():
        warnings.filterwarnings("ignore", message="credentials were not supplied")
        return sb.competitions(creds={}).copy()


def partidos(competition_id: int, season_id: int) -> pd.DataFrame:
    """Carga los metadatos de los partidos publicados para una temporada."""
    with warnings.catch_warnings():
        warnings.filterwarnings("ignore", message="credentials were not supplied")
        return sb.matches(competition_id=competition_id, season_id=season_id, creds={}).copy()


def eventos(match_id: int) -> pd.DataFrame:
    """Carga los eventos de un partido en memoria, sin escribir el JSON en disco."""
    with warnings.catch_warnings():
        warnings.filterwarnings("ignore", message="credentials were not supplied")
        return sb.events(match_id=match_id, fmt="dataframe", creds={}).copy()


def frames_360(match_id: int, ids_remates: set[str] | None = None) -> pd.DataFrame:
    """Carga los fotogramas públicos 360; devuelve vacío si el partido no los tiene."""
    with warnings.catch_warnings():
        warnings.filterwarnings("ignore", message="credentials were not supplied")
        try:
            if ids_remates is None:
                return sb.frames(match_id=match_id, fmt="dataframe", creds={}).copy()
            # La respuesta contiene todos los eventos 360. Solo se expanden los
            # jugadores de los remates para reducir memoria y tiempo de proceso.
            registros = sb.frames(match_id=match_id, fmt="json", creds={})
            filas = [
                {"id": registro["event_uuid"], "match_id": match_id, **jugador}
                for registro in registros if str(registro["event_uuid"]) in ids_remates
                for jugador in registro["freeze_frame"]
            ]
            return pd.DataFrame(filas, columns=["id", "match_id", "teammate", "actor", "keeper", "location"])
        except requests.HTTPError as error:
            # Algunos índices señalan disponibilidad a nivel de temporada, pero
            # no todos sus partidos tienen fotograma. Solo tratamos un 404 como
            # ausencia; los demás errores de red se propagan para no ocultarlos.
            if error.response is not None and error.response.status_code == 404:
                return pd.DataFrame(columns=["id", "visible_area", "match_id", "teammate", "actor", "keeper", "location"])
            raise


def identificar_partidos_con_360(partidos_temporada: pd.DataFrame) -> list[int]:
    """Comprueba los frames partido a partido y devuelve solo los ID cubiertos."""
    identificadores = []
    for match_id in partidos_temporada["match_id"].astype(int):
        if not frames_360(match_id).empty:
            identificadores.append(match_id)
    return identificadores
