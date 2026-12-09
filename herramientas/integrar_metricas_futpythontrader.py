"""Publica resúmenes colectivos agregados; nunca exporta el CSV partido a partido."""
from __future__ import annotations

import argparse
import csv
import json
import math
import unicodedata
from collections import defaultdict
from datetime import date
import io
from pathlib import Path
import sys

from futpythontrader import DEFAULT_SEASON, PRIVATE_DIR, validate_csv

ROOT = Path(__file__).resolve().parents[1]
DEFAULT_INPUT = PRIVATE_DIR / f"spain_primera_rfef_group_2_{DEFAULT_SEASON}.csv"
DEFAULT_OUTPUT = ROOT / "datos/metricas-complementarias-grupo2.json"
RESULTS_PATH = ROOT / "analisis/real-zaragoza/datos/entrada/grupo2_resultados.csv"
STANDINGS_PATH = ROOT / "analisis/real-zaragoza/datos/entrada/clasificacion.csv"
SOURCE_URL = "https://futpythontrader.com.br/datasets"
TERMS_URL = "https://futpythontrader.com.br/terms"

ALIASES = {
    "Aguilas FC": "CDA Águilas FC",
    "Alcorcon": "Alcorcón",
    "Atl. Madrid B": "Atlético Madrileño",
    "FC Cartagena SAD": "Cartagena",
    "Gimnastic": "Gimnàstic",
    "Hercules": "Hércules",
    "Huesca": "SD Huesca",
    "Jaen": "Real Jaén",
    "Murcia": "Real Murcia",
    "Real Madrid B": "Real Madrid Castilla",
    "Teruel": "CD Teruel",
    "Torremolinos": "Juventud Torremolinos CF",
    "Zaragoza": "Real Zaragoza",
}

# Cada clave corresponde a una estadística colectiva elegida. No se exportan
# cuotas, alineaciones, identificadores externos ni las filas originales.
FIELDS = {
    "entradas_completadas": ("Tackles_{side}_Completed", "count"),
    "duelos_ganados": ("Duels_won_{side}", "count"),
    "intercepciones": ("Interceptions_{side}", "count"),
    "despejes": ("Clearances_{side}", "count"),
    "tiros_bloqueados": ("Blocked_shots_{side}", "count"),
    "pases_tercio_final_completados": ("Passes_in_final_third_{side}_Completed", "count"),
    "pases_filtrados_precisos": ("Accurate_through_passes_{side}", "count"),
    "xa": ("Expected_assists_xA_{side}", "sum"),
    "paradas": ("Goalkeeper_saves_{side}", "count"),
}

CORE_FIELDS = (
    ("Goals_{side}_FT", "goles_favor"),
    ("xG_{side}", "xg"),
    ("Big_chances_{side}", "ocasiones_claras"),
    ("Shots_{side}", "tiros"),
    ("Possession_{side}", "posesion_pct"),
)


class IntegrationError(ValueError):
    """La fuente complementaria no se puede cruzar con los datos actuales."""


def normalize(value: str) -> str:
    value = unicodedata.normalize("NFKD", value.casefold())
    return "".join(char for char in value if not unicodedata.combining(char))


def canonical_team(value: str) -> str:
    normalized_aliases = {normalize(source): target for source, target in ALIASES.items()}
    return normalized_aliases.get(normalize(value), value)


def number(value):
    if value is None or str(value).strip() == "":
        return None
    try:
        result = float(value)
    except (TypeError, ValueError):
        return None
    return result if math.isfinite(result) else None


def team_records(source_rows):
    records = []
    for row in source_rows:
        if row.get("Status", "").casefold() != "complete":
            continue
        round_number = int(row["Round"])
        for side, opponent_side, venue in (("H", "A", "Casa"), ("A", "H", "Fuera")):
            record = {
                "jornada": round_number,
                "equipo": canonical_team(row["Home" if side == "H" else "Away"]),
                "sede": venue,
            }
            for name, (source_field, _kind) in FIELDS.items():
                record[name] = number(row.get(source_field.format(side=side)))
            records.append(record)
    return records


def standings_for_round(source_rows, round_number):
    table = defaultdict(lambda: {"pj": 0, "g": 0, "e": 0, "p": 0, "gf": 0, "gc": 0, "puntos": 0})
    for row in source_rows:
        if row.get("Status", "").casefold() != "complete" or int(row["Round"]) > round_number:
            continue
        home, away = canonical_team(row["Home"]), canonical_team(row["Away"])
        goals_home = int(float(row["Goals_H_FT"]))
        goals_away = int(float(row["Goals_A_FT"]))
        for team, goals_for, goals_against in ((home, goals_home, goals_away), (away, goals_away, goals_home)):
            current = table[team]
            current["pj"] += 1
            current["gf"] += goals_for
            current["gc"] += goals_against
            if goals_for > goals_against:
                current["g"] += 1
                current["puntos"] += 3
            elif goals_for == goals_against:
                current["e"] += 1
                current["puntos"] += 1
            else:
                current["p"] += 1
    ranked = sorted(table.items(), key=lambda item: (-item[1]["puntos"], -(item[1]["gf"]-item[1]["gc"]), -item[1]["gf"], item[0]))
    return {team: {**values, "posicion": index + 1} for index, (team, values) in enumerate(ranked)}


