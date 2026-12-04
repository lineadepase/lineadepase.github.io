"""Prepara y sincroniza la previa editorial de la jornada 15 del Zaragoza."""
from pathlib import Path
import json

from generar_previa_aguilas_j15 import build as build_graphic
from previas import publicar_liga
from actualizar_seo import build as build_site

ROOT = Path(__file__).resolve().parents[1]
PAGE = 'proyectos/real-zaragoza/previa-jornada-15.html'
GAME = 'https://www.realzaragoza.com/partidos/temporada-2026-2027-primera-federacion-15-real-zaragoza-vs-aguilas-4057'
AGENDA = 'https://www.realzaragoza.com/agenda'

ENTRY = {
    'jornada': 15,
    'pagina': PAGE,
    'alias': ['proyectos/real-zaragoza/previa.html'],
    'fecha_partido': '2026-12-07',
    'fecha_publicacion': '2026-12-04',
    'fecha_actualizacion': '2026-12-04',
    'titulo': 'Real Zaragoza–Águilas: el líder vuelve a casa',
    'etiqueta': 'Primera Federación · Jornada 15 · Previa',
    'resumen': 'El Zaragoza llega líder con 31 puntos y recibe al Águilas, 17.º con 12. La comparación usa solo los resultados de liga hasta la jornada 14.',
    'pregunta_abierta': '¿Mantendrá el Zaragoza su buen registro de liga en casa tras cambiar de competición?',
    'fuera_de_plano': 'La tabla y los marcadores no describen por sí solos el plan de juego. Esta previa no estima el resultado ni atribuye rendimiento a métricas que no tienen cobertura comparable para ambos equipos.',
    'imagen': 'proyectos/real-zaragoza/graficos/jornada-15/previa-zaragoza-aguilas-j15.webp',
    'ancho': 1920,
    'alto': 1080,
    'alt': 'Gráfico editorial de previa: el líder Real Zaragoza recibe al Águilas el lunes 7 de diciembre a las 19:30 en Ibercaja Estadio. La tabla tras 14 jornadas muestra al Zaragoza primero con 31 puntos y al Águilas decimoséptimo con 12.',
    'pie': 'Gráfico original de Línea de pase. Fecha, hora, sede y clasificación contrastadas con el Real Zaragoza.',
    'imagen_social': 'assets/linea2-previews/previa-zaragoza-aguilas-j15.webp',
    'ancho_social': 1200,
    'alto_social': 675,
    'fuente_partido': GAME,
    'rival': 'Águilas',
    'hora': '19:30',
    'estadio': 'Ibercaja Estadio',
    'competicion': 'Primera Federación · Jornada 15',
    'estados_previa': {
        'confirmado': 'El partido figura el lunes 7 de diciembre a las 19:30 en Ibercaja Estadio. Tras 14 jornadas, el Zaragoza es primero con 31 puntos y el Águilas ocupa el puesto 17 con 12.',
        'pendiente': 'Las alineaciones se publicarán cuando el club las confirme. No se asigna un resultado ni se mezclan las cifras de Copa con la clasificación liguera.',
        'despues': 'Se revisarán el marcador, los goleadores y las estadísticas que publiquen fuentes contrastables; las métricas ausentes seguirán identificadas como tales.'
    },
    'noticia_html': '''<section class="seccion lectura" aria-labelledby="noticia-previa-j15"><p class="etiqueta">El contexto del partido</p><h2 id="noticia-previa-j15">El líder recibe al decimoséptimo</h2><p>El Real Zaragoza llega a la jornada 15 en la primera posición del Grupo 2, con 31 puntos tras 14 partidos. El Águilas suma 12 y ocupa el puesto 17. La clasificación describe el punto de partida; no convierte la diferencia de puntos en una predicción.</p><p>En los seis partidos de liga disputados en casa, el Zaragoza ha sumado 16 puntos: cinco victorias y un empate, con 10 goles a favor y 3 en contra. Es una muestra corta y solo describe sus resultados como local hasta la jornada 13.</p><p>En sus cinco últimas jornadas de liga (J10–J14), el Zaragoza consiguió 11 de 15 puntos y marcó 11 goles, con 3 encajados. El 5–0 copero ante el Burgos llegó entre jornadas, pero queda fuera de esta secuencia para no mezclar competiciones.</p><p class="nota">Corte liguero: 28 de noviembre de 2026, jornada 14. Fecha, hora y sede: <a href="https://www.realzaragoza.com/partidos/temporada-2026-2027-primera-federacion-15-real-zaragoza-vs-aguilas-4057" rel="noopener">ficha oficial del partido</a>; el horario también figura en la <a href="https://www.realzaragoza.com/agenda" rel="noopener">agenda del club</a>. La convocatoria y el once quedan pendientes.</p></section>'''
}


