"""Compara modelos de acierto y calibración con partidos reservados."""
from __future__ import annotations

import argparse
import json
import zipfile
from pathlib import Path

import ijson
import numpy as np
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import brier_score_loss, log_loss, roc_auc_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from threadpoolctl import threadpool_limits

import analizar_decisiones as decision
import analizar_pases as base
import validar_decisiones as validacion

RAIZ = Path(__file__).resolve().parent
LIGAS = {
    "Spain": (795, 181144, 380), "Italy": (524, 181248, 380),
    "England": (364, 181150, 380), "France": (412, 181189, 380),
    "Germany": (426, 181137, 306),
}
TIPOS = ["Simple pass", "High pass", "Head pass", "Cross", "Launch", "Smart pass", "Hand pass"]


def cargar(carpeta: Path, pais: str) -> tuple:
    """Recupera geometría, resultado, partido, fecha y tipo registrado."""
    comp, temporada, cantidad = LIGAS[pais]
    with zipfile.ZipFile(carpeta / "matches.zip") as archivo:
        partidos = json.load(archivo.open(f"matches_{pais}.json"))
    fechas = {int(p["wyId"]): p["dateutc"][:10] for p in partidos
              if (p.get("status"), p.get("competitionId"), p.get("seasonId"), p.get("duration"))
              == ("Played", comp, temporada, "Regular")}
    if len(fechas) != cantidad:
        raise RuntimeError("La muestra de partidos ha cambiado.")
    X, y, grupos, dias, tipos = [], [], [], [], []
    with zipfile.ZipFile(carpeta / "events.zip") as archivo, archivo.open(f"events_{pais}.json") as fuente:
        for evento in ijson.items(fuente, "item", use_float=True):
            partido = int(evento.get("matchId", -1))
            if partido not in fechas or evento.get("eventName") != "Pass":
                continue
            etiqueta = base.etiqueta_pase(evento.get("tags", []))
            if etiqueta is None:
                continue
            try:
                a, b = evento["positions"][:2]
                x, y0, u, v = (float(p[k]) for p in (a, b) for k in ("x", "y"))
                if not all(0 <= z <= 100 for z in (x, y0, u, v)):
                    continue
            except (KeyError, ValueError, TypeError):
                continue
            X.append(decision.variables(x, y0, u, v))
            y.append(etiqueta)
            grupos.append(partido)
            dias.append(fechas[partido])
            tipos.append(evento.get("subEventName", "Sin tipo"))
    return np.asarray(X), np.asarray(y), np.asarray(grupos), np.asarray(dias), np.asarray(tipos)


def logit(p: np.ndarray) -> np.ndarray:
    p = np.clip(p, 1e-6, 1 - 1e-6)
    return np.log(p / (1 - p)).reshape(-1, 1)


def metricas(y: np.ndarray, p: np.ndarray) -> dict:
    bandas = []
    for i in range(10):
        m = np.minimum((p * 10).astype(int), 9) == i
        if m.any():
            bandas.append({"n": int(m.sum()), "previsto": round(float(p[m].mean()), 4),
                           "observado": round(float(y[m].mean()), 4)})
    return {"brier": round(float(brier_score_loss(y, p)), 6),
            "log_loss": round(float(log_loss(y, p)), 6),
            "auc": round(float(roc_auc_score(y, p)), 4) if len(np.unique(y)) == 2 else None,
            "error_calibracion": round(sum(b["n"] * abs(b["previsto"] - b["observado"]) for b in bandas) / len(y), 5),
            "bandas": bandas}


def exportar_impulso(modelo, calibrador) -> dict:
    """Convierte árboles numéricos a reglas simples para el navegador."""
    arboles = []
    for etapa in modelo._predictors:
        nodos = etapa[0].nodes
        if np.any(nodos["is_categorical"]):
            raise RuntimeError("No se admiten divisiones categóricas.")
        arboles.append([
            [float(n["value"])] if n["is_leaf"] else
            [int(n["feature_idx"]), float(n["num_threshold"]), int(n["left"]), int(n["right"])]
            for n in nodos
        ])
    return {"base": float(modelo._baseline_prediction[0, 0]), "arboles": arboles,
            "pendiente": float(calibrador.coef_[0, 0]), "intercepto": float(calibrador.intercept_[0])}


def predecir_exportado(x: np.ndarray, exportado: dict) -> np.ndarray:
    """Comprueba la representación publicada frente al estimador original."""
    z = np.full(len(x), exportado["base"])
    for arbol in exportado["arboles"]:
        for i, fila in enumerate(x):
            nodo = arbol[0]
            while len(nodo) > 1:
                variable, limite, izquierda, derecha = nodo
                nodo = arbol[izquierda if fila[variable] <= limite else derecha]
            z[i] += nodo[0]
    return 1 / (1 + np.exp(-(exportado["pendiente"] * z + exportado["intercepto"])))


