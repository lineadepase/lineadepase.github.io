"""Prepara imágenes y textos del reto, sin publicar en cuentas externas.

python herramientas/footboku_redes.py --fecha 2026-12-12 --salida work/footboku-redes
Pillow se utiliza solo al preparar imágenes, nunca en el sitio web.
"""
import argparse
from datetime import datetime, time
import hashlib
import json
from pathlib import Path
import subprocess
from zoneinfo import ZoneInfo
from urllib.parse import urlencode
from urllib.request import Request, urlopen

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


def board(draw, game, left, top, size):
    height = round(size * 4 / 3)
    step, row = size / 9, height / 9
    for r in range(9):
        draw.rectangle((left, top+r*row, left+size, top+(r+1)*row), fill='#145b3c' if r % 2 else '#196747')
    line = '#bfd6ad'
    draw.rectangle((left+5, top+5, left+size-5, top+height-5), outline=line, width=3)
    draw.line((left, top+height/2, left+size, top+height/2), fill=line, width=3)
    cx, cy = left+size/2, top+height/2
    radius = size*.12
    draw.ellipse((cx-radius, cy-radius, cx+radius, cy+radius), outline=line, width=3)
    for bottom in [False, True]:
        y = top+height if bottom else top
        sign = -1 if bottom else 1
        draw.rectangle((left+size*.24, min(y,y+sign*height*.15), left+size*.76, max(y,y+sign*height*.15)), outline=line, width=3)
        draw.rectangle((left+size*.36, min(y,y+sign*height*.06), left+size*.64, max(y,y+sign*height*.06)), outline=line, width=3)
    colors = ['#9de9f0', '#ffd166', '#ffa48c']
    for tactic,color in zip(game['tactics'],colors):
        points=[(left+(i%9+.5)*step,top+(i//9+.5)*row) for i in tactic['cells']]
        draw.line(points+[points[0]],fill=color,width=5)
    for i,value in enumerate(game['puzzle']):
        if value:
            x,y=left+(i%9+.5)*step,top+(i//9+.5)*row
            w,h=step*.64,row*.62
            points=[(-.25,-.5),(-.12,-.5),(-.08,-.4),(.08,-.4),(.12,-.5),(.25,-.5),(.5,-.28),(.35,-.08),(.25,-.15),(.25,.5),(-.25,.5),(-.25,-.15),(-.35,-.08),(-.5,-.28)]
            draw.polygon([(x+px*w*1.65,y+py*h) for px,py in points],fill='#edf5dc')
            draw.text((x,y),str(value),font=font(round(step*.36),True),fill=INK,anchor='mm')
    for n in range(10):
        draw.line((left+n*step,top,left+n*step,top+height),fill='#e8f4cf' if n%3==0 else '#5c9679',width=3 if n%3==0 else 1)
        draw.line((left,top+n*row,left+size,top+n*row),fill='#e8f4cf' if n%3==0 else '#5c9679',width=3 if n%3==0 else 1)
    for tactic,color in zip(game['tactics'],colors):
        for i in tactic['cells']:
            draw.text((left+(i%9)*step+3,top+(i//9)*row+2),tactic['id'],font=font(max(10,round(step*.19)),True),fill=color,stroke_width=1,stroke_fill='#174530')
    return height


def render(game, width, height, output, cover=False):
    image=Image.new('RGB',(width,height),BG)
    draw=ImageDraw.Draw(image)
    if cover:
        draw.rectangle((0,0,20,height),fill=GOLD)
        draw.text((65,75),'LÍNEA DE PASE / JUEGOS',font=font(23,True),fill=GREEN)
        draw.text((60,170),'Footboku',font=font(86,True),fill=INK)
        draw.text((65,300),'El sudoku se juega en el campo.',font=font(29),fill=INK)
        draw.text((65,365),'Nueve dorsales. Tres triángulos de pase.',font=font(22),fill=GREEN)
        draw.text((65,500),'lineadepase.com/footboku/',font=font(25,True),fill=INK)
        board(draw,game,800,80,330)
    else:
        story=height>1500
        margin=85
        draw.rectangle((0,0,width,22),fill=GOLD)
        draw.text((margin,265 if story else 55),'LÍNEA DE PASE / LA PIZARRA DIARIA',font=font(25,True),fill=GREEN)
        draw.text((margin-5,335 if story else 110),'Footboku',font=font(112 if story else 100,True),fill=INK)
        draw.text((margin,495 if story else 245),f"RETO #{game['number']:03d}  /  {game['date']}",font=font(29,True),fill=GREEN)
        size=660 if story else 600 if height>1250 else 540
        top=550 if story else 295
        field_height=board(draw,game,(width-size)//2,top,size)
        sums='  ·  '.join(f"{t['id']} = {t['sum']}" for t in game['tactics'])
        draw.text((margin,top+field_height+25),'TRIÁNGULOS: '+sums,font=font(26,True),fill=GREEN)
        if story:
            draw.text((margin,1520),'¿RESUELVES EL CAMPO DE HOY?',font=font(32,True),fill=GREEN)
            draw.text((margin,1590),'lineadepase.com/footboku/',font=font(30,True),fill=INK)
            draw.text((margin,1670),'Del 1 al 9. Filas, columnas y zonas.',font=font(27),fill=GREEN)
        else:
            draw.text((margin,height-100),'lineadepase.com/footboku/',font=font(32,True),fill=GREEN)
    image.save(output,optimize=True)


def live_check(base='https://lineadepase.com'):
    """No considera publicada una redirección al inicio ni una página 404 genérica."""
    try:
        def fetch(path):
            request = Request(base + path, headers={'User-Agent': 'LineaDePase-Footboku/1.0'})
            with urlopen(request, timeout=20) as response:
                if response.status != 200 or response.url.rstrip('/') != (base + path).rstrip('/'):
                    raise ValueError('La URL no devuelve la página esperada')
                return response.read()
        page = fetch('/footboku/').decode('utf-8')
        if 'id="fb-board"' not in page or '/footboku/core9.js' not in page:
            raise ValueError('La página no contiene el juego')
        published = fetch('/footboku/core9.js').replace(b'\r\n', b'\n')
        local = (ROOT / 'footboku/core9.js').read_bytes().replace(b'\r\n', b'\n')
        if hashlib.sha256(published).digest() != hashlib.sha256(local).digest():
            raise ValueError('El motor publicado no coincide con los materiales')
        return {'status': 'verified', 'url': base + '/footboku/'}
    except Exception as error:
        return {'status': 'blocked', 'reason': str(error), 'url': base + '/footboku/'}


def publication_plan(game, verification):
    day = datetime.fromisoformat(game['date']).date()
    posts = []
    hooks = ['Tu primer partido del día se juega con lógica.', 'Antes del primer café: nueve dorsales y un reto.', 'Hoy también hay partido en la pizarra.', 'Una pausa para pensar en fútbol.', 'El reto de hoy ya está en el vestuario.', 'Fútbol, lógica y un tablero por resolver.', 'Tu cita diaria con la pizarra.']
    hook = hooks[(game['number'] - 1) % len(hooks)]
    def add(network, kind, clock, asset, copy):
        url = 'https://lineadepase.com/footboku/?' + urlencode({'fecha': game['date'], 'version': '2', 'utm_source': network, 'utm_medium': 'social', 'utm_campaign': 'footboku_diario', 'utm_content': kind})
        when = datetime.combine(day, time.fromisoformat(clock), ZoneInfo('Europe/Madrid'))
        posts.append({'id': f"footboku-{game['date']}-{network}-{kind}", 'network': network, 'format': kind, 'publish_at': when.isoformat(), 'timezone': 'Europe/Madrid', 'asset': asset, 'text': copy.format(link=url), 'link': url, 'alt': f"Footboku #{game['number']}, {game['date']}. Sudoku de nueve filas y nueve columnas con dorsales del 1 al 9. Juega la versión interactiva en {url}", 'link_sticker_required': False, 'status': 'prepared'})
    short = f"⚽ Footboku #{game['number']:03d}\n{hook}\n\nCompleta el sudoku de fútbol: del 1 al 9, sin repetir en filas, columnas ni zonas y combina las sumas de los triángulos de pase.\n\nJuega aquí: {{link}}\nComparte tu tiempo y tus ayudas, sin revelar la solución.\n#Footboku #LineaDePase"
    story = f"Footboku #{game['number']:03d}. ¿Resuelves el de hoy?\n{{link}}"
    add('instagram', 'story', '07:15', 'historia-1080x1920.png', story)
    add('facebook', 'story', '07:20', 'historia-1080x1920.png', story)
    add('facebook', 'feed', '10:05', 'publicacion-1080x1350.png', short)
    linkedin = f"⚽ Footboku #{game['number']:03d}: una pausa de lógica y fútbol.\n\nEl reto diario de Línea de pase: coloca del 1 al 9 sin repetir en filas, columnas ni zonas y combina las sumas de los triángulos de pase. No hace falta conocer plantillas; toda la información está en el tablero.\n\n{{link}}\n\n¿Has encontrado una deducción interesante? Comparte tu resultado sin desvelar la solución.\n#Footboku #Futbol"
    add('linkedin', 'feed', '11:05', 'linkedin-1200x1200.png', linkedin)
    if day.weekday() in (0, 2, 4):
        ig = f"⚽ Footboku #{game['number']:03d}\n{hook}\n\nNueve dorsales, un tablero y una única solución.\nJuega desde el enlace del perfil o la historia de hoy.\n\nAl terminar, comparte tu tarjeta y menciona a @lineadepasefutbol.\n#Footboku #LineaDePase #Sudoku #Futbol"
        add('instagram', 'feed', '07:45', 'publicacion-1080x1350.png', ig)
    return {'version': 1, 'date': game['date'], 'number': game['number'], 'timezone': 'Europe/Madrid', 'web_check': verification, 'publication_status': 'not_scheduled', 'strategy': 'Piloto de 28 días. Horarios iniciales, pendientes de contrastar con analítica propia.', 'posts': sorted(posts, key=lambda p: p['publish_at'])}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--fecha', default=None)
    parser.add_argument('--salida', type=Path, default=ROOT / 'work/footboku-redes')
    parser.add_argument('--portada', action='store_true', help='Además genera la portada social permanente.')
    parser.add_argument('--verificar-web', action='store_true', help='Bloquea la salida si el juego no está publicado con el mismo motor.')
    args = parser.parse_args()
    date = args.fecha or datetime.now(ZoneInfo('Europe/Madrid')).date().isoformat()
    script = 'const F=require("./footboku/core9.js");process.stdout.write(JSON.stringify(F.daily(process.argv[1])));'
    game = json.loads(subprocess.check_output(['node', '-e', script, date], cwd=ROOT, text=True, encoding='utf-8'))
    args.salida.mkdir(parents=True, exist_ok=True)
    # Las imágenes contienen solo pistas iniciales, nunca la solución.
    render(game, 1080, 1920, args.salida / 'historia-1080x1920.png')
    render(game, 1080, 1350, args.salida / 'publicacion-1080x1350.png')
    render(game, 1200, 1200, args.salida / 'linkedin-1200x1200.png')
    if args.portada:
        render(game, 1200, 630, ROOT / 'footboku/portada.png', cover=True)
    link = f'https://lineadepase.com/footboku/?fecha={date}&version=2'
    verification = live_check() if args.verificar_web else {'status': 'not_checked'}
    plan = publication_plan(game, verification)
    (args.salida / 'plan-publicacion.json').write_text(json.dumps(plan, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    (args.salida / 'textos.txt').write_text('\n\n'.join(f"{post['network'].upper()} / {post['format']} / {post['publish_at']}\n\n{post['text']}" for post in plan['posts']) + '\n', encoding='utf-8')
    (args.salida / 'alt.txt').write_text(f"Footboku del {date}, reto {game['number']}. Tablero de sudoku de nueve filas y nueve columnas. Coloca dorsales del 1 al 9 sin repetir en filas, columnas ni zonas y combina las sumas de los triángulos de pase. Versión interactiva accesible: {link}\n", encoding='utf-8')
    # Incluye el tablero público para integraciones; omite la solución.
    (args.salida / 'reto.json').write_text(json.dumps({k: v for k, v in game.items() if k != 'solution'}, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(f"Reto #{game['number']} ({date}): imágenes y textos preparados en {args.salida}")
    if verification['status'] == 'blocked':
        raise SystemExit('Publicación bloqueada: ' + verification['reason'])


if __name__ == '__main__':
    main()
