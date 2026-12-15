"""Cuenta remates y cobertura en la muestra StatsBomb del protocolo, sin guardar filas."""

from __future__ import annotations

import json

from datos import eventos, frames_360, partidos
from variables import construir_remates


AJUSTE = (
    (9, 281, "1. Bundesliga", "2023/24", 34),
    (11, 90, "La Liga", "2020/21", 35),
    (7, 108, "Ligue 1", "2021/22", 26),
    (7, 235, "Ligue 1", "2022/23", 32),
    (43, 106, "FIFA World Cup", "2022", 64),
    (55, 43, "UEFA Euro", "2020", 51),
)
EXAMEN = (55, 282, "UEFA Euro", "2024", 51)


def inspeccionar_seleccion(seleccion: tuple[int, int, str, str], grupo: str) -> dict:
    """Carga un partido cada vez y devuelve solo recuentos agregados."""
    competition_id, season_id, competition, season, partidos_esperados = seleccion
    metadatos = partidos(competition_id, season_id)
    if len(metadatos) != partidos_esperados:
        raise RuntimeError(
            f"El protocolo esperaba {partidos_esperados} partidos para {competition} {season}; "
            f"StatsBombpy devolvió {len(metadatos)}. No se sustituye la muestra automáticamente."
        )
    totales = {
        "grupo": grupo,
        "competicion": competition,
        "temporada": season,
        "partidos_en_indice": int(len(metadatos)),
        "partidos_con_360": 0,
        "remates_evento": 0,
        "remates_con_resultado": 0,
        "remates_con_xg_statsbomb": 0,
        "goles": 0,
        "penaltis": 0,
        "remates_con_frame_360": 0,
        "frames_sin_actor": 0,
        "frames_sin_portero_visible": 0,
        "filas_modelables_360": 0,
    }

    for numero, match_id in enumerate(metadatos["match_id"].astype(int), start=1):
        eventos_partido = eventos(match_id)
        frames_partido = frames_360(match_id)
        tiros_evento = eventos_partido[eventos_partido["type"] == "Shot"]
        modelo = construir_remates(eventos_partido, frames_partido)

        totales["remates_evento"] += int(len(tiros_evento))
        totales["remates_con_resultado"] += int(tiros_evento["shot_outcome"].notna().sum())
        totales["remates_con_xg_statsbomb"] += int(tiros_evento["shot_statsbomb_xg"].notna().sum())
        totales["goles"] += int((tiros_evento["shot_outcome"] == "Goal").sum())
        totales["penaltis"] += int((tiros_evento["shot_type"] == "Penalty").sum())

        if not frames_partido.empty:
            totales["partidos_con_360"] += 1
            filas_tiro = frames_partido[frames_partido["id"].astype(str).isin(tiros_evento["id"].astype(str))]
            totales["remates_con_frame_360"] += int(filas_tiro["id"].nunique())
            for _, grupo_frame in filas_tiro.groupby("id", sort=False):
                totales["frames_sin_actor"] += int(not grupo_frame["actor"].fillna(False).astype(bool).any())
                totales["frames_sin_portero_visible"] += int(
                    not (
                        grupo_frame["keeper"].fillna(False).astype(bool)
                        & ~grupo_frame["teammate"].fillna(False).astype(bool)
                    ).any()
                )
        totales["filas_modelables_360"] += int(modelo["tiene_360"].sum()) if not modelo.empty else 0

        if numero % 10 == 0:
            print(f"{grupo} · {competition} {season}: {numero}/{len(metadatos)} partidos procesados", flush=True)

    return totales


def main() -> None:
    """Muestra solo métricas de cobertura; nunca exporta remates o jugadores."""
    informe = {
        "fuente": "StatsBomb Open Data; statsbombpy sin credenciales",
        "particionFijada": "Euro 2024 como examen; las otras temporadas solo para ajuste",
        "ajuste": [inspeccionar_seleccion(seleccion, "ajuste") for seleccion in AJUSTE],
        "examen": [inspeccionar_seleccion(EXAMEN, "examen")],
        "salida": "recuentos agregados impresos; no se guardan los datos originales ni filas por remate",
    }
    print(json.dumps(informe, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
