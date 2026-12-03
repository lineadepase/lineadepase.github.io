"""Prepara una copia de publicación revisable. Nunca publica ni modifica main."""
import argparse
from html import escape, unescape
import json
from pathlib import Path
import re
import shutil
import subprocess
import sys
from urllib.parse import parse_qsl, urlencode, urljoin, urlsplit, urlunsplit
import xml.etree.ElementTree as ET

BASE = 'https://lineadepase.com'
AREAS = ['datalab', 'museo', 'play', 'zaragoza', 'pro', 'studio', 'media', 'pasaporte']
MARKER = '.linea2-publicada.json'


def navigation_html(path):
    """Return the shared, task-oriented navigation for every public page."""
    current = None
    if path == '/': current = 'Inicio'
    elif path.startswith('/datalab/'): current = 'DataLab'
    elif path.startswith('/museo/'): current = 'Museo'
    elif path.startswith('/play/'): current = 'Juegos'
    elif path.startswith('/zaragoza/') or path.startswith('/proyectos/real-zaragoza/'): current = 'Zaragoza'
    elif path.startswith('/pro/'): current = 'Pro'
    elif path.startswith('/studio/') or path.startswith('/archivo-visual/'): current = 'Studio'
    elif path.startswith('/media/') or path.startswith('/videos/'): current = 'Media'
    elif path.startswith('/pasaporte/'): current = 'Pasaporte'
    elif path.startswith(('/proyectos/', '/analisis/', '/herramientas/', '/conceptos/')): current = 'DataLab'

    def link(label, href, active=False, description=None):
        current_attr = ' aria-current="page"' if active else ''
        suffix = f'<span>{description}</span>' if description else ''
        return f'<a href="{href}"{current_attr}>{label}{suffix}</a>'

    def menu(label, active, entries):
        state = ' open' if active else ''
        current_attr = ' aria-current="page"' if active else ''
        return (f'<details class="nav-group"{state}><summary{current_attr}>{label}</summary>'
                f'<div class="nav-submenu">{"".join(entries)}</div></details>')

    discover = current in {'Museo', 'Juegos', 'Media'}
    resources = current in {'Pro', 'Studio'}
    items = [
        link('Inicio', '/', current == 'Inicio'),
        link('DataLab', '/datalab/', current == 'DataLab'),
        link('Zaragoza', '/zaragoza/', current == 'Zaragoza'),
        menu('Descubrir', discover, [
            link('Museo', '/museo/', current == 'Museo', 'Historia y archivo del fútbol'),
            link('Juegos', '/play/', current == 'Juegos', 'Retos y trivial interactivos'),
            link('Media', '/media/', current == 'Media', 'Vídeos, artículos y explicaciones'),
        ]),
        menu('Recursos', resources, [
            link('Pro', '/pro/', current == 'Pro', 'Método y proyectos de análisis'),
            link('Studio', '/studio/', current == 'Studio', 'Crear láminas y publicaciones'),
        ]),
        link('Pasaporte', '/pasaporte/', current == 'Pasaporte'),
    ]
    return '<nav class="nav site-nav" aria-label="Navegación principal">' + ''.join(items) + '</nav>'


def normalize_global_navigation(html):
    """Ignore shared navigation and legal links when checking historic content."""
    html = re.sub(
        r'\s*(?:·\s*)?<a href="/condiciones-de-uso/">Condiciones de uso</a>'
        r'\s*·\s*<a href="/aviso-legal/">Aviso legal</a>\s*',
        '', html)
    pattern = re.compile(r'<nav\b[^>]*>.*?</nav>', re.I | re.S)
    return pattern.sub(lambda m: '<!-- GLOBAL_NAV -->' if (
        'aria-label="Áreas de Línea de Pase"' in m.group(0)
        or ('class="nav"' in m.group(0) and 'aria-label="Principal"' in m.group(0))
        or 'aria-label="Navegación principal"' in m.group(0)
    ) else m.group(0), html)


