"""Prepara una copia de publicación revisable. Nunca publica ni modifica main."""
import argparse
from html import escape, unescape
from html.parser import HTMLParser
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
# Estas páginas del Aula forman parte de una edición editorial versionada y
# revisada; se actualizan junto con sus pruebas y su manifiesto de publicación.
# El control de páginas históricas sigue activo para todas las demás rutas.
EDITORIAL_RELEASE_PAGES = {
    'aula/correcciones.html',
    'aula/glosario.html',
    'aula/index.html',
    'aula/laboratorio.html',
    'aula/practicas.html',
    'aula/privacidad.html',
    'aula/recorrido-completo.html',
    'aula/recorrido.html',
}
# Materiales de fútbol femenino cuya fuente de eventos todavía no tiene
# autorización de uso. Se excluyen del paquete estático de forma explícita:
# GitHub Pages expone también los archivos fuera del sitemap.
UNLICENSED_PROJECT_ROUTES = (
    '/proyectos/espana-eurocopa-redes/',
    '/proyectos/liga-f-perfiles/',
    '/proyectos/liga-f-xt/',
)
SUPPLEMENTAL_RELEASE_FILES = (
    'herramientas/linea2_compartir.py',
    'assets/marca/linea-de-pase-simbolo.png',
    'assets/linea2-navigation.js',
    'assets/linea2-accesibilidad.css',
    'assets/linea2-compartir.js',
    'assets/linea2-compartir.css',
    'assets/linea2-scrolltop.js',
    'assets/linea2-scrolltop.css',
    'assets/ml-tabla.css',
    'proyectos/ml-tabla/index.html',
    'proyectos/ml-tabla/probabilidad-top5.svg',
    'proyectos/ml-tabla/sensibilidad-elo.svg',
    'proyectos/ml-tabla/brier-por-jornada.svg',
    'proyectos/ml-tabla/calibracion-elo.svg',
    'proyectos/ml-tabla/pronosticos-prospectivos.json',
    'proyectos/ml-tabla/elo-2026-27.json',
    'assets/linea2-experiencias.js',
    'assets/linea2-laboratorios.js',
    'analisis/real-zaragoza/datos/entrada/grupo2_partidos_sofascore_j1_j8.csv',
    'proyectos/real-zaragoza/graficos/jornada-15/previa-zaragoza-aguilas-j15-web.webp',
    'proyectos/real-zaragoza/graficos/jornada-15/previa-zaragoza-aguilas-j15-web-corregida.webp',
    'proyectos/real-zaragoza/graficos/jornada-15/previa-zaragoza-aguilas-j15-portada.webp',
    'proyectos/real-zaragoza/graficos/jornada-15/previa-zaragoza-aguilas-j15-historia.webp',
    'proyectos/real-zaragoza/graficos/jornada-15/previa-zaragoza-aguilas-j15-pizarra.webp',
    'assets/linea2-previews/previa-zaragoza-aguilas-j15.webp',
    'proyectos/real-zaragoza/graficos/resultado/real-zaragoza-burgos-copa-2026-12-03-plantilla.webp',
    'assets/linea2-previews/real-zaragoza-burgos-copa-2026-12-03-resultado-plantilla-card.webp',
    'proyectos/real-zaragoza/previa-copa-burgos-20261203.html',
    'proyectos/real-zaragoza/graficos/previa/resultado-copa-burgos-20261203.webp',
    'proyectos/real-zaragoza/jornada-15.html',
    'proyectos/real-zaragoza/graficos/jornada-15/resultado-zaragoza-aguilas.webp',
    'assets/compartir/proyectos-real-zaragoza-jornada-15.png',
    'assets/ilustraciones/archivo-jornadas/jornada-15.png',
    'datos/copa/real-zaragoza-barcelona-20261215.json',
)
SUPPLEMENTAL_RELEASE_DIRS = ('assets/adaptadas', 'assets/compartir')
AREA_ART = {
    'datalab': [
        ('proyectos/real-zaragoza/graficos/grupo2/tiros_calidad.png', 'Cada punto representa un equipo: tiros por partido en horizontal y xG medio por tiro en vertical.', 'Cada punto es un equipo. El eje horizontal compara tiros por partido; el vertical, xG medio por remate. Las líneas discontinuas marcan las medias del grupo.'),
        ('proyectos/real-zaragoza/graficos/grupo2/posesion_peligro.png', 'Posesión media y xG a favor por partido para cada equipo del grupo.', 'En esta muestra, posesión y xG a favor muestran una correlación de 0,47. La relación describe una asociación; no demuestra que tener más balón cause más ocasiones.'),
    ],
    'pro': [
        ('proyectos/real-zaragoza/graficos/simulacion/04_veinte_equipos_web.png', 'Probabilidades de ascenso directo, playoff, zona media y descenso para los veinte equipos después de la jornada 15.', 'Cada barra reparte la probabilidad estimada entre ascenso directo, playoff, zona media y descenso; 10.000 simulaciones del modelo de Poisson tras la jornada 15.'),
        ('proyectos/real-zaragoza/graficos/simulacion/05_puesto_zaragoza_web.png', 'Probabilidad de cada puesto final del Real Zaragoza en 10.000 simulaciones; el primer puesto aparece en el 53 % de ellas.', 'El modelo sitúa al Real Zaragoza primero en el 53 % de las simulaciones y entre los cinco primeros en el 95 %. La estimación depende de los resultados observados, los supuestos y la jornada de corte.'),
    ],
    'play': [
        ('assets/linea2-previews/escudo-1932-card.webp', 'Escudo histórico del Real Zaragoza, imagen que acompaña el trivial de historia.', 'Trivial histórico: reconocer etapas del club a partir de sus fuentes.'),
        ('assets/linea2-previews/trofeo-recopa-card.webp', 'Trofeo de la Recopa, pieza visual ligada a la cronología histórica.', '¿Qué ocurrió antes?: ordenar hechos del fútbol sin ver las fechas.'),
    ],
    'studio': [
        ('assets/linea2-previews/previa-zaragoza-aguilas-j15.webp', 'Cartel de previa del Real Zaragoza–CDA Águilas FC de la jornada 15.', 'Plantilla de previa «Noche», con corte de datos anterior al partido.'),
        ('assets/linea2-previews/real-zaragoza-burgos-copa-2026-12-03-resultado-plantilla-card.webp', 'Plantilla de resultado del Real Zaragoza 5–0 Burgos CF.', 'Plantilla de resultado con goleadores y minutos confirmados.'),
    ],
}


def copy_supplemental_directories(root, destination):
    for name in SUPPLEMENTAL_RELEASE_DIRS:
        source_dir = root / name
        if not source_dir.is_dir():
            continue
        for source in source_dir.rglob('*'):
            if source.is_file():
                target = destination / source.relative_to(root)
                target.parent.mkdir(parents=True, exist_ok=True)
                shutil.copyfile(source, target)


