"""Pruebas con penaltis inventados."""
import sys
from pathlib import Path

import pandas as pd
import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "codigo"))
import penaltis as p


def test_gol_parada_palo_y_fuera():
    assert p.clasificar({101, 402, 1208, 1801}) == {"altura": "arriba", "lado": "lado", "resultado": "gol"}
    assert p.clasificar({402, 1201, 1802}) == {"altura": "abajo", "lado": "centro", "resultado": "parado"}
    assert p.clasificar({401, 1221, 1802}) == {"altura": "arriba", "lado": "centro", "resultado": "palo"}
    assert p.clasificar({402, 1213, 1802}) == {"altura": "media", "lado": "lado", "resultado": "fuera"}


def test_un_penalti_sin_zona_no_se_da_por_bueno():
    with pytest.raises(ValueError):
        p.clasificar({402, 1802})


def test_las_23_zonas_estan_clasificadas():
    assert set(p.ZONAS) == set(range(1201, 1224))
    assert sum(z[2] == "puerta" for z in p.ZONAS.values()) == 9


def test_reparto():
    r = p.reparto(pd.DataFrame({"resultado": ["gol", "gol", "gol", "parado", "palo", "fuera"]}))
    assert (r["penaltis"], r["goles"], r["parados"], r["palo"], r["fuera"], r["pct_gol"]) == (6, 3, 1, 1, 1, 50.0)
    assert r["ic95_bajo"] < 50 < r["ic95_alto"]
