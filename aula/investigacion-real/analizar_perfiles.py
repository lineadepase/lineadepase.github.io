"""Compara perfiles históricos de pase con datos abiertos de Wyscout.

Los archivos originales permanecen en la carpeta local ignorada por Git.
La salida contiene únicamente resúmenes por jugador, nunca eventos individuales.
"""
from __future__ import annotations

import argparse
import json
import re
import zipfile
from collections import defaultdict
from pathlib import Path

import ijson
import numpy as np
from scipy.sparse import hstack
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import brier_score_loss, log_loss, roc_auc_score
from sklearn.model_selection import GroupKFold
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from scipy.stats import spearmanr
from threadpoolctl import threadpool_limits

import analizar_pases as base

RAIZ = Path(__file__).resolve().parent
JUGADORES = {
    "doi": "10.6084/m9.figshare.7765196.v3", "figshare_id": 7765196,
    "nombre": "players.json", "bytes": 1737347,
    "sha256": "877a111cb1005b73df5645e9338bd74fb4b496bace2fbc545a72abb3b73efa2e",
}
EQUIPOS = {
    "doi": "10.6084/m9.figshare.7765310.v3", "figshare_id": 7765310,
    "nombre": "teams.json", "bytes": 27404,
    "sha256": "9f7a4a3b3d92c0be33f40613ad6e6eb4316c3b9771ec74c61a22c9b8ece23a4d",
}
MIN_MINUTOS = 900
MIN_PASES = 100
PRIOR_PASES = 200
SEMILLA = 20261215


def nombre_publico(texto: str) -> str:
    """Normaliza secuencias Unicode literales presentes en algunos nombres."""
    return re.sub(r"\\u([0-9a-fA-F]{4})", lambda m: chr(int(m.group(1), 16)), texto).strip()


def minutos_equipo(formacion: dict) -> dict[int, int]:
    """Estima minutos nominales con cambios y expulsiones, sin descuento añadido.

    Se rechazan cambios incoherentes para evitar asignar exposición ficticia.
    Las expulsiones registradas en el acta terminan la participación.
    """
    titulares = [int(p["playerId"]) for p in formacion.get("lineup", [])]
    suplentes = {int(p["playerId"]) for p in formacion.get("bench", [])}
    if len(titulares) != 11 or len(set(titulares)) != 11 or set(titulares) & suplentes:
        raise ValueError("Alineación incompleta o duplicada")
    entradas = {p: 0 for p in titulares}
    salidas = {}
    cambios = sorted(formacion.get("substitutions", []), key=lambda c: int(c["minute"]))
    for cambio in cambios:
        sale, entra, minuto = int(cambio["playerOut"]), int(cambio["playerIn"]), int(cambio["minute"])
        if not 0 <= minuto <= 120 or sale not in entradas or sale in salidas or entra not in suplentes or entra in entradas:
            raise ValueError("Cambio incoherente")
        minuto = min(minuto, 90)
        salidas[sale] = minuto
        entradas[entra] = minuto
    for p in formacion.get("lineup", []) + formacion.get("bench", []):
        tarjeta = int(p.get("redCards") or 0)
        jugador = int(p["playerId"])
        if tarjeta > 0 and jugador in entradas:
            if tarjeta < entradas[jugador] or tarjeta > 120 or jugador in salidas:
                raise ValueError("Expulsión incoherente")
            salidas[jugador] = min(tarjeta, 90)
    return {p: max(0, salidas.get(p, 90) - inicio) for p, inicio in entradas.items()}