def copy_supplemental_resources(root, destination):
    """Keep generated editorial imagery and datasets in the release copy."""
    for name in SUPPLEMENTAL_RELEASE_FILES:
        source = root / name
        if not source.is_file():
            raise FileNotFoundError(f'Falta un recurso editorial generado para la candidata: {name}')
        target = destination / name
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(source, target)
    copy_supplemental_directories(root, destination)


def apply_unlicensed_project_quarantine(destination):
    """Remove unlicensed project trees, retain noindex notices, and guard links."""
    destination = Path(destination)
    if not (destination / MARKER).is_file():
        raise ValueError('La cuarentena solo puede aplicarse a una candidata marcada')
    for route in UNLICENSED_PROJECT_ROUTES:
        project_dir = destination / route.strip('/')
        if project_dir.exists():
            shutil.rmtree(project_dir)
        project_dir.mkdir(parents=True, exist_ok=True)
        canonical = BASE + route
        navigation = navigation_html(route)
        (project_dir / 'index.html').write_text(
            '<!doctype html><html lang="es"><head><meta charset="utf-8">'
            '<meta name="viewport" content="width=device-width,initial-scale=1">'
            '<meta name="robots" content="noindex,nofollow">'
            '<meta name="theme-color" content="#102344">'
            '<title>Contenido en revisión · Línea de pase</title>'
            '<link rel="stylesheet" href="/assets/consentimiento.css?v=20261205contrast1">'
            '<script src="/assets/consentimiento.js?v=20261029keyboard2" defer></script>'
            f'<link rel="canonical" href="{escape(canonical, quote=True)}">'
            '<link rel="stylesheet" href="/assets/linea2.css">'
            '<link rel="stylesheet" href="/assets/linea2-accesibilidad.css?v=20261208a11y1">'
            '</head><body id="top"><a class="skip" href="#contenido">Saltar al contenido</a>'
            '<header><a class="brand" href="/"><img class="brand-original" src="/assets/marca/logo-intro.webp" width="804" height="258" alt="Línea de pase · Inicio"></a>'
            + navigation + '</header>'
            '<main id="contenido" class="envoltorio" tabindex="-1"><section class="page-intro">'
            '<p class="eyebrow">CONTENIDO EN REVISIÓN</p>'
            '<h1>Proyecto temporalmente no disponible</h1>'
            '<p>Esta página se ha retirado temporalmente mientras se revisan las fuentes y las condiciones de uso del material. El resto del sitio sigue disponible.</p>'
            '<p><a class="cta" href="/proyectos/">Ver proyectos disponibles</a> · '
            '<a href="/">Volver al inicio</a></p></section></main>'
            '<footer><p class="site-contact-email"><span>Correo de contacto:</span> '
            '<a href="mailto:contacto@lineadepase.com">contacto@lineadepase.com</a></p>'
            '<div class="cookies-enlaces"><a href="/privacidad/">Privacidad y cookies</a> · '
            '<a href="/condiciones-de-uso/">Condiciones de uso</a> · '
            '<a href="/aviso-legal/">Aviso legal</a> '
            '<button type="button" data-preferencias-cookies hidden>Preferencias de cookies</button></div></footer>'
            '<script src="/assets/linea2-navigation.js?v=20261209chartdesc1" defer></script>'
            '<a class="ldp-back-to-top-fallback" href="#top">↑ Volver arriba</a></body></html>',
            encoding='utf-8')

    # Keep private/retired routes out of discovery. Direct internal links are
    # treated as a release error so a future card cannot silently reappear.
    sitemap = destination / 'sitemap.xml'
    if sitemap.is_file():
        tree = ET.parse(sitemap)
        namespace = '{http://www.sitemaps.org/schemas/sitemap/0.9}'
        for parent in tree.getroot().iter():
            for child in list(parent):
                if child.tag == namespace + 'url':
                    loc = child.find(namespace + 'loc')
                    if loc is not None and any(urlsplit(loc.text or '').path == route for route in UNLICENSED_PROJECT_ROUTES):
                        parent.remove(child)
        ET.register_namespace('', namespace[1:-1])
        ET.indent(tree)
        tree.write(sitemap, encoding='utf-8', xml_declaration=True)

    restricted_paths = set(UNLICENSED_PROJECT_ROUTES)
    for page in destination.rglob('*.html'):
        source = page.read_text(encoding='utf-8', errors='replace')
        for match in re.finditer(r'\b(?:href|src)=["\']([^"\']+)["\']', source, re.I):
            target = urlsplit(urljoin(BASE, unescape(match.group(1)))).path
            if target in restricted_paths and not any(page.resolve() == (destination / route.strip('/') / 'index.html').resolve() for route in UNLICENSED_PROJECT_ROUTES):
                raise ValueError(f'La candidata enlaza contenido sin autorización: {page.relative_to(destination)} → {target}')


def navigation_html(path):
    """Return the shared, task-oriented navigation for every public page."""
    current = None
    if path == '/': current = 'Inicio'
    elif path.startswith('/datalab/'): current = 'DataLab'
    elif path.startswith('/museo/'): current = 'Museo'
    elif path.startswith('/play/'): current = 'Juegos'
    elif path.startswith('/zaragoza/') or path.startswith('/proyectos/real-zaragoza/'): current = 'Real Zaragoza'
    elif path.startswith('/proyectos/ml-tabla/'): current = 'Pro'
    elif path.startswith('/pro/'): current = 'Pro'
    elif path.startswith('/studio/') or path.startswith('/archivo-visual/'): current = 'Studio'
    elif path.startswith('/media/') or path.startswith('/videos/'): current = 'Media'
    elif path.startswith('/aula/'): current = 'Aula de datos'
    elif path.startswith('/pasaporte/'): current = 'Mi recorrido'
    elif path.startswith('/sobre-mi/'): current = 'Sobre mí'
    elif path.startswith('/proyectos/'): current = 'Proyectos'
    elif path.startswith(('/analisis/', '/herramientas/', '/conceptos/')): current = 'DataLab'

    def link(label, href, active=False, description=None):
        current_attr = ' aria-current="page"' if active else ''
        suffix = f'<span>{description}</span>' if description else ''
        return f'<a href="{href}"{current_attr}>{label}{suffix}</a>'

    def menu(label, active, entries):
        active_class = ' is-active' if active else ''
        return (f'<details class="nav-group{active_class}" name="site-navigation"><summary>{label}</summary>'
                f'<div class="nav-submenu">{"".join(entries)}</div></details>')

    discover = current in {'Museo', 'Juegos', 'Media'}
    resources = current in {'DataLab', 'Pro', 'Studio', 'Aula de datos'}
    items = [
        link('Inicio', '/', current == 'Inicio'),
        link('Real Zaragoza', '/zaragoza/', current == 'Real Zaragoza'),
        link('Proyectos', '/proyectos/', current == 'Proyectos'),
        menu('Descubrir', discover, [
            link('Museo', '/museo/', current == 'Museo', 'Historia y archivo del fútbol'),
            link('Juegos', '/play/', current == 'Juegos', 'Retos y trivial interactivos'),
            link('Media', '/media/', current == 'Media', 'Vídeos, artículos y explicaciones'),
        ]),
        menu('Recursos', resources, [
            link('DataLab', '/datalab/', current == 'DataLab', 'Experimentos con datos'),
            link('Pro', '/pro/', current == 'Pro', 'Método y proyectos de análisis'),
            link('Studio', '/studio/', current == 'Studio', 'Crear láminas y publicaciones'),
            link('Aula de datos', '/aula/', current == 'Aula de datos', 'Machine learning para aficionados'),
        ]),
        link('Sobre mí', '/sobre-mi/', current == 'Sobre mí'),
    ]
    return '<nav class="nav site-nav" aria-label="Navegación principal">' + ''.join(items) + '</nav>'


