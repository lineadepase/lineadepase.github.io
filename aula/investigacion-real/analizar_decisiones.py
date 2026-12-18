"""Entrena un modelo geométrico de pases para explorar destinos hipotéticos."""
from __future__ import annotations

import argparse
import json
import zipfile
from pathlib import Path

import ijson
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import brier_score_loss, log_loss, roc_auc_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

import analizar_pases as base
import analizar_amenaza as amenaza
from threadpoolctl import threadpool_limits

RAIZ = Path(__file__).resolve().parent


def variables(x: float, y: float, u: float, v: float) -> list[float]:
    """Describe el origen y destino normalizados de un pase."""
    dx, dy = u - x, v - y
    return [x, y, dx, dy, abs(dy), (dx * dx + dy * dy) ** 0.5, dx * dx / 100, dy * dy / 100]


def celda_apoyo(x: float, y: float) -> int:
    """Agrupa el campo en doce zonas para contar ejemplos cercanos."""
    return min(3, max(0, int(x / 25))) * 3 + min(2, max(0, int(y / (100 / 3))))


def utilidad(probabilidad: float, origen: float, destino: float) -> float:
    """Valora un destino con pérdida de posesión de valor cero si falla."""
    return probabilidad * destino - origen


def cargar(carpeta: Path, pais: str) -> tuple[np.ndarray, np.ndarray, np.ndarray, np.ndarray]:
    """Recupera pases con etiqueta inequívoca y dos coordenadas válidas."""
    competicion, temporada, cantidad = amenaza.LIGAS[pais]
    with zipfile.ZipFile(carpeta / "matches.zip") as archivo:
        partidos = json.load(archivo.open(f"matches_{pais}.json"))
    fechas = {int(p["wyId"]): p["dateutc"][:10] for p in partidos if p.get("status") == "Played"
              and p.get("competitionId") == competicion and p.get("seasonId") == temporada
              and p.get("duration") == "Regular"}
    if len(fechas) != cantidad:
        raise RuntimeError("La muestra de partidos no coincide con la prevista.")
    X, y, grupos, dias = [], [], [], []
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
            X.append(variables(x, y0, u, v))
            y.append(etiqueta)
            grupos.append(partido)
            dias.append(fechas[partido])
    return np.asarray(X), np.asarray(y), np.asarray(grupos), np.asarray(dias)


def evaluar(y: np.ndarray, pred: np.ndarray, grupos: np.ndarray, tasa: float) -> dict:
    """Compara con la frecuencia de acierto del ajuste por partido."""
    diferencia = (pred - y) ** 2 - (tasa - y) ** 2
    _, indices = np.unique(grupos, return_inverse=True)
    por_partido = np.bincount(indices, weights=diferencia) / np.bincount(indices)
    rng = np.random.default_rng(20261218)
    remuestras = [rng.choice(por_partido, len(por_partido), replace=True).mean() for _ in range(3000)]
    return {"pases": len(y), "partidos": len(por_partido), "acierto": round(float(y.mean()), 5),
            "brier": round(float(brier_score_loss(y, pred)), 6),
            "brier_referencia": round(float(brier_score_loss(y, np.full(len(y), tasa))), 6),
            "log_loss": round(float(log_loss(y, pred)), 6), "auc": round(float(roc_auc_score(y, pred)), 4),
            "diferencia_por_partido": round(float(por_partido.mean()), 6),
            "intervalo_95": [round(float(z), 6) for z in np.quantile(remuestras, [0.025, 0.975])]}


def analizar(carpeta: Path) -> dict:
    """Reserva fechas finales y una liga completa para evaluar el modelo."""
    for spec in base.ARCHIVOS.values():
        base.comprobar_licencia(spec["doi"])
        if base.sha256(carpeta / spec["nombre"]) != spec["sha256"]:
            raise RuntimeError("La huella de los datos no coincide.")
    base.comprobar_diccionario_tags(carpeta / "tags2name.csv")
    X, y, grupos, fechas = cargar(carpeta, "Spain")
    dias = sorted(set(fechas))
    corte = dias[int(len(dias) * .7)]
    ajuste = fechas < corte
    with threadpool_limits(limits=2):
        modelo = make_pipeline(StandardScaler(), LogisticRegression(max_iter=500, random_state=20261218))
        modelo.fit(X[ajuste], y[ajuste])
        temporal = evaluar(y[~ajuste], modelo.predict_proba(X[~ajuste])[:, 1], grupos[~ajuste], y[ajuste].mean())
        Xi, yi, gi, _ = cargar(carpeta, "Italy")
        externa = evaluar(yi, modelo.predict_proba(Xi)[:, 1], gi, y[ajuste].mean())
    escala, logistica = modelo.steps[0][1], modelo.steps[1][1]
    coef = logistica.coef_[0] / escala.scale_
    intercepto = float(logistica.intercept_[0] - np.dot(coef, escala.mean_))
    amenaza_datos = (RAIZ.parent / "amenaza-datos.js").read_text(encoding="utf-8")
    valores = json.loads(amenaza_datos.split(" = ", 1)[1].rstrip(";\n"))["valores"]
    # El apoyo cuenta pases del ajuste por zona de origen y destino.
    dx, dy = X[ajuste, 2], X[ajuste, 3]
    origen_x, origen_y = X[ajuste, 0], X[ajuste, 1]
    apoyo = np.zeros((12, 12), dtype=int)
    for x, y0, u, v in zip(origen_x, origen_y, origen_x + dx, origen_y + dy):
        apoyo[celda_apoyo(x, y0), celda_apoyo(u, v)] += 1
    return {"corte": corte, "ajuste_pases": int(ajuste.sum()), "temporal": temporal, "serie_a": externa,
            "coeficientes": [float(v) for v in coef], "intercepto": intercepto, "amenaza": valores,
            "apoyo": apoyo.tolist(),
            "rejilla": [amenaza.NX, amenaza.NY]}


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--datos", type=Path, default=RAIZ / "datos")
    parser.add_argument("--salida", type=Path, default=RAIZ.parent / "decisiones-datos.js")
    args = parser.parse_args()
    resultado = analizar(args.datos)
    args.salida.write_text("// Coeficientes y métricas agregadas.\nwindow.DECISIONES_DATOS = "
                           + json.dumps(resultado, ensure_ascii=False, indent=2, allow_nan=False) + ";\n", encoding="utf-8")
    print("Modelo de decisiones generado.")


if __name__ == "__main__":
    main()