def cargar_partidos(carpeta: Path) -> tuple[dict, dict]:
    """Recupera exposición por partido y equipo de la temporada elegida."""
    with zipfile.ZipFile(carpeta / "matches.zip") as archivo:
        partidos = json.load(archivo.open("matches_Spain.json"))
    exposicion, resumen = {}, {"partidos": 0, "equipos_partido_excluidos": 0}
    for partido in partidos:
        if (partido.get("status"), partido.get("competitionId"), partido.get("seasonId"),
                partido.get("duration")) != ("Played", 795, 181144, "Regular"):
            continue
        resumen["partidos"] += 1
        for equipo in partido["teamsData"].values():
            try:
                minutos = minutos_equipo(equipo["formation"])
            except (KeyError, TypeError, ValueError):
                resumen["equipos_partido_excluidos"] += 1
                continue
            for jugador, minutos_jugados in minutos.items():
                if minutos_jugados:
                    exposicion[(int(partido["wyId"]), int(equipo["teamId"]), jugador)] = minutos_jugados
    if resumen["partidos"] != 380:
        raise RuntimeError("La temporada no contiene los 380 partidos previstos.")
    return exposicion, resumen


def cargar_rivales(carpeta: Path) -> dict:
    """Relaciona cada equipo con su rival en los partidos de la muestra."""
    with zipfile.ZipFile(carpeta / "matches.zip") as archivo:
        partidos = json.load(archivo.open("matches_Spain.json"))
    rivales = {}
    for partido in partidos:
        if (partido.get("status"), partido.get("competitionId"), partido.get("seasonId"),
                partido.get("duration")) != ("Played", 795, 181144, "Regular"):
            continue
        equipos = [int(e["teamId"]) for e in partido["teamsData"].values()]
        if len(equipos) != 2 or equipos[0] == equipos[1]:
            raise RuntimeError("Partido sin dos equipos distintos.")
        for equipo, rival in (equipos, equipos[::-1]):
            rivales[(int(partido["wyId"]), equipo)] = rival
    return rivales


def ajustar_fuera_de_partido(X: np.ndarray, y: np.ndarray, partidos: np.ndarray) -> np.ndarray:
    """Calcula probabilidades fuera de muestra con cinco grupos de partidos."""
    pred = np.empty(len(y))
    with threadpool_limits(limits=2):
        for ajuste, examen in GroupKFold(n_splits=5).split(X, y, partidos):
            modelo = make_pipeline(StandardScaler(), LogisticRegression(max_iter=500, random_state=SEMILLA))
            modelo.fit(X[ajuste], y[ajuste])
            pred[examen] = modelo.predict_proba(X[examen])[:, 1]
    return pred


def predecir_contexto(X: np.ndarray, y: np.ndarray, contexto: np.ndarray,
                       prueba: np.ndarray, contexto_prueba: np.ndarray) -> np.ndarray:
    """Ajusta escalas y categorías exclusivamente con los datos de entrenamiento."""
    escala = StandardScaler().fit(X)
    categorias = OneHotEncoder(handle_unknown="ignore").fit(contexto)
    entrenamiento = hstack([escala.transform(X), categorias.transform(contexto)], format="csr")
    examen = hstack([escala.transform(prueba), categorias.transform(contexto_prueba)], format="csr")
    modelo = LogisticRegression(max_iter=500, random_state=SEMILLA)
    modelo.fit(entrenamiento, y)
    return modelo.predict_proba(examen)[:, 1]


def ajustar_contexto(X: np.ndarray, y: np.ndarray, contexto: np.ndarray, partidos: np.ndarray) -> np.ndarray:
    """Estima el acierto con origen, equipo y tipo de pase en partidos separados."""
    pred = np.empty(len(y))
    with threadpool_limits(limits=2):
        for ajuste, examen in GroupKFold(n_splits=5).split(X, y, partidos):
            pred[examen] = predecir_contexto(X[ajuste], y[ajuste], contexto[ajuste], X[examen], contexto[examen])
    return pred


