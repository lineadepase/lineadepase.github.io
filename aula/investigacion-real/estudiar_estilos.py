"""Explora ventanas de pase, estilos colectivos y recuperaciones observadas."""
from __future__ import annotations

import argparse
import json
import zipfile
from collections import defaultdict
from pathlib import Path

import ijson
import numpy as np
from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score
from sklearn.preprocessing import StandardScaler
from threadpoolctl import threadpool_limits

import analizar_pases as base
import comparar_modelos_pase as comparacion

RAIZ = Path(__file__).resolve().parent


def extraer(carpeta: Path, pais: str) -> list:
    """Ordena eventos por partido y periodo sin conservar identidades personales."""
    comp, temporada, cantidad = comparacion.LIGAS[pais]
    with zipfile.ZipFile(carpeta / "matches.zip") as z:
        partidos = json.load(z.open(f"matches_{pais}.json"))
    ids = {int(p["wyId"]) for p in partidos if
           (p.get("status"), p.get("competitionId"), p.get("seasonId"), p.get("duration"))
           == ("Played", comp, temporada, "Regular")}
    if len(ids) != cantidad:
        raise ValueError("La muestra de partidos ha cambiado.")
    eventos = defaultdict(list)
    with zipfile.ZipFile(carpeta / "events.zip") as z, z.open(f"events_{pais}.json") as f:
        for e in ijson.items(f, "item", use_float=True):
            partido, periodo = int(e.get("matchId", -1)), e.get("matchPeriod")
            if partido not in ids or periodo not in ("1H", "2H"):
                continue
            tipo = e.get("eventName")
            etiqueta = base.etiqueta_pase(e.get("tags", [])) if tipo == "Pass" else None
            puntos = e.get("positions") or []
            coord = None
            try:
                if len(puntos) >= 2:
                    coord = tuple(float(p[k]) for p in puntos[:2] for k in ("x", "y"))
                    if not all(0 <= v <= 100 for v in coord):
                        coord = None
            except (KeyError, ValueError, TypeError):
                coord = None
            eventos[(partido, periodo)].append((float(e["eventSec"]), int(e["id"]),
                int(e.get("teamId") or -1), tipo, etiqueta, coord))
    return [(partido, sorted(lista, key=lambda e: (e[0], e[1])))
            for (partido, _), lista in eventos.items()]


def ventanas(eventos: list) -> dict:
    """Cuenta pares consecutivos tras un pase acertado, sin eventos intermedios."""
    conteos = {n: [0, 0, 0] for n in (5, 10, 15, 20)}
    for _, lista in eventos:
        for a, b in zip(lista, lista[1:]):
            if a[3] != "Pass" or a[4] != 1 or b[3] != "Pass" or b[4] is None or a[2] != b[2]:
                continue
            dt = b[0] - a[0]
            for limite, fila in conteos.items():
                if 0 <= dt <= limite:
                    fila[0] += 1
                    fila[1] += b[4]
                    fila[2] += dt
    return {str(k): {"pares": v[0], "acierto": round(v[1]/v[0], 4) if v[0] else None,
                     "segundos_medios": round(v[2]/v[0], 2) if v[0] else None}
            for k, v in conteos.items()}


def patrones(eventos: list) -> dict:
    """Resume pases por equipo y partido y mide cambios de control observables."""
    filas = defaultdict(lambda: {"n": 0, "aciertos": 0, "avance": 0., "distancia": 0.,
                                  "anchura": 0., "perdidas": 0, "recuperadas": 0, "tiempos": []})
    for partido, lista in eventos:
        ultimo = None
        for t, _, equipo, tipo, acierto, coord in lista:
            if tipo not in ("Pass", "Shot") or equipo < 0:
                if tipo in ("Interruption", "Foul", "Offside", "Free Kick"):
                    ultimo = None
                continue
            if ultimo and ultimo[2] != equipo and ultimo[3] == 0 and 0 <= t-ultimo[0] <= 15:
                anterior = filas[(partido, ultimo[2])]
                anterior["recuperadas"] += 1
                anterior["tiempos"].append(t-ultimo[0])
            if tipo == "Pass" and acierto is not None and coord is not None:
                x, y, u, v = coord
                f = filas[(partido, equipo)]
                f["n"] += 1
                f["aciertos"] += acierto
                f["avance"] += u-x
                f["distancia"] += np.hypot(u-x, v-y)
                f["anchura"] += abs(v-y)
                f["perdidas"] += int(acierto == 0)
            ultimo = (t, tipo, equipo, acierto)
    return filas