def normalize_global_navigation(html):
    """Ignore approved shared navigation/accessibility chrome in historic content checks."""
    html = re.sub(
        r'<script\b[^>]*src=["\']/assets/linea2-navigation\.js(?:\?[^"\']*)?["\'][^>]*>\s*</script>',
        '', html, flags=re.I)
    html = re.sub(r'<div\b[^>]*class=["\'][^"\']*\bcookies-enlaces\b[^"\']*["\'][^>]*>.*?</div>',
                  '', html, flags=re.I | re.S)
    html = re.sub(
        r'\s*(?:·\s*)?<a href="/condiciones-de-uso/">Condiciones de uso</a>'
        r'\s*·\s*<a href="/aviso-legal/">Aviso legal</a>\s*',
        '', html)
    html = re.sub(r'<a\b[^>]*class=["\'][^"\']*\b(?:skip|saltar)\b[^"\']*["\'][^>]*>.*?</a>', '', html, flags=re.I | re.S)
    html = re.sub(r'<link\b[^>]*href=["\']/assets/linea2-accesibilidad\.css(?:\?[^"\']*)?["\'][^>]*>', '', html, flags=re.I)
    html = re.sub(r'(<main\b[^>]*?)\s+id=["\']contenido["\']', r'\1', html, flags=re.I)
    html = re.sub(r'(<main\b[^>]*?)\s+tabindex=["\']-1["\']', r'\1', html, flags=re.I)
    pattern = re.compile(r'<nav\b[^>]*>.*?</nav>', re.I | re.S)
    return pattern.sub(lambda m: '<!-- GLOBAL_NAV -->' if (
        'aria-label="Áreas de Línea de pase"' in m.group(0)
        or ('class="nav"' in m.group(0) and 'aria-label="Principal"' in m.group(0))
        or 'aria-label="Navegación principal"' in m.group(0)
    ) else m.group(0), html)


def share_component(route, title, field=None):
    from linea2_compartir import share_markup
    return share_markup(route, title, field)


def ensure_social_metadata(html, route):
    """Complete share metadata without replacing page-specific editorial art."""
    title_match = re.search(r'<title>(.*?)</title>', html, re.I | re.S)
    description_match = re.search(r'<meta\s+name=["\']description["\']\s+content=["\']([^"\']*)["\']', html, re.I)
    canonical_match = re.search(r'<link\s+rel=["\']canonical["\']\s+href=["\']([^"\']+)["\']', html, re.I)
    title = unescape(re.sub(r'<[^>]+>', '', title_match.group(1))).strip() if title_match else 'Línea de pase'
    description = unescape(description_match.group(1)).strip() if description_match else ''
    canonical = canonical_match.group(1) if canonical_match else BASE + route
    image_match = re.search(r'<meta\s+property=["\']og:image["\']\s+content=["\']([^"\']+)["\']', html, re.I)
    if not image_match:
        editorial = re.search(r'<meta\s+name=["\']imagen-editorial["\']\s+content=["\']([^"\']+)["\']', html, re.I)
        image = urljoin(BASE + route, editorial.group(1)) if editorial else BASE + '/assets/compartir/inicio.png'
    else:
        image = image_match.group(1)
    og_article = bool(re.search(r'"@type"\s*:\s*"Article"', html, re.I)) or bool(re.search(r'/proyectos/.*(?:previa|jornada|resultado|informe|jugador-del-mes|simulacion)', route, re.I))
    defaults = [
        ('property', 'og:type', 'article' if og_article else 'website'),
        ('property', 'og:locale', 'es_ES'),
        ('property', 'og:site_name', 'Línea de pase'),
        ('property', 'og:title', title),
        ('property', 'og:description', description),
        ('property', 'og:url', canonical),
        ('property', 'og:image', image),
        ('name', 'twitter:card', 'summary_large_image'),
        ('name', 'twitter:title', title),
        ('name', 'twitter:description', description),
        ('name', 'twitter:image', image),
    ]
    additions = []
    for kind, name, value in defaults:
        if not value:
            continue
        pattern = rf'<meta\s+{kind}=["\']{re.escape(name)}["\']'
        if not re.search(pattern, html, re.I):
            additions.append(f'<meta {kind}="{escape(name, quote=True)}" content="{escape(value, quote=True)}">')
    if not re.search(r'<meta\s+property=["\']og:image:alt["\']', html, re.I):
        additions.append(f'<meta property="og:image:alt" content="{escape(title, quote=True)} · Línea de pase">')
    if not re.search(r'<meta\s+name=["\']twitter:image:alt["\']', html, re.I):
        alt = title if 'Línea de pase' in title else f'{title} · Línea de pase'
        additions.append(f'<meta name="twitter:image:alt" content="{escape(alt, quote=True)}">')
    if additions:
        html = re.sub(r'</head\s*>', ''.join(additions) + '</head>', html, count=1, flags=re.I)
    return html