def metricas_contexto(y: np.ndarray, origen: np.ndarray, contexto: np.ndarray, partidos: np.ndarray,
                      nombre_base: str = "origen", nombre_modelo: str = "contexto") -> dict:
    """Resume el error fuera de partido y su diferencia con remuestreo por encuentro."""
    def medir(p: np.ndarray) -> dict:
        return {"brier": round(float(brier_score_loss(y, p)), 5),
                "log_loss": round(float(log_loss(y, p)), 5),
                "auc": round(float(roc_auc_score(y, p)), 5)}
    _, grupos = np.unique(partidos, return_inverse=True)
    diferencias = np.bincount(grupos, weights=(contexto-y)**2 - (origen-y)**2) / np.bincount(grupos)
    generador = np.random.default_rng(SEMILLA)
    medias = [generador.choice(diferencias, size=len(diferencias), replace=True).mean() for _ in range(3000)]
    return {nombre_base: medir(origen), nombre_modelo: medir(contexto),
            "diferencia_brier_por_partido": round(float(diferencias.mean()), 5),
            "intervalo_95": [round(float(v), 5) for v in np.quantile(medias, [0.025, 0.975])],
            "partidos": len(diferencias), "remuestras": 3000}


def intervalo(partidos: list[tuple], media_rol: float, semilla: int) -> list[float]:
    """Remuestrea partidos completos y aplica la misma regularización a cada muestra."""
    matriz = np.asarray(partidos, dtype=float)
    generador = np.random.default_rng(semilla)
    indices = generador.integers(0, len(matriz), size=(1000, len(matriz)))
    sumas = matriz[indices].sum(axis=1)
    diferencias = 100 * (sumas[:, 1] - sumas[:, 2])
    ajustadas = (diferencias + PRIOR_PASES * media_rol) / (sumas[:, 0] + PRIOR_PASES)
    return [round(float(v), 2) for v in np.quantile(ajustadas, [0.025, 0.975])]


def sensibilidad_prior(filas: dict, elegibles: set, jugadores: dict, medias: dict) -> dict:
    """Compara el orden al variar el peso de la media de demarcación."""
    salida = {}
    for rol in ("GK", "DF", "MD", "FW"):
        grupo = sorted(j for j in elegibles if jugadores[j]["role"]["code2"] == rol)
        if len(grupo) < 3:
            continue
        puntuaciones = {}
        for prior in (0, 200, 500):
            valores = []
            for j in grupo:
                n, aciertos, _, _, esperados, *_ = np.asarray(filas[j]).sum(axis=0)
                valores.append((100 * (aciertos - esperados) + prior * medias[rol]) / (n + prior))
            puntuaciones[prior] = np.asarray(valores)
        base_orden = set(np.argsort(-puntuaciones[200], kind="stable")[:10])
        salida[rol] = {}
        for prior in (0, 500):
            orden = set(np.argsort(-puntuaciones[prior], kind="stable")[:10])
            correlacion = spearmanr(puntuaciones[200], puntuaciones[prior]).statistic
            salida[rol][str(prior)] = {"correlacion": round(float(correlacion), 3) if np.isfinite(correlacion) else None,
                                      "coincidencias_10": len(base_orden & orden), "total": len(base_orden)}
    return salida