def add_legal_footer_links(html):
    """Expose the legal pages beside privacy preferences on pages with that footer."""
    # SEO generation may leave both the original footer block and its marked
    # generated copy in a new legal page. Keep the original and merge into it.
    block_count = len(re.findall(r'<div class="cookies-enlaces">', html, re.I))
    if block_count > 1:
        html = re.sub(
            r'\s*<!-- Preferencias de cookies -->\s*<div class="cookies-enlaces">'
            r'.*?</div>\s*<!-- /Preferencias de cookies -->',
            '', html, flags=re.I | re.S)
    pattern = re.compile(r'(<div class="cookies-enlaces">)(.*?)(</div>)', re.I | re.S)

    def update(match):
        body = match.group(2)
        missing = []
        if '/condiciones-de-uso/' not in body:
            missing.append('<a href="/condiciones-de-uso/">Condiciones de uso</a>')
        if '/aviso-legal/' not in body:
            missing.append('<a href="/aviso-legal/">Aviso legal</a>')
        if not missing:
            return match.group(0)
        links = ' · '.join(missing)
        button = re.search(r'<button\b', body, re.I)
        if button:
            before = body[:button.start()].rstrip()
            separator = ' · ' if before and not before.endswith('·') else ' '
            body = before + separator + links + ' ' + body[button.start():]
        else:
            body += (' · ' if body.strip() else '') + links
        return match.group(1) + body + match.group(3)

    updated = pattern.sub(update, html)
    if updated != html or block_count:
        return updated
    # The prototype footer does not expose cookie preferences. Add a compact
    # legal row there so the legal pages remain discoverable on every area.
    footer = re.compile(r'</footer\s*>', re.I)
    opening = re.search(r'<footer\b.*?</footer\s*>', html, re.I | re.S)
    if not opening:
        return html
    contents = opening.group(0)
    links = []
    if not re.search(r'href=["\'][^"\']*privacidad/', contents, re.I):
        links.append('<a href="/privacidad/">Privacidad y cookies</a>')
    if not re.search(r'href=["\'][^"\']*condiciones-de-uso/', contents, re.I):
        links.append('<a href="/condiciones-de-uso/">Condiciones de uso</a>')
    if not re.search(r'href=["\'][^"\']*aviso-legal/', contents, re.I):
        links.append('<a href="/aviso-legal/">Aviso legal</a>')
    if not links:
        return html
    legal_row = '<div class="cookies-enlaces">' + ' · '.join(links) + '</div>'
    return footer.sub(legal_row + '</footer>', html, count=1)


def apply_shared_navigation(destination):
    """Keep the same six-entry navigation across new and historic public routes."""
    pattern = re.compile(r'<nav\b[^>]*>.*?</nav>', re.I | re.S)
    changed = 0
    for file in destination.rglob('*.html'):
        if 'datalab-prototipo' in file.parts:
            continue
        source = file.read_text(encoding='utf-8')
        route = '/' + file.parent.relative_to(destination).as_posix().strip('/') + '/'
        if route == '//': route = '/'
        canonical = re.search(r'<link rel="canonical"[^>]+href="https://lineadepase\.com([^"]*)"', source, re.I)
        if canonical: route = canonical.group(1) or '/'
        replacement = navigation_html(route)
        def update(match):
            tag = match.group(0)
            if ('aria-label="Áreas de Línea de Pase"' in tag
                or ('class="nav"' in tag and 'aria-label="Principal"' in tag)
                or 'aria-label="Navegación principal"' in tag):
                return replacement
            return tag
        result, count = pattern.subn(update, source)
        if count and result != source:
            file.write_text(result, encoding='utf-8')
            changed += 1
    return changed


def public_html(html, area, description):
    source = f'{BASE}/datalab-prototipo/{area}/'
    destinations = {f'/datalab-prototipo/{key}/': '/' if key == 'inicio' else f'/{key}/'
                    for key in ['inicio', *AREAS]}

    def reference(value):
        url = urlsplit(urljoin(source, value))
        if url.netloc != 'lineadepase.com':
            return value
        route = destinations.get(url.path, url.path)
        if route == '/datalab-prototipo/':
            route = '/sobre-mi/'
        query = dict(parse_qsl(url.query))
        if query.get('ldp_origen') in AREAS:
            query['ldp_vista'] = 'publica'
        return urlunsplit(('', '', route, urlencode(query), url.fragment))

    html = re.sub(r'\b(href|src|action|poster)="([^"]*)"',
                  lambda m: f'{m[1]}="{escape(reference(unescape(m[2])),quote=True)}"', html)
    route = '/' if area == 'inicio' else f'/{area}/'
    html = re.sub(r'<link rel="canonical"[^>]*>', f'<link rel="canonical" href="{BASE}{route}">', html)
    html = html.replace('noindex,nofollow', 'noindex,follow' if area == 'pasaporte' else 'index,follow')
    html = html.replace(' · Línea de Pase 2.0 · Prototipo</title>', ' · Línea de Pase</title>')
    html = re.sub(r'<meta name="description"[^>]*>', f'<meta name="description" content="{escape(description, quote=True)}">', html)
    html = html.replace('data-area-root="../" data-site-root="../../"',
                        'data-area-root="/" data-site-root="/" data-release="2"')
    html = html.replace('Prototipo de desarrollo · sin publicar', 'Línea de Pase · Del campo al dato.')
    html = html.replace('Inicio del prototipo', 'Inicio').replace('Vista continua anterior', 'Sobre el proyecto').replace('Web actual', 'Inicio')
    html = html.replace('Las páginas y datos históricos conservan sus direcciones.', 'Fútbol, datos y preguntas con fuentes y límites explícitos.')
    title=re.search(r'<title>(.*?)</title>',html,re.S)[1]
    metadata = f'<meta property="og:title" content="{escape(title,quote=True)}"><meta property="og:type" content="website"><meta property="og:url" content="{BASE}{route}"><meta property="og:description" content="{escape(description, quote=True)}"><meta name="twitter:card" content="summary_large_image"><meta property="og:image" content="{BASE}/assets/compartir/inicio.png">'
    return html.replace('</head>', metadata + '</head>')