def apply_social_sharing(destination):
    """Add icon-only, accessible sharing to articles and the history/game hubs."""
    changed = 0
    for file in destination.rglob('*.html'):
        if 'datalab-prototipo' in file.parts:
            continue
        source = file.read_text(encoding='utf-8')
        # Temporary noindex pages must not receive social previews for retired content.
        if re.search(r'<meta\s+name=["\']robots["\']\s+content=["\'][^"\']*noindex', source, re.I):
            continue
        relative = file.relative_to(destination).as_posix()
        canonical_match = re.search(
            r'<link\s+rel=["\']canonical["\']\s+href=["\']https://lineadepase\.com([^"\']*)["\']',
            source, re.I)
        route = canonical_match.group(1) if canonical_match else (
            '/' if relative == 'index.html' else '/' + relative.removesuffix('index.html').removesuffix('.html'))
        title_match = re.search(r'<title>(.*?)</title>', source, re.I | re.S)
        title = re.sub(r'\s*[|·]\s*Línea de [Pp]ase.*$', '', title_match.group(1)).strip() if title_match else 'Línea de pase'
        result = source

        # The DataLab state panel is initially hidden by its parent. Keep the
        # social controls visible within that panel once its share button is
        # used, and point them at the generated state URL field.
        if relative == 'datalab/index.html' and 'data-ldp-share' not in result:
            panel = re.compile(r'(<div\b[^>]*id="laboratorios-compartir"[^>]*>)', re.I)
            share = share_component('/', 'DataLab · Comparte este experimento', '#laboratorios-url')
            result, count = panel.subn(lambda match: match.group(1) + share, result, count=1)
            if count != 1:
                raise ValueError('DataLab debe conservar el panel para compartir el estado del experimento')

        preview_pattern = re.compile(
            r'<!--\s*compartir-previa\s*-->.*?<!--\s*/compartir-previa\s*-->', re.I | re.S)
        if preview_pattern.search(result):
            markup = share_component(route, title)
            result = preview_pattern.sub('<!-- compartir-previa -->' + markup + '<!-- /compartir-previa -->', result, count=1)
            result = re.sub(r'<button\b[^>]*data-compartir-pagina[^>]*>.*?</button>', '', result, count=1, flags=re.I | re.S)
        elif re.search(r'<button\b[^>]*data-compartir-pagina\b', result, re.I):
            result = re.sub(r'<button\b[^>]*data-compartir-pagina[^>]*>.*?</button>',
                            share_component(route, title), result, count=1, flags=re.I | re.S)
        elif 'data-ldp-share' not in result and relative == 'museo/index.html':
            result, count = re.subn(r'(<div\s+class="page-intro-title-line">.*?</div>)',
                                    r'\1' + share_component(route, title), result, count=1, flags=re.I | re.S)
            if count == 0:
                # Keep the helper compatible with older/simple page templates
                # which do not yet wrap the title and its descriptor together.
                result, count = re.subn(r'(<main\b[^>]*>.*?<h1\b[^>]*>.*?</h1>)',
                                        r'\1' + share_component(route, title), result,
                                        count=1, flags=re.I | re.S)
            if count != 1:
                raise ValueError('Museo debe conservar el bloque de título para compartir su exposición')
        elif 'data-ldp-share' not in result and relative == 'play/index.html':
            result, count = re.subn(r'(<div\s+class="page-intro-title-line">.*?</div>)',
                                    r'\1' + share_component('/play/#trivial-historico', title), result, count=1, flags=re.I | re.S)
            if count == 0:
                result, count = re.subn(r'(<main\b[^>]*>.*?<h1\b[^>]*>.*?</h1>)',
                                        r'\1' + share_component('/play/#trivial-historico', title), result,
                                        count=1, flags=re.I | re.S)
            if count != 1:
                raise ValueError('Juegos debe conservar el bloque de título para compartir su reto')

        needs_social_assets = 'data-ldp-share' in result
        if result == source and not needs_social_assets:
            continue
        if needs_social_assets:
            result = ensure_social_metadata(result, route)
        css = '<link rel="stylesheet" href="/assets/linea2-compartir.css?v=20261207social4">'
        js = '<script src="/assets/linea2-compartir.js?v=20261207social4" defer></script>'
        if 'linea2-compartir.css' not in result:
            result = re.sub(r'</head\s*>', css + '</head>', result, count=1, flags=re.I)
        if 'linea2-compartir.js' not in result:
            # Keep this deferred head script before page-specific scripts so
            # they can refresh state-dependent share URLs immediately.
            result = re.sub(r'</head\s*>', js + '</head>', result, count=1, flags=re.I)
        if result != source:
            file.write_text(result, encoding='utf-8')
            changed += 1
    return changed


def apply_back_to_top(destination):
    """Add a progressive, accessible return-to-top control to public pages."""
    changed = 0
    fallback = '<a class="ldp-back-to-top-fallback" href="#top">↑ Volver arriba</a>'
    floating = '<a class="ldp-back-to-top" data-back-to-top href="#top" aria-label="Volver arriba" title="Volver arriba" hidden><span class="arrow" aria-hidden="true">↑</span><span>Arriba</span></a>'
    for file in destination.rglob('*.html'):
        if 'datalab-prototipo' in file.parts:
            continue
        source = file.read_text(encoding='utf-8')
        result = source
        if 'id="top"' not in result and 'id=\'top\'' not in result:
            body = re.search(r'<body\b[^>]*>', result, re.I)
            if not body:
                # The repository also contains HTML fragments used by analysis
                # pages. They have no document shell and are not navigable pages.
                continue
            if re.search(r'\bid\s*=', body.group(), re.I):
                result = result[:body.end()] + '<span id="top" class="ldp-top-anchor" tabindex="-1"></span>' + result[body.end():]
            else:
                result = result[:body.start()] + body.group()[:-1] + ' id="top">' + result[body.end():]
        if 'data-back-to-top' not in result:
            if re.search(r'</footer\s*>', result, re.I):
                result = re.sub(r'</footer\s*>', fallback + '</footer>', result, count=1, flags=re.I)
            else:
                result = re.sub(r'</body\s*>', fallback + '</body>', result, count=1, flags=re.I)
            result = re.sub(r'</body\s*>', floating + '</body>', result, count=1, flags=re.I)
        # Regenerated pages can carry the fallback twice; keep a single copy.
        result = re.sub('(?:' + re.escape(fallback) + r'\s*){2,}', fallback, result)
        css = '<link rel="stylesheet" href="/assets/linea2-scrolltop.css?v=20261211pie1">'
        js = '<script src="/assets/linea2-scrolltop.js?v=20261211pie1" defer></script>'
        if 'linea2-scrolltop.css' not in result:
            result = re.sub(r'</head\s*>', css + '</head>', result, count=1, flags=re.I)
        if 'linea2-scrolltop.js' not in result:
            result = re.sub(r'</head\s*>', js + '</head>', result, count=1, flags=re.I)
        if result != source:
            file.write_text(result, encoding='utf-8')
            changed += 1
    return changed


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


def add_public_contact_email(html):
    """Expose the public project mailbox once in the shared site footer."""
    footer = re.search(r'<footer\b.*?</footer\s*>', html, re.I | re.S)
    if not footer or re.search(r'mailto:contacto@lineadepase\.com', footer.group(), re.I):
        return html
    link = ('<p class="site-contact-email"><span>Correo de contacto:</span> '
            '<a href="mailto:contacto@lineadepase.com">contacto@lineadepase.com</a></p>')
    updated = re.sub(r'</footer\s*>', link + '</footer>', footer.group(), count=1, flags=re.I)
    return html[:footer.start()] + updated + html[footer.end():]