def build_page():
    source_path = ROOT / 'proyectos/real-zaragoza/previa-jornada-14.html'
    source = source_path.read_text(encoding='utf-8')
    main = source.index('<main class="envoltorio">')
    header = source.index('<section class="cab-proyecto">', main)
    explore = source.index('<!-- exploracion -->', header)
    prefix = source[:header]
    prefix = prefix.replace(
        '../../assets/compartir/previa-alcorcon-real-zaragoza-j14-social.jpg',
        '../../assets/linea2-previews/previa-zaragoza-aguilas-j15.webp')
    suffix = source[explore:]
    body = '''<section class="cab-proyecto">
  <img class="escudo-seccion" src="../../assets/real-zaragoza-escudo.png" alt="Escudo del Real Zaragoza" width="52" height="52">
  <p class="etiqueta">Previa · Jornada 15 · 7 de diciembre de 2026</p>
  <h1>Real Zaragoza–Águilas: el líder vuelve a casa</h1>
  <p class="entradilla">Resultados de liga y contexto hasta la jornada 14. La muestra sitúa el partido; no adivina cómo terminará.</p>
</section><!-- imagen-previa --><!-- /imagen-previa -->
<section class="seccion lectura" aria-labelledby="corte-liga-j15">
  <p class="etiqueta">Datos de liga · corte 28/11/2026</p>
  <h2 id="corte-liga-j15">Dos posiciones, una muestra de 14 jornadas</h2>
  <div class="tarjeta tabla"><table><caption>Clasificación del Grupo 2 antes de la jornada 15</caption><thead><tr><th scope="col">Equipo</th><th scope="col">Puesto</th><th scope="col">PJ</th><th scope="col">Pts</th><th scope="col">GF</th><th scope="col">GC</th></tr></thead><tbody><tr><th scope="row">Real Zaragoza</th><td>1.º</td><td>14</td><td>31</td><td>28</td><td>13</td></tr><tr><th scope="row">Águilas</th><td>17.º</td><td>14</td><td>12</td><td>13</td><td>22</td></tr></tbody></table></div>
  <p class="nota">La clasificación y los resultados de liga excluyen los encuentros de Copa. La fuente oficial muestra esos mismos registros al preparar el partido.</p>
</section>
<section class="seccion lectura" aria-labelledby="forma-zaragoza-j15">
  <p class="etiqueta">El Zaragoza en liga</p><h2 id="forma-zaragoza-j15">Casa y últimas cinco jornadas</h2>
  <div class="tarjeta"><h3>En el Ibercaja Estadio</h3><p><strong>16 de 18 puntos</strong> en seis partidos: cinco victorias, un empate, 10 goles a favor y 3 en contra.</p>
  <h3>Últimos cinco partidos de liga</h3><ol class="lista-partidos"><li>J10 · Real Zaragoza 2–2 Villarreal B</li><li>J11 · Real Zaragoza 2–0 SD Huesca</li><li>J12 · Real Jaén 0–4 Real Zaragoza</li><li>J13 · Real Zaragoza 2–0 Rayo Majadahonda</li><li>J14 · Alcorcón 1–1 Real Zaragoza</li></ol><p>Once puntos de quince. El 5–0 al Burgos fue un resultado de Copa y no se suma a la racha liguera.</p></div>
</section>
'''
    return prefix + body + suffix


def update_news():
    path = ROOT / 'datos/novedades.json'
    news = json.loads(path.read_text(encoding='utf-8'))
    url = PAGE
    news = [item for item in news if item.get('url') != url]
    news.insert(0, {
        'fecha': '2026-12-04', 'tipo': 'Publicación',
        'titulo': 'J15: Real Zaragoza–Águilas, el líder vuelve a casa',
        'texto': 'Fecha, hora y sede confirmadas. La previa compara la clasificación y los resultados ligueros con corte tras la jornada 14, separando la Copa.',
        'url': url
    })
    path.write_text(json.dumps(news, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')


def main():
    build_graphic()
    data_path = ROOT / 'datos/previas.json'
    entries = json.loads(data_path.read_text(encoding='utf-8'))
    entries = [item for item in entries if item.get('jornada') != 15]
    entries.insert(0, ENTRY)
    data_path.write_text(json.dumps(entries, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')
    build_news()
    publicar_liga(15, build_page())
    # Regenera navegación, SEO, sitemap, variantes ligeras y validaciones del sitio.
    build_site()


def build_news():
    update_news()


if __name__ == '__main__':
    main()
