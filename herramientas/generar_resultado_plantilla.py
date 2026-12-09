"""Genera una tarjeta de resultado 16:9 con la línea visual césped/medallón.

La herramienta solo produce archivos locales. Exige marcador, goleadores y dos
fuentes oficiales independientes; no descarga escudos ni publica la pieza.
"""
from __future__ import annotations

import argparse
from datetime import date
import json
from pathlib import Path
import re
from urllib.parse import urlparse

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
SIZE = (1920, 1080)
REFERENCE_BACKGROUND = ROOT / "proyectos/real-zaragoza/graficos/resultado/real-zaragoza-burgos-copa-2026-12-03-plantilla.webp"
ALLOWED_DOMAINS = {"realzaragoza.com", "aguilasfc.es", "burgoscf.es", "rfef.es", "laliga.com"}
COLORS = {
    "grass": "#15482c", "grass_dark": "#0c2e1b", "stripe": "#1c5633",
    "white": "#f4f3ea", "black": "#16191b", "blue": "#1d4d93",
    "maroon": "#670f2b", "gold": "#d2a934", "orange": "#f36a35",
}


def _official_domain(url: str) -> str:
    parsed = urlparse(url)
    host = (parsed.hostname or "").lower()
    domain = next((item for item in ALLOWED_DOMAINS if host == item or host.endswith("." + item)), None)
    if parsed.scheme != "https" or domain is None:
        raise ValueError(f"La fuente debe ser HTTPS y pertenecer a un dominio oficial admitido: {url}")
    return domain


def validate(record: dict) -> dict:
    """Rechaza datos incompletos antes de renderizar una pieza final."""
    if record.get("estado") != "finalizado":
        raise ValueError("El partido debe constar como finalizado antes de generar la plantilla de resultado.")
    if not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", str(record.get("id", ""))):
        raise ValueError("id debe ser un slug ASCII en minúsculas.")
    try:
        match_date = date.fromisoformat(record["fecha"])
    except (KeyError, TypeError, ValueError) as exc:
        raise ValueError("fecha debe tener formato YYYY-MM-DD.") from exc
    if match_date > date.today():
        raise ValueError("La fecha es futura; no se puede generar un resultado antes del partido.")
    for key in ("competicion", "ronda", "estadio"):
        value = record.get(key)
        if not isinstance(value, str) or not value.strip() or len(value) > 80:
            raise ValueError(f"{key} es obligatorio y no puede superar 80 caracteres.")
    for side in ("local", "visitante"):
        team = record.get(side)
        if not isinstance(team, dict) or not isinstance(team.get("nombre"), str) or not team["nombre"].strip():
            raise ValueError(f"Falta el nombre del equipo {side}.")
        crest = team.get("escudo")
        if crest:
            path = (ROOT / crest).resolve()
            if not path.is_relative_to(ROOT) or not path.is_file():
                raise ValueError(f"El escudo de {side} debe ser un archivo local dentro del repositorio.")
    marcador = record.get("marcador")
    if not isinstance(marcador, dict):
        raise ValueError("Falta el marcador final.")
    for side in ("local", "visitante"):
        if type(marcador.get(side)) is not int or marcador[side] < 0:
            raise ValueError(f"marcador.{side} debe ser un entero no negativo.")
    goles = record.get("goles")
    if not isinstance(goles, list) or len(goles) != marcador["local"] + marcador["visitante"]:
        raise ValueError("Debe haber un goleador por cada gol del marcador.")
    totales = {"local": 0, "visitante": 0}
    for goal in goles:
        if not isinstance(goal, dict) or goal.get("equipo") not in totales:
            raise ValueError("Cada gol debe indicar equipo local o visitante.")
        if not isinstance(goal.get("autor"), str) or not goal["autor"].strip():
            raise ValueError("Cada gol debe incluir el nombre del autor.")
        if type(goal.get("minuto")) is not int or not 1 <= goal["minuto"] <= 130:
            raise ValueError("Cada gol debe tener un minuto entre 1 y 130.")
        totales[goal["equipo"]] += 1
    if totales != marcador:
        raise ValueError("El número de goleadores por equipo no coincide con el marcador.")
    sources = record.get("fuentes")
    if not isinstance(sources, list) or len(sources) < 2:
        raise ValueError("Se requieren al menos dos fuentes oficiales independientes.")
    domains = {_official_domain(url) for url in sources}
    if len(domains) < 2:
        raise ValueError("Las fuentes deben pertenecer a dos dominios oficiales distintos.")
    return record