def apply_real_zaragoza_naming(destination):
    """Use the club's full name in visible copy while preserving historical names and place names."""
    historical = re.compile(
        r'(?i)\b(?:el\s+|del\s+|al\s+)?Zaragoza\s+'
        r'(?:Foot[- ]?Ball\s+Club|Club\s+Deportivo)\b')
    direct = re.compile(r'(?i)\b(el|del|al)\s+Zaragoza\b')
    subject = re.compile(
        r'(?i)(?<!Real )(?<![\w/])Zaragoza(?=\s+(?:(?:ha|habia)\s+)?'
        r'(?:gan|perd|venc|empat|sum|marc|cay|visit|recib|mant|sell|jug|avanz|lleg|alcanz|'
        r'rescat|evit|encontr|pud|termin|acab|gestion|tuv|sig|ampli|cerr|decid|logr|qued|viaj|'
        r'\d+\s*(?:-|–|—))\w*)')
    files = list(destination.rglob('*.html'))
    files.extend(path for path in (
        destination / 'datos/previas.json',
        destination / 'analisis/real-zaragoza/textos/resultado_jornada.json',
    ) if path.is_file())
    for file in files:
        source = file.read_text(encoding='utf-8')
        saved = []
        def keep(match):
            saved.append(match.group(0))
            return f'__LDP_HISTORICAL_CLUB_{len(saved)-1}__'
        updated = historical.sub(keep, source)
        updated = re.sub(r'(?i)(<title>\s*)Zaragoza(?=\s*[·|—])', r'\1Real Zaragoza', updated)
        updated = re.sub(r'(?i)(<h[1-3]\b[^>]*>\s*)Zaragoza(\s*</h[1-3]>)', r'\1Real Zaragoza\2', updated)
        updated = re.sub(r'(?i)(<meta\b[^>]*name=["\']description["\'][^>]*content=["\'])Zaragoza(?=[:\s])',
                         r'\1Real Zaragoza', updated)
        updated = re.sub(r'(?i)(aria-label=["\'])Zaragoza(["\'])', r'\1Real Zaragoza\2', updated)
        def relabel_social_meta(match):
            tag = match.group(0)
            if re.search(r'(?i)(?:property|name)=["\'](?:og:title|twitter:title|og:image:alt|twitter:image:alt)["\']', tag):
                tag = re.sub(r'(?i)(content=["\'])Zaragoza(?=\s*[·|—])', r'\1Real Zaragoza', tag)
            return tag
        updated = re.sub(r'<meta\b[^>]*>', relabel_social_meta, updated, flags=re.I)
        updated = re.sub(r'(?i)(\b\d+\s*/\s*)ZARAGOZA\b', r'\1REAL ZARAGOZA', updated)
        updated = re.sub(r'(?i)(Marcador(?:es)?(?: de liga)? en orden )Zaragoza(?=[–—-]rival)', r'\1Real Zaragoza', updated)
        updated = re.sub(r'(?i)(Guardar )Zaragoza( en mi pasaporte)', r'\1Real Zaragoza\2', updated)
        updated = re.sub(r'(?i)\bSeguir hacia Zaragoza\b', 'Seguir hacia el Real Zaragoza', updated)
        updated = re.sub(r'(?i)\bSigo al Zaragoza\b', 'Sigo al Real Zaragoza', updated)
        # A card or navigation link whose destination is the club area names the
        # club explicitly, including the home directory and index shortcuts.
        updated = re.sub(
            r'(?is)(<a\b(?=[^>]*\bhref=["\'][^"\']*(?:/zaragoza/|#zaragoza)[^"\']*["\'])[^>]*>\s*)'
            r'Zaragoza(\s*(?:→)?\s*</a>)',
            r'\1Real Zaragoza\2', updated)
        updated = re.sub(
            r'(?is)(<div\b[^>]*>\s*<h3\b[^>]*>)Zaragoza(</h3>\s*<ul>\s*<li>\s*<a\b'
            r'(?=[^>]*\bhref=["\'][^"\']*(?:/zaragoza/|#titulo-explorador)))',
            r'\1Real Zaragoza\2', updated)
        # Match editorial copy only. A plain word boundary also matches the
        # ``zaragoza-burgos`` portion of asset filenames and URL slugs.
        updated = re.sub(r'(?i)(?<!Real )(?<![\w/-])Zaragoza(?=\s*(?:[–—-](?:Águilas|Burgos|rival)|\d+\s*[–-]))', 'Real Zaragoza', updated)
        updated = direct.sub(lambda m: f'{m.group(1)} Real Zaragoza', updated)
        updated = subject.sub('Real Zaragoza', updated)
        for index, phrase in enumerate(saved):
            updated = updated.replace(f'__LDP_HISTORICAL_CLUB_{index}__', phrase)
        # Older candidate builds may already have expanded “el Zaragoza” once.
        # Keep the normalizer idempotent when a page passes through the build twice.
        updated = re.sub(r'(?i)\bReal\s+Real\s+Zaragoza\b', 'Real Zaragoza', updated)
        if updated != source:
            file.write_text(updated, encoding='utf-8')
def apply_shared_navigation(destination):
    """Keep the same six-entry navigation across new and historic public routes."""
    pattern = re.compile(r'<nav\b[^>]*>.*?</nav>', re.I | re.S)
    changed = 0
    for file in destination.rglob('*.html'):
        if 'datalab-prototipo' in file.parts or file.parts[-2:-1] == ('en',):
            continue
        source = file.read_text(encoding='utf-8')
        route = '/' + file.parent.relative_to(destination).as_posix().strip('/') + '/'
        if route == '//': route = '/'
        canonical = re.search(r'<link rel="canonical"[^>]+href="https://lineadepase\.com([^"]*)"', source, re.I)
        if canonical: route = canonical.group(1) or '/'
        replacement = navigation_html(route)
        def update(match):
            tag = match.group(0)
            if ('aria-label="Áreas de Línea de pase"' in tag
                or ('class="nav"' in tag and 'aria-label="Principal"' in tag)
                or 'aria-label="Navegación principal"' in tag):
                return replacement
            return tag
        result, count = pattern.subn(update, source)
        if count:
            script_pattern = re.compile(
                r'(<script\b[^>]*\bsrc=["\'][^"\']*linea2-navigation\.js)'
                r'(?:\?[^"\']*)?(["\'][^>]*>\s*</script>)', re.I)
            if script_pattern.search(result):
                result = script_pattern.sub(r'\1?v=20261209chartdesc1\2', result, count=1)
            else:
                script = '<script src="/assets/linea2-navigation.js?v=20261209chartdesc1" defer></script>'
                result, inserted = re.subn(
                    r'</body\s*>',
                    script + '</body>',
                    result, count=1, flags=re.I)
                if not inserted:
                    result, inserted = re.subn(r'</html\s*>', script + '</html>', result,
                                               count=1, flags=re.I)
                if not inserted:
                    result += script
            if result != source:
                file.write_text(result, encoding='utf-8')
                changed += 1
    return changed


