"""Estudia el contexto del pase anterior y la estabilidad por partido."""
from __future__ import annotations

import argparse
import json
import zipfile
from pathlib import Path
from collections import defaultdict

import ijson
import numpy as np
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import brier_score_loss
from threadpoolctl import threadpool_limits

import analizar_pases as base
import analizar_decisiones as decision
import comparar_modelos_pase as comparacion
import diagnosticar_pases as diagnostico

RAIZ = Path(__file__).resolve().parent


def cargar(carpeta: Path, pais: str, ventana: float = 15) -> tuple:
    """Construye pares de pases consecutivos del mismo equipo y periodo."""
    comp, temporada, cantidad = comparacion.LIGAS[pais]
    with zipfile.ZipFile(carpeta / "matches.zip") as archivo:
        partidos = json.load(archivo.open(f"matches_{pais}.json"))
    fechas = {int(p["wyId"]): p["dateutc"][:10] for p in partidos
              if (p.get("status"), p.get("competitionId"), p.get("seasonId"), p.get("duration"))
              == ("Played", comp, temporada, "Regular")}
    if len(fechas) != cantidad:
        raise RuntimeError("La muestra de partidos ha cambiado.")
    eventos = defaultdict(list)
    with zipfile.ZipFile(carpeta / "events.zip") as archivo, archivo.open(f"events_{pais}.json") as fuente:
        for e in ijson.items(fuente, "item", use_float=True):
            partido, periodo = int(e.get("matchId", -1)), e.get("matchPeriod")
            if partido not in fechas or periodo not in ("1H", "2H"):
                continue
            tipo = e.get("eventName")
            # Una acción rival o una interrupción impide enlazar los pases.
            etiqueta, coord = None, None
            if tipo == "Pass":
                etiqueta = base.etiqueta_pase(e.get("tags", []))
                try:
                    a, b = e["positions"][:2]
                    coord = tuple(float(p[k]) for p in (a, b) for k in ("x", "y"))
                    if not all(0 <= z <= 100 for z in coord):
                        coord = None
                except (KeyError, ValueError, TypeError):
                    pass
            eventos[(partido, periodo)].append((float(e["eventSec"]), int(e["id"]),
                int(e.get("teamId") or -1), tipo, etiqueta, coord))
    X, y, grupos, dias, equipos = [], [], [], [], []
    for (partido, _), lista in eventos.items():
        lista.sort(key=lambda e: (e[0], e[1]))
        anterior = None
        for e in lista:
            t, _, equipo, tipo, acierto, coord = e
            if tipo == "Pass" and acierto is not None and coord is not None and anterior:
                ta, equipo_a, ca = anterior
                if equipo == equipo_a and 0 <= t - ta <= ventana:
                    x, y0, u, v = coord
                    xa, ya, ua, va = ca
                    X.append(decision.variables(x, y0, u, v) + [x-ua, y0-va, t-ta, ua-xa, va-ya])
                    y.append(acierto)
                    grupos.append(partido)
                    dias.append(fechas[partido])
                    equipos.append(equipo)
            if tipo == "Pass" and acierto == 1 and coord is not None:
                anterior = (t, equipo, coord)
            else:
                anterior = None
    return np.asarray(X), np.asarray(y), np.asarray(grupos), np.asarray(dias), np.asarray(equipos)


def estabilidad(y, p, q, grupos) -> dict:
    """Resume diferencias pareadas entre modelos por partido completo."""
    _, indices = np.unique(grupos, return_inverse=True)
    diferencias = np.bincount(indices, weights=(p-y)**2 - (q-y)**2) / np.bincount(indices)
    return {"partidos": len(diferencias), "diferencia_media": round(float(diferencias.mean()), 6),
            "cuantiles": [round(float(z), 6) for z in np.quantile(diferencias, [.1, .5, .9])],
            "mejora": int((diferencias < 0).sum()),
            "intervalo": comparacion.diferencia_brier(y, p, q, grupos)[1:]}


def por_equipo(y, p, q, grupos, equipos) -> dict:
    """Cuenta equipos con menor error medio sin publicar clasificaciones."""
    _, indices = np.unique(equipos, return_inverse=True)
    diferencias = np.bincount(indices, weights=(p-y)**2 - (q-y)**2) / np.bincount(indices)
    return {"equipos": len(diferencias), "mejora": int((diferencias < 0).sum()),
            "cuantiles": [round(float(z), 6) for z in np.quantile(diferencias, [.1, .5, .9])]}


def analizar(carpeta: Path) -> dict:
    for spec in base.ARCHIVOS.values():
        base.comprobar_licencia(spec["doi"])
        if base.sha256(carpeta / spec["nombre"]) != spec["sha256"]:
            raise RuntimeError("La huella de los datos no coincide.")
    base.comprobar_diccionario_tags(carpeta / "tags2name.csv")
    modelo = json.loads((RAIZ.parent / "comparacion-modelos-datos.js").read_text(encoding="utf-8-sig").split(" = ", 1)[1].rstrip(";\n"))
    x, y, g, fechas, equipos = cargar(carpeta, "Spain")
    ajuste = fechas < modelo["corte_ajuste"]
    calibrar = (fechas >= modelo["corte_ajuste"]) & (fechas < modelo["corte_examen"])
    modelos, calibradores = [], []
    with threadpool_limits(limits=2):
        for columnas in (8, 13):
            m = HistGradientBoostingClassifier(max_iter=100, max_leaf_nodes=15, l2_regularization=2,
                                               random_state=20261218).fit(x[ajuste, :columnas], y[ajuste])
            c = LogisticRegression().fit(comparacion.logit(m.predict_proba(x[calibrar, :columnas])[:, 1]), y[calibrar])
            modelos.append(m)
            calibradores.append(c)
        resultado = {}
        for pais in comparacion.LIGAS:
            if pais == "Spain":
                m = fechas >= modelo["corte_examen"]
                xx, yy, gg, ee = x[m], y[m], g[m], equipos[m]
            else:
                xx, yy, gg, _, ee = cargar(carpeta, pais)
            pred = [c.predict_proba(comparacion.logit(m.predict_proba(xx[:, :n])[:, 1]))[:, 1]
                    for m, c, n in zip(modelos, calibradores, (8, 13))]
            resultado[pais] = {"pases": len(yy), "sin_contexto": round(float(brier_score_loss(yy, pred[0])), 6),
                               "con_contexto": round(float(brier_score_loss(yy, pred[1])), 6),
                               "estabilidad": estabilidad(yy, pred[1], pred[0], gg),
                               "equipos": por_equipo(yy, pred[1], pred[0], gg, ee)}
            print(pais, len(yy), flush=True)
    return {"corte": modelo["corte_examen"], "ligas": resultado}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--datos", type=Path, default=RAIZ / "datos")
    parser.add_argument("--salida", type=Path, default=RAIZ.parent / "secuencias-datos.js")
    args = parser.parse_args()
    args.salida.write_text("// Resultados agregados de secuencias.\nwindow.SECUENCIAS_PASES = "
                           + json.dumps(analizar(args.datos), ensure_ascii=False, indent=2, allow_nan=False)
                           + ";\n", encoding="utf-8")


if __name__ == "__main__":
    main()
