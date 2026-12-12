"""Genera versiones revisadas de la previa Zaragoza–Águilas J15.

Conserva intacto el cartel original recibido y crea derivados con cifras que
coinciden con el CSV del modelo. Las piezas sociales usan la línea visual
«Noche» de Línea de pase; el formato 4:5 omite A seguir/En juego y Stories los
añade bajo la portada completa.
"""
from __future__ import annotations

from pathlib import Path
import csv
import math
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
GRAPHICS = ROOT / "proyectos/real-zaragoza/graficos/jornada-15"
SOURCE = GRAPHICS / "previa-zaragoza-aguilas-j15-web.webp"
WEB = GRAPHICS / "previa-zaragoza-aguilas-j15-web-corregida.webp"
INSTAGRAM = GRAPHICS / "previa-zaragoza-aguilas-j15-portada.webp"
STORY = GRAPHICS / "previa-zaragoza-aguilas-j15-historia.webp"
SOCIAL = ROOT / "assets/linea2-previews/previa-zaragoza-aguilas-j15.webp"
MODEL = ROOT / "analisis/grupo2-simulacion/datos/salida/partidos_zaragoza.csv"

NAVY = "#0c1c3c"
NAVY_2 = "#172b50"
ORANGE = "#ff6a2b"
WHITE = "#f4f6fa"
MUTED = "#bdc9dc"
GREEN = "#159a58"
RED = "#cf4449"
GREY = "#9ba9bd"


def _font(size: int, bold: bool = False, condensed: bool = False) -> ImageFont.FreeTypeFont:
    candidates = []
    if Path("C:/Windows/Fonts").is_dir():
        candidates += (["C:/Windows/Fonts/bahnschrift.ttf", "C:/Windows/Fonts/impact.ttf"] if condensed else [])
        candidates += ["C:/Windows/Fonts/arialbd.ttf" if bold else "C:/Windows/Fonts/arial.ttf"]
    candidates += ["/usr/share/fonts/truetype/dejavu/DejaVuSansCondensed-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"]
    for candidate in candidates:
        if Path(candidate).is_file():
            return ImageFont.truetype(candidate, size)
    return ImageFont.load_default()


def _center(draw, xy, text, font, fill, anchor="mm"):
    draw.text(xy, text, font=font, fill=fill, anchor=anchor)


def _rounded(draw, xy, fill, radius=18, outline=None, width=1):
    draw.rounded_rectangle(xy, radius=radius, fill=fill, outline=outline, width=width)


def _probabilities():
    with MODEL.open(encoding="utf-8-sig", newline="") as handle:
        rows = csv.DictReader(handle)
        row = next(r for r in rows if r.get("local") == "Real Zaragoza" and "Águilas" in (r.get("visitante") or ""))
    exact = [float(row[k]) * 100 for k in ("victoria_local", "empate", "victoria_visitante")]
    rounded = [math.floor(value) for value in exact]
    for ix in sorted(range(3), key=lambda i: exact[i] - rounded[i], reverse=True)[:100 - sum(rounded)]:
        rounded[ix] += 1
    return rounded


def _crest(source: Image.Image, box, size):
    crop = source.crop(box).convert("RGBA")
    pixels = crop.load()
    for y in range(crop.height):
        for x in range(crop.width):
            r, g, b, a = pixels[x, y]
            # Remove only the dark blue field from the supplied poster; dark
            # neutral badge outlines and the club colours stay opaque.
            if b - r > 10 and b > 24 and r < 100 and g < 125:
                pixels[x, y] = (r, g, b, 0)
    crop.thumbnail(size, Image.Resampling.LANCZOS)
    return crop


def _background(w, h):
    image = Image.new("RGB", (w, h), NAVY)
    draw = ImageDraw.Draw(image)
    # Fine diagonal texture mirrors the official «Noche» piece without noise.
    for x in range(-h, w, 46):
        draw.line((x, h, x + h, 0), fill="#112344", width=2)
    draw.rectangle((0, 0, w, 14), fill=ORANGE)
    return image