def evaluar_estabilidad(carpeta: Path, X: np.ndarray, y: np.ndarray, grupos: np.ndarray,
                        autores: np.ndarray, exposicion: dict, jugadores: dict,
                        contexto: np.ndarray | None = None) -> dict:
    """Compara perfiles tempranos con resultados posteriores sin usar el futuro al ajustar."""
    with zipfile.ZipFile(carpeta / "matches.zip") as archivo:
        partidos = json.load(archivo.open("matches_Spain.json"))
    fechas = {int(p["wyId"]): p["dateutc"][:10] for p in partidos
              if p.get("status") == "Played" and p.get("competitionId") == 795 and p.get("seasonId") == 181144}
    dias = sorted(set(fechas.values()))
    corte = dias[int(len(dias) * 0.7)]
    temprano = np.asarray([fechas[int(g)] < corte for g in grupos])
    if len(set(y[temprano])) != 2 or not (~temprano).any():
        raise RuntimeError("La división temporal no contiene las clases necesarias.")
    pred = np.empty(len(y))
    if contexto is None:
        pred[temprano] = ajustar_fuera_de_partido(X[temprano], y[temprano], grupos[temprano])
        with threadpool_limits(limits=2):
            modelo = make_pipeline(StandardScaler(), LogisticRegression(max_iter=500, random_state=SEMILLA))
            modelo.fit(X[temprano], y[temprano])
            pred[~temprano] = modelo.predict_proba(X[~temprano])[:, 1]
    else:
        pred[temprano] = ajustar_contexto(X[temprano], y[temprano], contexto[temprano], grupos[temprano])
        with threadpool_limits(limits=2):
            pred[~temprano] = predecir_contexto(X[temprano], y[temprano], contexto[temprano],
                                               X[~temprano], contexto[~temprano])
    tiempos = defaultdict(lambda: [0, 0])
    for (partido, equipo, jugador), minutos in exposicion.items():
        tiempos[jugador][int(fechas[partido] >= corte)] += minutos
    sumas = defaultdict(lambda: np.zeros(3))
    for jugador, periodo, acierto, esperado in zip(autores, ~temprano, y, pred):
        sumas[(int(jugador), int(periodo))] += (1, acierto, esperado)
    elegibles = [j for j in tiempos if min(tiempos[j]) >= 450
                 and all(sumas[(j, k)][0] >= 50 for k in (0, 1))
                 and jugadores.get(j, {}).get("role", {}).get("code2") in {"GK", "DF", "MD", "FW"}]
    medias = {}
    for rol in ("GK", "DF", "MD", "FW"):
        total = sum((sumas[(j, 0)] for j in elegibles if jugadores[j]["role"]["code2"] == rol), np.zeros(3))
        medias[rol] = 100 * (total[1] - total[2]) / total[0] if total[0] else 0
    valores, por_rol = [], defaultdict(list)
    for j in elegibles:
        n, aciertos, esperados = sumas[(j, 0)]
        n2, aciertos2, esperados2 = sumas[(j, 1)]
        rol = jugadores[j]["role"]["code2"]
        ajustado = (100 * (aciertos - esperados) + PRIOR_PASES * medias[rol]) / (n + PRIOR_PASES)
        fila = (ajustado, 100 * aciertos / n, 100 * (aciertos2 - esperados2) / n2)
        valores.append(fila)
        por_rol[rol].append(fila)
    def correlacion(filas: list) -> float | None:
        matriz = np.asarray(filas)
        if len(matriz) < 3 or any(np.ptp(matriz[:, i]) == 0 for i in range(3)):
            return None
        return round(float(spearmanr(matriz[:, 0], matriz[:, 2]).statistic), 3)
    def correlacion_bruta(filas: list) -> float | None:
        return correlacion([(b, a, c) for a, b, c in filas])
    return {"fecha_corte": corte, "jugadores": len(valores),
            "min_minutos_periodo": 450, "min_pases_periodo": 50,
            "spearman_ajustada": correlacion(valores), "spearman_acierto_bruto": correlacion_bruta(valores),
            "por_rol": {rol: {"jugadores": len(filas), "spearman_ajustada": correlacion(filas),
                              "spearman_acierto_bruto": correlacion_bruta(filas)}
                        for rol, filas in sorted(por_rol.items())}}