def write_csv_atomic(path: Path, fields, rows):
    path.parent.mkdir(parents=True, exist_ok=True)
    temporary = path.with_suffix(path.suffix + ".tmp")
    with temporary.open("w", encoding="utf-8-sig", newline="") as stream:
        writer = csv.DictWriter(stream, fieldnames=fields, extrasaction="ignore")
        writer.writeheader()
        writer.writerows(rows)
    temporary.replace(path)


def sync_results_and_standings(source_rows, results_path=RESULTS_PATH, standings_path=STANDINGS_PATH):
    """Añade jornadas completas y comprueba resultados/clasificación existentes antes de escribir."""
    complete = [row for row in source_rows if row.get("Status", "").casefold() == "complete"]
    fixtures = {}
    per_round = defaultdict(list)
    for row in complete:
        fixture_key = (int(row["Round"]), normalize(row["Date"]), normalize(canonical_team(row["Home"])), normalize(canonical_team(row["Away"])))
        if fixture_key in fixtures:
            raise IntegrationError("El CSV repite un partido; no se actualizaron resultados.")
        fixtures[fixture_key] = row
        per_round[int(row["Round"])].append(row)

    try:
        with results_path.open(encoding="utf-8-sig", newline="") as stream:
            reader = csv.DictReader(stream)
            result_fields = reader.fieldnames or []
            old_results = list(reader)
        with standings_path.open(encoding="utf-8-sig", newline="") as stream:
            reader = csv.DictReader(stream)
            standing_fields = reader.fieldnames or []
            old_standings = list(reader)
    except OSError as exc:
        raise IntegrationError("No se pudieron leer los resultados y la clasificación existentes.") from exc

    if not result_fields or not standing_fields:
        raise IntegrationError("Los CSV de resultados o clasificación no tienen cabecera.")
    for old in old_results:
        key = (int(old["jornada"]), normalize(old["fecha"]), normalize(canonical_team(old["local"])), normalize(canonical_team(old["visitante"])))
        current = fixtures.get(key)
        if current is None or (int(float(current["Goals_H_FT"])), int(float(current["Goals_A_FT"]))) != (int(old["goles_local"]), int(old["goles_visitante"])):
            raise IntegrationError(f"Discrepancia con el resultado archivado de J{old['jornada']}; no se actualizó el calendario.")

    old_result_round = max((int(row["jornada"]) for row in old_results), default=0)
    old_standings_round = max((int(row["tras_jornada"]) for row in old_standings), default=0)
    old_snapshot = {normalize(row["equipo"]): row for row in old_standings if int(row["tras_jornada"]) == old_standings_round}
    if old_standings_round:
        calculated = standings_for_round(complete, old_standings_round)
        if len(old_snapshot) != 20 or any(
            team not in calculated or any(int(old_snapshot[normalize(team)][field]) != calculated[team][field]
                                            for field in ("pj", "g", "e", "p", "gf", "gc", "puntos"))
            for team in calculated
        ):
            raise IntegrationError("La tabla calculada no coincide con la clasificación archivada; no se actualizaron los CSV.")

    new_rounds = [round_number for round_number, games in per_round.items()
                  if round_number > max(old_result_round, old_standings_round) and len(games) == 10]
    added_results = list(old_results)
    added_standings = list(old_standings)
    for round_number in sorted(new_rounds):
        for row in per_round[round_number]:
            added_results.append({
                "jornada": round_number,
                "fecha": row["Date"],
                "local": canonical_team(row["Home"]),
                "visitante": canonical_team(row["Away"]),
                "goles_local": int(float(row["Goals_H_FT"])),
                "goles_visitante": int(float(row["Goals_A_FT"])),
                "fuente_url": SOURCE_URL,
            })
        snapshot = standings_for_round(complete, round_number)
        for team, values in snapshot.items():
            added_standings.append({
                "tras_jornada": round_number, "posicion": values["posicion"], "equipo": team,
                "pj": values["pj"], "g": values["g"], "e": values["e"], "p": values["p"],
                "gf": values["gf"], "gc": values["gc"], "puntos": values["puntos"],
                "fuente_url": SOURCE_URL,
            })
    if new_rounds:
        write_csv_atomic(results_path, result_fields, added_results)
        write_csv_atomic(standings_path, standing_fields, added_standings)
    return {"resultados_nuevos": sum(len(per_round[r]) for r in new_rounds), "clasificaciones_nuevas": len(new_rounds) * 20,
            "jornada_actualizada": max(new_rounds, default=max(old_result_round, old_standings_round))}


