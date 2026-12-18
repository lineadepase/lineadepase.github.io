"""Calcula sensibilidad del valor espacial a costes hipotéticos de pérdida."""
from __future__ import annotations

import json
from pathlib import Path
import numpy as np

RAIZ = Path(__file__).resolve().parent


def valorar(p: float, origen: float, destino: float, coste: float) -> float:
    """Resta un coste de pérdida fijo cuando falla el pase."""
    return p * destino - (1 - p) * coste - origen


def calcular() -> dict:
    datos = json.loads((RAIZ.parent / "decisiones-datos.js").read_text(encoding="utf-8-sig").split(" = ", 1)[1].rstrip(";\n"))
    valores = np.asarray(datos["amenaza"])
    # Los costes son escenarios elegidos para enseñar sensibilidad, sin estimación empírica.
    return {"costes": [0, .005, .01, .02], "origen": float(valores[3*6+3]),
            "destinos": [{"nombre": nombre, "valor": float(valores[x*6+y])}
                         for nombre, x, y in [("Misma zona", 3, 3), ("Avance medio", 5, 3), ("Avance alto", 6, 3)]]}


if __name__ == "__main__":
    print(json.dumps(calcular(), ensure_ascii=False, indent=2))
