"""Actualiza metadatos, tarjetas sociales y sitemap sin cambiar el contenido.

Ejecutar tras regenerar las páginas: python herramientas/actualizar_seo.py
Requiere Pillow. No incluye fragmentos de análisis ni páginas de redirección.
"""
from pathlib import Path
from html.parser import HTMLParser
from html import escape, unescape
from mimetypes import guess_type
import json
import re
import xml.etree.ElementTree as ET
from urllib.parse import urlsplit
from PIL import Image, ImageDraw, ImageFont
from google_analytics import incorporar_etiqueta

ROOT = Path(__file__).resolve().parents[1]
BASE = 'https://lineadepase.com'
START = '<!-- SEO: generado por herramientas/actualizar_seo.py -->'
END = '<!-- /SEO -->'


class Head(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.title = ''
        self.description = ''
        self.in_title = False
        self.redirect = False
        self.noindex = False

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == 'title':
            self.in_title = True
        if tag == 'meta':
            if a.get('name', '').lower() == 'description':
                self.description = a.get('content', '')
            if a.get('name', '').lower() == 'robots':
                self.noindex = 'noindex' in a.get('content', '').lower()
            if a.get('http-equiv', '').lower() == 'refresh':
                self.redirect = True

    def handle_endtag(self, tag):
        if tag == 'title':
            self.in_title = False

    def handle_data(self, value):
        if self.in_title:
            self.title += value


PERSONA = {
    '@type': 'Person', '@id': 'https://lineadepase.com/sobre-mi/#autor',
    'name': 'Ángel Marqueta Alonso', 'url': 'https://lineadepase.com/sobre-mi/',
    'knowsAbout': ['Análisis de datos de fútbol', 'Python', 'R', 'Visualización de datos'],
    'alumniOf': 'CFGS Desarrollo de Productos Electrónicos',
    'sameAs': ['https://www.linkedin.com/in/angel-marqueta-alonso-a8831164',
               'https://www.youtube.com/@lineadepasefutbol',
               'https://www.instagram.com/lineadepasefutbol/']}

def font(size, bold=False):
    names = (['C:/Windows/Fonts/arialbd.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf']
             if bold else ['C:/Windows/Fonts/arial.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'])
    for name in names:
        if Path(name).exists():
            return ImageFont.truetype(name, size)
    raise RuntimeError('Instala Arial o DejaVu Sans para generar las tarjetas.')


def wrap(draw, text, face, width):
    lines = []
    for word in text.split():
        if lines and draw.textlength(lines[-1] + ' ' + word, font=face) <= width:
            lines[-1] += ' ' + word
        else:
            lines.append(word)
    return lines


def card(title, category, output):
    im = Image.new('RGB', (1200, 630), '#10231e')
    d = ImageDraw.Draw(im)
    # Landscape pitch: each alternating turf band crosses from touchline to
    # touchline (top to bottom here), perpendicular to the goal-to-goal axis.
    pitch = Image.new('RGB', (640, 360), '#163e32')
    pd = ImageDraw.Draw(pitch)
    for x in range(60, 620, 80):
        pd.rectangle((x, 20, min(x + 40, 620), 340), fill='#1c493a')
    line = '#e2e8d9'
    pd.rectangle((20, 20, 620, 340), outline=line, width=3)
    pd.line((320, 20, 320, 340), fill=line, width=3)
    pd.ellipse((275, 135, 365, 225), outline=line, width=3)
    pd.ellipse((316, 176, 324, 184), fill=line)
    # Penalty areas and goal areas have four continuous sides at both ends.
    pd.rectangle((20, 85, 120, 275), outline=line, width=3)
    pd.rectangle((20, 137, 55, 223), outline=line, width=3)
    pd.rectangle((520, 85, 620, 275), outline=line, width=3)
    pd.rectangle((585, 137, 620, 223), outline=line, width=3)
    pd.ellipse((79, 176, 87, 184), fill=line)
    pd.ellipse((553, 176, 561, 184), fill=line)
    pd.arc((28, 125, 138, 235), 317, 403, fill=line, width=3)
    pd.arc((502, 125, 612, 235), 137, 223, fill=line, width=3)
    pd.arc((20, 20, 44, 44), 270, 360, fill=line, width=3)
    pd.arc((596, 20, 620, 44), 180, 270, fill=line, width=3)
    pd.arc((20, 316, 44, 340), 0, 90, fill=line, width=3)
    pd.arc((596, 316, 620, 340), 90, 180, fill=line, width=3)
    pd.rectangle((7, 163, 20, 197), outline=line, width=3)
    pd.rectangle((620, 163, 633, 197), outline=line, width=3)
    im.paste(pitch.resize((440, 248), Image.Resampling.LANCZOS), (730, 200))
    # The author-derived mark sits in its own plaque above the pitch.
    with Image.open(ROOT / 'assets' / 'marca' / 'linea-de-pase-simbolo.png') as source:
        mark = source.convert('RGB')
    mark = mark.resize((124, 124), Image.Resampling.LANCZOS)
    im.paste(mark, (1032, 34))
    d.rectangle((1030, 32, 1158, 160), outline='#83ad8f', width=2)
    d.text((66, 45), 'LÍNEA DE PASE', font=font(27, True), fill='#f4f7f1')
    d.text((66, 111), category.upper(), font=font(22, True), fill='#b0d6b4')
    size = 58
    while True:
        face = font(size, True)
        lines = wrap(d, title, face, 620)
        if len(lines) <= 4 or size <= 38:
            break
        size -= 2
    y = 188
    for line in lines:
        d.text((62, y), line, font=face, fill='#f4f7f1')
        y += size + 11
    d.line((66, 521, 861, 521), fill='#507361', width=2)
    d.rectangle((66, 519, 139, 524), fill='#ff7a2f')
    d.text((66, 551), 'lineadepase.com', font=font(27, True), fill='#f4f7f1')
    d.text((488, 554), 'Fútbol · Datos · Contexto', font=font(23), fill='#b0c3b6')
    im.save(output, optimize=True)


def brand_icons(raw):
    """Use the compact crop from the author's logo across generated pages."""
    raw = re.sub(r'<link\b(?=[^>]*\brel=["\'](?:shortcut\s+)?icon["\'])[^>]*>\s*', '', raw, flags=re.I)
    raw = re.sub(r'<link\b(?=[^>]*\brel=["\']apple-touch-icon["\'])[^>]*>\s*', '', raw, flags=re.I)
    icons = ('<link rel="icon" type="image/png" sizes="32x32" href="/assets/marca/linea-de-pase-icon-32.png">\n'
             '<link rel="icon" type="image/png" sizes="512x512" href="/assets/marca/linea-de-pase-icon-512.png">\n'
             '<link rel="apple-touch-icon" sizes="180x180" href="/assets/marca/linea-de-pase-apple.png">\n')
    if re.search(r'</head\s*>', raw, flags=re.I):
        return re.sub(r'</head\s*>', icons + '</head>', raw, count=1, flags=re.I)
    return raw


def build():
    from linea2 import build as actualizar_linea2
    from actualizar_exploracion import build as exploracion
    exploracion()
    actualizar_linea2()
    if (ROOT / '.linea2-publicada.json').exists():
        from linea2_candidata import render_release
        render_release(ROOT, ROOT)
    output = ROOT / 'assets' / 'compartir'
    output.mkdir(parents=True, exist_ok=True)
    files = [ROOT / 'index.html']
    for folder in ['proyectos', 'sobre-mi', 'videos', 'contacto', 'archivo', 'archivo-visual', 'conceptos', 'comparador', 'seleccion', 'novedades', 'mapa-grupo', 'herramientas', 'tras-la-jornada', 'privacidad', 'aviso-legal', 'condiciones-de-uso', 'preguntas-del-partido', 'marcador-a-ciegas', 'datos-en-revision', 'partidos-espejo', 'reloj-del-marcador', 'pizarron-de-una-jugada', 'balance-de-preguntas', 'mapa-de-lo-que-cambio', 'esquemas-del-juego', 'galeria-visual']:
        files.extend(sorted((ROOT / folder).rglob('*.html')))
    if (ROOT / '.linea2-publicada.json').exists():
        from linea2_candidata import AREAS
        for area in AREAS:
            files.append(ROOT / area / 'index.html')
    urls = []
    manifest = []
    for file in files:
        with file.open('r', encoding='utf-8', newline='') as stream:
            raw = stream.read()
        nl = '\r\n' if '\r\n' in raw else '\n'
        head = Head()
        head.feed(raw.split('</head>', 1)[0])
        if head.redirect or head.noindex:
            continue
        path = file.relative_to(ROOT).as_posix()
        if (ROOT / '.linea2-publicada.json').exists() and (path=='index.html' or path.split('/')[0] in AREAS):
            raw = re.sub(r'<meta\b[^>]*(?:property|name)=["\'](?:og:[^"\']+|twitter:[^"\']+)["\'][^>]*>\s*', '', raw, flags=re.I)
        # GitHub Pages redirige /carpeta/index.html a /carpeta/. Declara y
        # publica siempre la URL limpia para evitar enviar redirecciones a Google.
        if path == 'index.html':
            url = BASE + '/'
        elif path.endswith('/index.html'):
            url = BASE + '/' + path[:-len('index.html')]
        else:
            url = BASE + '/' + path
        slug = 'inicio' if path == 'index.html' else path.removesuffix('.html').replace('/', '-')
        image_path = 'assets/compartir/' + slug + '.png'
        image_url = BASE + '/' + image_path
        editorial = re.search(r'<meta name="imagen-editorial" content="([^"]+)">', raw)
        if editorial:
            image_path = editorial[1]
            image_url = BASE + '/' + image_path
        image_file = ROOT / image_path.lstrip('/\\')
        if not editorial and not image_file.is_file():
            # Página nueva (por ejemplo, la ficha de una jornada recién jugada):
            # se crea su tarjeta antes de leer sus dimensiones.
            card(head.title.strip().replace(' · Línea de pase', '').strip(),
                 'Real Zaragoza · 2026/27' if '/real-zaragoza/' in path else 'Analítica de fútbol',
                 image_file)
        if not image_file.is_file():
            raise FileNotFoundError(f'No existe la imagen para compartir de {path}: {image_path}')
        with Image.open(image_file) as social_image:
            image_width, image_height = social_image.size
            image_type = guess_type(image_file.name)[0] or 'image/png'
        title = head.title.strip()
        display = title.replace(' · Línea de pase', '').strip()
        if path == 'index.html':
            display = 'Entender el fútbol con datos'
        category = ('Real Zaragoza · 2026/27' if '/real-zaragoza/' in path else
                    'Fútbol femenino · Datos abiertos' if '/futbol-femenino/' in path else
                    'Analítica de fútbol')
        description = head.description.strip()
        if not description:
            raise ValueError(f'Falta descripción en {path}')
        if not editorial:
            card(display, category, ROOT / image_path)
        # Sustituir solo nuestro bloque mantiene intactos títulos y descripciones editoriales.
        raw = re.sub(re.escape(START) + r'.*?' + re.escape(END) + r'\r?\n?', '', raw, flags=re.S)
        raw = re.sub(r'<link\b[^>]*rel=["\']canonical["\'][^>]*>\s*', '', raw, flags=re.I)
        # Las plantillas antiguas enlazan a index.html aunque la ruta limpia
        # sea la que declaramos como canónica. Normaliza esos enlaces internos.
        def enlace_limpio(match):
            comilla, destino = match.group(1), match.group(2)
            if destino.startswith(('http://', 'https://')) and not destino.startswith(BASE + '/'):
                return match.group(0)
            partes = urlsplit(destino)
            ruta = partes.path
            if ruta == 'index.html':
                ruta = './'
            elif ruta.endswith('/index.html'):
                ruta = ruta[:-len('index.html')]
            else:
                return match.group(0)
            return f'href={comilla}{ruta}{("?" + partes.query) if partes.query else ""}{("#" + partes.fragment) if partes.fragment else ""}{comilla}'
        raw = re.sub(r"href=([\"'])(.*?)\1", enlace_limpio, raw, flags=re.I)
        e = lambda x: escape(x, quote=True)
        tags = [START,
                f'<link rel="canonical" href="{e(url)}">',
                '<meta property="og:type" content="website">',
                '<meta property="og:locale" content="es_ES">',
                '<meta property="og:site_name" content="Línea de pase">',
                f'<meta property="og:title" content="{e(title)}">',
                f'<meta property="og:description" content="{e(description)}">',
                f'<meta property="og:url" content="{e(url)}">',
                f'<meta property="og:image" content="{e(image_url)}">',
                f'<meta property="og:image:type" content="{e(image_type)}">',
                f'<meta property="og:image:width" content="{image_width}">',
                f'<meta property="og:image:height" content="{image_height}">',
                f'<meta property="og:image:alt" content="{e(display + " · Línea de pase")}">',
                '<meta name="twitter:card" content="summary_large_image">',
                f'<meta name="twitter:title" content="{e(title)}">',
                f'<meta name="twitter:description" content="{e(description)}">',
                f'<meta name="twitter:image" content="{e(image_url)}">',
                f'<meta name="twitter:image:alt" content="{e(display + " · Línea de pase")}">',
                END]
        if path == 'index.html':
            schema = {'@context': 'https://schema.org', '@graph': [
                {'@type': 'WebSite', '@id': BASE + '/#website', 'url': BASE + '/',
                 'name': 'Línea de pase', 'inLanguage': 'es', 'description': description,
                 'author': {'@id': BASE + '/sobre-mi/#autor'}},
                {'@type': 'Person', '@id': BASE + '/sobre-mi/#autor',
                 'name': 'Ángel Marqueta Alonso', 'url': BASE + '/sobre-mi/',
                 'sameAs': ['https://www.linkedin.com/in/angel-marqueta-alonso-a8831164',
                            'https://www.youtube.com/@lineadepasefutbol']}]}
            tags.insert(-1, '<script type="application/ld+json">' + json.dumps(schema, ensure_ascii=False) + '</script>')
        else:
            crumbs = [('Inicio', BASE + '/')]
            if path.startswith('proyectos/') and path != 'proyectos/index.html':
                crumbs.append(('Proyectos', BASE + '/proyectos/'))
            if path.startswith('proyectos/real-zaragoza/') and path != 'proyectos/real-zaragoza/index.html':
                crumbs.append(('Real Zaragoza', BASE + '/proyectos/real-zaragoza/'))
            crumbs.append((title.replace(' · Línea de pase', ''), url))
            graph = [{
                '@type': 'BreadcrumbList',
                'itemListElement': [
                    {'@type': 'ListItem', 'position': n, 'name': name, 'item': link}
                    for n, (name, link) in enumerate(crumbs, 1)]}]
            if path.startswith('proyectos/') and path not in ['proyectos/index.html', 'proyectos/real-zaragoza/index.html']:
                graph.append({
                    '@type': 'Article', '@id': url + '#analisis',
                    'headline': title.replace(' · Línea de pase', ''),
                    'description': description, 'image': [image_url],
                    'inLanguage': 'es', 'mainEntityOfPage': url,
                    'author': {'@type': 'Person', 'name': 'Ángel Marqueta Alonso',
                               'url': BASE + '/sobre-mi/'}})
            if path == 'sobre-mi/index.html':
                graph.append(PERSONA)
            tags.insert(-1, '<script type="application/ld+json">' + json.dumps(
                {'@context': 'https://schema.org', '@graph': graph}, ensure_ascii=False) + '</script>')
        raw = brand_icons(raw)
        raw = raw.replace('</head>', nl.join(tags) + nl + '</head>', 1)
        if not ((ROOT / '.linea2-publicada.json').exists() and (path=='index.html' or path.split('/')[0] in AREAS)):
            raw = incorporar_etiqueta(raw)
        file.write_text(raw, encoding='utf-8', newline='')
        urls.append(url)
        manifest.append({'path': path, 'url': url, 'image': image_path})
    ET.register_namespace('', 'http://www.sitemaps.org/schemas/sitemap/0.9')
    ns = '{http://www.sitemaps.org/schemas/sitemap/0.9}'
    root = ET.Element(ns + 'urlset')
    import subprocess

    def ultima_modificacion(url):
        ruta = url.replace(BASE + '/', '')
        if ruta == '' or ruta.endswith('/'):
            ruta += 'index.html'
        salida = subprocess.run(['git', 'log', '-1', '--format=%cs', '--', ruta],
                                cwd=ROOT, capture_output=True, text=True).stdout.strip()
        return salida or None

    for url in sorted(urls):
        elemento = ET.SubElement(root, ns + 'url')
        ET.SubElement(elemento, ns + 'loc').text = url
        fecha = ultima_modificacion(url)
        if fecha:
            ET.SubElement(elemento, ns + 'lastmod').text = fecha
    ET.indent(root)
    ET.ElementTree(root).write(ROOT / 'sitemap.xml', encoding='utf-8', xml_declaration=True)
    (ROOT / 'robots.txt').write_text('User-agent: *\nAllow: /\n\nSitemap: ' + BASE + '/sitemap.xml\n', encoding='utf-8')
    from previas import sincronizar
    sincronizar(ROOT)
    from calidad_web import build as mejorar_calidad
    mejorar_calidad(ROOT)
    from auditar_imagenes import audit as auditar_peso_y_alt
    image_audit = auditar_peso_y_alt(ROOT)
    print(json.dumps({'pages': len(urls), 'cards': len(manifest), 'urls': urls, 'image_audit': image_audit}, ensure_ascii=False))


if __name__ == '__main__':
    build()
