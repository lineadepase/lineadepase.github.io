"""Genera la pieza original del resultado Real Zaragoza–Burgos (5–0)."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / 'proyectos/real-zaragoza/graficos/resultado/real-zaragoza-burgos-copa-2026-12-03.webp'
PREVIEW = ROOT / 'assets/linea2-previews/real-zaragoza-burgos-copa-2026-12-03-resultado-card.webp'
SIZE = (1920, 1080)
INK = '#101a32'
PANEL = '#172541'
PAPER = '#f6f1e7'
MUTED = '#9bacc3'
ORANGE = '#ff702e'
LINE = '#354663'


def font(size, bold=False, display=False):
    names = (['C:/Windows/Fonts/Impact.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSansCondensed-Bold.ttf']
             if display else
             ['C:/Windows/Fonts/arialbd.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf']
             if bold else
             ['C:/Windows/Fonts/arial.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'])
    for name in names:
        if Path(name).is_file():
            return ImageFont.truetype(name, size)
    raise RuntimeError('No se encuentra una fuente Arial, Impact o DejaVu Sans compatible.')


def build():
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    PREVIEW.parent.mkdir(parents=True, exist_ok=True)
    im = Image.new('RGB', SIZE, INK)
    draw = ImageDraw.Draw(im)
    # Geometría de campo y una franja oblicua recuperan el lenguaje de la previa.
    for x in range(-500, 2200, 82):
        draw.line((x, 0, x + 760, 1080), fill='#14213b', width=2)
    draw.rectangle((0, 0, 1920, 16), fill=ORANGE)
    draw.ellipse((715, 235, 1205, 725), outline=LINE, width=3)
    draw.line((960, 235, 960, 725), fill=LINE, width=3)
    draw.rounded_rectangle((70, 54, 1850, 174), radius=20, fill=PANEL, outline=LINE, width=2)
    draw.text((108, 91), 'LÍNEA DE PASE', font=font(32, True), fill=PAPER)
    draw.text((489, 96), 'COPA DEL REY  /  SEGUNDA ELIMINATORIA', font=font(26, True), fill=MUTED)
    draw.rounded_rectangle((1480, 84, 1808, 144), radius=16, fill=ORANGE)
    draw.text((1644, 114), 'FINAL · 03.12.26', font=font(23, True), fill=INK, anchor='mm')

    draw.rounded_rectangle((70, 215, 1850, 690), radius=24, fill=PANEL, outline=LINE, width=2)
    draw.text((160, 312), 'REAL', font=font(38, True), fill=MUTED)
    draw.text((160, 364), 'ZARAGOZA', font=font(72, display=True), fill=PAPER)
    draw.text((1760, 312), 'BURGOS', font=font(38, True), fill=MUTED, anchor='ra')
    draw.text((1760, 364), 'CF', font=font(72, display=True), fill=PAPER, anchor='ra')
    draw.text((955, 395), '5', font=font(276, display=True), fill=ORANGE, anchor='mm')
    draw.text((1098, 395), '—', font=font(100, display=True), fill=MUTED, anchor='mm')
    draw.text((1240, 395), '0', font=font(276, display=True), fill=PAPER, anchor='mm')
    draw.line((155, 574, 1765, 574), fill=LINE, width=2)
    draw.text((155, 618), 'IBERCAJA ESTADIO', font=font(25, True), fill=MUTED)
    draw.text((1765, 618), 'CLASIFICADO PARA DIECISEISAVOS', font=font(25, True), fill=PAPER, anchor='ra')

    draw.text((92, 765), 'CINCO GOLES', font=font(28, True), fill=ORANGE)
    draw.text((92, 809), 'El marcador se construyó en dos tramos.', font=font(32), fill=PAPER)
    columns = [(26, 'SAIDU'), (33, 'PAU SANS'), (38, 'PAU SANS'),
               (54, 'SAIDU'), (75, 'EDU ESPIAU')]
    left, right, gap = 92, 1828, 18
    width = (right - left - 4 * gap) // 5
    for index, (minute, scorer) in enumerate(columns):
        x1 = left + index * (width + gap)
        x2 = x1 + width
        draw.rounded_rectangle((x1, 885, x2, 1012), radius=14, fill=INK, outline=LINE, width=2)
        draw.text((x1 + 22, 901), f'{minute}′', font=font(41, True), fill=ORANGE)
        draw.text((x1 + 22, 960), scorer, font=font(25, True), fill=PAPER)

    im.save(OUTPUT, 'WEBP', quality=92, method=6)
    card = im.resize((960, 540), Image.Resampling.LANCZOS)
    card.save(PREVIEW, 'WEBP', quality=83, method=6)
    return OUTPUT, PREVIEW


if __name__ == '__main__':
    for path in build():
        print(path.relative_to(ROOT).as_posix())