def analizar(carpeta: Path) -> dict:
    """Calcula perfiles comparables por demarcación general y volumen."""
    for especificacion in [*base.ARCHIVOS.values(), JUGADORES, EQUIPOS]:
        base.comprobar_licencia(especificacion["doi"])
        if base.sha256(carpeta / especificacion["nombre"]) != especificacion["sha256"]:
            raise RuntimeError("La huella de un archivo no coincide con la versión revisada.")
    base.comprobar_diccionario_tags(carpeta / "tags2name.csv")
    jugadores = {int(p["wyId"]): p for p in json.loads((carpeta / "players.json").read_text(encoding="utf-8"))}
    equipos = {int(e["wyId"]): nombre_publico(e["name"]) for e in
               json.loads((carpeta / "teams.json").read_text(encoding="utf-8"))}
    exposicion, resumen = cargar_partidos(carpeta)
    rivales = cargar_rivales(carpeta)
    minutos = defaultdict(int)
    partidos_jugador = defaultdict(set)
    equipos_jugador = defaultdict(lambda: defaultdict(int))
    for (partido, equipo, jugador), tiempo in exposicion.items():
        minutos[jugador] += tiempo
        partidos_jugador[jugador].add(partido)
        equipos_jugador[jugador][equipo] += tiempo
    X, y, grupos, autores, avances, contexto, zonas = [], [], [], [], [], [], []
    contexto_rival = []
    with zipfile.ZipFile(carpeta / "events.zip") as archivo, archivo.open("events_Spain.json") as fuente:
        for evento in ijson.items(fuente, "item", use_float=True):
            if evento.get("eventName") != "Pass":
                continue
            clave = (int(evento.get("matchId", -1)), int(evento.get("teamId", -1)), int(evento.get("playerId") or -1))
            if clave not in exposicion or clave[2] not in jugadores:
                continue
            etiqueta = base.etiqueta_pase(evento.get("tags", []))
            if etiqueta is None:
                continue
            try:
                posiciones = evento["positions"]
                x, y0 = float(posiciones[0]["x"]), float(posiciones[0]["y"])
                if not (0 <= x <= 100 and 0 <= y0 <= 100):
                    continue
            except (KeyError, IndexError, TypeError, ValueError):
                continue
            avance = False
            try:
                final = float(posiciones[1]["x"])
                avance = etiqueta == 1 and 0 <= final <= 100 and final - x >= 10
            except (KeyError, IndexError, TypeError, ValueError):
                pass
            X.append(base.variables_desde_origen(x, y0))
            y.append(etiqueta)
            grupos.append(clave[0])
            autores.append(clave[2])
            avances.append(avance)
            contexto.append((str(clave[1]), str(evento.get("subEventId", "desconocido"))))
            contexto_rival.append((str(clave[1]), str(evento.get("subEventId", "desconocido")),
                                   str(rivales[(clave[0], clave[1])])))
            zonas.append(0 if x < 100 / 3 else 1 if x < 200 / 3 else 2)
    X, y, grupos = np.asarray(X), np.asarray(y), np.asarray(grupos)
    autores, avances = np.asarray(autores), np.asarray(avances)
    pred = ajustar_fuera_de_partido(X, y, grupos)
    contexto = np.asarray(contexto)
    pred_contexto = ajustar_contexto(X, y, contexto, grupos)
    evaluacion_contexto = metricas_contexto(y, pred, pred_contexto, grupos)
    contexto_rival = np.asarray(contexto_rival)
    pred_rival = ajustar_contexto(X, y, contexto_rival, grupos)
    evaluacion_rival = metricas_contexto(y, pred_contexto, pred_rival, grupos, "contexto", "rival")
    estabilidad = evaluar_estabilidad(carpeta, X, y, grupos, autores, exposicion, jugadores)
    estabilidad_contexto = evaluar_estabilidad(carpeta, X, y, grupos, autores, exposicion, jugadores, contexto)
    estabilidad_rival = evaluar_estabilidad(carpeta, X, y, grupos, autores, exposicion, jugadores, contexto_rival)
    por_partido = defaultdict(lambda: [0, 0, 0.0, 0, 0.0, 0, 0, 0])
    for jugador, partido, acierto, esperado, esperado_contexto, avance, zona in zip(
            autores, grupos, y, pred, pred_contexto, avances, zonas):
        fila = por_partido[(int(jugador), int(partido))]
        fila[0] += 1
        fila[1] += int(acierto)
        fila[2] += float(esperado)
        fila[3] += int(avance)
        fila[4] += float(esperado_contexto)
        fila[5 + zona] += 1
    # Los partidos sin pases válidos también forman parte de la exposición.
    for partido, equipo, jugador in exposicion:
        por_partido[(jugador, partido)]
    elegibles = {j for j in minutos if minutos[j] >= MIN_MINUTOS and j in jugadores
                 and jugadores[j].get("role", {}).get("code2") in {"GK", "DF", "MD", "FW"}}
    filas = defaultdict(list)
    for (jugador, partido), fila in por_partido.items():
        filas[jugador].append(fila)
    elegibles = {j for j in elegibles if sum(f[0] for f in filas[j]) >= MIN_PASES}
    medias, medias_contexto = {}, {}
    for rol in ("GK", "DF", "MD", "FW"):
        grupo = [f for j in elegibles if jugadores[j]["role"]["code2"] == rol for f in filas[j]]
        medias[rol] = 100 * sum(f[1] - f[2] for f in grupo) / sum(f[0] for f in grupo) if grupo else 0
        medias_contexto[rol] = 100 * sum(f[1] - f[4] for f in grupo) / sum(f[0] for f in grupo) if grupo else 0
    sensibilidad = sensibilidad_prior(filas, elegibles, jugadores, medias_contexto)
    perfiles = []
    for j in sorted(elegibles):
        jugador, filas_j = jugadores[j], filas[j]
        rol = jugador["role"]["code2"]
        intentos, aciertos, esperados, avances_j, esperados_c, *zonas_j = np.asarray(filas_j).sum(axis=0)
        bruto = 100 * (aciertos - esperados) / intentos
        ajustado = (intentos * bruto + PRIOR_PASES * medias[rol]) / (intentos + PRIOR_PASES)
        ajustado_contexto = (100 * (aciertos - esperados_c) + PRIOR_PASES * medias_contexto[rol]) / (intentos + PRIOR_PASES)
        perfiles.append({
            "nombre": nombre_publico(jugador["shortName"]), "rol": rol, "minutos": minutos[j],
            "equipos": [equipos.get(e, "Equipo sin nombre") for e in
                        sorted(equipos_jugador[j], key=lambda e: -equipos_jugador[j][e])],
            "partidos": len(partidos_jugador[j]), "pases": int(intentos),
            "acierto": round(float(100 * aciertos / intentos), 2),
            "diferencia": round(float(bruto), 2), "ajustada": round(float(ajustado), 2),
            "intervalo": intervalo(filas_j, medias[rol], SEMILLA + j),
            "avances_90": round(float(90 * avances_j / minutos[j]), 2),
            "pases_90": round(float(90 * intentos / minutos[j]), 2),
            "zonas": [round(float(100 * z / intentos), 2) for z in zonas_j],
            "ajustada_contexto": round(float(ajustado_contexto), 2),
            "intervalo_contexto": intervalo([(f[0], f[1], f[4]) for f in filas_j], medias_contexto[rol], SEMILLA + j),
        })
    return {"temporada": "LaLiga 2017/18", "resumen": resumen, "pases_modelados": len(y),
            "min_minutos": MIN_MINUTOS, "min_pases": MIN_PASES, "prior": PRIOR_PASES,
            "estabilidad_temporal": estabilidad,
            "evaluacion_contexto": evaluacion_contexto,
            "estabilidad_contexto": estabilidad_contexto,
            "evaluacion_rival": evaluacion_rival, "estabilidad_rival": estabilidad_rival,
            "sensibilidad_prior": sensibilidad,
            "perfiles": perfiles}


def main() -> None:
    """Genera exclusivamente el resumen público utilizado por el explorador."""
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--datos", type=Path, default=RAIZ / "datos")
    parser.add_argument("--salida", type=Path, default=RAIZ.parent / "perfiles-pase-datos.js")
    parser.add_argument("--descargar", action="store_true", help="Obtiene los archivos fijados en la carpeta local.")
    args = parser.parse_args()
    if args.descargar:
        args.datos.mkdir(parents=True, exist_ok=True)
        for especificacion in [*base.ARCHIVOS.values(), JUGADORES, EQUIPOS]:
            base.comprobar_licencia(especificacion["doi"])
            base.obtener_archivo(especificacion, args.datos)
    resultado = analizar(args.datos)
    contenido = json.dumps(resultado, ensure_ascii=False, indent=2, allow_nan=False)
    args.salida.write_text("// Resumen agregado de la temporada 2017/18.\nwindow.PERFILES_PASE = " + contenido + ";\n", encoding="utf-8")
    print(f"Perfiles elegibles {len(resultado['perfiles'])}. Pases modelados {resultado['pases_modelados']}.")


if __name__ == "__main__":
    main()
