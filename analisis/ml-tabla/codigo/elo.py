"""Elo de resultados del Grupo 2, temporada 2026/27, con evaluación por jornada.

Usa marcadores de los archivos ya mantenidos por Línea de Pase. Los partidos del corte
se predicen antes de cada jornada; después se actualizan los ratings con el marcador.
"""
from __future__ import annotations

import csv
import json
import math
import unicodedata
from collections import Counter, defaultdict
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT.parents[1]
BASE_RESULTS = SITE / "analisis" / "real-zaragoza" / "datos" / "entrada" / "grupo2_partidos.csv"
LAST_ROUND = SITE / "analisis" / "real-zaragoza" / "datos" / "entrada" / "grupo2_resultados.csv"
OUTPUT = ROOT / "datos" / "salida"
PUBLIC = SITE / "proyectos" / "ml-tabla"
K = 20.0
VENTAJA_LOCAL = 65.0
ELO_INICIAL = 1500.0
PROB_EMPATE = 0.25
PRIMERA_JORNADA_EVALUADA = 9


def key(text: str) -> str:
    normalized = unicodedata.normalize("NFKD", text.strip().casefold())
    return " ".join("".join(c for c in normalized if not unicodedata.combining(c)).split())


def leer_csv(path: Path) -> list[dict]:
    with path.open(encoding="utf-8-sig", newline="") as f:
        return list(csv.DictReader(f))


def cargar_partidos() -> list[dict]:
    paired = leer_csv(BASE_RESULTS)
    matches = []
    names = {}
    for r in paired:
        if r["sede"].strip().casefold() != "casa":
            continue
        home, away = r["equipo"].strip(), r["rival"].strip()
        names[key(home)] = home
        names[key(away)] = away
        matches.append({
            "jornada": int(r["jornada"]), "fecha": r["fecha"],
            "local": key(home), "visitante": key(away),
            "goles_local": int(float(r["goles_favor"])),
            "goles_visitante": int(float(r["goles_contra"])),
            "fuente": "Flashscore · ficha enlazada en la base de Línea de Pase",
        })
    latest = leer_csv(LAST_ROUND)
    for r in latest:
        if int(r["jornada"]) != 15:
            continue
        home, away = r["local"].strip(), r["visitante"].strip()
        names.setdefault(key(home), home)
        names.setdefault(key(away), away)
        matches.append({
            "jornada": 15, "fecha": r["fecha"], "local": key(home), "visitante": key(away),
            "goles_local": int(r["goles_local"]), "goles_visitante": int(r["goles_visitante"]),
            "fuente": r["fuente_url"],
        })
    matches.sort(key=lambda m: (m["jornada"], m["fecha"], m["local"], m["visitante"]))
    seen = set()
    counts = Counter()
    for m in matches:
        game = (m["jornada"], m["local"], m["visitante"])
        if game in seen:
            raise ValueError(f"Partido duplicado: {game}")
        if m["local"] == m["visitante"] or min(m["goles_local"], m["goles_visitante"]) < 0:
            raise ValueError(f"Marcador o equipos inválidos: {game}")
        seen.add(game)
        counts[m["jornada"]] += 1
    expected_rounds = set(range(1, 16))
    if set(counts) != expected_rounds or any(counts[j] != 10 for j in expected_rounds):
        raise ValueError(f"Se esperaban diez resultados en J1–J15; recuento: {dict(counts)}")
    teams = {m["local"] for m in matches} | {m["visitante"] for m in matches}
    if len(teams) != 20:
        raise ValueError(f"Se esperaban 20 equipos, hay {len(teams)}: {sorted(teams)}")
    for m in matches:
        m["local_nombre"] = names[m["local"]]
        m["visitante_nombre"] = names[m["visitante"]]
    return matches


def esperado(r_local: float, r_visitante: float) -> float:
    z = (r_local + VENTAJA_LOCAL - r_visitante) / 400.0
    return 1.0 / (1.0 + 10.0 ** (-max(-12.0, min(12.0, z))))


def actualizar(ratings: dict[str, float], matches: list[dict]) -> None:
    for m in matches:
        rh, ra = ratings[m["local"]], ratings[m["visitante"]]
        exp_home = esperado(rh, ra)
        if m["goles_local"] > m["goles_visitante"]:
            score_home = 1.0
        elif m["goles_local"] == m["goles_visitante"]:
            score_home = 0.5
        else:
            score_home = 0.0
        change = K * (score_home - exp_home)
        ratings[m["local"]] += change
        ratings[m["visitante"]] -= change


