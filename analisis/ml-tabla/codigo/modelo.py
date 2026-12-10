"""Regresión logística para estimar si un equipo acabará entre los cinco primeros.

Entrada: datos/historico_top5.csv (snapshot de clasificación + puesto final).
Validación: se deja fuera una temporada completa cada vez. Sin dependencias externas.
"""
from __future__ import annotations

import csv
import json
import math
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
INPUT = ROOT / "datos" / "historico_top5.csv"
OUTPUT = ROOT / "datos" / "salida"
PUBLIC = ROOT.parents[1] / "proyectos" / "ml-tabla"
JORNADAS = (15, 19, 28)
MEDIA_POSICION = 10.5
ESCALA_POSICION = 5.7662813
L2_PENDIENTE = 0.1


def sigmoide(z: float) -> float:
    z = max(-40.0, min(40.0, z))
    return 1.0 / (1.0 + math.exp(-z))


def leer_datos(path: Path = INPUT) -> list[dict]:
    with path.open(encoding="utf-8-sig", newline="") as f:
        rows = list(csv.DictReader(f))
    required = {"temporada", "grupo", "equipo", "jornada", "posicion", "puesto_final", "top5_final"}
    if not rows or not required.issubset(rows[0]):
        raise ValueError("El CSV está vacío o no contiene las columnas esperadas")
    seen = set()
    groups: dict[tuple[str, int, int], list[int]] = defaultdict(list)
    for r in rows:
        r["grupo"] = int(r["grupo"])
        r["jornada"] = int(r["jornada"])
        r["posicion"] = int(r["posicion"])
        r["puesto_final"] = int(r["puesto_final"])
        r["top5_final"] = int(r["top5_final"])
        key = (r["temporada"], r["grupo"], r["jornada"], r["equipo"])
        if key in seen:
            raise ValueError(f"Fila duplicada: {key}")
        seen.add(key)
        if r["jornada"] not in JORNADAS or not 1 <= r["posicion"] <= 20:
            raise ValueError(f"Jornada o posición fuera de rango: {key}")
        if r["top5_final"] != int(r["puesto_final"] <= 5):
            raise ValueError(f"La etiqueta top-5 no coincide con el puesto final: {key}")
        groups[(r["temporada"], r["grupo"], r["jornada"])].append(r["posicion"])
    for group, positions in groups.items():
        if sorted(positions) != list(range(1, 21)):
            raise ValueError(f"Clasificación incompleta o incoherente: {group}")
    return rows


def ajustar(rows: list[dict]) -> tuple[float, float]:
    """Ajusta intercepto y pendiente por Newton-Raphson en una variable estandarizada."""
    if len({r["top5_final"] for r in rows}) != 2:
        raise ValueError("Se necesitan casos positivos y negativos para ajustar el modelo")
    b0, b1 = 0.0, -2.0
    for _ in range(100):
        g0 = g1 = h00 = h01 = h11 = 0.0
        for r in rows:
            x = (r["posicion"] - MEDIA_POSICION) / ESCALA_POSICION
            y = r["top5_final"]
            p = sigmoide(b0 + b1 * x)
            w = max(p * (1.0 - p), 1e-10)
            g0 += y - p
            g1 += x * (y - p) - L2_PENDIENTE * b1
            h00 += w
            h01 += w * x
            h11 += w * x * x + L2_PENDIENTE
        det = h00 * h11 - h01 * h01
        if det <= 1e-14:
            raise ValueError("La matriz del ajuste no es invertible")
        d0 = (h11 * g0 - h01 * g1) / det
        d1 = (h00 * g1 - h01 * g0) / det
        b0 += d0
        b1 += d1
        if max(abs(d0), abs(d1)) < 1e-9:
            break
    return b0, b1


def auc(labels: list[int], scores: list[float]) -> float:
    positives = [s for y, s in zip(labels, scores) if y == 1]
    negatives = [s for y, s in zip(labels, scores) if y == 0]
    if not positives or not negatives:
        raise ValueError("AUC requiere casos positivos y negativos")
    return sum(1.0 if p > n else 0.5 if p == n else 0.0 for p in positives for n in negatives) / (len(positives) * len(negatives))


def evaluar(rows: list[dict], jornada: int) -> dict:
    sample = [r for r in rows if r["jornada"] == jornada]
    seasons = sorted({r["temporada"] for r in sample})
    predictions = []
    for held_out in seasons:
        train = [r for r in sample if r["temporada"] != held_out]
        test = [r for r in sample if r["temporada"] == held_out]
        b0, b1 = ajustar(train)
        for r in test:
            x = (r["posicion"] - MEDIA_POSICION) / ESCALA_POSICION
            predictions.append({**r, "probabilidad": sigmoide(b0 + b1 * x)})

    ys = [r["top5_final"] for r in predictions]
    ps = [r["probabilidad"] for r in predictions]
    rank_score = [-r["posicion"] for r in predictions]
    constant = [0.25] * len(ys)
    hard_top5 = [float(r["posicion"] <= 5) for r in predictions]
    brier = lambda probs: sum((p - y) ** 2 for p, y in zip(probs, ys)) / len(ys)
    actual_top5 = sum(ys)
    baseline_tp = sum(1 for r in predictions if r["posicion"] <= 5 and r["top5_final"] == 1)
    b0, b1 = ajustar(sample)
    zaragoza_rank1 = sigmoide(b0 + b1 * ((1 - MEDIA_POSICION) / ESCALA_POSICION)) if jornada == 15 else None
    return {
        "jornada": jornada,
        "equipos": len(predictions),
        "grupos_temporada": len(seasons) * 2,
        "tasa_top5": sum(ys) / len(ys),
        "auc": auc(ys, ps),
        "auc_posicion": auc(ys, rank_score),
        "brier_modelo": brier(ps),
        "brier_base_25_pct": brier(constant),
        "brier_regla_top5": brier(hard_top5),
        "precision_regla_top5": baseline_tp / sum(1 for r in predictions if r["posicion"] <= 5),
        "recall_regla_top5": baseline_tp / actual_top5,
        "probabilidad_real_zaragoza_1_j15": zaragoza_rank1,
    }


