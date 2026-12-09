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
    'fecha_actualizacion': '2026-12-05',
    'titulo': 'Real Zaragoza–Águilas: el líder vuelve a casa',
    'etiqueta': 'Primera Federación · Jornada 15 · Previa',
    'resumen': 'El Zaragoza llega líder con 31 puntos y recibe al Águilas, 17.º con 12. La comparación usa solo los resultados de liga hasta la jornada 14.',
    'pregunta_abierta': '¿Mantendrá el Zaragoza su fuerza en casa?',
    'fuera_de_plano': 'La tabla y los marcadores no describen por sí solos el plan de juego. Esta previa no estima el resultado ni atribuye rendimiento a métricas que no tienen cobertura comparable para ambos equipos.',
    'imagen': 'proyectos/real-zaragoza/graficos/jornada-15/previa-zaragoza-aguilas-j15-web-corregida.webp',
    'ancho': 1920,
    'alto': 1080,
    'alt': 'Previa del Real Zaragoza–Águilas FC, jornada 15, el lunes 7 de diciembre a las 20:30 en Ibercaja Estadio. Tras la J14, el Zaragoza es primero con 31 puntos y el Águilas ocupa el puesto 17 con 12. El cartel muestra sus cinco últimos resultados, goles, la estimación 1X2 de Línea de Pase (70 %, 18 %, 12 %), el dato de rendimiento en casa y los escenarios de puntos.',
    'pie': 'Cartel web 16:9 de la plantilla oficial de previas «Noche» de Línea de Pase. Clasificación y resultados de liga tras la jornada 14. Probabilidades 1X2 redondeadas desde 69,6 %, 18,4 % y 12,0 %.',
    'imagen_social': 'assets/linea2-previews/previa-zaragoza-aguilas-j15.webp',
    'ancho_social': 1200,
    'alto_social': 675,
    'imagen_instagram': 'proyectos/real-zaragoza/graficos/jornada-15/previa-zaragoza-aguilas-j15-portada.webp',
    'ancho_instagram': 1080,
    'alto_instagram': 1350,
    'alt_instagram': 'Cartel vertical de la previa Real Zaragoza–Águilas FC. Lunes 7 de diciembre, 20:30, Ibercaja Estadio. Zaragoza 1.º con 31 puntos y Águilas 17.º con 12 tras la J14. Modelo 1X2: 70 %, 18 % y 12 %. El Zaragoza suma 16 de 18 puntos en casa; el Águilas, 6 de 21 fuera. ¿Mantendrá el Zaragoza su fuerza en casa?',
    'imagen_historia': 'proyectos/real-zaragoza/graficos/jornada-15/previa-zaragoza-aguilas-j15-historia.webp',
    'ancho_historia': 1080,
    'alto_historia': 1920,
    'alt_historia': 'Historia previa del Real Zaragoza–Águilas FC con cuenta atrás de tres días. Incluye la portada completa 4:5, a Jaume Jardí como jugador a seguir (6 goles y 5 asistencias) y los escenarios de puntos si el Zaragoza gana, empata o pierde.',
    'pie_redes': 'PREVIA · Real Zaragoza–Águilas FC · Jornada 15\n📅 7 de diciembre · 20:30 · Ibercaja Estadio\n📺 Primera Federación (Movistar Plus+)\n📊 Modelo de Línea de Pase: 70 % Zaragoza · 18 % empate · 12 % Águilas (estimación, no resultado garantizado; corte tras J14).\n👀 A seguir: Jaume Jardí · 6 goles y 5 asistencias (datos de jugador hasta J13).\n🏆 En juego: si gana, 34 puntos (+7 sobre el 2.º actual); si empata, 32 (+5); si pierde, 31 (+4).\n❓ ¿Mantendrá el Zaragoza su fuerza en casa?\nPrevia completa en lineadepase.com',
    'fuente_partido': GAME,
    'rival': 'Águilas',
    'hora': '20:30',
    'estadio': 'Ibercaja Estadio',
    'competicion': 'Primera Federación · Jornada 15',
    'estados_previa': {
        'confirmado': 'El partido figura el lunes 7 de diciembre a las 20:30 en Ibercaja Estadio. Tras 14 jornadas, el Zaragoza es primero con 31 puntos y el Águilas ocupa el puesto 17 con 12.',
        'pendiente': 'Las alineaciones se publicarán cuando el club las confirme. No se asigna un resultado ni se mezclan las cifras de Copa con la clasificación liguera.',
        'despues': 'Se revisarán el marcador, los goleadores y las estadísticas que publiquen fuentes contrastables; las métricas ausentes seguirán identificadas como tales.'
    },
    'noticia_html': '''<section class="seccion lectura" aria-labelledby="noticia-previa-j15"><p class="etiqueta">El contexto del partido</p><h2 id="noticia-previa-j15">El líder recibe al decimoséptimo</h2><p>El Real Zaragoza llega a la jornada 15 en la primera posición del Grupo 2, con 31 puntos tras 14 partidos. El Águilas suma 12 y ocupa el puesto 17. La clasificación describe el punto de partida; no convierte la diferencia de puntos en una predicción.</p><p>En los seis partidos de liga disputados en casa, el Zaragoza ha sumado 16 puntos: cinco victorias y un empate, con 10 goles a favor y 3 en contra. Es una muestra corta y solo describe sus resultados como local hasta la jornada 13.</p><p>En sus cinco últimas jornadas de liga (J10–J14), el Zaragoza consiguió 11 de 15 puntos y marcó 11 goles, con 3 encajados. El 5–0 copero ante el Burgos llegó entre jornadas, pero queda fuera de esta secuencia para no mezclar competiciones.</p><p class="nota">Corte liguero: 28 de noviembre de 2026, jornada 14. El <a href="https://www.realzaragoza.com/noticias/venta-prioritaria-para-nuestros-socios-para-el-partido-contra-el-aguilas" rel="noopener">comunicado específico del Real Zaragoza sobre las entradas</a> y las <a href="https://rfef.es/sites/default/files/designaciones_1a_rfef_masculina_-_temp_2026-27_-_jornada_15_-_grupo_2.pdf?cb=71a5ce0f#page=1" rel="noopener">designaciones oficiales de la RFEF publicadas el 3 de diciembre</a> indican las 20:30. La agenda y el calendario del club muestran las 19:30. La previa conserva las 20:30, respaldadas por el comunicado específico y la RFEF; confirma el horario en los canales oficiales antes de acudir.</p><figure class="foto previa-pizarra-j15"><img src="graficos/jornada-15/previa-zaragoza-aguilas-j15-pizarra.webp" width="1920" height="1080" loading="lazy" decoding="async" alt="Gráfico táctico editorial de la previa con una secuencia esquemática de pases. No representa datos de tracking."><figcaption>Gráfico complementario de la previa. La secuencia de pases es esquemática; no representa tracking.</figcaption></figure></section>'''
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
        'texto': 'La previa compara la clasificación y los resultados ligueros hasta la jornada 14. El comunicado específico del club y las designaciones de la RFEF indican 20:30; el calendario del club conserva 19:30.',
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
