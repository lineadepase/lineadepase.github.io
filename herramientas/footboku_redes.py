"""Prepara imágenes y textos del reto, sin publicar en cuentas externas.

python herramientas/footboku_redes.py --fecha 2026-12-12 --salida work/footboku-redes
Pillow se utiliza solo al preparar imágenes, nunca en el sitio web.
"""
import argparse
from datetime import datetime
import json
from pathlib import Path
import subprocess
from zoneinfo import ZoneInfo

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
BG, INK, GREEN, GOLD = '#f4efe3', '#18392f', '#15543d', '#f5d25f'


def font(size, bold=False):
    candidates = [
        Path('/usr/share/fonts/truetype/dejavu') / ('DejaVuSans-Bold.ttf' if bold else 'DejaVuSans.ttf'),
        Path('C:/Windows/Fonts') / ('arialbd.ttf' if bold else 'arial.ttf'),
        Path('/System/Library/Fonts/Supplemental/Arial.ttf'),
    ]
    for path in candidates:
        if path.exists():
            return ImageFont.truetype(str(path), size)
    raise RuntimeError('Instala DejaVu Sans o Arial para generar las imágenes de redes.')


def board(draw, puzzle, left, top, size):
    step = size / 6
    draw.rectangle((left, top, left + size, top + size), fill='#fffdf5')
    for i, value in enumerate(puzzle):
        if value:
            x = left + (i % 6 + .5) * step
            y = top + (i // 6 + .5) * step
            w, h = step * .64, step * .70
            points = [(-.25, -.5), (-.12, -.5), (-.08, -.4), (.08, -.4), (.12, -.5), (.25, -.5), (.5, -.28), (.35, -.08), (.25, -.15), (.25, .5), (-.25, .5), (-.25, -.15), (-.35, -.08), (-.5, -.28)]
            draw.polygon([(x + px * w * 1.65, y + py * h) for px, py in points], fill='#d9e7d4')
            draw.text((x, y), str(value), font=font(round(step * .34), True), fill=INK, anchor='mm')
    for n in range(7):
        draw.line((left + n * step, top, left + n * step, top + size), fill=INK, width=5 if n % 3 == 0 else 1)
        draw.line((left, top + n * step, left + size, top + n * step), fill=INK, width=5 if n % 2 == 0 else 1)


def render(game, width, height, output, cover=False):
    image = Image.new('RGB', (width, height), BG)
    draw = ImageDraw.Draw(image)
    if cover:
        draw.rectangle((0, 0, 20, height), fill=GOLD)
        draw.text((65, 75), 'LÍNEA DE PASE / JUEGOS', font=font(23, True), fill=GREEN)
        draw.text((60, 170), 'Footboku', font=font(86, True), fill=INK)
        draw.text((65, 300), 'Tu sudoku de fútbol diario.', font=font(30), fill=INK)
        draw.text((65, 365), 'Seis dorsales. Un nuevo partido cada día.', font=font(22), fill=GREEN)
        draw.text((65, 500), 'lineadepase.com/footboku/', font=font(25, True), fill=INK)
        board(draw, game['puzzle'], 730, 105, 400)
    else:
        margin = 85
        draw.rectangle((0, 0, width, 22), fill=GOLD)
        draw.text((margin, 90), 'LÍNEA DE PASE / EL RETO DIARIO', font=font(25, True), fill=GREEN)
        draw.text((margin - 5, 170), 'Footboku', font=font(112, True), fill=INK)
        draw.text((margin, 325), f"RETO #{game['number']:03d}  /  {game['date']}", font=font(31, True), fill=GREEN)
        size = width - margin * 2 if height > 1500 else 700
        top = 470 if height > 1500 else 390
        board(draw, game['puzzle'], (width - size) // 2, top, size)
        text_y = top + size + (65 if height > 1500 else 30)
        draw.text((margin, text_y), 'Del 1 al 6. Sin repetir en filas,', font=font(28), fill=INK)
        draw.text((margin, text_y + 44), 'columnas ni bloques de 2 × 3.', font=font(28), fill=INK)
        draw.text((margin, height - 170), '¿LO RESUELVES?', font=font(38, True), fill=GREEN)
        draw.text((margin, height - 105), 'lineadepase.com/footboku/', font=font(30, True), fill=INK)
    image.save(output, optimize=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--fecha', default=None)
    parser.add_argument('--salida', type=Path, default=ROOT / 'work/footboku-redes')
    parser.add_argument('--portada', action='store_true', help='Además genera la portada social permanente.')
    args = parser.parse_args()
    date = args.fecha or datetime.now(ZoneInfo('Europe/Madrid')).date().isoformat()
    script = 'const F=require("./footboku/core.js");process.stdout.write(JSON.stringify(F.daily(process.argv[1])));'
    game = json.loads(subprocess.check_output(['node', '-e', script, date], cwd=ROOT, text=True, encoding='utf-8'))
    args.salida.mkdir(parents=True, exist_ok=True)
    # Las imágenes contienen solo pistas iniciales, nunca la solución.
    render(game, 1080, 1920, args.salida / 'historia-1080x1920.png')
    render(game, 1080, 1440, args.salida / 'publicacion-1080x1440.png')
    if args.portada:
        render(game, 1200, 630, ROOT / 'footboku/portada.png', cover=True)
    link = f'https://lineadepase.com/footboku/?fecha={date}'
    short = f"⚽ Footboku #{game['number']:03d}\nSeis dorsales. Un tablero. ¿Lo resuelves?\nJuega al sudoku de fútbol de hoy: {link}\n#Footboku #LineaDePase"
    instagram = short + '\n\nEn Instagram, abre el enlace del perfil o el sticker de la historia.\nComparte tu tiempo y tus ayudas sin revelar la solución.'
    (args.salida / 'textos.txt').write_text('X / THREADS / FACEBOOK / LINKEDIN / TIKTOK\n\n' + short + '\n\nINSTAGRAM\n\n' + instagram + '\n', encoding='utf-8')
    (args.salida / 'alt.txt').write_text(f"Footboku del {date}, reto {game['number']}. Tablero de sudoku de seis filas y seis columnas. Coloca dorsales del 1 al 6 sin repetir en filas, columnas ni bloques. Versión interactiva accesible: {link}\n", encoding='utf-8')
    # Incluye el tablero público para integraciones; omite la solución.
    (args.salida / 'reto.json').write_text(json.dumps({k: v for k, v in game.items() if k != 'solution'}, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(f"Reto #{game['number']} ({date}): imágenes y textos preparados en {args.salida}")


if __name__ == '__main__':
    main()
