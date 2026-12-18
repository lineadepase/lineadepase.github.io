"""Analiza contexto previo, estabilidad de equipos y tiros tras recuperaciones."""
from __future__ import annotations

import argparse
import json
import zipfile
from collections import defaultdict
from pathlib import Path

import ijson
import numpy as np
from scipy.stats import spearmanr

import analizar_pases as base
import comparar_modelos_pase as comp

RAIZ = Path(__file__).resolve().parent


def cargar(carpeta: Path, pais: str) -> list:
    """Conserva el marcador previo y excluye partidos con goles no reconciliados."""
    competencia, temporada, cantidad = comp.LIGAS[pais]
    with zipfile.ZipFile(carpeta / "matches.zip") as z:
        partidos = json.load(z.open(f"matches_{pais}.json"))
    fichas = {}
    for p in partidos:
        if (p.get("status"), p.get("competitionId"), p.get("seasonId"), p.get("duration")) != ("Played", competencia, temporada, "Regular"):
            continue
        lados = {v["side"]: (int(v["teamId"]), int(v["score"])) for v in p["teamsData"].values()}
        if set(lados) == {"home", "away"}:
            fichas[int(p["wyId"])] = (p["dateutc"], lados)
    if len(fichas) != cantidad:
        raise ValueError("La muestra de partidos ha cambiado.")
    eventos = defaultdict(list)
    with zipfile.ZipFile(carpeta / "events.zip") as z, z.open(f"events_{pais}.json") as f:
        for e in ijson.items(f, "item", use_float=True):
            partido, periodo = int(e.get("matchId", -1)), e.get("matchPeriod")
            if partido not in fichas or periodo not in ("1H", "2H"):
                continue
            tags = {t["id"] for t in e.get("tags", [])}
            tipo = e.get("eventName")
            coord = None
            try:
                a, b = e["positions"][:2]
                coord = tuple(float(q[k]) for q in (a, b) for k in ("x", "y"))
                if not all(0 <= v <= 100 for v in coord):
                    coord = None
            except (KeyError, TypeError, ValueError):
                if tipo == "Shot":
                    try:
                        x, y = (float(e["positions"][0][k]) for k in ("x", "y"))
                        if 0 <= x <= 100 and 0 <= y <= 100:
                            coord = (x, y, x, y)
                    except (KeyError, IndexError, TypeError, ValueError):
                        pass
            eventos[partido].append((0 if periodo == "1H" else 1, float(e["eventSec"]), int(e["id"]),
                                      int(e.get("teamId") or -1), tipo,
                                      base.etiqueta_pase(e.get("tags", [])) if tipo == "Pass" else None,
                                      coord, 101 in tags, 102 in tags))
    salida = []
    for partido, (fecha, lados) in fichas.items():
        local, gol_local = lados["home"]
        visita, gol_visita = lados["away"]
        lista = sorted(eventos[partido])
        goles = {local: 0, visita: 0}
        filas = []
        valido = True
        for periodo, t, _, equipo, tipo, acierto, coord, gol, propia in lista:
            if equipo in goles:
                otro = visita if equipo == local else local
                diferencia = goles[equipo] - goles[otro]
                filas.append((periodo, t, equipo, equipo == local, diferencia, tipo, acierto, coord))
            if propia and equipo in goles:
                goles[visita if equipo == local else local] += 1
            if tipo in ("Shot", "Free Kick") and gol and equipo in goles:
                goles[equipo] += 1
            elif gol and tipo != "Save attempt":
                valido = False
        if valido and goles[local] == gol_local and goles[visita] == gol_visita:
            salida.append((partido, fecha, filas))
    return sorted(salida, key=lambda x: (x[1], x[0]))


