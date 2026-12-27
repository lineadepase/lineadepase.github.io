"""Pruebas con partidos inventados. Los equipos son el 7 y el 8."""
import sys
from pathlib import Path

import pandas as pd

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "codigo"))
import ventajas as v


def partido(*goles):
    return [(p, 60 * m, e) for p, m, e in goles]


def test_remontada_de_un_2_0():
    filas = v.ventajas(partido(("1H", 10, 7), ("1H", 20, 7), ("2H", 5, 8), ("2H", 10, 8), ("2H", 20, 8)), 7, 8)
    assert [(f["equipo"], f["marcador"], f["resultado"], f["siguiente"]) for f in filas] == [
        (7, "1-0", -1, "propio"), (7, "2-0", -1, "rival"), (7, "2-1", -1, "rival"), (8, "3-2", 1, "nadie")]


def test_la_ventaja_del_visitante_se_lee_igual():
    filas = v.ventajas(partido(("1H", 10, 8), ("2H", 1, 8)), 7, 8)
    assert [(f["equipo"], f["marcador"], f["resultado"]) for f in filas] == [(8, "1-0", 1), (8, "2-0", 1)]


def test_empate_no_es_ventaja():
    filas = v.ventajas(partido(("1H", 10, 7), ("1H", 20, 8)), 7, 8)
    assert [(f["marcador"], f["resultado"]) for f in filas] == [("1-0", 0)]


def test_minuto_con_anadido():
    assert v.minuto("1H", 47 * 60) == 45 and v.minuto("2H", 60) == 46 and v.minuto("2H", 48 * 60) == 90


def test_descanso():
    goles = partido(("1H", 10, 8), ("1H", 20, 8), ("2H", 5, 7), ("2H", 10, 7), ("2H", 20, 7))
    assert v.descanso(goles, 7, 8) == ("2-0", -1)
    assert v.descanso(goles[2:], 7, 8) is None


def test_reparto():
    r = v.reparto(pd.Series([1, 1, 0, -1]))
    assert (r["equipos"], r["gana"], r["empata"], r["pierde"], r["pct_gana"]) == (4, 2, 1, 1, 50.0)
