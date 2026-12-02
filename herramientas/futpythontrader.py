"""Descarga privada y validada del CSV de FutPythonTrader; no publica datos."""
from __future__ import annotations

import argparse
import csv
import getpass
import hashlib
import io
import json
import os
from datetime import datetime, timezone
from pathlib import Path
import sys
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
DEFAULT_SEASON = "2026-2027"
PRIVATE_DIR = ROOT / "analisis/real-zaragoza/datos/externos/futpythontrader"
REQUIRED_FIELDS = {
    "Id_Game", "Country", "League", "Season", "Date", "Status", "Round",
    "Home", "Away", "Goals_H_FT", "Goals_A_FT", "xG_H", "xG_A",
    "Shots_H", "Shots_A", "Possession_H", "Possession_A",
}


class DatasetError(ValueError):
    """El archivo remoto no corresponde al CSV esperado o está incompleto."""


def season_for_api(season: str) -> str:
    return season.replace("-", "/")


def validate_csv(content: bytes, expected_season: str = DEFAULT_SEASON) -> dict:
    """Valida la competición, temporada, estructura y unicidad de los partidos."""
    try:
        text = content.decode("utf-8-sig")
        reader = csv.DictReader(io.StringIO(text, newline=""))
        fields = set(reader.fieldnames or [])
        rows = list(reader)
    except (UnicodeDecodeError, csv.Error) as exc:
        raise DatasetError("El archivo no es un CSV UTF-8 legible.") from exc

    missing = sorted(REQUIRED_FIELDS - fields)
    if missing:
        raise DatasetError("Faltan columnas necesarias: " + ", ".join(missing))
    if not rows:
        raise DatasetError("El CSV no contiene partidos.")

    ids = set()
    rounds = []
    for line, row in enumerate(rows, start=2):
        if (row.get("Country", "").strip().casefold() != "spain"
                or row.get("League", "").strip().casefold() != "primera rfef - group 2"):
            raise DatasetError(f"La fila {line} pertenece a otra competición.")
        if row.get("Season", "").strip() != season_for_api(expected_season):
            raise DatasetError(f"La fila {line} pertenece a otra temporada.")
        game_id = row.get("Id_Game", "").strip()
        if not game_id or game_id in ids:
            raise DatasetError(f"Id_Game vacío o repetido en la fila {line}.")
        ids.add(game_id)
        if not row.get("Home", "").strip() or not row.get("Away", "").strip():
            raise DatasetError(f"Falta un equipo en la fila {line}.")
        try:
            rounds.append(int(row["Round"]))
        except (TypeError, ValueError) as exc:
            raise DatasetError(f"Jornada no válida en la fila {line}.") from exc

    return {
        "rows": len(rows),
        "fields": len(fields),
        "max_round": max(rounds),
        "season": expected_season,
        "sha256": hashlib.sha256(content).hexdigest(),
    }


def download(season: str, api_key: str, directory: Path = PRIVATE_DIR) -> tuple[Path, dict]:
    if not api_key.strip():
        raise DatasetError("La API key está vacía.")
    season_slug = season.replace("/", "-")
    url = "https://futpythontrader.com.br/api/download/spain/primera-rfef-group-2/" + season_slug
    request = Request(
        url + "?" + urlencode({"api_key": api_key.strip()}),
        headers={"User-Agent": "LineaDePase-data-check/1.0", "Accept": "text/csv"},
    )
    try:
        with urlopen(request, timeout=45) as response:
            content = response.read(20_000_000 + 1)
    except (HTTPError, URLError, TimeoutError) as exc:
        # No se imprime la URL de la petición: contiene la API key.
        code = getattr(exc, "code", None)
        detail = f" (HTTP {code})" if code else ""
        raise DatasetError("No se pudo completar la descarga" + detail + ".") from None
    if len(content) > 20_000_000:
        raise DatasetError("El archivo supera el límite local de 20 MB.")

    report = validate_csv(content, season)
    directory.mkdir(parents=True, exist_ok=True)
    destination = directory / f"spain_primera_rfef_group_2_{season_slug}.csv"
    temporary = destination.with_suffix(destination.suffix + ".tmp")
    temporary.write_bytes(content)
    temporary.replace(destination)
    metadata = {
        **report,
        "downloaded_at_utc": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "source": "FutPythonTrader API",
        "published": False,
    }
    manifest = destination.with_suffix(".json")
    manifest.write_text(json.dumps(metadata, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return destination, metadata


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Descarga local el CSV de Primera RFEF Grupo 2.")
    parser.add_argument("--season", default=DEFAULT_SEASON, help="Temporada, por ejemplo 2026-2027.")
    parser.add_argument("--validate", type=Path, help="Valida un CSV existente sin descargarlo.")
    args = parser.parse_args(argv)
    try:
        if args.validate:
            report = validate_csv(args.validate.read_bytes(), args.season)
            path = args.validate
        else:
            api_key = os.environ.get("FUTPYTHONTRADER_API_KEY") or getpass.getpass("API key de FutPythonTrader: ")
            path, report = download(args.season, api_key)
    except (DatasetError, OSError) as exc:
        print(f"Error: {exc}", file=sys.stderr)
        return 1
    print(f"CSV validado: {path}")
    print(f"{report['rows']} partidos · jornada {report['max_round']} · {report['fields']} columnas · SHA-256 {report['sha256']}")
    if not args.validate:
        print("Guardado en carpeta local excluida de Git; no se ha publicado ni integrado en la web.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
