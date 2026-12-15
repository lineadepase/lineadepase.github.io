"""Estima amenaza espacial de pases y tiros en una prueba temporal y entre ligas.

El estado resume una zona del campo. Los eventos originales permanecen en local.
"""
from __future__ import annotations

import argparse
import json
import zipfile
from collections import defaultdict
from pathlib import Path

import ijson
import numpy as np
from sklearn.metrics import brier_score_loss, log_loss, roc_auc_score

import analizar_pases as base
import analizar_perfiles as perfiles

RAIZ = Path(__file__).resolve().parent
NX, NY, HORIZONTE, MAX_SEGUNDOS = 8, 6, 5, 15
SEMILLA = 20261216
LIGAS = {"Spain": (795, 181144, 380), "Italy": (524, 181248, 380)}


def zona(posicion: dict) -> int:
    """Convierte coordenadas relativas al ataque en una celda de la cuadrícula."""
    try:
        x, y = float(posicion["x"]), float(posicion["y"])
        if not (0 <= x <= 100 and 0 <= y <= 100):
            return -1
        return min(NX - 1, int(x * NX / 100)) * NY + min(NY - 1, int(y * NY / 100))
    except (KeyError, TypeError, ValueError):
        return -1


def cargar(carpeta: Path, pais: str) -> tuple[list, dict]:
    """Ordena acciones seleccionadas dentro de cada partido y periodo."""
    competicion, temporada, cantidad = LIGAS[pais]
    with zipfile.ZipFile(carpeta / "matches.zip") as archivo:
        partidos = json.load(archivo.open(f"matches_{pais}.json"))
    fechas = {int(p["wyId"]): p["dateutc"][:10] for p in partidos if p.get("status") == "Played"
              and p.get("competitionId") == competicion and p.get("seasonId") == temporada
              and p.get("duration") == "Regular"}
    if len(fechas) != cantidad:
        raise RuntimeError(f"Muestra inesperada para {pais}.")
    secuencias = defaultdict(list)
    with zipfile.ZipFile(carpeta / "events.zip") as archivo, archivo.open(f"events_{pais}.json") as fuente:
        for evento in ijson.items(fuente, "item", use_float=True):
            partido = int(evento.get("matchId", -1))
            tipo = evento.get("eventName")
            if partido not in fechas or evento.get("matchPeriod") not in ("1H", "2H"):
                continue
            # Los demás eventos solo interrumpen la cadena cuando indican pérdida
            # de posesión, interrupción o una acción del rival.
            if tipo not in ("Pass", "Shot"):
                secuencias[(partido, evento["matchPeriod"])].append((
                    float(evento["eventSec"]), int(evento["id"]), int(evento.get("teamId") or -1),
                    -1, "Barrera" if tipo in ("Interruption", "Foul", "Offside", "Free Kick") else "Otro",
                    -1, -1, False, False))
                continue
            posiciones = evento.get("positions") or []
            origen = zona(posiciones[0]) if posiciones else -1
            etiquetas = {int(t["id"]) for t in evento.get("tags", []) if "id" in t}
            acierto = base.etiqueta_pase(evento.get("tags", [])) if tipo == "Pass" else None
            # Un pase ambiguo corta la secuencia para evitar conexiones ficticias.
            if tipo == "Pass" and acierto is None:
                origen = -1
            destino = zona(posiciones[1]) if len(posiciones) > 1 else -1
            secuencias[(partido, evento["matchPeriod"])].append((
                float(evento["eventSec"]), int(evento["id"]), int(evento["teamId"]),
                int(evento.get("playerId") or -1), tipo, origen, destino, acierto == 1, 101 in etiquetas))
    acciones = []
    for (partido, periodo), eventos in sorted(secuencias.items()):
        eventos.sort(key=lambda e: (e[0], e[1]))
        siguiente = [-1] * len(eventos)
        # La búsqueda se detiene ante un evento rival o una interrupción.
        for i in range(len(eventos) - 1):
            actual, posterior = eventos[i], eventos[i + 1]
            if not (actual[4] == "Pass" and actual[7] and actual[5] >= 0):
                continue
            j = i + 1
            while j < len(eventos):
                posterior = eventos[j]
                if posterior[2] != actual[2] or posterior[4] == "Barrera" or posterior[0] - actual[0] > MAX_SEGUNDOS:
                    break
                if posterior[4] in ("Pass", "Shot"):
                    if posterior[5] >= 0:
                        siguiente[i] = j
                    break
                j += 1
        objetivos = np.zeros(len(eventos), dtype=np.int8)
        for i in range(len(eventos) - 1, -1, -1):
            j, pasos = i, 0
            while j >= 0 and pasos < HORIZONTE:
                e = eventos[j]
                if e[4] == "Shot":
                    objetivos[i] = int(e[8])
                    break
                j, pasos = siguiente[j], pasos + 1
        for i, e in enumerate(eventos):
            if e[5] < 0:
                continue
            j = siguiente[i]
            proxima_zona = eventos[j][5] if j >= 0 else -1
            acciones.append((partido, fechas[partido], e[2], e[3], e[4], e[5], e[6],
                             e[7], bool(e[8] and e[4] == "Shot"), proxima_zona, int(objetivos[i])))
    if not acciones:
        raise RuntimeError("No hay acciones utilizables.")
    return acciones, fechas