def apply_skip_navigation(destination):
    """Give every public page a visible-on-focus jump link and focusable main landmark."""
    changed = 0
    for file in destination.rglob('*.html'):
        if 'datalab-prototipo' in file.parts:
            continue
        source = file.read_text(encoding='utf-8')
        mains = list(re.finditer(r'<main\b[^>]*>', source, re.I))
        if len(mains) != 1:
            continue
        main_tag = mains[0].group(0)
        id_match = re.search(r'\bid=["\']([^"\']+)["\']', main_tag, re.I)
        if id_match:
            target_id = id_match.group(1)
        else:
            target_id = 'contenido'
            suffix = 2
            while re.search(r'\bid=["\']' + re.escape(target_id) + r'["\']', source, re.I):
                target_id = f'contenido-principal-{suffix}'
                suffix += 1
            main_tag = main_tag[:-1] + f' id="{target_id}">'
        if not re.search(r'\btabindex=["\']-1["\']', main_tag, re.I):
            main_tag = main_tag[:-1] + ' tabindex="-1">'
        result = source[:mains[0].start()] + main_tag + source[mains[0].end():]
        legacy_skip = re.search(r'<a\b[^>]*>(?:(?!</a>).)*saltar al contenido(?:(?!</a>).)*</a>', result, re.I | re.S)
        if legacy_skip:
            link = legacy_skip.group(0)
            if re.search(r'\bhref=["\'][^"\']*["\']', link, re.I):
                link = re.sub(r'\bhref=["\'][^"\']*["\']', f'href="#{escape(target_id, quote=True)}"', link, count=1, flags=re.I)
            else:
                link = re.sub(r'<a\b', f'<a href="#{escape(target_id, quote=True)}"', link, count=1, flags=re.I)
            if re.search(r'\bclass=["\'][^"\']*["\']', link, re.I):
                link = re.sub(r'\bclass=["\'][^"\']*["\']', 'class="skip"', link, count=1, flags=re.I)
            else:
                link = re.sub(r'<a\b', '<a class="skip"', link, count=1, flags=re.I)
            result = result[:legacy_skip.start()] + link + result[legacy_skip.end():]
        elif not re.search(r'<a\b[^>]*class=["\'][^"\']*\bskip\b', result, re.I):
            skip = f'<a class="skip" href="#{escape(target_id, quote=True)}">Saltar al contenido</a>'
            result, count = re.subn(r'(<body\b[^>]*>)', r'\1' + skip, result, count=1, flags=re.I)
            if not count:
                continue
        if not re.search(r'<link\b[^>]*href=["\']/assets/linea2-accesibilidad\.css', result, re.I):
            stylesheet = '<link rel="stylesheet" href="/assets/linea2-accesibilidad.css?v=20261208a11y1">'
            result, count = re.subn(r'</head\s*>', stylesheet + '</head>', result, count=1, flags=re.I)
            if not count:
                continue
        result = re.sub(
            r'(src=["\'][^"\']*mejoras\.js)(?:\?[^"\']*)?(["\'])',
            r'\1?v=20261208a11y1\2', result, flags=re.I)
        if result != source:
            file.write_text(result, encoding='utf-8')
            changed += 1
    return changed


def deduplicate_shared_runtime_scripts(destination):
    """Keep one copy of each site navigation/sharing runtime per document."""
    changed = 0
    managed = {'linea2-navigation.js', 'linea2-compartir.js'}
    tag = re.compile(r'<script\b(?=[^>]*\bsrc=["\']([^"\']+)["\'])[^>]*>\s*</script>', re.I | re.S)
    for file in destination.rglob('*.html'):
        source = file.read_text(encoding='utf-8')
        seen = set()

        def keep_once(match):
            asset = Path(urlsplit(match.group(1)).path).name.lower()
            if asset not in managed:
                return match.group(0)
            if asset in seen:
                return ''
            seen.add(asset)
            return match.group(0)

        result = tag.sub(keep_once, source)
        if result != source:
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
    html = html.replace(' · Línea de pase 2.0 · Prototipo</title>', ' · Línea de pase</title>')
    if area == 'inicio':
        html = re.sub(r'<title>.*?</title>',
                      '<title>Análisis de fútbol con datos y Real Zaragoza | Línea de pase</title>',
                      html, count=1, flags=re.I | re.S)
    html = re.sub(r'<meta name="description"[^>]*>', f'<meta name="description" content="{escape(description, quote=True)}">', html)
    html = html.replace('data-area-root="../" data-site-root="../../"',
                        'data-area-root="/" data-site-root="/" data-release="2"')
    html = html.replace('Prototipo de desarrollo · sin publicar', 'Línea de pase · Fútbol y datos')
    html = html.replace('Inicio del prototipo', 'Inicio').replace('Vista continua anterior', 'Sobre el proyecto').replace('Web actual', 'Inicio')
    html = html.replace('Las páginas y datos históricos conservan sus direcciones.', 'Fútbol, datos y preguntas con fuentes y límites explícitos.')
    title=re.search(r'<title>(.*?)</title>',html,re.S)[1]
    card_slug = 'inicio' if area == 'inicio' else f'{area}-index'
    card_alt = f'{title} · Línea de pase'
    card_url = f'{BASE}/assets/compartir/{card_slug}.png'
    metadata = (f'<meta property="og:title" content="{escape(title,quote=True)}">'
                f'<meta property="og:type" content="website"><meta property="og:locale" content="es_ES">'
                f'<meta property="og:site_name" content="Línea de pase">'
                f'<meta property="og:url" content="{BASE}{route}">'
                f'<meta property="og:description" content="{escape(description, quote=True)}">'
                f'<meta property="og:image" content="{card_url}"><meta property="og:image:type" content="image/png">'
                f'<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">'
                f'<meta property="og:image:alt" content="{escape(card_alt, quote=True)}">'
                f'<meta name="twitter:card" content="summary_large_image">'
                f'<meta name="twitter:title" content="{escape(title,quote=True)}">'
                f'<meta name="twitter:description" content="{escape(description, quote=True)}">'
                f'<meta name="twitter:image" content="{card_url}"><meta name="twitter:image:alt" content="{escape(card_alt, quote=True)}">')
    return html.replace('</head>', metadata + '</head>')


class LatestUpdatesParser(HTMLParser):
    """Read the current site's curated latest-updates list without duplicating it."""
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.in_section = False
        self.current = None
        self.items = []
        self.anchor_text = False
        self.label_text = False

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        classes = attrs.get('class', '').split()
        if tag == 'section' and 'actualizaciones-breves' in classes:
            self.in_section = True
        elif self.in_section and tag == 'li' and self.current is None:
            self.current = {'date': '', 'label': '', 'href': '', 'title': ''}
        elif self.current is not None:
            if tag == 'time':
                self.current['date'] = attrs.get('datetime', '')
            elif tag == 'span':
                self.label_text = True
            elif tag == 'a' and not self.current['href']:
                self.current['href'] = attrs.get('href', '')
                self.anchor_text = True

    def handle_data(self, data):
        if self.current is None:
            return
        if self.anchor_text:
            self.current['title'] += data
        if self.label_text:
            self.current['label'] += data

    def handle_endtag(self, tag):
        if tag == 'a':
            self.anchor_text = False
        elif tag == 'span':
            self.label_text = False
        elif tag == 'li' and self.current is not None:
            item = {key: value.strip() for key, value in self.current.items()}
            if item['href'] and item['title']:
                self.items.append(item)
            self.current = None
        elif tag == 'section' and self.in_section:
            self.in_section = False


class PageMetadataParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.metadata = {}

    def handle_starttag(self, tag, attrs):
        if tag != 'meta':
            return
        attrs = dict(attrs)
        key = attrs.get('property', '').lower() or attrs.get('name', '').lower()
        if key in {'og:image', 'description'} and attrs.get('content'):
            self.metadata[key] = attrs['content'].strip()