def _font(size: int, bold: bool = False, condensed: bool = False):
    options = []
    if condensed:
        options += ["C:/Windows/Fonts/impact.ttf", "C:/Windows/Fonts/bahnschrift.ttf"]
        options += ["/usr/share/fonts/truetype/dejavu/DejaVuSansCondensed-Bold.ttf"]
    options += ["C:/Windows/Fonts/arialbd.ttf" if bold else "C:/Windows/Fonts/arial.ttf"]
    options += ["/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"]
    for name in options:
        if Path(name).is_file():
            return ImageFont.truetype(name, size)
    return ImageFont.load_default()


def _fit_font(draw, text, max_width: int, size: int, *, bold=False, condensed=True):
    while size > 16:
        font = _font(size, bold=bold, condensed=condensed)
        if draw.textbbox((0, 0), text, font=font)[2] <= max_width:
            return font
        size -= 2
    return _font(16, bold=bold, condensed=condensed)


def _grass_background() -> Image.Image:
    # Reuse the grass texture of the user-supplied result poster. The new
    # opaque medallion below covers its old score, names and crests completely.
    with Image.open(REFERENCE_BACKGROUND) as source:
        return source.convert("RGB").resize(SIZE, Image.Resampling.LANCZOS)


def _paste_crest(canvas: Image.Image, side: dict, center: tuple[int, int], size: int = 170):
    path = side.get("escudo")
    x, y = center
    if path:
        with Image.open(ROOT / path) as source:
            crest = source.convert("RGBA")
            crest.thumbnail((size, size), Image.Resampling.LANCZOS)
        canvas.alpha_composite(crest, (x - crest.width // 2, y - crest.height // 2))
        return
    # No crest is invented when an image has not been supplied: initials are
    # a neutral stand-in, while the full team name remains visible.
    initials = "".join(part[0] for part in side["nombre"].split()[:3]).upper()
    draw = ImageDraw.Draw(canvas)
    draw.ellipse((x - 70, y - 70, x + 70, y + 70), fill=COLORS["white"], outline=COLORS["gold"], width=6)
    draw.text((x, y), initials, font=_font(42, bold=True, condensed=True), fill=COLORS["maroon"], anchor="mm")


def render(record: dict, destination: Path, preview: Path | None = None) -> tuple[Path, Path]:
    """Renderiza 1920×1080 y una tarjeta 960×540; nunca publica ni sobreescribe."""
    record = validate(record)
    destination = destination.resolve()
    if destination.exists():
        raise FileExistsError(f"La salida ya existe; elige otro nombre: {destination}")
    preview = (preview or destination.with_name(destination.stem + "-card.webp")).resolve()
    if preview.exists():
        raise FileExistsError(f"La previsualización ya existe; elige otro nombre: {preview}")

    image = _grass_background().convert("RGBA")
    draw = ImageDraw.Draw(image)
    center, radius = (960, 520), 515
    x, y = center
    draw.ellipse((x-radius-12, y-radius-12, x+radius+12, y+radius+12), fill=COLORS["white"])
    # Split halves echo the white/blue and black contrast of the current badge.
    draw.pieslice((x-radius, y-radius, x+radius, y+radius), 90, 270, fill=COLORS["white"])
    draw.pieslice((x-radius, y-radius, x+radius, y+radius), -90, 90, fill=COLORS["black"])
    draw.ellipse((x-350, y-350, x+350, y+350), fill=COLORS["maroon"], outline=COLORS["gold"], width=8)

    local, away = record["local"], record["visitante"]
    draw.rounded_rectangle((x-415, y-360, x-30, y-285), radius=20, fill=COLORS["blue"])
    draw.rounded_rectangle((x+30, y-360, x+415, y-285), radius=20, fill=COLORS["black"], outline=COLORS["white"], width=2)
    for team, box, color in ((local, (x-405, y-354, x-40, y-291), COLORS["white"]),
                             (away, (x+40, y-354, x+405, y-291), COLORS["white"])):
        left, top, right, bottom = box
        team_name = team["nombre"].upper()
        font = _fit_font(draw, team_name, right-left-20, 42, bold=True)
        draw.text(((left+right)//2, (top+bottom)//2), team_name, font=font, fill=color, anchor="mm")
    _paste_crest(image, local, (x-230, y-142))
    _paste_crest(image, away, (x+230, y-142))

    # Opaque scoreplate avoids mixing digits with the emblems.
    draw.rounded_rectangle((x-310, y-58, x+310, y+92), radius=30, fill=COLORS["white"], outline=COLORS["gold"], width=7)
    score = f"{record['marcador']['local']}–{record['marcador']['visitante']}"
    draw.text((x, y+14), score, font=_fit_font(draw, score, 570, 122, bold=True, condensed=True),
              fill=COLORS["maroon"], anchor="mm")

    scorer_tokens = [f"{goal['autor'].strip()} {goal['minuto']}′" for goal in record["goles"]]
    scorer_font = _font(25, bold=True)
    scorer_lines, current = [], ""
    for token in scorer_tokens:
        candidate = "  ·  ".join(part for part in (current, token) if part)
        if current and draw.textbbox((0, 0), candidate, font=scorer_font)[2] > 770:
            scorer_lines.append(current)
            current = token
        else:
            current = candidate
    if current:
        scorer_lines.append(current)
    if len(scorer_lines) > 3:
        raise ValueError("La lista de goleadores no cabe en la plantilla de resultado; usa nombres más cortos.")
    for index, line in enumerate(scorer_lines):
        draw.text((x, y+120+33*index), line, font=_fit_font(draw, line, 770, 25, bold=True),
                  fill=COLORS["white"], anchor="mm")

    date_text = date.fromisoformat(record["fecha"]).strftime("%d/%m/%Y")
    info = f"{date_text}  ·  {record['competicion'].upper()}  ·  {record['ronda'].upper()}"
    draw.rounded_rectangle((x-425, y+206, x+425, y+270), radius=16, fill=COLORS["maroon"], outline=COLORS["gold"], width=3)
    draw.text((x, y+238), info, font=_fit_font(draw, info, 810, 25, bold=True), fill=COLORS["white"], anchor="mm")
    draw.rounded_rectangle((x-270, 880, x+270, 1020), radius=20, fill=COLORS["maroon"], outline=COLORS["gold"], width=3)
    draw.text((x, 920), "LÍNEA DE PASE", font=_font(40, bold=True, condensed=True), fill=COLORS["white"], anchor="mm")
    draw.text((x, 982), record["estadio"].upper(), font=_font(20, bold=True), fill=COLORS["white"], anchor="mm")

    destination.parent.mkdir(parents=True, exist_ok=True)
    preview.parent.mkdir(parents=True, exist_ok=True)
    image.convert("RGB").save(destination, "WEBP", quality=92, method=6)
    image.convert("RGB").resize((960, 540), Image.Resampling.LANCZOS).save(preview, "WEBP", quality=84, method=6)
    return destination, preview


def main(argv=None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("entrada", type=Path, help="JSON de resultado validado")
    parser.add_argument("--salida", type=Path, required=True, help="Archivo WebP 16:9 nuevo")
    parser.add_argument("--previsualizacion", type=Path, help="Tarjeta WebP 960×540 nueva")
    args = parser.parse_args(argv)
    try:
        record = json.loads(args.entrada.read_text(encoding="utf-8"))
        result, card = render(record, args.salida, args.previsualizacion)
    except (OSError, ValueError, json.JSONDecodeError) as exc:
        parser.exit(1, f"No se generó ningún gráfico: {exc}\n")
    print(result)
    print(card)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