def render_release(root, destination):
    from linea2 import sections
    descriptions = {key: values[2] for key, values in sections.items()}
    descriptions['inicio'] = 'Experimenta con la ciencia del fútbol, visita el Museo, juega, sigue al Zaragoza y crea con datos en Línea de Pase.'
    for area in ['inicio', *AREAS]:
        html = (root / 'datalab-prototipo' / area / 'index.html').read_text(encoding='utf-8')
        target = destination / ('index.html' if area == 'inicio' else f'{area}/index.html')
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(public_html(html, area, descriptions[area]), encoding='utf-8')
    tree = ET.parse(destination / 'sitemap.xml')
    ns = '{http://www.sitemaps.org/schemas/sitemap/0.9}'
    existing = {node.text for node in tree.getroot().iter(ns + 'loc')}
    for area in AREAS:
        url = f'{BASE}/{area}/'
        if area != 'pasaporte' and url not in existing:
            element = ET.SubElement(tree.getroot(), ns + 'url')
            ET.SubElement(element, ns + 'loc').text = url
    ET.register_namespace('', ns[1:-1])
    ET.indent(tree)
    tree.write(destination / 'sitemap.xml', encoding='utf-8', xml_declaration=True)
    apply_shared_navigation(destination)
    for file in destination.rglob('*.html'):
        if 'datalab-prototipo' in file.parts:
            continue
        source = file.read_text(encoding='utf-8')
        updated = add_legal_footer_links(source)
        if updated != source:
            file.write_text(updated, encoding='utf-8')


def prepare(root, destination):
    root, destination = root.resolve(), destination.resolve()
    if destination.is_relative_to(root) or root.is_relative_to(destination):
        raise ValueError('La candidata debe estar en una carpeta independiente del repositorio')
    if destination.exists() and any(destination.iterdir()):
        raise ValueError('La carpeta de candidata debe estar vacía; no se sobrescriben entregas')
    destination.mkdir(parents=True, exist_ok=True)
    names = subprocess.check_output(['git', 'ls-files', '-z'], cwd=root).decode('utf-8').split('\0')
    for name in names:
        if name and (root / name).is_file():
            target = destination / name
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(root / name, target)
    baseline = json.loads((root / 'documentacion/linea2-inventario.json').read_text(encoding='utf-8'))
    historical = {item['archivo']: (root / item['archivo']).read_text(encoding='utf-8')
              for item in baseline['rutas'] if item['en_sitemap'] and item['ruta'] != '/'}
    render_release(root, destination)
    for name, original in historical.items():
        updated = (destination / name).read_text(encoding='utf-8')
        if normalize_global_navigation(updated) != normalize_global_navigation(original):
            raise ValueError(f'Una página histórica se ha modificado: {name}')
    (destination / MARKER).write_text(json.dumps({'version': 2, 'descripcion': 'Edición preparada; publicar requiere aprobación explícita.'}, ensure_ascii=False) + '\n', encoding='utf-8')
    result = subprocess.run([sys.executable, 'herramientas/actualizar_seo.py'], cwd=destination, capture_output=True)
    (destination.parent / (destination.name+'-regeneracion.log')).write_bytes(result.stdout+result.stderr)
    if result.returncode:
        raise RuntimeError('La actualización habitual falló en la candidata: '+result.stderr.decode('utf-8',errors='replace')[-2000:])
    # actualizar_seo regenera las páginas de trabajo. Reaplica las rutas
    # públicas desde la fuente revisada para que esa regeneración no las deje
    # en una versión anterior a los cambios editoriales de la candidata.
    render_release(root, destination)
    prepared_sitemap = ET.parse(destination / 'sitemap.xml')
    prepared_count = sum(1 for node in prepared_sitemap.getroot().iter('{http://www.sitemaps.org/schemas/sitemap/0.9}loc'))
    shared_navigation_pages = sum(
        'aria-label="Navegación principal"' in file.read_text(encoding='utf-8')
        for file in destination.rglob('*.html') if 'datalab-prototipo' not in file.parts)
    report = {'estado': 'Candidata local, sin publicar', 'rutas_nuevas': [f'/{a}/' for a in AREAS],
              'paginas_con_navegacion_compartida': shared_navigation_pages,
              'paginas_historicas_conservadas': len(historical), 'indexables_previas': baseline['urls_sitemap'],
              'sitemap_preparado': prepared_count,
              'pasaporte': 'noindex,follow', 'aprobacion_publicacion': 'Pendiente'}
    (destination / 'candidata-linea2.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    return report


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--destino', type=Path, required=True)
    args = parser.parse_args()
    print(json.dumps(prepare(Path(__file__).resolve().parents[1], args.destino), ensure_ascii=False))
