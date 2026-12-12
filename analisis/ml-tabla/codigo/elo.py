"""Elo de resultados del Grupo 2, temporada 2026/27, con evaluación por jornada.

Usa marcadores de los archivos ya mantenidos por Línea de pase. Los partidos del corte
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
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT.parents[1]
BASE_RESULTS = SITE / "analisis" / "real-zaragoza" / "datos" / "entrada" / "grupo2_partidos.csv"
LAST_ROUND = SITE / "analisis" / "real-zaragoza" / "datos" / "entrada" / "grupo2_resultados.csv"
OUTPUT = ROOT / "datos" / "salida"
PUBLIC = SITE / "proyectos" / "ml-tabla"
PROSPECTIVE_INPUT = ROOT / "datos" / "entrada" / "pronosticos_prospectivos.json"
RESULTS_CROSSCHECKS = ROOT / "datos" / "entrada" / "contrastes_resultados.json"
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
    base_games = {
        (int(r["jornada"]), tuple(sorted([key(r["equipo"]), key(r["rival"])])))
        for r in paired
    }
    for r in paired:
        if r["sede"].strip().casefold() != "casa":
            continue
        home, away = r["equipo"].strip(), r["rival"].strip()
        source_url = r.get("fuente_url", "").strip()
        parsed_source = urlsplit(source_url)
        if parsed_source.scheme != "https" or not parsed_source.hostname:
            raise ValueError(f"La fuente HTTPS falta o es inválida en J{r['jornada']}: {home}–{away}")
        names[key(home)] = home
        names[key(away)] = away
        matches.append({
            "jornada": int(r["jornada"]), "fecha": r["fecha"],
            "local": key(home), "visitante": key(away),
            "goles_local": int(float(r["goles_favor"])),
            "goles_visitante": int(float(r["goles_contra"])),
            "fuente_url": source_url,
        })
    latest = leer_csv(LAST_ROUND)
    for r in latest:
        game_key = (int(r["jornada"]), tuple(sorted([key(r["local"]), key(r["visitante"])])))
        if game_key in base_games:
            continue
        base_games.add(game_key)
        home, away = r["local"].strip(), r["visitante"].strip()
        source_url = r.get("fuente_url", "").strip()
        parsed_source = urlsplit(source_url)
        if parsed_source.scheme != "https" or not parsed_source.hostname:
            raise ValueError(f"La fuente HTTPS falta o es inválida en J{r['jornada']}: {home}–{away}")
        names.setdefault(key(home), home)
        names.setdefault(key(away), away)
        matches.append({
            "jornada": int(r["jornada"]), "fecha": r["fecha"], "local": key(home), "visitante": key(away),
            "goles_local": int(r["goles_local"]), "goles_visitante": int(r["goles_visitante"]),
            "fuente_url": source_url,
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
    expected_rounds = set(range(1, max(counts, default=0) + 1))
    if set(counts) != expected_rounds or any(counts[j] != 10 for j in expected_rounds):
        raise ValueError(f"Se esperaban diez resultados por jornada; recuento: {dict(counts)}")
    teams = {m["local"] for m in matches} | {m["visitante"] for m in matches}
    if len(teams) != 20:
        raise ValueError(f"Se esperaban 20 equipos, hay {len(teams)}: {sorted(teams)}")
    for m in matches:
        m["local_nombre"] = names[m["local"]]
        m["visitante_nombre"] = names[m["visitante"]]
    return matches


def resumen_procedencia(matches: list[dict]) -> dict:
    """Cuenta enlaces de origen y conserva las referencias concretas por jornada."""
    grouped = defaultdict(list)
    domains = Counter()
    for match in matches:
        source = str(match.get("fuente_url", "")).strip()
        parsed = urlsplit(source)
        if parsed.scheme != "https" or not parsed.hostname:
            raise ValueError(f"Fuente HTTPS ausente o inválida: {match.get('jornada')} {match.get('local')}–{match.get('visitante')}")
        domain = parsed.hostname.lower()
        if domain.startswith("www."):
            domain = domain[4:]
        domains[domain] += 1
        grouped[match["jornada"]].append({
            "local": match["local_nombre"],
            "visitante": match["visitante_nombre"],
            "url": source,
        })
    by_round = []
    for round_no in sorted(grouped):
        references = sorted(grouped[round_no], key=lambda row: (key(row["local"]), key(row["visitante"])))
        urls = [row["url"] for row in references]
        by_round.append({
            "jornada": round_no,
            "partidos": len(urls),
            "partidos_con_url_https": len(urls),
            "urls_unicas": len(set(urls)),
            "dominios": dict(sorted(Counter(urlsplit(url).hostname.lower().removeprefix("www.")
                                               for url in urls).items())),
            "referencias_por_partido": references,
        })
    unique_urls = {match["fuente_url"] for match in matches}
    crosschecks = json.loads(RESULTS_CROSSCHECKS.read_text(encoding="utf-8"))
    documented_crosschecks = []
    for item in crosschecks:
        parsed = urlsplit(str(item.get("url", "")).strip())
        round_matches = [m for m in matches if m["jornada"] == int(item["jornada"])]
        if parsed.scheme != "https" or not parsed.hostname or int(item["partidos_cubiertos"]) != len(round_matches):
            raise ValueError(f"El contraste documentado no cubre una jornada completa: {item.get('jornada')}")
        documented_crosschecks.append({
            **item,
            "dominio": parsed.hostname.lower().removeprefix("www."),
            "partidos_cubiertos": len(round_matches),
        })
    return {
        "partidos": len(matches),
        "partidos_con_url_https": sum(len(urls) for urls in grouped.values()),
        "partidos_sin_fuente": len(matches) - sum(len(urls) for urls in grouped.values()),
        "urls_unicas": len(unique_urls),
        "referencias_por_dominio": dict(sorted(domains.items())),
        "por_jornada": by_round,
        "contrastes_documentados": documented_crosschecks,
        "control": "Comprueba presencia de URL HTTPS y registra el enlace; no verifica automáticamente el contenido ni la disponibilidad remota de la página.",
    }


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


def calibracion(predictions: list[dict], ancho: float = 0.2) -> dict:
    """Resume probabilidad media y frecuencia observada por clase y banda fija."""
    if not 0 < ancho <= 1:
        raise ValueError("El ancho de banda debe estar entre 0 y 1")
    labels = ((0, "Local"), (1, "Empate"), (2, "Visitante"))
    bands = []
    count = math.ceil(1 / ancho)
    for outcome, label in labels:
        for index in range(count):
            low = index * ancho
            high = min(1.0, low + ancho)
            rows = [r for r in predictions
                    if low <= r["elo_prob"][outcome] < high
                    or (high == 1.0 and r["elo_prob"][outcome] == 1.0)]
            if not rows:
                continue
            bands.append({
                "clase": label,
                "desde": round(low, 4),
                "hasta": round(high, 4),
                "partidos": len(rows),
                "probabilidad_media": sum(r["elo_prob"][outcome] for r in rows) / len(rows),
                "frecuencia_observada": sum(r["actual"] == outcome for r in rows) / len(rows),
            })
    return {"partidos": len(predictions), "ancho_banda": ancho, "bandas": bands}


def pronosticos_prospectivos(matches: list[dict]) -> dict:
    """Genera predicciones selladas desde el corte declarado en el registro."""
    fixtures = json.loads(PROSPECTIVE_INPUT.read_text(encoding="utf-8"))
    forecasts = []
    for fixture in fixtures:
        round_no = int(fixture["jornada"])
        cutoff_round = int(fixture["corte_jornada"])
        captured = date.fromisoformat(fixture["fecha_captura"])
        kickoff = date.fromisoformat(fixture["inicio"][:10])
        cutoff_date = date.fromisoformat(fixture["corte_fecha"])
        history = [m for m in matches if m["jornada"] <= cutoff_round]
        if captured >= kickoff or cutoff_date > captured or cutoff_round >= round_no or len(history) != cutoff_round * 10:
            raise ValueError(f"Corte histórico incompleto para {fixture['id']}")
        if any(m["jornada"] > cutoff_round or date.fromisoformat(m["fecha"]) > cutoff_date for m in history):
            raise ValueError(f"El corte contiene resultados posteriores para {fixture['id']}")
        ratings = {r["equipo"]: r["elo"] for r in tabla_actual(history)}
        home, away = fixture["local"], fixture["visitante"]
        if home not in ratings or away not in ratings:
            raise ValueError(f"Equipo ausente al calcular {fixture['id']}")
        probs = probabilidades(ratings[home], ratings[away])
        if not math.isclose(sum(probs), 1.0, abs_tol=1e-12):
            raise ValueError(f"Probabilidades no normalizadas en {fixture['id']}")
        forecast = {
            **fixture,
            "elo_local": ratings[home],
            "elo_visitante": ratings[away],
            "probabilidad_local": probs[0],
            "probabilidad_empate": probs[1],
            "probabilidad_visitante": probs[2],
            "goles_local": None,
            "goles_visitante": None,
            "estado_evaluacion": "Pendiente de resultado verificado",
        }
        played = [m for m in matches if m["jornada"] == round_no
                  and m["local"] == key(home) and m["visitante"] == key(away)]
        if len(played) > 1:
            raise ValueError(f"Resultado duplicado para {fixture['id']}")
        if played:
            match = played[0]
            outcome = resultado(match)
            forecast.update({
                "goles_local": match["goles_local"],
                "goles_visitante": match["goles_visitante"],
                "resultado": ("Victoria local", "Empate", "Victoria visitante")[outcome],
                "brier_multiclase": sum((probs[i] - (1 if outcome == i else 0)) ** 2 for i in range(3)),
                "logloss": -math.log(max(1e-12, probs[outcome])),
                "estado_evaluacion": "Evaluado tras incorporar el resultado",
            })
        else:
            forecast["resultado"] = None
            forecast["brier_multiclase"] = None
            forecast["logloss"] = None
        forecasts.append(forecast)
    return {"modelo": "elo-v1", "pronosticos": forecasts}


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


def influencia_jornada(matches: list[dict]) -> dict:
    """Recalcula métricas pooled omitiendo una jornada, sin reentrenar ni repronosticar."""
    _, predictions = evaluar(matches)
    rounds = sorted({row["jornada"] for row in predictions})
    if len(rounds) < 2:
        raise ValueError("La prueba necesita al menos dos jornadas evaluadas")
    omissions = []
    for excluded in rounds:
        remaining = [row for row in predictions if row["jornada"] != excluded]
        scores = metricas(remaining)
        omissions.append({
            "jornada_excluida": excluded,
            "partidos_restantes": scores["partidos"],
            **scores,
            "diferencia_brier_elo_menos_referencia": scores["brier_elo"] - scores["brier_frecuencias_previas"],
            "diferencia_logloss_elo_menos_referencia": scores["logloss_elo"] - scores["logloss_frecuencias_previas"],
        })
    brier_deltas = [row["diferencia_brier_elo_menos_referencia"] for row in omissions]
    logloss_deltas = [row["diferencia_logloss_elo_menos_referencia"] for row in omissions]
    return {
        "partidos_completos": len(predictions),
        "jornadas_evaluadas": rounds,
        "partidos_por_exclusion": len(predictions) - len(predictions) // len(rounds),
        "reevaluacion_del_modelo": False,
        "exclusiones": omissions,
        "resumen": {
            "diferencia_brier_minima": min(brier_deltas),
            "diferencia_brier_maxima": max(brier_deltas),
            "diferencia_logloss_minima": min(logloss_deltas),
            "diferencia_logloss_maxima": max(logloss_deltas),
            "exclusiones_elo_mejor_brier": sum(delta < 0 for delta in brier_deltas),
            "exclusiones_elo_mejor_logloss": sum(delta < 0 for delta in logloss_deltas),
        },
        "lectura": "Cada fila excluye una jornada completa del resumen de métricas; las predicciones y la referencia restantes no se recalculan. Los siete análisis comparten casi todos sus partidos y no son validaciones independientes.",
    }


def evaluar_ventana_temprana(matches: list[dict]) -> dict:
    """Compara ventanas fijas tras cinco jornadas completas de calentamiento."""
    available_rounds = {m["jornada"] for m in matches}
    if not set(range(1, 16)).issubset(available_rounds):
        raise ValueError("La ventana comparativa necesita resultados completos de J1–J15")
    predictions = []
    per_round = []
    for round_no in range(6, 16):
        history = [m for m in matches if m["jornada"] < round_no]
        ratings = defaultdict(lambda: ELO_INICIAL)
        for j in range(1, round_no):
            actualizar(ratings, [m for m in history if m["jornada"] == j])
        prior = Counter(resultado(m) for m in history)
        baseline = [(prior[i] + 1) / (len(history) + 3) for i in range(3)]
        round_predictions = []
        for match in (m for m in matches if m["jornada"] == round_no):
            round_predictions.append({
                "jornada": round_no,
                "actual": resultado(match),
                "elo_prob": probabilidades(ratings[match["local"]], ratings[match["visitante"]]),
                "baseline_prob": baseline,
            })
        if len(round_predictions) != 10:
            raise ValueError(f"La jornada {round_no} debe tener diez partidos completos")
        predictions.extend(round_predictions)
        per_round.append({
            "jornada": round_no,
            "partidos": len(round_predictions),
            "resultados_previos": len(history),
            **metricas(round_predictions),
        })

    def window(name: str, start: int, end: int) -> dict:
        selected = [p for p in predictions if start <= p["jornada"] <= end]
        return {"nombre": name, "desde": start, "hasta": end, **metricas(selected)}

    return {
        "calentamiento_jornadas": 5,
        "por_jornada": per_round,
        "ventanas": [
            window("Arranque evaluado", 6, 8),
            window("Backtest principal", 9, 15),
            window("J6–J15 combinado", 6, 15),
        ],
        "lectura": "Las tres ventanas reutilizan partidos entre sí y pertenecen a una única temporada; son un diagnóstico del arranque, no una validación independiente.",
    }


def crear_grafico_ventana_temprana(data: dict) -> None:
    """Compara el Brier por jornada sin ocultar la variación entre cortes."""
    rows = data["por_jornada"]
    width, height = 900, 360
    left, right, top, bottom = 90, 840, 55, 265
    values = [r[k] for r in rows for k in ("brier_elo", "brier_frecuencias_previas")]
    low = max(0.0, math.floor(min(values) * 20) / 20 - 0.05)
    high = min(1.0, math.ceil(max(values) * 20) / 20 + 0.05)
    if high <= low:
        high = min(1.0, low + 0.2)
    x = lambda index: left + index / max(1, len(rows) - 1) * (right - left)
    y = lambda value: bottom - (value - low) / (high - low) * (bottom - top)
    series = (
        ("brier_elo", "Elo", "#197277", "circle"),
        ("brier_frecuencias_previas", "Frecuencias previas", "#d85c38", "square"),
    )
    summary = "; ".join(
        f'{label}: Brier {min(r[field] for r in rows):.3f}–{max(r[field] for r in rows):.3f}'
        for field, label, _, _ in series
    )
    chunks = [
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" viewBox="0 0 {width} {height}" role="img" aria-labelledby="title desc">',
        '<title id="title">Brier por jornada: Elo y referencia de frecuencias anteriores</title>',
        f'<desc id="desc">Cada punto corresponde a diez partidos de una jornada, pronosticados antes de jugarse. Menor Brier es mejor. {summary}. La variación por jornada es amplia y procede de una sola temporada.</desc>',
        '<rect width="100%" height="100%" fill="#f5f0e5"/>',
        '<g font-family="Arial, sans-serif" fill="#17232b">',
        '<text x="90" y="30" font-size="18" font-weight="700">Brier multiclase por jornada · menor es mejor</text>',
    ]
    steps = 6
    for i in range(steps + 1):
        value = low + (high - low) * i / steps
        py = y(value)
        chunks.extend([
            f'<path d="M{left} {py:.1f}H{right}" stroke="#d7d0c3" stroke-width="1"/>',
            f'<text x="{left-12}" y="{py+4:.1f}" text-anchor="end" font-size="13">{value:.2f}</text>',
        ])
    for index, row in enumerate(rows):
        px = x(index)
        chunks.extend([
            f'<path d="M{px:.1f} {top}V{bottom}" stroke="#e3ddd2" stroke-width="1"/>',
            f'<text x="{px:.1f}" y="{bottom+22}" text-anchor="middle" font-size="12">J{row["jornada"]}</text>',
        ])
    for field, label, color, marker in series:
        points = " ".join(f'{x(i):.1f},{y(row[field]):.1f}' for i, row in enumerate(rows))
        chunks.append(f'<polyline points="{points}" fill="none" stroke="{color}" stroke-width="3"/>')
        for index, row in enumerate(rows):
            px, py = x(index), y(row[field])
            if marker == "square":
                chunks.append(f'<rect x="{px-4:.1f}" y="{py-4:.1f}" width="8" height="8" fill="{color}" stroke="#fff" stroke-width="1"/>')
            else:
                chunks.append(f'<circle cx="{px:.1f}" cy="{py:.1f}" r="5" fill="{color}" stroke="#fff" stroke-width="1"/>')
    for index, (field, label, color, marker) in enumerate(series):
        lx = 300 + index * 250
        if marker == "square":
            chunks.append(f'<rect x="{lx}" y="{height-50}" width="12" height="12" fill="{color}"/>')
        else:
            chunks.append(f'<circle cx="{lx+6}" cy="{height-44}" r="6" fill="{color}"/>')
        chunks.append(f'<text x="{lx+20}" y="{height-40}" font-size="14">{label}</text>')
    chunks.extend(['</g></svg>'])
    PUBLIC.mkdir(parents=True, exist_ok=True)
    (PUBLIC / "brier-por-jornada.svg").write_text("\n".join(chunks) + "\n", encoding="utf-8")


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
        "partidos_evaluados": sum(PRIMERA_JORNADA_EVALUADA <= m["jornada"] <= 15 for m in matches),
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


def crear_grafico_calibracion(data: dict) -> None:
    """Dibuja un diagrama de fiabilidad con escala común y símbolo por clase."""
    width, height = 900, 520
    left, right, top, bottom = 105, 840, 70, 380
    maximum = min(1.0, max(0.5, math.ceil(max(
        max(r["probabilidad_media"], r["frecuencia_observada"]) for r in data["bandas"]
    ) * 10) / 10))
    x = lambda value: left + value / maximum * (right - left)
    y = lambda value: bottom - value / maximum * (bottom - top)
    colors = {"Local": "#166b72", "Empate": "#d85c38", "Visitante": "#65568d"}
    labels = {"Local": "1 · gana el local", "Empate": "X · empate", "Visitante": "2 · gana el visitante"}
    summary = "; ".join(
        f'{label.lower()}: {sum(r["partidos"] for r in data["bandas"] if r["clase"] == label)} observaciones'
        for label in labels
    )
    chunks = [
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" viewBox="0 0 {width} {height}" role="img" aria-labelledby="title desc">',
        '<title id="title">Calibración por resultado del modelo Elo</title>',
        f'<desc id="desc">Cada punto compara probabilidad media y frecuencia observada por bandas del 20 por ciento, sobre {data["partidos"]} partidos. La diagonal representa coincidencia ideal. {summary}. Las bandas pequeñas son descriptivas y tienen alta incertidumbre.</desc>',
        '<rect width="100%" height="100%" fill="#f5f0e5"/>',
        '<g font-family="Arial, sans-serif" fill="#17232b">',
        '<text x="105" y="34" font-size="18" font-weight="700">Frecuencia observada frente a probabilidad media</text>',
    ]
    for tick in range(0, int(maximum * 100) + 1, 10):
        value = tick / 100
        px, py = x(value), y(value)
        chunks.extend([
            f'<path d="M{px:.1f} {top}V{bottom}" stroke="#d7d0c3" stroke-width="1"/>',
            f'<path d="M{left} {py:.1f}H{right}" stroke="#d7d0c3" stroke-width="1"/>',
            f'<text x="{px:.1f}" y="{bottom+24}" text-anchor="middle" font-size="13">{tick}%</text>',
            f'<text x="{left-12}" y="{py+4:.1f}" text-anchor="end" font-size="13">{tick}%</text>',
        ])
    chunks.extend([
        f'<path d="M{left} {bottom}L{right} {top}" stroke="#17232b" stroke-width="2" stroke-dasharray="7 6"/>',
        f'<text x="{(left+right)/2:.1f}" y="{height-26}" text-anchor="middle" font-size="14">Probabilidad media predicha</text>',
        f'<text transform="translate(24 {(top+bottom)/2:.1f}) rotate(-90)" text-anchor="middle" font-size="14">Frecuencia observada</text>',
    ])
    for band in data["bandas"]:
        px, py = x(band["probabilidad_media"]), y(band["frecuencia_observada"])
        color = colors[band["clase"]]
        if band["clase"] == "Empate":
            chunks.append(f'<rect x="{px-6:.1f}" y="{py-6:.1f}" width="12" height="12" fill="{color}" stroke="#fff" stroke-width="2"/>')
        elif band["clase"] == "Visitante":
            chunks.append(f'<path d="M{px:.1f} {py-7:.1f}l7 13h-14z" fill="{color}" stroke="#fff" stroke-width="2"/>')
        else:
            chunks.append(f'<circle cx="{px:.1f}" cy="{py:.1f}" r="7" fill="{color}" stroke="#fff" stroke-width="2"/>')
    for index, (label, legend) in enumerate(labels.items()):
        lx = left + index * 235
        color = colors[label]
        if label == "Empate":
            chunks.append(f'<rect x="{lx}" y="{height-78}" width="12" height="12" fill="{color}"/>')
        elif label == "Visitante":
            chunks.append(f'<path d="M{lx+6} {height-80}l7 13h-14z" fill="{color}"/>')
        else:
            chunks.append(f'<circle cx="{lx+6}" cy="{height-72}" r="6" fill="{color}"/>')
        chunks.append(f'<text x="{lx+20}" y="{height-68}" font-size="13">{legend}</text>')
    chunks.extend(['</g></svg>'])
    (PUBLIC / "calibracion-elo.svg").write_text("\n".join(chunks) + "\n", encoding="utf-8")


def ejecutar() -> dict:
    matches = cargar_partidos()
    evaluation, predictions = evaluar(matches)
    sensitivity = sensibilidad(matches)
    crear_grafico_sensibilidad(sensitivity)
    calibration = calibracion(predictions)
    crear_grafico_calibracion(calibration)
    prospective = pronosticos_prospectivos(matches)
    early_window = evaluar_ventana_temprana(matches)
    influence = influencia_jornada(matches)
    provenance = resumen_procedencia(matches)
    crear_grafico_ventana_temprana(early_window)
    ranking = tabla_actual(matches)
    output = {
        "temporada": "2026/27", "grupo": 2, "corte_jornada": max(m["jornada"] for m in matches),
        "partidos": len(matches), "equipos": 20,
        "elo": {"inicial": ELO_INICIAL, "k": K, "ventaja_local": VENTAJA_LOCAL, "empate_probabilidad_fija": PROB_EMPATE},
        "evaluacion": evaluation,
        "procedencia": provenance,
        "influencia_jornada": influence,
        "evaluacion_ventana_temprana": early_window,
        "sensibilidad": sensitivity,
        "calibracion": calibration,
        "pronosticos_prospectivos": prospective,
        "real_zaragoza": next((r for r in ranking if r["equipo"] == "Real Zaragoza"), None),
        "ranking_elo": ranking,
        "nota": "Evaluación exploratoria en una sola temporada. Las probabilidades de empate son fijas; no son cuotas ni una previsión validada para apuestas. Elo y tabla resumen resultados distintos: Elo añade una memoria ponderada de rivales y localía.",
    }
    OUTPUT.mkdir(parents=True, exist_ok=True)
    (OUTPUT / "elo_2026_27.json").write_text(json.dumps(output, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    (PUBLIC / "elo-2026-27.json").write_text(json.dumps(output, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    forecast_json = json.dumps(prospective, ensure_ascii=False, indent=2) + "\n"
    (OUTPUT / "pronosticos_prospectivos.json").write_text(forecast_json, encoding="utf-8")
    (PUBLIC / "pronosticos-prospectivos.json").write_text(forecast_json, encoding="utf-8")
    return output


if __name__ == "__main__":
    out = ejecutar()
    print(json.dumps({"evaluacion": out["evaluacion"], "real_zaragoza": out["real_zaragoza"]}, ensure_ascii=False, indent=2))