def validate_against_comparator(source_rows, comparator_path: Path):
    try:
        existing = json.loads(comparator_path.read_text(encoding="utf-8"))
        current = existing["partidos"]
    except (OSError, KeyError, TypeError, json.JSONDecodeError) as exc:
        raise IntegrationError("No se pudo leer el comparador actual para contrastar la fuente.") from exc
    lookup = {
        (int(row["jornada"]), row["fecha"], normalize(row["equipo"])): row
        for row in current
    }
    matched = 0
    for row in source_rows:
        for side in ("H", "A"):
            team = canonical_team(row["Home" if side == "H" else "Away"])
            key = (int(row["Round"]), row["Date"], normalize(team))
            previous = lookup.get(key)
            if previous is None:
                continue
            matched += 1
            for source_template, target in CORE_FIELDS:
                actual = number(row.get(source_template.format(side=side)))
                stored = number(previous.get(target))
                if actual is None or stored is None or not math.isclose(actual, stored, rel_tol=0, abs_tol=0.01):
                    raise IntegrationError(
                        f"Discrepancia en J{key[0]} {team}, campo {target}; no se actualizó el resumen."
                    )
    if matched < 20:
        raise IntegrationError(
            f"Solo coinciden {matched} registros con el comparador; hacen falta al menos 20 para validar la fuente."
        )
    return matched


def aggregate(records, max_round):
    last_five_start = max(1, max_round - 4)
    teams = sorted({row["equipo"] for row in records})
    summaries = []
    for team in teams:
        team_rows = [row for row in records if row["equipo"] == team]
        for period in ("toda", "ultimas5"):
            period_rows = [r for r in team_rows if period == "toda" or r["jornada"] >= last_five_start]
            for venue in ("", "Casa", "Fuera"):
                selected = [r for r in period_rows if not venue or r["sede"] == venue]
                if not selected:
                    continue
                summary = {
                    "equipo": team,
                    "sede": venue,
                    "periodo": period,
                    "partidos": len(selected),
                }
                for metric in FIELDS:
                    valid = [r[metric] for r in selected if r[metric] is not None]
                    summary[metric] = (sum(valid) / len(valid)) if valid else None
                    summary["n_" + metric] = len(valid)
                summaries.append(summary)
    return summaries


def build_payload(content: bytes, comparator_path: Path, expected_season=DEFAULT_SEASON):
    validation = validate_csv(content, expected_season)
    reader = csv.DictReader(io.StringIO(content.decode("utf-8-sig"), newline=""))
    source_rows = list(reader)
    matched = validate_against_comparator(source_rows, comparator_path)
    records = team_records(source_rows)
    complete_matches = [row for row in source_rows if row.get("Status", "").casefold() == "complete"]
    rounds = [int(row["Round"]) for row in complete_matches]
    max_round = max(rounds)
    summaries = aggregate(records, max_round)
    teams = sorted({record["equipo"] for record in records})
    return {
        "temporada": expected_season.replace("-", "/"),
        "jornada": max_round,
        "fecha_corte": max(row["Date"] for row in complete_matches),
        "fecha_descarga": date.today().isoformat(),
        "fuente": "FutPythonTrader",
        "fuente_url": SOURCE_URL,
        "terminos_url": TERMS_URL,
        "metodo": "Medias por equipo y partido terminado; desglose por sede y por las cinco jornadas más recientes disponibles.",
        "partidos_completos": len(complete_matches),
        "equipos": len(teams),
        "registros_contrastados": matched,
        "columnas_leidas": validation["fields"],
        "metricas": list(FIELDS),
        "resumenes": summaries,
    }


def main(argv=None):
    parser = argparse.ArgumentParser(description="Crea un resumen agregado de métricas de equipo, sin exportar el CSV.")
    parser.add_argument("--input", type=Path, default=DEFAULT_INPUT, help="CSV local validado de FutPythonTrader.")
    parser.add_argument("--comparator", type=Path, default=ROOT / "datos/comparador-grupo2.json")
    parser.add_argument("--output", type=Path, default=DEFAULT_OUTPUT)
    parser.add_argument("--season", default=DEFAULT_SEASON)
    args = parser.parse_args(argv)
    try:
        payload = build_payload(args.input.read_bytes(), args.comparator, args.season)
        synced = sync_results_and_standings(list(csv.DictReader(io.StringIO(args.input.read_text(encoding="utf-8-sig"), newline=""))))
        args.output.write_text(json.dumps(payload, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    except (IntegrationError, OSError, ValueError) as exc:
        print(f"Error: {exc}", file=sys.stderr)
        return 1
    print(
        f"Resumen actualizado: {payload['equipos']} equipos, {payload['partidos_completos']} partidos, "
        f"J{payload['jornada']}; {len(payload['resumenes'])} cortes agregados."
    )
    print(f"Resultados nuevos: {synced['resultados_nuevos']}; filas de clasificación nuevas: {synced['clasificaciones_nuevas']} (J{synced['jornada_actualizada']}).")
    print(f"No se exportaron resultados partido a partido ni cuotas: {args.output}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