def probabilidades(rh: float, ra: float) -> tuple[float, float, float]:
    """P(home/draw/away) from Elo expectation plus a fixed, disclosed draw share."""
    expected_score = esperado(rh, ra)
    home_if_decisive = (expected_score - PROB_EMPATE / 2) / (1 - PROB_EMPATE)
    home_if_decisive = max(0.0, min(1.0, home_if_decisive))
    return ((1 - PROB_EMPATE) * home_if_decisive,
            PROB_EMPATE,
            (1 - PROB_EMPATE) * (1 - home_if_decisive))


def resultado(m: dict) -> int:
    if m["goles_local"] > m["goles_visitante"]:
        return 0
    if m["goles_local"] == m["goles_visitante"]:
        return 1
    return 2


def metricas(predictions: list[dict]) -> dict:
    n = len(predictions)
    brier = sum(sum((p[i] - (1 if y == i else 0)) ** 2 for i in range(3)) for p, y in
                ((r["elo_prob"], r["actual"]) for r in predictions)) / n
    baseline = sum(sum((r["baseline_prob"][i] - (1 if r["actual"] == i else 0)) ** 2 for i in range(3))
                   for r in predictions) / n
    logloss = -sum(math.log(max(1e-12, r["elo_prob"][r["actual"]])) for r in predictions) / n
    baseline_logloss = -sum(math.log(max(1e-12, r["baseline_prob"][r["actual"]])) for r in predictions) / n
    return {"partidos": n, "brier_elo": brier, "brier_frecuencias_previas": baseline,
            "logloss_elo": logloss, "logloss_frecuencias_previas": baseline_logloss}


def evaluar(matches: list[dict]) -> tuple[dict, list[dict]]:
    predictions = []
    for round_no in range(PRIMERA_JORNADA_EVALUADA, 16):
        history = [m for m in matches if m["jornada"] < round_no]
        ratings = defaultdict(lambda: ELO_INICIAL)
        for j in range(1, round_no):
            actualizar(ratings, [m for m in history if m["jornada"] == j])
        prior = Counter(resultado(m) for m in history)
        # Laplace smoothing keeps early estimates finite; all class counts are prior-only.
        base = [(prior[i] + 1) / (len(history) + 3) for i in range(3)]
        for m in (m for m in matches if m["jornada"] == round_no):
            p = probabilidades(ratings[m["local"]], ratings[m["visitante"]])
            predictions.append({"jornada": round_no, "actual": resultado(m), "elo_prob": p, "baseline_prob": base})
    return {"corte": "J9–J15, pronóstico antes de cada jornada", **metricas(predictions)}, predictions


def tabla_actual(matches: list[dict]) -> list[dict]:
    ratings = defaultdict(lambda: ELO_INICIAL)
    pts = Counter()
    gd = Counter()
    for m in matches:
        h, a = m["local"], m["visitante"]
        actualizar(ratings, [m])
        gh, ga = m["goles_local"], m["goles_visitante"]
        gd[h] += gh - ga
        gd[a] += ga - gh
        if gh > ga:
            pts[h] += 3
        elif gh < ga:
            pts[a] += 3
        else:
            pts[h] += 1
            pts[a] += 1
    by_team = {m["local"]: m["local_nombre"] for m in matches}
    sorted_teams = sorted(ratings, key=lambda t: (-ratings[t], -pts[t], -gd[t], t))
    return [{"puesto_elo": i, "equipo": by_team[t], "puntos": pts[t], "diferencia_goles": gd[t], "elo": round(ratings[t], 1)}
            for i, t in enumerate(sorted_teams, 1)]


def ejecutar() -> dict:
    matches = cargar_partidos()
    evaluation, _ = evaluar(matches)
    ranking = tabla_actual(matches)
    output = {
        "temporada": "2026/27", "grupo": 2, "corte_jornada": 15,
        "partidos": len(matches), "equipos": 20,
        "elo": {"inicial": ELO_INICIAL, "k": K, "ventaja_local": VENTAJA_LOCAL, "empate_probabilidad_fija": PROB_EMPATE},
        "evaluacion": evaluation,
        "real_zaragoza": next((r for r in ranking if r["equipo"] == "Real Zaragoza"), None),
        "ranking_elo": ranking,
        "nota": "Evaluación exploratoria en una sola temporada. Las probabilidades de empate son fijas; no son cuotas ni una previsión validada para apuestas. Elo y tabla resumen resultados distintos: Elo añade una memoria ponderada de rivales y localía.",
    }
    OUTPUT.mkdir(parents=True, exist_ok=True)
    (OUTPUT / "elo_2026_27.json").write_text(json.dumps(output, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    (PUBLIC / "elo-2026-27.json").write_text(json.dumps(output, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return output


if __name__ == "__main__":
    out = ejecutar()
    print(json.dumps({"evaluacion": out["evaluacion"], "real_zaragoza": out["real_zaragoza"]}, ensure_ascii=False, indent=2))