def resumir(partidos: list) -> dict:
    """Describe pases y recuperaciones con marcador al inicio de cada evento."""
    estados = defaultdict(lambda: [0, 0, 0., 0.])
    equipos = defaultdict(list)
    retornos = oportunidades = tiros = 0
    for partido, fecha, filas in partidos:
        for i, (periodo, t, equipo, local, dif, tipo, acierto, coord) in enumerate(filas):
            if tipo == "Pass" and acierto is not None and coord:
                estado = "Gana" if dif > 0 else "Pierde" if dif < 0 else "Empata"
                f = estados[(estado, "Local" if local else "Visitante")]
                f[0] += 1
                f[1] += acierto
                f[2] += coord[2] - coord[0]
                f[3] += np.hypot(coord[2]-coord[0], coord[3]-coord[1])
                equipos[(equipo, partido)].append(coord[2]-coord[0])
            if tipo != "Pass" or acierto != 0:
                continue
            rival = recuperado = False
            for j in range(i+1, len(filas)):
                per, tt, eq, _, _, accion, _, _ = filas[j]
                if per != periodo or tt-t > 20 or accion in ("Interruption", "Foul", "Offside", "Free Kick"):
                    break
                if accion not in ("Pass", "Shot"):
                    continue
                if eq != equipo:
                    if recuperado:
                        break
                    rival = True
                elif rival:
                    if not recuperado:
                        retornos += 1
                        recuperado = True
                    if accion == "Shot":
                        tiros += 1
                        break
            if recuperado:
                oportunidades += 1
    tabla = [{"estado": e, "sede": s, "pases": int(v[0]), "acierto": round(v[1]/v[0],4),
              "avance": round(v[2]/v[0],3), "distancia": round(v[3]/v[0],3)}
             for (e,s),v in sorted(estados.items()) if v[0] >= 100]
    return {"estados": tabla, "recuperaciones": retornos, "con_tiro": tiros,
            "proporcion_tiro": round(tiros/retornos,4) if retornos else None,
            "equipos": equipos}


def estabilidad(partidos: list) -> dict:
    """Compara avance medio por equipo en mitades cronológicas de temporada."""
    valores = defaultdict(list)
    for _, _, filas in partidos:
        por_equipo = defaultdict(list)
        for _, _, equipo, _, _, tipo, acierto, coord in filas:
            if tipo == "Pass" and acierto is not None and coord:
                por_equipo[equipo].append(coord[2]-coord[0])
        for equipo, v in por_equipo.items():
            if len(v) >= 30:
                valores[equipo].append(float(np.mean(v)))
    pares = []
    for v in valores.values():
        mitad = len(v)//2
        if mitad >= 10:
            pares.append([np.mean(v[:mitad]), np.mean(v[mitad:])])
    a = np.asarray(pares)
    return {"equipos": len(a), "rho": round(float(spearmanr(a[:,0], a[:,1]).statistic), 4) if len(a)>2 else None,
            "cambio_absoluto": round(float(np.abs(a[:,0]-a[:,1]).mean()), 3) if len(a) else None}


def analizar(carpeta: Path) -> dict:
    for spec in base.ARCHIVOS.values():
        base.comprobar_licencia(spec["doi"])
        if base.sha256(carpeta/spec["nombre"]) != spec["sha256"]:
            raise ValueError("Huella de fuente incorrecta.")
    base.comprobar_diccionario_tags(carpeta/"tags2name.csv")
    salida = {}
    for pais in comp.LIGAS:
        partidos = cargar(carpeta, pais)
        r = resumir(partidos)
        del r["equipos"]
        r["partidos"] = len(partidos)
        r["estabilidad"] = estabilidad(partidos)
        salida[pais] = r
        print(pais, len(partidos), flush=True)
    return {"ligas": salida}


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--datos", type=Path, default=RAIZ/"datos")
    args = p.parse_args()
    (RAIZ.parent/"contexto-colectivo-datos.js").write_text("// Resultados agregados de contexto.\nwindow.CONTEXTO_COLECTIVO = "
        + json.dumps(analizar(args.datos), ensure_ascii=False, indent=2, allow_nan=False) + ";\n", encoding="utf-8")