def diferencia_brier(y, a, b, grupos) -> list:
    """Compara errores medios por partido mediante remuestreo pareado."""
    _, indices = np.unique(grupos, return_inverse=True)
    diferencia = np.bincount(indices, weights=(a-y)**2 - (b-y)**2) / np.bincount(indices)
    rng = np.random.default_rng(20261218)
    muestras = rng.integers(0, len(diferencia), size=(2000, len(diferencia)))
    return [round(float(diferencia.mean()), 6),
            *[round(float(z), 6) for z in np.quantile(diferencia[muestras].mean(axis=1), [.025, .975])]]


def comparar(carpeta: Path) -> dict:
    for spec in base.ARCHIVOS.values():
        base.comprobar_licencia(spec["doi"])
        if base.sha256(carpeta / spec["nombre"]) != spec["sha256"]:
            raise RuntimeError("La huella de los datos no coincide.")
    base.comprobar_diccionario_tags(carpeta / "tags2name.csv")
    X, y, grupos, fechas, tipos = cargar(carpeta, "Spain")
    dias = sorted(set(fechas))
    corte1, corte2 = dias[int(len(dias) * .6)], dias[int(len(dias) * .8)]
    ajuste, calibrar, examen = fechas < corte1, (fechas >= corte1) & (fechas < corte2), fechas >= corte2
    modelos = {
        "logistica": make_pipeline(StandardScaler(), LogisticRegression(max_iter=500)),
        "impulso": HistGradientBoostingClassifier(max_iter=100, max_leaf_nodes=15, l2_regularization=2,
                                                 random_state=20261218),
    }
    calibradores = {}
    with threadpool_limits(limits=2):
        for nombre, modelo in modelos.items():
            modelo.fit(X[ajuste], y[ajuste])
            p = modelo.predict_proba(X[calibrar])[:, 1]
            calibradores[nombre] = LogisticRegression().fit(logit(p), y[calibrar])
        exportado = exportar_impulso(modelos["impulso"], calibradores["impulso"])
        muestra = X[examen][:500]
        referencia = calibradores["impulso"].predict_proba(logit(modelos["impulso"].predict_proba(muestra)[:, 1]))[:, 1]
        if not np.allclose(predecir_exportado(muestra, exportado), referencia, atol=1e-8):
            raise RuntimeError("La exportación no reproduce las predicciones.")
        resultados = {}
        for pais in LIGAS:
            if pais == "Spain":
                xx, yy, gg, tt = X[examen], y[examen], grupos[examen], tipos[examen]
            else:
                xx, yy, gg, _, tt = cargar(carpeta, pais)
            pred = {}
            for nombre, modelo in modelos.items():
                p = modelo.predict_proba(xx)[:, 1]
                pred[nombre] = p
                pred[nombre + "_calibrado"] = calibradores[nombre].predict_proba(logit(p))[:, 1]
            por_tipo = []
            for tipo in sorted(set(tt)):
                m = tt == tipo
                if m.sum() < 50:
                    continue
                por_tipo.append({"tipo": tipo, "pases": int(m.sum()), "partidos": int(len(np.unique(gg[m]))),
                                 "observado": round(float(yy[m].mean()), 4),
                                 "previsto": round(float(pred["logistica_calibrado"][m].mean()), 4),
                                 "brier": round(float(brier_score_loss(yy[m], pred["logistica_calibrado"][m])), 6)})
            resultados[pais] = {"pases": len(yy), "partidos": len(np.unique(gg)),
                                "modelos": {k: metricas(yy, p) for k, p in pred.items()}, "tipos": por_tipo,
                                "comparacion": diferencia_brier(yy, pred["impulso_calibrado"], pred["logistica"], gg)}
            print(pais, len(yy), flush=True)
    return {"corte_ajuste": corte1, "corte_examen": corte2, "pases_ajuste": int(ajuste.sum()),
            "pases_calibracion": int(calibrar.sum()), "resultados": resultados, "motor": exportado}


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--datos", type=Path, default=RAIZ / "datos")
    parser.add_argument("--salida", type=Path, default=RAIZ.parent / "comparacion-modelos-datos.js")
    args = parser.parse_args()
    salida = comparar(args.datos)
    args.salida.write_text("// Resultados agregados de modelos históricos.\nwindow.COMPARACION_MODELOS = "
                           + json.dumps(salida, ensure_ascii=False, indent=2, allow_nan=False) + ";\n",
                           encoding="utf-8")


if __name__ == "__main__":
    main()
