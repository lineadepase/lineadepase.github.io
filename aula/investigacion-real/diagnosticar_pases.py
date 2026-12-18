"""Diagnostica el modelo publicado en grupos de pases observados."""
from __future__ import annotations

import argparse
import json
from pathlib import Path

import numpy as np
from sklearn.metrics import brier_score_loss
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.linear_model import LogisticRegression
from threadpoolctl import threadpool_limits

import comparar_modelos_pase as comparacion
import analizar_pases as base
import validar_decisiones as validacion

RAIZ = Path(__file__).resolve().parent


def predecir(x: np.ndarray, motor: dict) -> np.ndarray:
    """Evalúa las reglas exportadas sobre una matriz de entradas finitas."""
    z = np.full(len(x), motor["base"])
    indices = np.arange(len(x))
    for arbol in motor["arboles"]:
        nodos = np.zeros(len(x), dtype=int)
        # Los árboles publicados tienen profundidad máxima limitada.
        activos = np.ones(len(x), dtype=bool)
        while activos.any():
            for n in np.unique(nodos[activos]):
                mascara = activos & (nodos == n)
                regla = arbol[n]
                if len(regla) == 1:
                    z[mascara] += regla[0]
                    activos[mascara] = False
                else:
                    variable, limite, izquierda, derecha = regla
                    nodos[mascara] = np.where(x[indices[mascara], variable] <= limite, izquierda, derecha)
    return 1 / (1 + np.exp(-(motor["pendiente"] * z + motor["intercepto"])))


def parejas(x: np.ndarray) -> np.ndarray:
    """Identifica zonas amplias de origen y destino en el campo normalizado."""
    a = np.minimum((x[:, 0] / 25).astype(int), 3) * 3 + np.minimum((x[:, 1] * 3 / 100).astype(int), 2)
    b = np.minimum(((x[:, 0] + x[:, 2]) / 25).astype(int), 3) * 3 + np.minimum(((x[:, 1] + x[:, 3]) * 3 / 100).astype(int), 2)
    return a * 12 + b


def resumen(y, p, partidos) -> dict:
    if len(y) < 50 or len(np.unique(partidos)) < 5:
        return {"pases": len(y), "publicable": False}
    return {"pases": len(y), "partidos": len(np.unique(partidos)), "publicable": True,
            "previsto": round(float(p.mean()), 4), "observado": round(float(y.mean()), 4),
            "brier": round(float(brier_score_loss(y, p)), 5),
            "diferencia_95": validacion.intervalo(y, p, partidos)}


def analizar(carpeta: Path) -> dict:
    for spec in base.ARCHIVOS.values():
        base.comprobar_licencia(spec["doi"])
        if base.sha256(carpeta / spec["nombre"]) != spec["sha256"]:
            raise RuntimeError("La huella de los datos no coincide.")
    base.comprobar_diccionario_tags(carpeta / "tags2name.csv")
    texto = (RAIZ.parent / "comparacion-modelos-datos.js").read_text(encoding="utf-8-sig")
    modelo = json.loads(texto.split(" = ", 1)[1].rstrip(";\n"))
    x, y, g, fechas, tipos = comparacion.cargar(carpeta, "Spain")
    ajuste = fechas < modelo["corte_ajuste"]
    calibrar = (fechas >= modelo["corte_ajuste"]) & (fechas < modelo["corte_examen"])
    # Esta referencia solo conoce dónde empieza el pase.
    with threadpool_limits(limits=2):
        origen = HistGradientBoostingClassifier(max_iter=100, max_leaf_nodes=15, l2_regularization=2,
                                                random_state=20261218).fit(x[ajuste, :2], y[ajuste])
        calibrador = LogisticRegression().fit(comparacion.logit(origen.predict_proba(x[calibrar, :2])[:, 1]), y[calibrar])
    soporte = np.bincount(parejas(x[fechas < modelo["corte_ajuste"]]), minlength=144)
    salida = {}
    for pais in comparacion.LIGAS:
        if pais == "Spain":
            m = fechas >= modelo["corte_examen"]
            xx, yy, gg = x[m], y[m], g[m]
            tt = tipos[m]
        else:
            xx, yy, gg, _, tt = comparacion.cargar(carpeta, pais)
        p = predecir(xx, modelo["motor"])
        with threadpool_limits(limits=2):
            solo_origen = calibrador.predict_proba(comparacion.logit(origen.predict_proba(xx[:, :2])[:, 1]))[:, 1]
        distancia = np.minimum(np.searchsorted([15, 30, 50, 75], xx[:, 5], side="right"), 4)
        apoyo = soporte[parejas(xx)]
        por_distancia = [dict(tramo=nombre, **resumen(yy[distancia == i], p[distancia == i], gg[distancia == i]))
                         for i, nombre in enumerate(["0–15", "15–30", "30–50", "50–75", "75–142"])]
        por_tipo = [dict(tramo=str(t), **resumen(yy[tt == t], p[tt == t], gg[tt == t]))
                    for t in sorted(set(tt))]
        por_apoyo = []
        for nombre, m in [("Menos de 100", apoyo < 100), ("100–999", (apoyo >= 100) & (apoyo < 1000)),
                          ("1.000 o más", apoyo >= 1000)]:
            por_apoyo.append(dict(tramo=nombre, **resumen(yy[m], p[m], gg[m])))
        salida[pais] = {"total": resumen(yy, p, gg), "distancias": por_distancia,
                       "tipos": por_tipo, "apoyo": por_apoyo,
                       "solo_origen": {"brier": round(float(brier_score_loss(yy, solo_origen)), 6),
                                       "con_destino": round(float(brier_score_loss(yy, p)), 6),
                                       "diferencia": comparacion.diferencia_brier(yy, p, solo_origen, gg)}}
    return {"corte": modelo["corte_examen"], "ligas": salida}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--datos", type=Path, default=RAIZ / "datos")
    parser.add_argument("--salida", type=Path, default=RAIZ.parent / "diagnostico-pases-datos.js")
    args = parser.parse_args()
    args.salida.write_text("// Diagnósticos agregados del examen histórico.\nwindow.DIAGNOSTICO_PASES = "
                           + json.dumps(analizar(args.datos), ensure_ascii=False, indent=2, allow_nan=False)
                           + ";\n", encoding="utf-8")


if __name__ == "__main__":
    main()