def latest_updates_html(root):
    """Generate the release homepage feed from the editorial data source."""
    news = json.loads((root / 'datos/novedades.json').read_text(encoding='utf-8'))
    items = news[:3]
    # El último partido va destacado: la sección del Zaragoza muestra esa misma imagen.
    # Si hay tres publicaciones más recientes, ocupa el lugar de la tercera.
    is_match = lambda item: item['url'].startswith('proyectos/real-zaragoza/')
    if not any(map(is_match, items)):
        items[2:] = [item for item in news if is_match(item)][:1] or items[2:]
    items.sort(key=lambda item: not is_match(item))
    match_publications = json.loads((root / 'datos/previas.json').read_text(encoding='utf-8'))
    if not items:
        return ''

    cards = []
    for index, item in enumerate(items):
        article_url = urlsplit(urljoin(BASE + '/', item['url']))
        if article_url.netloc != 'lineadepase.com' or not article_url.path.startswith('/'):
            raise ValueError(f'La actualidad apunta a una URL no local: {item["url"]}')
        article_file = root / article_url.path.lstrip('/')
        if not article_file.is_file():
            raise ValueError(f'No se encuentra la página enlazada desde Últimas actualizaciones: {article_url.path}')
        metadata_parser = PageMetadataParser()
        metadata_parser.feed(article_file.read_text(encoding='utf-8'))
        description = metadata_parser.metadata.get('description', '')
        image_url = metadata_parser.metadata.get('og:image', '')
        editorial_path = article_url.path.lstrip('/')
        match = next((entry for entry in match_publications
                      if editorial_path in {
                          str(entry.get('pagina', '')).lstrip('/'),
                          str(entry.get('postpartido_url', '')).lstrip('/'),
                      } and entry.get('imagen')), None)
        image_alt = ''
        if match:
            image_path = '/' + str(match['imagen']).lstrip('/')
            image = urlsplit(urljoin(BASE + '/', image_path))
            image_alt = str(match.get('alt', '')).strip()
        else:
            image = urlsplit(urljoin(BASE + article_url.path, image_url))
        if image.netloc != 'lineadepase.com' or not image.path.startswith('/'):
            raise ValueError(f'La portada necesita una imagen local para {article_url.path}')
        if not (root / image.path.lstrip('/')).is_file():
            raise ValueError(f'No se encuentra la imagen editorial: {image.path}')
        title = item['titulo']
        date = item['fecha']
        label = item['tipo']
        date_label = date[8:10] + '/' + date[5:7] + '/' + date[:4] if re.fullmatch(r'\d{4}-\d{2}-\d{2}', date) else date
        path = escape(article_url.path, quote=True)
        image_path = escape(image.path, quote=True)
        safe_title = escape(title)
        featured = index == 0
        layout_class = ' home-update--featured' if featured else ' home-update--secondary'
        image_priority = 'eager" fetchpriority="high' if featured else 'lazy'
        accessible_alt = escape(image_alt or f'Imagen de «{safe_title}».', quote=True)
        cards.append(
            f'<article class="home-update{layout_class}">'
            f'<a class="home-update-image" href="{path}"><img src="{image_path}" '
            f'loading="{image_priority}" decoding="async" alt="{accessible_alt}"></a>'
            '<div class="home-update-copy">'
            f'<p class="eyebrow">{escape(label.upper())} / {escape(date_label)}</p>'
            f'<h3><a href="{path}">{safe_title}</a></h3>'
            f'<p>{escape(description)}</p>'
            f'<a class="home-update-link" href="{path}">Leer la publicación →</a>'
            '</div>'
            '</article>')
    return (
        '<section class="home-updates" aria-labelledby="home-updates-title">'
        '<div class="home-updates-heading"><div><p class="eyebrow">ACTUALIDAD</p>'
        '<h2 id="home-updates-title">Lo último</h2></div>'
        '<a href="/novedades/">Toda la actualidad →</a></div>'
        '<div class="home-updates-grid">' + ''.join(cards) + '</div></section>')


def prepare_home_orientation(html):
    """Make the prototype's opening panel useful and mark the live news slot."""
    quickstart = (
        '<aside class="home-perspective" aria-labelledby="home-perspective-title">'
        '<p class="perspective-kicker">TRES ACCESOS RÁPIDOS</p>'
        '<h2 id="home-perspective-title">¿Por dónde quieres empezar?</h2>'
        '<ol class="perspective-list">'
        '<li><span class="perspective-mark" aria-hidden="true">01</span><div>'
        '<a href="/datalab/">Explorar datos en DataLab →</a><p>Prueba una pregunta con datos.</p></div></li>'
        '<li><span class="perspective-mark" aria-hidden="true">02</span><div>'
        '<a href="/museo/">Recorrer la historia en Museo →</a><p>Conoce el pasado del Real Zaragoza.</p></div></li>'
        '<li><span class="perspective-mark" aria-hidden="true">03</span><div>'
        '<a href="/play/">Ponerte a prueba en Juegos →</a><p>Resuelve un reto o un trivial.</p></div></li>'
        '</ol><p class="perspective-note">Son tres formas de empezar; las ocho áreas están más abajo.</p></aside>')
    html, count = re.subn(r'<aside class="home-field"[^>]*>.*?</aside>', quickstart, html, count=1, flags=re.S)
    if count != 1:
        raise ValueError('Inicio debe tener una sola tarjeta de bienvenida para convertirla en accesos')
    html, cta_count = re.subn(
        r'<a class="cta" href="(?:/|/index\.html)?#recorridos">Elige un recorrido ↓</a>',
        '<a class="cta" href="#areas">Explorar las áreas ↓</a>', html, count=1)
    if cta_count != 1:
        raise ValueError('Inicio debe enlazar a la sección real de áreas')
    html, areas_count = re.subn(r'<div class="directory-heading">',
                                '<div id="areas" class="directory-heading">', html, count=1)
    if areas_count != 1:
        raise ValueError('Inicio debe incluir el índice visible de sus ocho áreas')
    html = re.sub(r'<aside id="recorridos"[^>]*>.*?</aside>', '', html, count=1, flags=re.S)
    if '<!-- HOME_UPDATES -->' not in html:
        html, count = re.subn(r'(<section class="orientation"[^>]*>.*?</section>)',
                              r'\1<!-- HOME_UPDATES -->', html, count=1, flags=re.S)
        if count != 1:
            raise ValueError('Inicio debe tener una cabecera editorial antes del bloque de actualidad')
    return html


