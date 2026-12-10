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


def esperado(r_local: float, r_visitante: float, ventaja_local: float = VENTAJA_LOCAL) -> float:
    z = (r_local + ventaja_local - r_visitante) / 400.0
    return 1.0 / (1.0 + 10.0 ** (-max(-12.0, min(12.0, z))))


def actualizar(ratings: dict[str, float], matches: list[dict], k: float = K,
               ventaja_local: float = VENTAJA_LOCAL) -> None:
    for m in matches:
        rh, ra = ratings[m["local"]], ratings[m["visitante"]]
        exp_home = esperado(rh, ra, ventaja_local)
        if m["goles_local"] > m["goles_visitante"]:
            score_home = 1.0
        elif m["goles_local"] == m["goles_visitante"]:
            score_home = 0.5
        else:
            score_home = 0.0
        change = k * (score_home - exp_home)
        ratings[m["local"]] += change
        ratings[m["visitante"]] -= change


def probabilidades(rh: float, ra: float, prob_empate: float = PROB_EMPATE,
                   ventaja_local: float = VENTAJA_LOCAL) -> tuple[float, float, float]:
    """P(home/draw/away) from Elo expectation plus a fixed, disclosed draw share."""
    expected_score = esperado(rh, ra, ventaja_local)
    home_if_decisive = (expected_score - prob_empate / 2) / (1 - prob_empate)
    home_if_decisive = max(0.0, min(1.0, home_if_decisive))
    return ((1 - prob_empate) * home_if_decisive,
            prob_empate,
            (1 - prob_empate) * (1 - home_if_decisive))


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


def evaluar(matches: list[dict], k: float = K, ventaja_local: float = VENTAJA_LOCAL,
            prob_empate: float = PROB_EMPATE) -> tuple[dict, list[dict]]:
    predictions = []
    for round_no in range(PRIMERA_JORNADA_EVALUADA, 16):
        history = [m for m in matches if m["jornada"] < round_no]
        ratings = defaultdict(lambda: ELO_INICIAL)
        for j in range(1, round_no):
            actualizar(ratings, [m for m in history if m["jornada"] == j], k, ventaja_local)
        prior = Counter(resultado(m) for m in history)
        # Laplace smoothing keeps early estimates finite; all class counts are prior-only.
        base = [(prior[i] + 1) / (len(history) + 3) for i in range(3)]
        for m in (m for m in matches if m["jornada"] == round_no):
            p = probabilidades(ratings[m["local"]], ratings[m["visitante"]], prob_empate, ventaja_local)
            predictions.append({"jornada": round_no, "actual": resultado(m), "elo_prob": p, "baseline_prob": base})
    return {"corte": "J9–J15, pronóstico antes de cada jornada", **metricas(predictions)}, predictions


def tabla_actual(matches: list[dict], k: float = K,
                 ventaja_local: float = VENTAJA_LOCAL) -> list[dict]:
    ratings = defaultdict(lambda: ELO_INICIAL)
    pts = Counter()
    gd = Counter()
    for m in matches:
        h, a = m["local"], m["visitante"]
        actualizar(ratings, [m], k, ventaja_local)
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


def sensibilidad(matches: list[dict]) -> dict:
    """Compara parámetros declarados en la misma prueba temporal; no elige un ganador."""
    k_values = (10.0, 20.0, 30.0)
    home_values = (0.0, 65.0, 100.0)
    draw_values = (0.20, 0.25, 0.30)
    cases = []
    for k in k_values:
        for home in home_values:
            for draw in draw_values:
                evaluation, _ = evaluar(matches, k=k, ventaja_local=home, prob_empate=draw)
                ranking = tabla_actual(matches, k=k, ventaja_local=home)
                zaragoza = next(r for r in ranking if r["equipo"] == "Real Zaragoza")
                cases.append({
                    "k": k,
                    "ventaja_local": home,
                    "probabilidad_empate": draw,
                    "brier": evaluation["brier_elo"],
                    "logloss": evaluation["logloss_elo"],
                    "brier_referencia": evaluation["brier_frecuencias_previas"],
                    "puesto_elo_real_zaragoza": zaragoza["puesto_elo"],
                    "rating_real_zaragoza": zaragoza["elo"],
                    "parametros_publicados": (k, home, draw) == (K, VENTAJA_LOCAL, PROB_EMPATE),
                })

    briers = [r["brier"] for r in cases]
    loglosses = [r["logloss"] for r in cases]
    positions = [r["puesto_elo_real_zaragoza"] for r in cases]
    ratings = [r["rating_real_zaragoza"] for r in cases]
    return {
        "partidos_evaluados": sum(m["jornada"] >= PRIMERA_JORNADA_EVALUADA for m in matches),
        "configuraciones": len(cases),
        "valores_k": list(k_values),
        "ventajas_locales": list(home_values),
        "probabilidades_empate": list(draw_values),
        "resumen": {
            "brier_minimo": min(briers), "brier_maximo": max(briers),
            "logloss_minimo": min(loglosses), "logloss_maximo": max(loglosses),
            "puesto_elo_real_zaragoza_minimo": min(positions),
            "puesto_elo_real_zaragoza_maximo": max(positions),
            "rating_real_zaragoza_minimo": min(ratings),
            "rating_real_zaragoza_maximo": max(ratings),
            "configuraciones_que_superan_la_referencia_en_brier": sum(
                r["brier"] < r["brier_referencia"] for r in cases
            ),
        },
        "lectura": "Las 27 combinaciones se evalúan sobre los mismos 70 partidos. Sirven para medir sensibilidad, no para escoger parámetros ni afirmar generalización.",
        "casos": cases,
    }