def _draw_cover(source: Image.Image, percentages):
    w, h = 1080, 1350
    image = _background(w, h)
    draw = ImageDraw.Draw(image)
    # Heading and kickoff.
    _rounded(draw, (60, 54, 222, 112), ORANGE, 28)
    _center(draw, (141, 83), "PREVIA", _font(28, True, True), NAVY)
    draw.text((246, 66), "PRIMERA FEDERACIÓN · JORNADA 15", font=_font(23, True), fill=MUTED)
    draw.text((60, 142), "LUN 7 DIC", font=_font(82, True, True), fill=WHITE)
    draw.text((566, 142), "20:30", font=_font(82, True, True), fill=ORANGE)
    draw.text((64, 234), "IBERCAJA ESTADIO", font=_font(24, True), fill=MUTED)
    draw.text((64, 272), "PRIMERA FEDERACIÓN · MOVISTAR PLUS+", font=_font(21, True), fill=WHITE)

    # Teams and authentic crests cropped from Ángel's supplied official graphic.
    _rounded(draw, (54, 326, 1026, 552), NAVY_2, 24, outline="#314a72", width=2)
    rz = _crest(source, (170, 375, 352, 650), (148, 166))
    ag = _crest(source, (675, 378, 936, 658), (148, 166))
    image.paste(rz, (124 + (148-rz.width)//2, 346 + (166-rz.height)//2), rz)
    image.paste(ag, (808 + (148-ag.width)//2, 346 + (166-ag.height)//2), ag)
    _center(draw, (540, 420), "VS", _font(50, True, True), ORANGE)
    _center(draw, (198, 526), "REAL ZARAGOZA", _font(25, True, True), WHITE)
    _center(draw, (882, 526), "ÁGUILAS FC", _font(25, True, True), WHITE)

    # League context and form; all sequences are oldest to newest.
    _rounded(draw, (54, 579, 1026, 984), "#17294a", 22, outline="#344d74", width=2)
    draw.text((82, 602), "TRAS LA JORNADA 14", font=_font(21, True), fill=ORANGE)
    draw.text((82, 639), "1.º  ·  31 pts", font=_font(36, True, True), fill=WHITE)
    _center(draw, (540, 662), "CLASIFICACIÓN", _font(20, True, True), MUTED)
    draw.text((674, 639), "17.º  ·  12 pts", font=_font(36, True, True), fill=WHITE)
    draw.line((82, 694, 998, 694), fill=ORANGE, width=3)
    draw.text((82, 714), "REAL ZARAGOZA · ÚLTIMAS 5", font=_font(18, True), fill=MUTED)
    draw.text((584, 714), "ÁGUILAS · ÚLTIMAS 5", font=_font(18, True), fill=MUTED)
    forms = [("E", "V", "V", "V", "E"), ("E", "E", "V", "D", "D")]
    for start, seq in ((82, forms[0]), (584, forms[1])):
        for i, status in enumerate(seq):
            x = start + i * 78
            color = GREEN if status == "V" else RED if status == "D" else GREY
            _rounded(draw, (x, 746, x+58, 798), color, 8)
            _center(draw, (x+29, 772), status, _font(23, True), WHITE)
    draw.text((82, 818), "GOLES  28–13", font=_font(27, True, True), fill=WHITE)
    draw.text((584, 818), "GOLES  13–22", font=_font(27, True, True), fill=WHITE)
    draw.line((82, 858, 998, 858), fill=ORANGE, width=3)
    draw.text((82, 874), "MODELO DE LÍNEA DE PASE · 1X2", font=_font(19, True), fill=MUTED)
    labels = [f"{percentages[0]} %", f"{percentages[1]} %", f"{percentages[2]} %"]
    _center(draw, (245, 935), labels[0], _font(32, True, True), WHITE)
    _center(draw, (540, 935), labels[1], _font(32, True, True), WHITE)
    _center(draw, (835, 935), labels[2], _font(32, True, True), WHITE)
    _center(draw, (245, 963), "ZARAGOZA", _font(15, True), MUTED)
    _center(draw, (540, 963), "EMPATE", _font(15, True), MUTED)
    _center(draw, (835, 963), "ÁGUILAS", _font(15, True), MUTED)

    # The cover keeps the open question and a checked key fact; social caption
    # carries A seguir and En juego per the official template.
    _center(draw, (540, 1031), "¿Mantendrá el Zaragoza su fuerza en casa?", _font(28, True), WHITE)
    _rounded(draw, (60, 1072, 1020, 1206), ORANGE, 18)
    draw.text((88, 1090), "EL DATO", font=_font(21, True, True), fill=NAVY)
    draw.text((88, 1124), "El Zaragoza ha sumado 16 de 18 puntos en casa;", font=_font(23, True), fill=WHITE)
    draw.text((88, 1158), "el Águilas, 6 de 21 fuera.", font=_font(23, True), fill=WHITE)
    draw.text((60, 1272), "LÍNEA DE PASE", font=_font(22, True, True), fill=WHITE)
    draw.line((60, 1306, 263, 1306), fill=ORANGE, width=5)
    draw.text((795, 1274), "lineadepase.com", font=_font(20, True), fill=MUTED)
    return image


def _correct_web(source: Image.Image, percentages):
    image = source.convert("RGB").copy()
    draw = ImageDraw.Draw(image)
    # Rebuild only the three flat model-bar segments and their values. The rest
    # of the provided original artwork is pixel-preserved.
    x0, x1, y0, y1 = 1109, 1819, 441, 487
    widths = [round((x1-x0)*p/100) for p in percentages]
    widths[-1] = (x1-x0)-sum(widths[:-1])
    a, b = x0+widths[0], x0+widths[0]+widths[1]
    draw.rounded_rectangle((x0,y0,a+14,y1), radius=13, fill="#eceef3")
    draw.rectangle((a,y0,b,y1), fill="#9ba9bd")
    draw.rounded_rectangle((b-14,y0,x1,y1), radius=13, fill="#075095")
    draw.rectangle((a,y0,b,y1), fill="#9ba9bd")
    font = _font(34, True, True)
    _center(draw, ((x0+a)//2, 464), f"{percentages[0]} %", font, NAVY)
    _center(draw, ((a+b)//2, 464), f"{percentages[1]} %", font, WHITE)
    _center(draw, ((b+x1)//2, 464), f"{percentages[2]} %", font, WHITE)
    return image


def _draw_story(cover: Image.Image):
    w, h = 1080, 1920
    image = _background(w, h)
    draw = ImageDraw.Draw(image)
    _center(draw, (540, 112), "FALTAN 3 DÍAS", _font(48, True, True), ORANGE)
    draw.line((0, 214, w, 214), fill=ORANGE, width=8)
    cover = cover.resize((864, 1080), Image.Resampling.LANCZOS)
    image.paste(cover, (108, 244))
    # Account for the 4:5 image ending at y=1324; the action blocks have room
    # below with no overlap and remain readable on a phone.
    _rounded(draw, (60, 1374, 1020, 1517), NAVY_2, 18, outline=ORANGE, width=3)
    draw.text((92, 1393), "A SEGUIR", font=_font(23, True, True), fill=ORANGE)
    draw.text((92, 1432), "Jaume Jardí · 6 goles y 5 asistencias", font=_font(23, True), fill=WHITE)
    _rounded(draw, (60, 1540, 1020, 1774), NAVY_2, 18, outline=ORANGE, width=3)
    draw.text((92, 1559), "EN JUEGO", font=_font(23, True, True), fill=ORANGE)
    draw.text((92, 1600), "Si gana: 34 pts · +7 sobre el 2.º", font=_font(22, True), fill=WHITE)
    draw.text((92, 1640), "Si empata: 32 pts · +5", font=_font(22, True), fill=WHITE)
    draw.text((92, 1680), "Si pierde: 31 pts · +4", font=_font(22, True), fill=WHITE)
    draw.text((92, 1730), "Datos de liga tras la jornada 14", font=_font(18), fill=MUTED)
    _center(draw, (540, 1840), "LÍNEA DE PASE  ·  lineadepase.com", _font(21, True), WHITE)
    return image


def build():
    if not SOURCE.is_file():
        raise FileNotFoundError(f"Falta el cartel original facilitado por Ángel: {SOURCE}")
    if not MODEL.is_file():
        raise FileNotFoundError(f"Falta el archivo de probabilidades del modelo: {MODEL}")
    percentages = _probabilities()
    with Image.open(SOURCE) as opened:
        source = opened.convert("RGB")
    if source.size != (1920, 1080):
        raise ValueError(f"El original web debe medir 1920×1080; recibido {source.size}")
    GRAPHICS.mkdir(parents=True, exist_ok=True)
    SOCIAL.parent.mkdir(parents=True, exist_ok=True)
    web = _correct_web(source, percentages)
    cover = _draw_cover(source, percentages)
    story = _draw_story(cover)
    web.save(WEB, "WEBP", quality=96, method=6)
    web.resize((1200, 675), Image.Resampling.LANCZOS).save(SOCIAL, "WEBP", quality=92, method=6)
    cover.save(INSTAGRAM, "WEBP", quality=94, method=6)
    story.save(STORY, "WEBP", quality=94, method=6)
    return {"web": WEB, "social": SOCIAL, "instagram": INSTAGRAM, "story": STORY, "percentages": percentages}


if __name__ == "__main__":
    for key, value in build().items():
        print(f"{key}: {value}")
