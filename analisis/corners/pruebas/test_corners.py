"""Pruebas con partidos inventados."""
import sys
from pathlib import Path

import numpy as np
import pandas as pd

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "codigo"))
import analisis as a


def corners(*filas):
    return pd.DataFrame([(1, p, s, e, 0, 95, 50) for p, s, e in filas], columns="partido parte seg equipo y0 fx fy".split())


def goles(*filas):
    return pd.DataFrame([(1, p, s, e) for p, s, e in filas], columns="partido parte seg equipo".split())


def test_el_gol_va_solo_al_ultimo_corner():
    c = a.asignar_goles(corners(("1H", 10, 7), ("1H", 20, 7)), goles(("1H", 25, 7)))
    assert c.favor.tolist() == [np.inf, 5]


def test_gol_del_rival_y_otra_parte():
    c = a.asignar_goles(corners(("1H", 10, 7), ("2H", 10, 7)), goles(("1H", 30, 8)))
    assert c.contra.tolist() == [20, np.inf] and np.isinf(c.favor).all()


def test_destino():
    d = pd.DataFrame({"y0": [0, 0, 100, 0, 0, 0], "fx": [92, 95, 95, 60, 100, np.nan], "fy": [50, 10, 90, 50, 100, np.nan]})
    assert a.clasificar_destino(d).tolist() == ["al área", "en corto", "en corto", "otra zona", "sin destino claro", "sin destino claro"]


def test_gol_en_propia_y_parada():
    e = lambda nombre, sub, tag, equipo: {"matchId": 1, "matchPeriod": "1H", "eventSec": 9, "teamId": equipo,
                                          "eventName": nombre, "subEventName": sub, "tags": [{"id": tag}], "positions": [{"x": 1, "y": 1}]}
    _, g, _ = a.leer_eventos([e("Shot", "Shot", 101, 7), e("Save attempt", "Reflexes", 101, 8),
                              e("Others on the ball", "Touch", 102, 7)], {1: [7, 8]})
    assert g.equipo.tolist() == [7, 8]


def test_marcador_y_minutos():
    g = goles(("1H", 600, 7), ("2H", 300, 8))
    c = corners(("1H", 100, 7), ("1H", 700, 7), ("2H", 100, 8), ("2H", 400, 8))
    assert a.marcador_previo(c, g).tolist() == [0, 1, -1, 0]
    partes = pd.DataFrame({"partido": [1, 1], "parte": ["1H", "2H"], "duracion": [2700, 2700]})
    assert a.minutos_por_marcador(g, partes) == {"empate": 50.0, "ventaja": 40.0}