def caracteristicas(filas: dict) -> tuple:
    """Exige al menos 30 pases evaluables por equipo y partido."""
    valores, claves = [], []
    for clave, f in filas.items():
        n = f["n"]
        if n < 30:
            continue
        valores.append([f["avance"]/n, f["distancia"]/n, f["anchura"]/n, f["aciertos"]/n])
        claves.append(clave)
    return np.asarray(valores), claves


def recuperaciones(eventos: list) -> dict:
    """Cuenta retornos de control observados tras un pase fallido y acción rival."""
    perdidas, retornos, tiempos = 0, 0, []
    for _, lista in eventos:
        pendientes = {}
        for t, _, equipo, tipo, acierto, _ in lista:
            if tipo in ("Interruption", "Foul", "Offside", "Free Kick"):
                pendientes.clear()
                continue
            if tipo not in ("Pass", "Shot") or equipo < 0:
                continue
            for propio, (inicio, rival) in list(pendientes.items()):
                if t - inicio > 20:
                    del pendientes[propio]
                elif equipo != propio:
                    pendientes[propio] = (inicio, True)
                elif rival:
                    retornos += 1
                    tiempos.append(t - inicio)
                    del pendientes[propio]
            if tipo == "Pass" and acierto == 0:
                perdidas += 1
                pendientes[equipo] = (t, False)
    return {"perdidas": perdidas, "retornos": retornos,
            "proporcion": round(retornos / perdidas, 4) if perdidas else None,
            "segundos_medianos": round(float(np.median(tiempos)), 2) if tiempos else None}


def resumir(eventos: list) -> dict:
    v, claves = caracteristicas(patrones(eventos))
    if len(v) < 3:
        raise ValueError("Muestra insuficiente para agrupar patrones.")
    return {"equipos_partido": len(v), "avance": round(float(v[:, 0].mean()), 3),
            "distancia": round(float(v[:, 1].mean()), 3), "anchura": round(float(v[:, 2].mean()), 3),
            "acierto": round(float(v[:, 3].mean()), 4)}


def analizar(carpeta: Path) -> dict:
    for spec in base.ARCHIVOS.values():
        base.comprobar_licencia(spec["doi"])
        if base.sha256(carpeta / spec["nombre"]) != spec["sha256"]:
            raise RuntimeError("La huella de los datos no coincide.")
    base.comprobar_diccionario_tags(carpeta / "tags2name.csv")
    muestras = {pais: extraer(carpeta, pais) for pais in comparacion.LIGAS}
    matriz, claves = caracteristicas(patrones(muestras["Spain"]))
    escala = StandardScaler().fit(matriz)
    with threadpool_limits(limits=2):
        modelo = KMeans(n_clusters=3, n_init=20, random_state=20261218).fit(escala.transform(matriz))
    centros = escala.inverse_transform(modelo.cluster_centers_)
    orden = np.argsort(centros[:, 0])
    salida = {}
    for pais, eventos in muestras.items():
        filas = patrones(eventos)
        x, _ = caracteristicas(filas)
        etiquetas = modelo.predict(escala.transform(x))
        grupos = []
        for i in orden:
            m = etiquetas == i
            grupos.append({"equipos_partido": int(m.sum()),
                           "avance": round(float(x[m, 0].mean()), 3) if m.any() else None,
                           "distancia": round(float(x[m, 1].mean()), 3) if m.any() else None,
                           "anchura": round(float(x[m, 2].mean()), 3) if m.any() else None})
        salida[pais] = {"ventanas": ventanas(eventos), "patrones": grupos,
                       "recuperaciones": recuperaciones(eventos)}
    return {"referencia": "Spain", "ligas": salida}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--datos", type=Path, default=RAIZ / "datos")
    parser.add_argument("--salida", type=Path, default=RAIZ.parent / "estilos-datos.js")
    args = parser.parse_args()
    args.salida.write_text("// Resúmenes agregados de patrones y cambios de control.\nwindow.ESTILOS_PASES = "
                           + json.dumps(analizar(args.datos), ensure_ascii=False, indent=2, allow_nan=False)
                           + ";\n", encoding="utf-8")


if __name__ == "__main__":
    main()
