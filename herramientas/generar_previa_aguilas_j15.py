"""Genera la pieza original para la previa Real Zaragoza–Águilas, J15."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / 'proyectos/real-zaragoza/graficos/jornada-15/previa-zaragoza-aguilas-j15.webp'
PREVIEW = ROOT / 'assets/linea2-previews/previa-zaragoza-aguilas-j15.webp'
SIZE = (1920, 1080)
INK = '#10251e'
PANEL = '#1a3429'
PAPER = '#f2ead8'
MUTED = '#acc0ad'
YELLOW = '#f2cd55'
ORANGE = '#ff7845'
LINE = '#466455'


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
    d = ImageDraw.Draw(im)

    # Un dibujo de pizarra táctica propio de la sección Zaragoza.
    d.rectangle((0, 0, 1920, 16), fill=YELLOW)
    d.rectangle((1260, 0, 1920, 1080), fill='#142c23')
    d.rectangle((1330, 70, 1900, 1010), outline=LINE, width=3)
    d.line((1615, 70, 1615, 1010), fill=LINE, width=3)
    d.ellipse((1510, 405, 1720, 615), outline=LINE, width=3)
    d.rectangle((1330, 340, 1460, 740), outline=LINE, width=3)
    d.rectangle((1770, 340, 1900, 740), outline=LINE, width=3)
    # Una secuencia de pases en diagonal conduce al área; no representa datos de tracking.
    route = [(1395, 840), (1490, 745), (1560, 650), (1655, 566), (1790, 515)]
    d.line(route, fill=YELLOW, width=5, joint='curve')
    for index, (x, y) in enumerate(route):
        color = ORANGE if index == len(route)-1 else PAPER
        radius = 15 if index == len(route)-1 else 10
        d.ellipse((x-radius, y-radius, x+radius, y+radius), fill=color)
    d.text((1370, 930), 'PIZARRA · NO ES TRACKING', font=font(20, True), fill=MUTED)

    d.rounded_rectangle((70, 54, 1850, 162), radius=18, fill=PANEL, outline=LINE, width=2)
    d.text((108, 91), 'LÍNEA DE PASE', font=font(31, True), fill=PAPER)
    d.text((470, 94), 'ZARAGOZA  /  PRIMERA FEDERACIÓN  /  J15', font=font(24, True), fill=MUTED)
    d.rounded_rectangle((1500, 78, 1808, 136), radius=15, fill=YELLOW)
    d.text((1654, 107), 'PREVIA · 07.12.26', font=font(21, True), fill=INK, anchor='mm')

    d.text((94, 225), 'EL LÍDER', font=font(34, True), fill=YELLOW)
    d.text((88, 275), 'VUELVE', font=font(112, display=True), fill=PAPER)
    d.text((88, 386), 'A CASA', font=font(112, display=True), fill=PAPER)
    d.line((96, 548, 1150, 548), fill=LINE, width=3)
    d.text((96, 590), 'REAL ZARAGOZA', font=font(49, True), fill=PAPER)
    d.text((96, 651), '—', font=font(42, True), fill=ORANGE)
    d.text((96, 710), 'ÁGUILAS', font=font(49, True), fill=PAPER)
    d.text((96, 824), 'LUNES 7 · 19:30', font=font(31, True), fill=YELLOW)
    d.text((96, 870), 'IBERCAJA ESTADIO  ·  HORA PENINSULAR', font=font(23, True), fill=MUTED)
    d.text((96, 956), 'ZARAGOZA 1.º · 31 PTS     /     ÁGUILAS 17.º · 12 PTS',
           font=font(23, True), fill=PAPER)
    d.text((96, 1020), 'Corte de liga: jornada 14 · La tabla sitúa el partido; no lo predice.',
           font=font(20), fill=MUTED)

    im.save(OUTPUT, 'WEBP', quality=92, method=6)
    im.resize((1200, 675), Image.Resampling.LANCZOS).save(PREVIEW, 'WEBP', quality=84, method=6)
    return OUTPUT, PREVIEW


if __name__ == '__main__':
    for path in build():
        print(path.relative_to(ROOT).as_posix())