def render_release(root, destination):
    from linea2 import sections
    from google_analytics import incorporar_etiqueta
    descriptions = {key: values[2] for key, values in sections.items()}
    descriptions['inicio'] = 'El Real Zaragoza partido a partido con datos públicos: resultados, previas, simulación de la temporada e historia del club. Por Ángel Marqueta Alonso.'
    for area in ['inicio', *AREAS]:
        html = (root / 'datalab-prototipo' / area / 'index.html').read_text(encoding='utf-8')
        target = destination / ('index.html' if area == 'inicio' else f'{area}/index.html')
        target.parent.mkdir(parents=True, exist_ok=True)
        rendered = public_html(html, area, descriptions[area])
        if area in AREA_ART:
            gallery = ['<section class="area-art" aria-label="Piezas visuales de '+escape(area)+'">']
            for image, alt, caption in AREA_ART[area]:
                path = root / image
                if not path.is_file():
                    raise FileNotFoundError(f'Falta la imagen de presentación de {area}: {image}')
                from PIL import Image
                with Image.open(path) as source_image:
                    width, height = source_image.size
                gallery.append(
                    f'<figure><img src="/{escape(image, quote=True)}" width="{width}" height="{height}" '
                    f'loading="lazy" decoding="async" alt="{escape(alt, quote=True)}">'
                    f'<figcaption>{escape(caption)}</figcaption></figure>')
            gallery.append('</section>')
            gallery_html = ''.join(gallery)
            page_index = re.search(r'<nav class="page-index"', rendered)
            if page_index:
                rendered = rendered[:page_index.start()] + gallery_html + rendered[page_index.start():]
            else:
                area_section = re.search(r'<section id="' + re.escape(area) + r'"[^>]*>', rendered)
                if not area_section:
                    raise ValueError(f'No se encontró la sección principal de {area} para ubicar la galería visual')
                rendered = rendered[:area_section.end()] + gallery_html + rendered[area_section.end():]
        if area == 'inicio':
            rendered = prepare_home_orientation(rendered)
            placeholder = '<!-- HOME_UPDATES -->'
            if rendered.count(placeholder) == 1:
                rendered = rendered.replace(placeholder, latest_updates_html(root), 1)
            elif destination.resolve() != root.resolve() or not (root / MARKER).exists():
                raise ValueError('La portada debe tener exactamente un marcador para Últimas actualizaciones')
            # The SEO script performs an intermediate rebuild from its older
            # prototype. The publishing preparation reapplies the source page
            # with this marker immediately after that step.
        # Generated release pages must expose the same opt-in analytics
        # controls as retained routes, including the homepage and all areas.
        rendered = incorporar_etiqueta(rendered)
        rendered = re.sub(r'(/assets/linea2-identidad\.css)(?:\?[^"\']*)?(?=["\'])',
                          r'\1?v=20261209header5', rendered)
        rendered = re.sub(r'(/assets/linea2-areas\.css)(?:\?[^"\']*)?(?=["\'])',
                          r'\1?v=20261209match1', rendered)
        target.write_text(rendered, encoding='utf-8')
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
    from google_analytics import incorporar_etiqueta
    for file in destination.rglob('*.html'):
        if 'datalab-prototipo' in file.parts:
            continue
        source = file.read_text(encoding='utf-8')
        # 404 is a hand-authored route and must expose cookie preferences too.
        updated = incorporar_etiqueta(source) if file.relative_to(destination).as_posix() == '404.html' else source
        updated = add_legal_footer_links(updated)
        updated = add_public_contact_email(updated)
        if updated != source:
            file.write_text(updated, encoding='utf-8')
    if root.resolve() == destination.resolve() and (root / MARKER).exists():
        apply_social_sharing(destination)
        apply_back_to_top(destination)


def copy_tracked_tree(root, destination):
    """Restore the staged release source after tools that regenerate old HTML."""
    names = subprocess.check_output(['git', 'ls-files', '-z'], cwd=root).decode('utf-8').split('\0')
    for name in names:
        if name and (root / name).is_file():
            target = destination / name
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(root / name, target)


def prepare(root, destination):
    root, destination = root.resolve(), destination.resolve()
    if destination.is_relative_to(root) or root.is_relative_to(destination):
        raise ValueError('La candidata debe estar en una carpeta independiente del repositorio')
    if destination.exists() and any(destination.iterdir()):
        raise ValueError('La carpeta de candidata debe estar vacía; no se sobrescriben entregas')
    destination.mkdir(parents=True, exist_ok=True)
    copy_tracked_tree(root, destination)
    copy_supplemental_resources(root, destination)
    baseline = json.loads((root / 'documentacion/linea2-inventario.json').read_text(encoding='utf-8'))
    # Las áreas de la edición 2.0 se regeneran desde sus prototipos; el resto
    # de las rutas indexables sí debe conservar su contenido editorial.
    generated_area_routes = {f'/{area}/' for area in AREAS}
    historical = {item['archivo']: (root / item['archivo']).read_text(encoding='utf-8')
              for item in baseline['rutas']
              if item['en_sitemap'] and item['ruta'] != '/' and item['ruta'] not in generated_area_routes
              and item['archivo'] not in EDITORIAL_RELEASE_PAGES}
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
    # SEO regenerates older HTML. Restore reviewed source files before the final render.
    copy_tracked_tree(root, destination)
    # actualizar_seo regenera las páginas de trabajo. Reaplica las rutas
    # públicas desde la fuente revisada para que esa regeneración no las deje
    # en una versión anterior a los cambios editoriales de la candidata.
    render_release(root, destination)
    # Las páginas editoriales añadidas como recursos suplementarios también
    # deben reaplicarse después del SEO: el generador puede reconstruirlas
    # desde el árbol de trabajo antes de terminar la candidata.
    copy_supplemental_resources(root, destination)
    apply_shared_navigation(destination)
    from google_analytics import incorporar_etiqueta
    for file in destination.rglob('*.html'):
        if 'datalab-prototipo' in file.parts:
            continue
        source = file.read_text(encoding='utf-8')
        updated = incorporar_etiqueta(source)
        updated = add_legal_footer_links(updated)
        updated = add_public_contact_email(updated)
        if updated != source:
            file.write_text(updated, encoding='utf-8')
    apply_real_zaragoza_naming(destination)
    apply_social_sharing(destination)
    apply_back_to_top(destination)
    apply_skip_navigation(destination)
    deduplicate_shared_runtime_scripts(destination)
    apply_unlicensed_project_quarantine(destination)
    for file in destination.rglob('*.html'):
        if 'datalab-prototipo' in file.parts:
            continue
        source = file.read_text(encoding='utf-8')
        updated = add_public_contact_email(source)
        if updated != source:
            file.write_text(updated, encoding='utf-8')
    prepared_sitemap = ET.parse(destination / 'sitemap.xml')
    prepared_count = sum(1 for node in prepared_sitemap.getroot().iter('{http://www.sitemaps.org/schemas/sitemap/0.9}loc'))
    shared_navigation_pages = sum(
        'aria-label="Navegación principal"' in file.read_text(encoding='utf-8')
        for file in destination.rglob('*.html') if 'datalab-prototipo' not in file.parts)
    report = {'estado': 'Candidata local, sin publicar', 'rutas_nuevas': [f'/{a}/' for a in AREAS],
              'paginas_con_navegacion_compartida': shared_navigation_pages,
              'paginas_historicas_conservadas': len(historical), 'indexables_previas': baseline['urls_sitemap'],
              'sitemap_preparado': prepared_count,
              'rutas_retiradas_por_revision_de_licencia': list(UNLICENSED_PROJECT_ROUTES),
              'pasaporte': 'noindex,follow', 'aprobacion_publicacion': 'Pendiente'}
    (destination / 'candidata-linea2.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    return report


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--destino', type=Path, required=True)
    args = parser.parse_args()
    print(json.dumps(prepare(Path(__file__).resolve().parents[1], args.destino), ensure_ascii=False))