def crear_grafico_sensibilidad(data: dict) -> None:
    """Genera una figura accesible con el rango observado, el Elo publicado y la base."""
    width, height = 900, 280
    left, right, y = 110, 820, 112
    lo, hi = 0.62, 0.67
    scale = lambda value: left + (value - lo) / (hi - lo) * (right - left)
    summary = data["resumen"]
    published = next(r for r in data["casos"] if r["parametros_publicados"])
    baseline = data["casos"][0]["brier_referencia"]
    minimum, maximum = summary["brier_minimo"], summary["brier_maximo"]
    chunks = [
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" viewBox="0 0 {width} {height}" role="img" aria-labelledby="title desc">',
        '<title id="title">Sensibilidad del Brier en 27 configuraciones de Elo</title>',
        f'<desc id="desc">El Brier varía de {minimum:.3f} a {maximum:.3f}. El Elo publicado obtiene {published["brier"]:.3f}; la referencia de frecuencias previas obtiene {baseline:.3f}. Menor es mejor. La figura no selecciona parámetros.</desc>',
        '<rect width="100%" height="100%" fill="#f5f0e5"/>',
        '<g font-family="Arial, sans-serif" fill="#17232b">',
        '<text x="110" y="38" font-size="18" font-weight="700">Brier multiclase · menor es mejor</text>',
        f'<path d="M{scale(minimum):.1f} {y}H{scale(maximum):.1f}" stroke="#197277" stroke-width="12" stroke-linecap="round"/>',
        f'<circle cx="{scale(published["brier"]):.1f}" cy="{y}" r="10" fill="#d85c38" stroke="#fff" stroke-width="3"/>',
        f'<path d="M{scale(baseline):.1f} {y-16}v32" stroke="#17232b" stroke-width="3"/>',
    ]
    for tick in range(62, 68):
        value = tick / 100
        x = scale(value)
        chunks.extend([
            f'<path d="M{x:.1f} {y+20}v7" stroke="#17232b" stroke-width="1"/>',
            f'<text x="{x:.1f}" y="{y+49}" text-anchor="middle" font-size="14">{value:.2f}</text>',
        ])
    chunks.extend([
        f'<text x="{scale(minimum):.1f}" y="{y-24}" text-anchor="middle" font-size="14">Mín. {minimum:.3f}</text>',
        f'<text x="{scale(maximum):.1f}" y="{y-24}" text-anchor="middle" font-size="14">Máx. {maximum:.3f}</text>',
        f'<circle cx="124" cy="222" r="8" fill="#d85c38"/><text x="142" y="227" font-size="14">Elo publicado: {published["brier"]:.3f}</text>',
        f'<path d="M438 213v18" stroke="#17232b" stroke-width="3"/><text x="450" y="227" font-size="14">Referencia: {baseline:.3f}</text>',
        '<text x="110" y="260" font-size="13" fill="#49545a">27 combinaciones · los parámetros no se eligen con estos mismos partidos</text>',
        '</g></svg>',
    ])
    PUBLIC.mkdir(parents=True, exist_ok=True)
    (PUBLIC / "sensibilidad-elo.svg").write_text("\n".join(chunks) + "\n", encoding="utf-8")


def ejecutar() -> dict:
    matches = cargar_partidos()
    evaluation, _ = evaluar(matches)
    sensitivity = sensibilidad(matches)
    crear_grafico_sensibilidad(sensitivity)
    ranking = tabla_actual(matches)
    output = {
        "temporada": "2026/27", "grupo": 2, "corte_jornada": 15,
        "partidos": len(matches), "equipos": 20,
        "elo": {"inicial": ELO_INICIAL, "k": K, "ventaja_local": VENTAJA_LOCAL, "empate_probabilidad_fija": PROB_EMPATE},
        "evaluacion": evaluation,
        "sensibilidad": sensitivity,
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