def ajustar(acciones: list) -> tuple[np.ndarray, np.ndarray]:
    """Calcula valores a cinco acciones mediante transiciones observadas."""
    n = NX * NY
    cuenta = np.zeros(n)
    goles = np.zeros(n)
    transiciones = np.zeros((n, n))
    objetivos = np.zeros(n)
    for _, _, _, _, tipo, origen, _, _, gol, siguiente, objetivo in acciones:
        cuenta[origen] += 1
        goles[origen] += gol
        objetivos[origen] += objetivo
        if tipo == "Pass" and siguiente >= 0:
            transiciones[origen, siguiente] += 1
    # Las celdas vacías conservan valor cero y se identifican en la salida.
    denominador = np.maximum(cuenta, 1)
    transiciones /= denominador[:, None]
    recompensa = goles / denominador
    valores = np.zeros(n)
    for _ in range(HORIZONTE):
        valores = recompensa + transiciones @ valores
    referencia = (objetivos + 20 * np.mean([a[10] for a in acciones])) / (cuenta + 20)
    return valores, referencia


def evaluar(acciones: list, valores: np.ndarray, referencia: np.ndarray) -> dict:
    """Mide probabilidades a cinco acciones en partidos no usados en el ajuste."""
    y = np.asarray([a[10] for a in acciones])
    pred = np.asarray([valores[a[5]] for a in acciones])
    ref = np.asarray([referencia[a[5]] for a in acciones])
    partidos = np.asarray([a[0] for a in acciones])
    def metricas(p: np.ndarray) -> dict:
        return {"brier": round(float(brier_score_loss(y, p)), 6),
                "log_loss": round(float(log_loss(y, np.clip(p, 1e-8, 1 - 1e-8), labels=[0, 1])), 6),
                "auc": round(float(roc_auc_score(y, p)), 4) if len(np.unique(y)) == 2 else None,
                "media": round(float(p.mean()), 5)}
    _, indices = np.unique(partidos, return_inverse=True)
    diferencias = np.bincount(indices, weights=(pred-y)**2 - (ref-y)**2) / np.bincount(indices)
    rng = np.random.default_rng(SEMILLA)
    medias = [rng.choice(diferencias, len(diferencias), replace=True).mean() for _ in range(3000)]
    return {"acciones": len(y), "partidos": len(diferencias), "frecuencia": round(float(y.mean()), 5),
            "amenaza": metricas(pred), "referencia_zona": metricas(ref),
            "diferencia_brier_partido": round(float(diferencias.mean()), 6),
            "intervalo_95": [round(float(v), 6) for v in np.quantile(medias, [0.025, 0.975])]}


