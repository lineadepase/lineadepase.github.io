"""Compara ventanas de contexto en las mismas muestras de examen."""
import argparse
import json
from pathlib import Path
import numpy as np
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import brier_score_loss
from threadpoolctl import threadpool_limits

import estudiar_secuencias as sec
import comparar_modelos_pase as comp

RAIZ = Path(__file__).resolve().parent


def seleccionar(x, limite):
    """La columna diez contiene segundos desde el pase anterior."""
    return x[:, 10] <= limite


def analizar(carpeta):
    import analizar_pases as base
    for spec in base.ARCHIVOS.values():
        base.comprobar_licencia(spec["doi"])
        if base.sha256(carpeta / spec["nombre"]) != spec["sha256"]:
            raise ValueError("Huella de fuente incorrecta.")
    base.comprobar_diccionario_tags(carpeta / "tags2name.csv")
    modelo = json.loads((RAIZ.parent / "comparacion-modelos-datos.js").read_text(encoding="utf-8-sig").split(" = ", 1)[1].rstrip(";\n"))
    x, y, g, fechas, _ = sec.cargar(carpeta, "Spain", 20)
    corte1, corte2 = modelo["corte_ajuste"], modelo["corte_examen"]
    # Todas las ventanas se comparan sobre los mismos pases de hasta cinco segundos.
    comun = seleccionar(x, 5)
    salida = {}
    with threadpool_limits(limits=2):
        for limite in (5, 10, 15, 20):
            a, c = (fechas < corte1) & seleccionar(x, limite), (fechas >= corte1) & (fechas < corte2) & seleccionar(x, limite)
            e = (fechas >= corte2) & comun
            m = HistGradientBoostingClassifier(max_iter=100, max_leaf_nodes=15, l2_regularization=2,
                                               random_state=20261218).fit(x[a], y[a])
            cal = LogisticRegression().fit(comp.logit(m.predict_proba(x[c])[:, 1]), y[c])
            p = cal.predict_proba(comp.logit(m.predict_proba(x[e])[:, 1]))[:, 1]
            salida[str(limite)] = {"ajuste": int(a.sum()), "examen_comun": int(e.sum()),
                                 "partidos": len(np.unique(g[e])), "brier": round(float(brier_score_loss(y[e], p)), 6)}
    return {"liga": "LaLiga", "corte": corte2, "ventanas": salida}


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--datos", type=Path, default=RAIZ / "datos")
    args = p.parse_args()
    (RAIZ.parent / "ventanas-datos.js").write_text("// Comparación en una muestra común.\nwindow.VENTANAS_PASES = "
        + json.dumps(analizar(args.datos), ensure_ascii=False, indent=2) + ";\n", encoding="utf-8")
