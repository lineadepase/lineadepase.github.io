"""Qué pasa después de un saque de esquina en las cinco grandes ligas, 2017/18.

Uso, desde la raíz del repositorio:
    python analisis/corners/codigo/analisis.py --descargar

Los archivos originales quedan en datos/entrada/, fuera de Git. A datos/salida/
solo van resúmenes agregados: ningún evento individual.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import re
import urllib.request
import zipfile
from pathlib import Path

import numpy as np
import pandas as pd

RAIZ = Path(__file__).resolve().parents[1]
ENTRADA = RAIZ / "datos" / "entrada"
SALIDA = RAIZ / "datos" / "salida"
LIGAS = {"Spain": "LaLiga", "England": "Premier League", "Italy": "Serie A",
         "Germany": "Bundesliga", "France": "Ligue 1"}
ARCHIVOS = {
    "events.zip": (7770599, "877e015b716ffdeea18f04418e3f24fed307ed03c37ff305cabe1f47c4822a45"),
    "matches.zip": (7770422, "c8f92bb7533e5c127e043cee764c991b5c25b4f5e70a65be931baae0b1765ce9"),
    "teams.json": (7765310, "9f7a4a3b3d92c0be33f40613ad6e6eb4316c3b9771ec74c61a22c9b8ece23a4d"),
}
VENTANA = 20            # segundos para dar un gol por consecuencia del córner
VENTANAS = (10, 15, 20, 30, 45, 60)
RADIO_CORTO = 25        # metros desde la esquina
SEMILLA = 5
GOL, PROPIA = 101, 102  # etiquetas de Wyscout


def huella(archivo: Path) -> str:
    h = hashlib.sha256()
    with archivo.open("rb") as f:
        for bloque in iter(lambda: f.read(1 << 20), b""):
            h.update(bloque)
    return h.hexdigest()


def preparar(descargar: bool) -> None:
    """Descarga lo que falte y comprueba que los archivos son los revisados."""
    ENTRADA.mkdir(parents=True, exist_ok=True)
    for nombre, (identificador, esperada) in ARCHIVOS.items():
        destino = ENTRADA / nombre
        if not destino.exists():
            if not descargar:
                raise SystemExit(f"Falta {destino}. Ejecuta con --descargar.")
            with urllib.request.urlopen(f"https://api.figshare.com/v2/articles/{identificador}", timeout=60) as r:
                url = next(f["download_url"] for f in json.load(r)["files"] if f["name"] == nombre)
            urllib.request.urlretrieve(url, destino)
        if huella(destino) != esperada:
            raise SystemExit(f"{nombre} no coincide con la versión revisada.")


def limpiar_nombre(texto: str) -> str:
    """Resuelve las secuencias \\u00e9 que vienen escritas de forma literal."""
    return re.sub(r"\\u([0-9a-fA-F]{4})", lambda m: chr(int(m[1], 16)), texto).strip()


def leer_eventos(eventos: list[dict], equipos: dict[int, list[int]]) -> tuple[pd.DataFrame, pd.DataFrame, pd.DataFrame]:
    """Separa córners y goles, y guarda cuánto duró cada parte."""
    corners, goles, partes = [], [], {}
    for e in eventos:
        partido, parte, seg = e["matchId"], e["matchPeriod"], e["eventSec"]
        partes[(partido, parte)] = max(seg, partes.get((partido, parte), 0))
        tags = {t["id"] for t in e["tags"]}
        if e["subEventName"] == "Corner":
            pos = e["positions"]
            fin = pos[1] if len(pos) > 1 else {"x": np.nan, "y": np.nan}
            corners.append((partido, parte, seg, e["teamId"], pos[0]["y"], fin["x"], fin["y"]))
        # Las paradas del portero repiten la etiqueta de gol: no se cuentan.
        gol = GOL in tags and (e["eventName"] == "Shot" or e["subEventName"] in ("Free kick shot", "Penalty", "Corner"))
        propia = PROPIA in tags and e["eventName"] != "Save attempt"
        if gol or propia:
            uno, otro = equipos[partido]
            goles.append((partido, parte, seg, e["teamId"] if gol else (otro if e["teamId"] == uno else uno)))
    return (pd.DataFrame(corners, columns="partido parte seg equipo y0 fx fy".split()),
            pd.DataFrame(goles, columns="partido parte seg equipo".split()),
            pd.DataFrame([(*k, v) for k, v in partes.items()], columns="partido parte duracion".split()))


def asignar_goles(corners: pd.DataFrame, goles: pd.DataFrame) -> pd.DataFrame:
    """Segundos hasta el gol a favor o en contra. Cada gol va solo al último córner anterior."""
    c = corners.sort_values(["partido", "parte", "seg"]).reset_index(drop=True)
    c["favor"] = c["contra"] = np.inf
    grupos = dict(list(c.groupby(["partido", "parte"])))
    for g in goles.itertuples():
        k = grupos.get((g.partido, g.parte))
        previos = k[k.seg <= g.seg] if k is not None else ()
        if len(previos):
            i = previos.index[-1]
            col = "favor" if c.at[i, "equipo"] == g.equipo else "contra"
            c.at[i, col] = min(c.at[i, col], g.seg - c.at[i, "seg"])
    return c


def clasificar_destino(c: pd.DataFrame) -> np.ndarray:
    """Al área, en corto, otra zona o destino sin registrar bien."""
    area = (c.fx >= 84) & c.fy.between(19, 81)
    # Sin coordenada, o clavada en una esquina del campo: marcador de posición de los datos.
    dudoso = c.fx.isna() | (c.fx.isin([0, 100]) & c.fy.isin([0, 100]))
    lateral = np.where(c.y0 < 50, c.fy, 100 - c.fy) * .68
    metros = np.hypot((100 - c.fx) * 1.05, lateral)
    return np.select([dudoso, area, metros <= RADIO_CORTO], ["sin destino claro", "al área", "en corto"], "otra zona")


def intervalo(d: pd.DataFrame, segundos: int = VENTANA, vueltas: int = 2000) -> list[float]:
    """Intervalo del 95 % remuestreando partidos completos."""
    t = d.assign(g=d.favor <= segundos).groupby("partido").g.agg(["size", "sum"]).to_numpy()
    azar = np.random.default_rng(SEMILLA)
    s = t[azar.integers(0, len(t), (vueltas, len(t)))].sum(axis=1)
    return [round(float(v) * 100, 2) for v in np.quantile(s[:, 1] / s[:, 0], [.025, .975])]


def marcador_previo(c: pd.DataFrame, goles: pd.DataFrame) -> np.ndarray:
    """1 si el equipo que saca iba ganando, 0 si empataba, -1 si perdía."""
    por_partido = dict(list(goles.groupby("partido")))
    estado = []
    for x in c.itertuples():
        g = por_partido.get(x.partido)
        if g is None:
            estado.append(0)
            continue
        a = g[(g.parte < x.parte) | ((g.parte == x.parte) & (g.seg < x.seg))]
        estado.append(int(np.sign((a.equipo == x.equipo).sum() * 2 - len(a))))
    return np.asarray(estado)


def minutos_por_marcador(goles: pd.DataFrame, partes: pd.DataFrame) -> dict[str, float]:
    """Minutos jugados con empate y con un equipo por delante."""
    total = {"empate": 0.0, "ventaja": 0.0}
    por_partido = dict(list(goles.groupby("partido")))
    for partido, d in partes.groupby("partido"):
        g = por_partido.get(partido)
        saldo, primero = 0, None
        for fila in d.sort_values("parte").itertuples():
            previo = 0.0
            suyos = [] if g is None else g[g.parte == fila.parte].sort_values("seg").itertuples()
            for y in suyos:
                primero = primero or y.equipo
                total["ventaja" if saldo else "empate"] += y.seg - previo
                previo = y.seg
                saldo += 1 if y.equipo == primero else -1
            total["ventaja" if saldo else "empate"] += fila.duracion - previo
    return {k: v / 60 for k, v in total.items()}


def analizar() -> dict:
    corners, goles, partes, equipos_partido = [], [], [], []
    marcadores = 0
    with zipfile.ZipFile(ENTRADA / "matches.zip") as zm, zipfile.ZipFile(ENTRADA / "events.zip") as ze:
        for clave, liga in LIGAS.items():
            partidos = json.load(zm.open(f"matches_{clave}.json"))
            equipos = {m["wyId"]: [int(t) for t in m["teamsData"]] for m in partidos}
            for m in partidos:
                for t in m["teamsData"].values():
                    marcadores += int(t["score"])
                    equipos_partido.append((m["wyId"], liga, int(t["teamId"]), t["side"], int(t["score"])))
            c, g, p = leer_eventos(json.load(ze.open(f"events_{clave}.json")), equipos)
            corners.append(asignar_goles(c, g).assign(liga=liga))
            goles.append(g)
            partes.append(p)
            print(liga, len(c), "córners")
    c, g, p = (pd.concat(x, ignore_index=True) for x in (corners, goles, partes))
    if abs(len(g) - marcadores) > 2:
        raise RuntimeError(f"Los goles de los eventos ({len(g)}) no cuadran con los marcadores ({marcadores}).")
    c["destino"] = clasificar_destino(c)
    c["estado"] = marcador_previo(c, g)
    m = pd.DataFrame(equipos_partido, columns="partido liga equipo lado goles".split())
    gol = c.favor <= VENTANA

    destino = pd.DataFrame([{"destino": t, "corners": len(d), "pct_corners": round(100 * len(d) / len(c), 1),
                             "goles": int((d.favor <= VENTANA).sum()),
                             **{f"pct_gol_{s}s": round(100 * (d.favor <= s).mean(), 2) for s in VENTANAS},
                             "ic95_bajo": intervalo(d)[0], "ic95_alto": intervalo(d)[1]}
                            for t, d in c.groupby("destino")]).sort_values("corners", ascending=False)
    por_liga = c.assign(gol=gol).groupby("liga").gol.agg(corners="size", goles="sum").reset_index()
    por_liga["pct_gol"] = (100 * por_liga.goles / por_liga.corners).round(2)

    nombres = {t["wyId"]: limpiar_nombre(t["name"]) for t in json.loads((ENTRADA / "teams.json").read_text(encoding="utf-8"))}
    por_equipo = c.assign(gol=gol).groupby(["liga", "equipo"]).gol.agg(corners="size", goles="sum").reset_index()
    por_equipo["equipo"] = por_equipo.equipo.map(nombres)
    por_equipo["pct_gol"] = (100 * por_equipo.goles / por_equipo.corners).round(2)
    por_equipo = por_equipo.sort_values(["goles", "corners"], ascending=[False, True])

    m = m.merge(c.groupby(["partido", "equipo"]).size().rename("corners").reset_index(), how="left").fillna({"corners": 0})
    q = m[m.lado == "home"].merge(m[m.lado == "away"], on="partido", suffixes=("", "_v"))
    dif = q.corners - q.corners_v
    saldo = np.sign(dif) * np.sign(q.goles - q.goles_v)
    tramos = []
    for texto, a, b in (("Cualquier diferencia", 1, 99), ("1 o 2 más", 1, 2), ("3 o 4 más", 3, 4), ("De 5 a 7 más", 5, 7), ("8 o más", 8, 99)):
        x = saldo[dif.abs().between(a, b)]
        tramos.append({"diferencia": texto, "partidos": len(x), "gana": round(100 * (x > 0).mean(), 1),
                       "empata": round(100 * (x == 0).mean(), 1), "pierde": round(100 * (x < 0).mean(), 1)})
    tramos = pd.DataFrame(tramos)

    minutos = minutos_por_marcador(g, p)
    resumen = {
        "temporada": "2017/18", "partidos": len(q), "corners": len(c), "goles_totales": marcadores,
        "goles_en_eventos": len(g), "ventana_segundos": VENTANA, "goles_corner": int(gol.sum()),
        "corners_por_gol": round(len(c) / gol.sum(), 1), "ic95_pct_gol": intervalo(c),
        "pct_goles_totales": round(100 * gol.sum() / len(g), 1),
        "corners_equipo_partido": round(len(c) / len(q) / 2, 2),
        "pct_gol_por_ventana": {str(s): round(100 * (c.favor <= s).mean(), 2) for s in VENTANAS},
        "goles_contra_30s": int((c.contra <= 30).sum()),
        "partidos_mismos_corners": int((dif == 0).sum()),
        "corners_por_90": {"perdiendo": round((c.estado < 0).sum() / minutos["ventaja"] * 90, 2),
                           "empatando": round((c.estado == 0).sum() / minutos["empate"] / 2 * 90, 2),
                           "ganando": round((c.estado > 0).sum() / minutos["ventaja"] * 90, 2)},
    }
    SALIDA.mkdir(parents=True, exist_ok=True)
    for nombre, tabla in (("destino", destino), ("ligas", por_liga), ("equipos", por_equipo), ("resultado", tramos)):
        tabla.to_csv(SALIDA / f"{nombre}.csv", index=False, encoding="utf-8-sig")
    (SALIDA / "resumen.json").write_text(json.dumps(resumen, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return resumen


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--descargar", action="store_true", help="Descarga los archivos que falten (78 MB).")
    preparar(parser.parse_args().descargar)
    print(json.dumps(analizar(), ensure_ascii=False, indent=2))
