"""Adónde van los penaltis y cuántos acaban en gol. Cinco grandes ligas, 2017/18.

Uso, desde la raíz del repositorio:
    python analisis/penaltis/codigo/penaltis.py --descargar

Usa los mismos archivos que el análisis de los córners, que quedan en
analisis/corners/datos/entrada/, fuera de Git.
"""
from __future__ import annotations

import argparse
import json
import sys
import zipfile
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np
import pandas as pd

RAIZ = Path(__file__).resolve().parents[1]
SALIDA = RAIZ / "datos" / "salida"
sys.path.insert(0, str(RAIZ.parent / "corners" / "codigo"))
from analisis import ENTRADA, LIGAS, preparar  # noqa: E402

GOL = 101
# Zona de Wyscout: altura, lado y si va a puerta, al palo o fuera
ZONAS = {1201: ("abajo", "centro", "puerta"), 1202: ("abajo", "lado", "puerta"), 1205: ("abajo", "lado", "puerta"),
         1203: ("media", "centro", "puerta"), 1204: ("media", "lado", "puerta"), 1206: ("media", "lado", "puerta"),
         1207: ("arriba", "centro", "puerta"), 1208: ("arriba", "lado", "puerta"), 1209: ("arriba", "lado", "puerta"),
         1210: ("abajo", "lado", "fuera"), 1212: ("abajo", "lado", "fuera"),
         1211: ("media", "lado", "fuera"), 1213: ("media", "lado", "fuera"),
         1214: ("arriba", "centro", "fuera"), 1215: ("arriba", "lado", "fuera"), 1216: ("arriba", "lado", "fuera"),
         1217: ("abajo", "lado", "palo"), 1219: ("abajo", "lado", "palo"),
         1218: ("media", "lado", "palo"), 1220: ("media", "lado", "palo"),
         1221: ("arriba", "centro", "palo"), 1222: ("arriba", "lado", "palo"), 1223: ("arriba", "lado", "palo")}
ALTURAS = ("arriba", "media", "abajo")
SEMILLA = 7


def clasificar(etiquetas: set[int]) -> dict:
    """Altura, lado y resultado de un penalti a partir de las etiquetas de su evento."""
    zonas = [ZONAS[e] for e in etiquetas if e in ZONAS]
    if len(zonas) != 1:
        raise ValueError(f"Se esperaba una zona y hay {len(zonas)}: {sorted(etiquetas)}")
    altura, lado, destino = zonas[0]
    return {"altura": altura, "lado": lado,
            "resultado": "gol" if GOL in etiquetas else "parado" if destino == "puerta" else destino}


def leer_liga(clave: str) -> list[dict]:
    """Los penaltis lanzados en una liga durante los partidos."""
    with zipfile.ZipFile(ENTRADA / "events.zip") as z:
        eventos = json.load(z.open(f"events_{clave}.json"))
    return [{"liga": LIGAS[clave], **clasificar({x["id"] for x in e["tags"]})}
            for e in eventos if e["subEventName"] == "Penalty"]


def reparto(d: pd.DataFrame) -> dict:
    """Goles, paradas y fallos, con el intervalo del 95 % del porcentaje de goles."""
    cuenta = {k: int((d.resultado == v).sum()) for k, v in (("goles", "gol"), ("parados", "parado"), ("palo", "palo"), ("fuera", "fuera"))}
    bajo, alto = np.quantile(remuestreo(d), [.025, .975])
    return {"penaltis": len(d), **cuenta, "pct_gol": round(100 * cuenta["goles"] / len(d), 1),
            "ic95_bajo": round(100 * float(bajo), 1), "ic95_alto": round(100 * float(alto), 1)}


def remuestreo(d: pd.DataFrame, vueltas: int = 4000, semilla: int = SEMILLA) -> np.ndarray:
    gol = (d.resultado == "gol").to_numpy(float)
    return gol[np.random.default_rng(semilla).integers(0, len(gol), (vueltas, len(gol)))].mean(axis=1)


def analizar() -> dict:
    with ProcessPoolExecutor(3) as procesos:
        d = pd.DataFrame([f for filas in procesos.map(leer_liga, LIGAS) for f in filas])
    por = {a: d[d.altura == a] for a in ALTURAS}
    tablas = {
        "alturas": [{"altura": a, **reparto(g)} for a, g in por.items()],
        "zonas": [{"altura": a, "lado": s, **reparto(g[g.lado == s])} for a, g in por.items() for s in ("centro", "lado")],
        "ligas": [{"liga": k, **reparto(g)} for k, g in d.groupby("liga")],
    }
    diferencia = remuestreo(por["abajo"], semilla=SEMILLA) - remuestreo(por["arriba"], semilla=SEMILLA + 1)
    resumen = {"temporada": "2017/18", **reparto(d),
               "abajo_menos_arriba": round(tablas["alturas"][2]["pct_gol"] - tablas["alturas"][0]["pct_gol"], 1),
               "ic95_diferencia": [round(100 * float(x), 1) for x in np.quantile(diferencia, [.025, .975])]}
    SALIDA.mkdir(parents=True, exist_ok=True)
    for nombre, filas in tablas.items():
        pd.DataFrame(filas).to_csv(SALIDA / f"{nombre}.csv", index=False, encoding="utf-8-sig")
    (SALIDA / "resumen.json").write_text(json.dumps(resumen, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return resumen


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--descargar", action="store_true", help="Descarga los archivos que falten (78 MB).")
    preparar(parser.parse_args().descargar)
    print(json.dumps(analizar(), ensure_ascii=False, indent=2))