def analizar(carpeta: Path) -> dict:
    """Ajusta en fechas tempranas de España y evalúa en fechas tardías e Italia."""
    for especificacion in [*base.ARCHIVOS.values(), perfiles.JUGADORES, perfiles.EQUIPOS]:
        base.comprobar_licencia(especificacion["doi"])
        if base.sha256(carpeta / especificacion["nombre"]) != especificacion["sha256"]:
            raise RuntimeError("Una huella de origen no coincide.")
    base.comprobar_diccionario_tags(carpeta / "tags2name.csv")
    espana, fechas = cargar(carpeta, "Spain")
    italia, _ = cargar(carpeta, "Italy")
    dias = sorted(set(fechas.values()))
    corte = dias[int(len(dias) * 0.7)]
    ajuste = [a for a in espana if a[1] < corte]
    prueba = [a for a in espana if a[1] >= corte]
    valores, referencia = ajustar(ajuste)
    exposicion, _ = perfiles.cargar_partidos(carpeta)
    jugadores = {int(p["wyId"]): p for p in json.loads((carpeta / "players.json").read_text(encoding="utf-8"))}
    equipos = {int(e["wyId"]): perfiles.nombre_publico(e["name"]) for e in
               json.loads((carpeta / "teams.json").read_text(encoding="utf-8"))}
    minutos = defaultdict(int)
    equipos_jugador = defaultdict(set)
    for (partido, equipo, jugador), tiempo in exposicion.items():
        if fechas[partido] >= corte:
            minutos[jugador] += tiempo
            equipos_jugador[jugador].add(equipos.get(equipo, "Equipo sin nombre"))
    sumas = defaultdict(lambda: [0, 0.0, 0, 0])
    por_partido = defaultdict(lambda: defaultdict(float))
    for partido, fecha, equipo, jugador, tipo, origen, destino, acierto, _, _, _ in prueba:
        if tipo != "Pass" or (partido, equipo, jugador) not in exposicion:
            continue
        fila = sumas[jugador]
        fila[0] += 1
        if acierto and destino < 0:
            fila[2] += 1
            continue
        fila[1] += (valores[destino] if acierto else 0) - valores[origen]
        por_partido[jugador][partido] += float((valores[destino] if acierto else 0) - valores[origen])
        fila[3] += 1
    minutos_partido = defaultdict(dict)
    for (partido, equipo, jugador), tiempo in exposicion.items():
        if fechas[partido] >= corte:
            minutos_partido[jugador][partido] = tiempo
    candidatos = []
    for j, (n, suma, sin_destino, validos) in sumas.items():
        if minutos[j] < 450 or validos < 50 or j not in jugadores:
            continue
        p = jugadores[j]
        partidos_j = sorted(minutos_partido[j])
        matriz = np.asarray([(por_partido[j].get(m, 0), minutos_partido[j][m]) for m in partidos_j])
        rng = np.random.default_rng(SEMILLA + j)
        indices = rng.integers(0, len(matriz), size=(1000, len(matriz)))
        remuestras = matriz[indices].sum(axis=1)
        intervalo = np.quantile(90 * remuestras[:, 0] / remuestras[:, 1], [0.025, 0.975])
        candidatos.append({"nombre": perfiles.nombre_publico(p["shortName"]), "rol": p["role"]["code2"],
                           "equipos": sorted(equipos_jugador[j]), "minutos": minutos[j], "pases": n,
                           "validos": validos, "sin_destino": sin_destino,
                           "amenaza_90": round(float(90 * suma / minutos[j]), 4),
                           "intervalo_95": [round(float(v), 4) for v in intervalo]})
    return {"corte": corte, "rejilla": {"x": NX, "y": NY}, "horizonte": HORIZONTE,
            "segundos_maximos": MAX_SEGUNDOS, "valores": np.round(valores, 6).tolist(),
            "evaluacion_temporal": evaluar(prueba, valores, referencia),
            "evaluacion_italia": evaluar(italia, valores, referencia),
            "acciones_ajuste": len(ajuste), "perfiles": sorted(candidatos, key=lambda p: p["nombre"])}


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--datos", type=Path, default=RAIZ / "datos")
    parser.add_argument("--salida", type=Path, default=RAIZ.parent / "amenaza-datos.js")
    args = parser.parse_args()
    resultado = analizar(args.datos)
    args.salida.write_text("// Resultados agregados de amenaza espacial.\nwindow.AMENAZA_DATOS = "
                           + json.dumps(resultado, ensure_ascii=False, indent=2, allow_nan=False) + ";\n", encoding="utf-8")
    print(f"Perfiles del periodo de examen {len(resultado['perfiles'])}. Corte {resultado['corte']}.")


if __name__ == "__main__":
    main()
