"""Entradas por área del prototipo. Comparte contenido con la vista continua."""
from html import escape
from html.parser import HTMLParser
import re


class Identifiers(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = set()

    def handle_starttag(self, tag, attrs):
        values = dict(attrs)
        if values.get('id'):
            self.ids.add(values['id'])


SCRIPTS = {
    'datalab': ['lab', 'laboratorios', 'escenarios', 'secuencia', 'datalab-fichas', 'muestra-zaragoza', 'datalab-historico'],
    'museo': ['museo', 'museo-cronologia'],
    'play': ['reto', 'reto-semanal', 'historia-quiz-banco', 'historia-quiz', 'cronologia-juego', 'compartir'],
    'zaragoza': ['temporada', 'forma-zaragoza'],
    'pro': ['investigacion'],
    'studio': ['studio', 'editorial'],
    'media': [],
    'pasaporte': [],
}

PAGE_SUMMARIES = {
    'datalab': 'Prueba una idea con datos y mira cómo cambia el resultado al mover una variable.',
    'museo': 'Fechas, equipos y objetos de la historia del Real Zaragoza, con fuentes y licencias.',
    'play': 'Triviales y retos para poner a prueba lo que sabes de fútbol.',
    'zaragoza': 'Resultados y evolución de temporada, con la fecha de corte y las fuentes de cada dato.',
    'pro': 'Proyectos de análisis: qué se preguntó, cómo se estudió y hasta dónde llegan los datos.',
    'studio': 'Plantillas para convertir datos revisados en gráficas y publicaciones.',
    'media': 'Vídeos y artículos sobre fútbol, análisis y cultura de datos.',
    'pasaporte': 'Un registro privado en este navegador para guardar tus visitas y notas.',
    'aula': 'Ejercicios guiados para entender cómo se usan los datos y los modelos en el fútbol.',
    'sobre-mi': 'Proyectos, formación y publicaciones de Ángel Marqueta Alonso.',
}

PAGE_INDEXES = {
    'museo': [('Cronología del club', 'historia-cronologia'), ('Trivial histórico en Juegos', '../play/#trivial-historico'), ('Palmarés', 'historia-palmares'),
              ('Archivo visual', 'archivo-visual-titulo'), ('Investigaciones y archivo', 'catalogo-museo')],
    'play': [('Trivial de fútbol y datos', 'reto-tema'), ('Detective de datos', 'detective-pregunta'),
             ('Reto semanal', 'titulo-reto-semanal'),
             ('Trivial histórico del Real Zaragoza', 'trivial-historico'), ('¿Qué ocurrió antes?', 'cronologia-a-ciegas'), ('Más actividades', 'titulo-mas-juegos')],
    'zaragoza': [('Rendimiento por jornada', 'zaragoza-forma'), ('Jugador del mes', 'jugador-mes'), ('Explorador de temporada', 'titulo-explorador'),
                 ('Comparar jornadas', 'temporada-controles'), ('Seguimiento completo', 'catalogo-zaragoza')],
    'datalab': [('Experimento de remates', 'titulo-experimento-remates'), ('Distribución de goles', 'titulo-distribucion'),
                ('Muestras e incertidumbre', 'titulo-muestra'), ('Escenarios', 'titulo-escenarios'),
                ('Secuencia de tiros', 'titulo-secuencia'), ('Muestra actual del Real Zaragoza', 'datalab-muestra-zaragoza'), ('Histórico en Segunda', 'datalab-zaragoza-historico'), ('Investigaciones', 'catalogo-datalab')],
    'studio': [('Plantillas de jornada', 'piezas-jornada-titulo'), ('Generador editorial', 'editorial-titulo'),
               ('Talleres y piezas', 'catalogo-studio')],
}

IMAGE_PREVIEWS = {
    '../proyectos/real-zaragoza/graficos/previa/real-zaragoza-burgos-copa-2026-12-03.webp': '../assets/linea2-previews/real-zaragoza-burgos-copa-2026-12-03-card.webp',
    '../proyectos/real-zaragoza/graficos/resultado/real-zaragoza-burgos-copa-2026-12-03-plantilla.webp': '../assets/linea2-previews/real-zaragoza-burgos-copa-2026-12-03-resultado-plantilla-card.webp',
    '../../assets/fotos/historia-zaragoza/escudo-1932.webp': '../../assets/linea2-previews/escudo-1932-card.webp',
    '../../assets/fotos/historia-zaragoza/la-romareda-2016.webp': '../../assets/linea2-previews/la-romareda-2016-card.webp',
    '../../assets/fotos/historia-zaragoza/plantilla-1955-56.webp': '../../assets/linea2-previews/plantilla-1955-56-card.webp',
    '../../assets/fotos/historia-zaragoza/la-romareda-2006.webp': '../../assets/linea2-previews/la-romareda-2006-card.webp',
    '../../assets/fotos/historia-zaragoza/trofeo-recopa.webp': '../../assets/linea2-previews/trofeo-recopa-card.webp',
    '../../proyectos/real-zaragoza/graficos/jugador-del-mes/jugador-mes-2026-11-web.webp': '../../assets/linea2-previews/jugador-mes-2026-11-web-card.webp',
    '../../proyectos/real-zaragoza/graficos/previa/real-zaragoza-burgos-copa-2026-12-03.webp': '../../assets/linea2-previews/real-zaragoza-burgos-copa-2026-12-03-card.webp',
    '../../proyectos/real-zaragoza/graficos/resultado/real-zaragoza-burgos-copa-2026-12-03-plantilla.webp': '../../assets/linea2-previews/real-zaragoza-burgos-copa-2026-12-03-resultado-plantilla-card.webp',
    '../../proyectos/real-zaragoza/graficos/jornada-14/resultado-alcorcon-zaragoza.webp': '../../assets/linea2-previews/resultado-alcorcon-zaragoza-card.webp',
}


def build_pages(destination, sections, fragments):
    owners = {}
    for key, fragment in fragments.items():
        parser = Identifiers()
        parser.feed(fragment)
        owners.update({identifier: key for identifier in parser.ids})

    def reference(value, current):
        if current == 'datalab' and value.startswith('datos/real-zaragoza-segunda-'):
            return '../' + value
        if value.startswith('../'):
            return '../' + value
        if value == '#indice-experiencias':
            return '../inicio/#indice-experiencias'
        if value.startswith('#'):
            target = value[1:]
            owner = owners.get(target)
            if owner and owner != current:
                return f'../{owner}/#{target}'
        return value

    def adapt(fragment, current):
        fragment = re.sub(r'\b(href|src|action|poster)="([^"]*)"',
                          lambda m: f'{m[1]}="{reference(m[2], current)}"', fragment)
        fragment = re.sub(r'([?&]ldp_origen=)[^&#"]+', lambda m: m[1] + current, fragment)
        for original, preview in IMAGE_PREVIEWS.items():
            fragment = fragment.replace(f'src="{original}"', f'src="{preview}"')
        return fragment

    def shell(key, title, body, scripts):
        navigation = '<a href="../inicio/"' + (' aria-current="page"' if key == 'inicio' else '') + '>Inicio</a>'
        navigation += ''.join(f'<a href="../{area}/"' + (' aria-current="page"' if key == area else '') +
                              f'>{escape(values[0])}</a>' for area, values in sections.items())
        js = ''.join(f'<script src="../../assets/linea2-{name}.js" defer></script>'
                     for name in ['core', *scripts, 'pasaporte', 'acceso', 'compartir'])
        summary = PAGE_SUMMARIES.get(key, '')
        title_line = (f'<div class="page-intro-title-line"><h1 class="area-page-title">{escape(title)}</h1>'
                      f'<p class="area-page-summary">{escape(summary)}</p></div>')
        intro = '' if key == 'inicio' else f'''<div class="page-intro"><a href="../inicio/">← Inicio por recorridos</a><p class="prototype">Prototipo de desarrollo · sin publicar</p>{title_line}</div>'''
        page_index = ''
        if key in PAGE_INDEXES:
            links = ''.join('<a href="{}">{}</a>'.format(escape(anchor if anchor.startswith('../') else '#'+anchor), escape(label)) for label, anchor in PAGE_INDEXES[key])
            page_index = f'<nav class="page-index" aria-label="Índice de secciones"><p class="page-index-label">En esta página</p>{links}<a href="#contenido">↑ Volver arriba</a></nav>'
        return f'''<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><link rel="canonical" href="https://lineadepase.com/datalab-prototipo/{key}/"><title>{escape(title)} · Línea de pase 2.0 · Prototipo</title><meta name="description" content="{escape(title)}: entrada de desarrollo de Línea de pase 2.0."><link rel="icon" type="image/png" sizes="32x32" href="/assets/marca/linea-de-pase-icon-32.png"><link rel="icon" type="image/png" sizes="512x512" href="/assets/marca/linea-de-pase-icon-512.png"><link rel="apple-touch-icon" sizes="180x180" href="/assets/marca/linea-de-pase-apple.png"><link rel="stylesheet" href="../../assets/linea2.css"><link rel="stylesheet" href="../../assets/linea2-areas.css?v=20261209match1"><link rel="stylesheet" href="../../assets/linea2-identidad.css?v=20261209titles2"><link rel="stylesheet" href="../../assets/linea2-muestra.css"><link rel="stylesheet" href="../../assets/linea2-compartir.css"></head><body data-section="{key}" data-area-root="../" data-site-root="../../"><a class="skip" href="#contenido">Saltar al contenido</a><header><a class="brand" href="../inicio/"><img class="brand-original" src="../../assets/marca/logo-intro.webp" width="804" height="258" alt="Línea de pase · Inicio del prototipo"></a><span class="edition">Fútbol y datos</span><a href="../pasaporte/">Mi recorrido ↗</a></header><nav aria-label="Áreas de Línea de pase">{navigation}</nav><main id="contenido" tabindex="-1">{intro}{page_index}{body}</main><footer><a href="../inicio/#indice-experiencias">Todas las experiencias</a> · <a href="../">Vista continua anterior</a> · <a href="../../">Web actual</a><p>Ángel Marqueta Alonso · Línea de pase. Las páginas y datos históricos conservan sus direcciones.</p><a href="../../privacidad/">Privacidad</a></footer>{js}</body></html>'''

    for key, fragment in fragments.items():
        content = adapt(fragment, key)
        if key == 'zaragoza':
            content = content.replace('<button id="temporada-redaccion" type="button" hidden>',
                                      '<a id="temporada-redaccion" class="cta" href="../studio/" hidden>')
            content = content.replace('Preparar publicación con estas jornadas</button>',
                                      'Preparar publicación con estas jornadas</a>')
        if key == 'studio':
            data = re.search(r'<script type="application/json" id="temporada-datos">.*?</script>',
                             fragments['zaragoza'], re.S)
            if not data:
                raise ValueError('Studio necesita el catálogo real de jornadas')
            content += data[0]
        if key != 'pasaporte':
            content += '<p id="guardado" role="status" aria-live="polite"></p>'
        folder = destination / key
        folder.mkdir(parents=True, exist_ok=True)
        (folder / 'index.html').write_text(shell(key, sections[key][0], content, SCRIPTS[key]), encoding='utf-8')

    from linea2_experiencias import routes, experience_index
    # Reutiliza los tres recorridos e índice ya revisados, cambiando solo destinos.
    orientation = routes() + experience_index()
    orientation = re.sub(r'\bhref="#([^"]+)"',
                         lambda m: f'href="../{owners[m[1]]}/#{m[1]}"' if m[1] in owners else m[0], orientation)
    menu = ''.join(f'<article class="card directory-{area}"><h3><a href="../{area}/">{escape(values[0])} →</a></h3><p>{escape(values[2])}</p></article>'
                   for area, values in sections.items())
    body = '<section class="orientation"><div class="home-statement"><p class="eyebrow">LÍNEA DE PASE / ANÁLISIS DE FÚTBOL CON DATOS</p><h1>El Real Zaragoza,<br>partido a partido.</h1><p>Análisis de fútbol con datos públicos de Ángel Marqueta Alonso: el seguimiento del Real Zaragoza en Primera Federación, modelos propios y explicaciones de las métricas que se usan en el fútbol.</p><a class="cta" href="#recorridos">Elige un recorrido ↓</a><a class="home-secondary" href="../museo/">Entrar en el Museo →</a></div><aside class="home-field" aria-label="Tres maneras de descubrir el fútbol"><span class="field-label">FÚTBOL Y DATOS</span><img class="field-pitch" src="/assets/marca/terreno-futbol.svg" alt="" aria-hidden="true"><ol><li><span>01</span> Cambia una variable.</li><li><span>02</span> Viaja a otra época.</li><li><span>03</span> Discute con evidencia.</li></ol></aside></section>' + orientation + '<div class="directory-heading"><p class="eyebrow">OCHO PUERTAS / UN MISMO JUEGO</p><h2>¿Qué quieres descubrir?</h2></div><div class="grid area-directory">' + menu + '</div>'
    folder = destination / 'inicio'
    folder.mkdir(parents=True, exist_ok=True)
    (folder / 'index.html').write_text(shell('inicio', 'Elige tu recorrido', body, []), encoding='utf-8')
