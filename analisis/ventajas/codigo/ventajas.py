"""Qué pasa cuando un equipo se pone 1-0, 2-0, 2-1 o 3-0. Cinco grandes ligas, 2017/18.

Uso, desde la raíz del repositorio:
    python analisis/ventajas/codigo/ventajas.py --descargar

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
from analisis import ENTRADA, LIGAS, leer_eventos, limpiar_nombre, preparar  # noqa: E402

MARCADORES = ("1-0", "2-1", "2-0", "3-0")
TRAMOS = (("Antes del 30", 0, 30), ("Del 30 al descanso", 30, 45.01), ("Del 46 al 60", 45.01, 60),
          ("Del 61 al 75", 60, 75), ("Después del 75", 75, 91))
SEMILLA = 6


def minuto(parte: str, segundos: float) -> float:
    """Minuto de juego; el añadido cuenta como 45 o 90."""
    return min(segundos / 60, 45) + (0 if parte == "1H" else 45)


def ventajas(goles: list[tuple[str, float, int]], uno: int, otro: int) -> list[dict]:
    """Una fila por cada ventaja que se alcanza en un partido. Los goles llegan ordenados."""
    marcador, filas = {uno: 0, otro: 0}, []
    final = {t: sum(g[2] == t for g in goles) for t in (uno, otro)}
    vistas = set()
    for i, (parte, seg, equipo) in enumerate(goles):
        marcador[equipo] += 1
        if marcador[uno] == marcador[otro]:
            continue
        lider, rival = (uno, otro) if marcador[uno] > marcador[otro] else (otro, uno)
        clave = (lider, marcador[lider], marcador[rival])
        if clave in vistas:
            continue
        vistas.add(clave)
        siguiente = goles[i + 1][2] if i + 1 < len(goles) else None
        filas.append({"equipo": lider, "marcador": f"{marcador[lider]}-{marcador[rival]}", "minuto": minuto(parte, seg),
                      "resultado": int(np.sign(final[lider] - final[rival])),
                      "siguiente": "nadie" if siguiente is None else "propio" if siguiente == lider else "rival"})
    return filas


def descanso(goles: list[tuple[str, float, int]], uno: int, otro: int) -> tuple[str, int] | None:
    """Marcador al descanso y resultado final de quien iba por delante."""
    a, b = (sum(g[0] == "1H" and g[2] == t for g in goles) for t in (uno, otro))
    if a == b:
        return None
    saldo = int(np.sign(sum(1 if g[2] == uno else -1 for g in goles)))
    return (f"{a}-{b}", saldo) if a > b else (f"{b}-{a}", -saldo)


def reparto(resultado: pd.Series) -> dict:
    """Equipos que acaban ganando, empatando y perdiendo."""
    cuenta = {k: int((resultado == v).sum()) for k, v in (("gana", 1), ("empata", 0), ("pierde", -1))}
    return {"equipos": len(resultado), **cuenta, **{f"pct_{k}": round(100 * v / len(resultado), 1) for k, v in cuenta.items()}}


def intervalo(gana: np.ndarray, vueltas: int = 4000) -> list[float]:
    """Intervalo del 95 % del porcentaje de victorias, remuestreando partidos."""
    azar = np.random.default_rng(SEMILLA)
    x = gana[azar.integers(0, len(gana), (vueltas, len(gana)))].mean(axis=1)
    return [round(float(v) * 100, 1) for v in np.quantile(x, [.025, .975])]


def leer_liga(clave: str) -> tuple[list[dict], list[tuple[str, int]], int, int]:
    """Ventajas, marcadores al descanso, partidos descartados y partidos leídos de una liga."""
    filas, descansos, fuera = [], [], 0
    with zipfile.ZipFile(ENTRADA / "matches.zip") as zm, zipfile.ZipFile(ENTRADA / "events.zip") as ze:
        partidos = json.load(zm.open(f"matches_{clave}.json"))
        equipos = {m["wyId"]: [int(t) for t in m["teamsData"]] for m in partidos}
        _, g, _ = leer_eventos(json.load(ze.open(f"events_{clave}.json")), equipos)
    por_partido = {k: list(d[["parte", "seg", "equipo"]].itertuples(index=False, name=None))
                   for k, d in g.sort_values(["parte", "seg"]).groupby("partido")}
    for m in partidos:
        goles, (uno, otro) = por_partido.get(m["wyId"], []), equipos[m["wyId"]]
        if any(sum(x[2] == t for x in goles) != int(m["teamsData"][str(t)]["score"]) for t in (uno, otro)):
            fuera += 1  # los goles de los eventos no dan el marcador oficial
            continue
        nombres, marcador = limpiar_nombre(m["label"]).rsplit(", ", 1)
        local, visitante = nombres.split(" - ")
        for f in ventajas(goles, uno, otro):
            casa = m["teamsData"][str(f["equipo"])]["side"] == "home"
            filas.append({**f, "liga": LIGAS[clave], "fecha": m["dateutc"][:10], "nombre": local if casa else visitante,
                          "local": local, "visitante": visitante, "final": marcador.replace(" ", "")})
        if d := descanso(goles, uno, otro):
            descansos.append(d)
    return filas, descansos, fuera, len(partidos)


def analizar() -> dict:
    with ProcessPoolExecutor(3) as procesos:
        partes = list(procesos.map(leer_liga, LIGAS))
    filas, descansos = ([x for p in partes for x in p[k]] for k in (0, 1))
    fuera, total = (sum(p[k] for p in partes) for k in (2, 3))
    if fuera > 2:
        raise RuntimeError(f"{fuera} partidos no cuadran con el marcador oficial.")
    v = pd.DataFrame(filas)
    dos = v[v.marcador == "2-0"]

    marcadores = pd.DataFrame([{"marcador": k, **reparto(d.resultado), "ic95_gana_bajo": intervalo(d.resultado.to_numpy() > 0)[0],
                                "ic95_gana_alto": intervalo(d.resultado.to_numpy() > 0)[1], "minuto_medio": round(d.minuto.mean())}
                               for k in MARCADORES for d in [v[v.marcador == k]]])
    minutos = pd.DataFrame([{"tramo": t, "marcador": k, **reparto(d.resultado)} for t, a, b in TRAMOS for k in ("1-0", "2-0")
                            for d in [v[(v.marcador == k) & (v.minuto >= a) & (v.minuto < b)]]])
    ligas = pd.DataFrame([{"liga": k, **reparto(d.resultado)} for k, d in dos.groupby("liga")])
    remontadas = dos[dos.resultado < 0].sort_values("fecha").assign(minuto=lambda d: d.minuto.astype(int) + 1)
    remontadas = remontadas[["fecha", "liga", "local", "final", "visitante", "nombre", "minuto"]].rename(
        columns={"final": "marcador", "nombre": "iba_ganando_2_0", "minuto": "minuto_del_2_0"})
    al_descanso = pd.DataFrame(descansos, columns=["marcador", "resultado"])
    resumen = {"temporada": "2017/18", "partidos": total, "partidos_fuera": fuera,
               "siguiente_gol_tras_2_0": dos.siguiente.value_counts().to_dict(),
               "tras_2_1_del_rival": reparto(dos[dos.siguiente == "rival"].resultado),
               "descanso_2_0": reparto(al_descanso[al_descanso.marcador == "2-0"].resultado)}
    SALIDA.mkdir(parents=True, exist_ok=True)
    for nombre, t in (("marcadores", marcadores), ("minutos", minutos), ("ligas", ligas), ("remontadas", remontadas)):
        t.to_csv(SALIDA / f"{nombre}.csv", index=False, encoding="utf-8-sig")
    (SALIDA / "resumen.json").write_text(json.dumps(resumen, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return resumen


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--descargar", action="store_true", help="Descarga los archivos que falten (78 MB).")
    preparar(parser.parse_args().descargar)
    print(json.dumps(analizar(), ensure_ascii=False, indent=2))