def crear_curva(rows: list[dict]) -> None:
    """Dibuja una figura SVG propia; las curvas se ajustan con las cinco temporadas."""
    width, height = 900, 500
    left, top, plot_w, plot_h = 90, 38, 770, 345
    colors = {15: "#d85c38", 19: "#197277", 28: "#bd8b28"}
    chunks = [
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} {height}" role="img" aria-labelledby="title desc">',
        '<title id="title">Probabilidad estimada de terminar entre los cinco primeros</title>',
        '<desc id="desc">Tres curvas de regresión logística. El eje horizontal representa la posición en la tabla y el vertical la probabilidad estimada de acabar en el top cinco. La probabilidad desciende al alejarse de los primeros puestos.</desc>',
        '<rect width="100%" height="100%" fill="#f5f0e5"/>',
        '<g font-family="Arial, sans-serif" fill="#1d2630">',
    ]
    for pct in (0, 25, 50, 75, 100):
        y = top + plot_h * (1 - pct / 100)
        chunks.append(f'<path d="M{left} {y:.1f}H{left+plot_w}" stroke="#d7cebe" stroke-width="1"/>')
        chunks.append(f'<text x="{left-14}" y="{y+5:.1f}" text-anchor="end" font-size="14">{pct}%</text>')
    for rank in (1, 5, 10, 15, 20):
        x = left + plot_w * (rank - 1) / 19
        chunks.append(f'<path d="M{x:.1f} {top}V{top+plot_h}" stroke="#e5ddcf" stroke-width="1"/>')
        chunks.append(f'<text x="{x:.1f}" y="{top+plot_h+26}" text-anchor="middle" font-size="14">{rank}º</text>')
    chunks.append(f'<path d="M{left} {top}V{top+plot_h}H{left+plot_w}" fill="none" stroke="#1d2630" stroke-width="2"/>')
    chunks.append(f'<text x="{left+plot_w/2}" y="{top+plot_h+67}" text-anchor="middle" font-size="15" font-weight="700">Posición en la clasificación</text>')
    chunks.append(f'<text transform="translate(26 {top+plot_h/2}) rotate(-90)" text-anchor="middle" font-size="15" font-weight="700">Probabilidad de top-5</text>')
    for jornada in JORNADAS:
        b0, b1 = ajustar([r for r in rows if r["jornada"] == jornada])
        pts = []
        for rank in range(1, 21):
            x = left + plot_w * (rank - 1) / 19
            z = (rank - MEDIA_POSICION) / ESCALA_POSICION
            y = top + plot_h * (1 - sigmoide(b0 + b1 * z))
            pts.append(f"{x:.1f},{y:.1f}")
        chunks.append(f'<polyline points="{" ".join(pts)}" fill="none" stroke="{colors[jornada]}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>')
    legend_y = height - 19
    for i, jornada in enumerate(JORNADAS):
        x = 340 + i * 120
        chunks.append(f'<path d="M{x} {legend_y-5}h24" stroke="{colors[jornada]}" stroke-width="4"/>')
        chunks.append(f'<text x="{x+30}" y="{legend_y}" font-size="14">J{jornada}</text>')
    chunks.append('</g></svg>')
    PUBLIC.mkdir(parents=True, exist_ok=True)
    (PUBLIC / "probabilidad-top5.svg").write_text("\n".join(chunks) + "\n", encoding="utf-8")


def ejecutar() -> dict:
    rows = leer_datos()
    results = [evaluar(rows, j) for j in JORNADAS]
    out = {
        "titulo": "Posición en la tabla y probabilidad de acabar entre los cinco primeros",
        "periodo": "2021/22–2025/26",
        "n_clubes_temporada_por_corte": 200,
        "grupos_temporada_por_corte": 10,
        "validacion": "Leave-one-season-out: cada temporada se predice sin entrenar con sus datos",
        "variable": "posición en J15, J19 o J28",
        "objetivo": "terminar la liga entre los puestos 1 y 5",
        "resultados": results,
        "nota": "Los equipos de cada grupo no son observaciones independientes; hay solo diez grupos-temporada por corte. La regresión transforma la posición en una probabilidad, pero conserva el mismo orden que la tabla.",
    }
    OUTPUT.mkdir(parents=True, exist_ok=True)
    (OUTPUT / "resultados.json").write_text(json.dumps(out, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    crear_curva(rows)
    return out


if __name__ == "__main__":
    result = ejecutar()
    for r in result["resultados"]:
        print(f"J{r['jornada']}: AUC {r['auc']:.3f}; Brier ML {r['brier_modelo']:.3f}; baseline 25% {r['brier_base_25_pct']:.3f}; regla top-5 {r['brier_regla_top5']:.3f}")
    p = result["resultados"][0]["probabilidad_real_zaragoza_1_j15"]
    print(f"Real Zaragoza: estimación ilustrativa top-5 tras J15 = {p:.1%}")
