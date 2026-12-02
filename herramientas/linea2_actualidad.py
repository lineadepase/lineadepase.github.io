"""Novedades verificadas de la temporada y sus piezas editoriales."""
import json
from html import escape


def player_of_month(root):
    source = root / 'proyectos/real-zaragoza/graficos/jugador-del-mes/textos_jugador_mes_2026-11.json'
    data = json.loads(source.read_text(encoding='utf-8'))
    ranking = data.get('ranking', [])
    if len(ranking) < 3 or not data.get('partidos'):
        raise ValueError('La ficha del jugador del mes necesita ranking y partidos de origen')
    for row in ranking:
        if not row.get('jugador') or any(row.get(key) is None for key in ('por90', 'goles', 'asistencias', 'partidos', 'minutos')):
            raise ValueError('La ficha del jugador del mes contiene una fila incompleta')

    def decimal(value):
        return f'{value:.2f}'.replace('.', ',')

    leader = ranking[0]
    games = ' · '.join(
        f"J{item['jornada']} {escape(item['rival'])} {escape(item['marcador'])}"
        for item in data['partidos']
    )
    rows = ''.join(
        f'<tr><td>{index}</td><th scope="row">{escape(row["jugador"])}</th>'
        f'<td>{decimal(row["por90"])}</td><td>{row["goles"]}</td>'
        f'<td>{row["asistencias"]}</td><td>{row["partidos"]}</td><td>{decimal(row["minutos"])}</td></tr>'
        for index, row in enumerate(ranking[:3], 1)
    )
    return f'''<section class="zaragoza-month" id="jugador-mes" aria-labelledby="jugador-mes-titulo">
<div class="zaragoza-month-head"><p class="eyebrow">NOVEDAD · NOVIEMBRE DE 2026</p><h3 id="jugador-mes-titulo">Jaume Jardí, jugador del mes por datos</h3>
<p>{leader['goles']} gol, {leader['asistencias']} asistencia, {leader['partidos']} partidos y {decimal(leader['minutos'])} minutos. Su índice fue de <strong>{decimal(leader['por90'])} puntos por 90 minutos</strong>, el mayor entre quienes superaron el mínimo de participación.</p></div>
<figure class="zaragoza-month-art"><a href="../proyectos/real-zaragoza/jugador-del-mes.html"><img src="../proyectos/real-zaragoza/graficos/jugador-del-mes/jugador-mes-2026-11-web.webp" width="1920" height="1080" loading="lazy" decoding="async" alt="Gráfico del jugador del mes de noviembre de 2026: Jaume Jardí lidera con 2,62 puntos por 90 minutos; Joaquín suma 1,63 y Rubén Díez 1,52."></a><figcaption>La pieza completa conserva el método y el listado de partidos.</figcaption></figure>
<p class="zaragoza-month-games"><strong>Partidos incluidos:</strong> {games}.</p>
<div class="table-scroll" role="region" aria-label="Clasificación del jugador del mes" tabindex="0"><table><caption>Puntos por 90 minutos en los partidos de liga de noviembre</caption><thead><tr><th scope="col">Puesto</th><th scope="col">Jugador</th><th scope="col">Puntos/90′</th><th scope="col">Goles</th><th scope="col">Asistencias</th><th scope="col">Partidos</th><th scope="col">Minutos</th></tr></thead><tbody>{rows}</tbody></table></div>
<details class="zaragoza-month-method"><summary>Qué mide y qué deja fuera este índice</summary><p>Suma 3 puntos por gol, 2 por asistencia, 0,5 por cada 90 minutos, 1 por portería a cero para el portero, −0,3 por amarilla y −2 por roja. Divide esa puntuación por minutos y la expresa por 90. En noviembre se exigieron al menos 180 minutos; Pau Sans quedó fuera con 138.</p><p>Es una clasificación editorial reproducible con minutos, goles, asistencias y tarjetas disponibles. No es un premio del club ni una medición completa de rendimiento: no incorpora defensa, presión o calidad de las ocasiones.</p><p><a href="../proyectos/real-zaragoza/jugador-del-mes.html">Leer la publicación original y sus fuentes →</a> · <a href="../proyectos/real-zaragoza/jornada-14.html">Ver la jornada 14 y el empate en Alcorcón →</a></p></details>
<p class="zaragoza-month-sources"><strong>Registro para contrastar:</strong> <a href="../proyectos/real-zaragoza/jornada-11.html">J11</a> · <a href="../proyectos/real-zaragoza/jornada-12.html">J12</a> · <a href="../proyectos/real-zaragoza/jornada-13.html">J13</a> · <a href="../proyectos/real-zaragoza/jornada-14.html">J14</a>.</p>
</section>'''


def match_templates(root):
    return '''<section class="studio-matchroom" id="piezas-de-jornada" aria-labelledby="piezas-jornada-titulo">
<div class="studio-matchroom-heading"><p class="eyebrow">DOS MOMENTOS · DOS PLANTILLAS</p><h3 id="piezas-jornada-titulo">Antes se plantea la pregunta. Después se cuenta el partido.</h3>
<p>La previa ordena el contexto y abre una pregunta; el resultado fija el marcador, los goleadores y la fecha. Cada pieza se contrasta con fuentes y se adapta a formato web y redes.</p></div>
<div class="studio-match-examples">
<article class="studio-match-example studio-match-preview"><p class="eyebrow">PREVIA · COPA DEL REY · 3 DICIEMBRE 2026</p>
<figure><a href="../proyectos/real-zaragoza/graficos/previa/real-zaragoza-burgos-copa-2026-12-03.webp" target="_blank" rel="noopener"><img src="../proyectos/real-zaragoza/graficos/previa/real-zaragoza-burgos-copa-2026-12-03.webp" width="1920" height="1080" loading="lazy" decoding="async" alt="Previa del Real Zaragoza–Burgos CF en la segunda eliminatoria de Copa del Rey: 3 de diciembre a las 21:00, en el Ibercaja Estadio; incluye forma, clasificación, una pregunta y el dato del 0–1 del curso anterior."></a><figcaption>Ejemplo de la nueva plantilla «Noche» en formato 16:9. Abre la imagen para verla completa.</figcaption></figure>
<p>Reúne fecha, sede, contexto, la pregunta de la previa y un dato contrastable. No presenta probabilidades de liga para una eliminatoria de Copa.</p>
<p class="studio-sources">Horario: <a href="https://rfef.es/es/noticias/establecidos-los-dias-horarios-y-canales-de-la-segunda-eliminatoria-de-copa" target="_blank" rel="noopener">calendario oficial de la RFEF</a> · <a href="https://www.realzaragoza.com/partidos/temporada-2026-2027-copa-del-rey-4-real-zaragoza-vs-burgos-cf-5246" target="_blank" rel="noopener">ficha del partido del club</a>.</p>
<p class="studio-time-check"><strong>Horario contrastado:</strong> la RFEF fija el inicio a las 21:00 (hora peninsular). La ficha y la agenda del club consultadas aún muestran las 20:00; se conserva el horario de la RFEF por ser la fuente que establece el calendario. <a href="https://rfef.es/es/noticias/establecidos-los-dias-horarios-y-canales-de-la-segunda-eliminatoria-de-copa" target="_blank" rel="noopener">Consultar el horario oficial</a>.</p></article>
<article class="studio-match-example studio-match-result"><p class="eyebrow">RESULTADO · PRIMERA FEDERACIÓN · J14</p>
<figure><a href="../proyectos/real-zaragoza/jornada-14.html"><img src="../proyectos/real-zaragoza/graficos/jornada-14/resultado-alcorcon-zaragoza.webp" width="1672" height="941" loading="lazy" decoding="async" alt="Resultado final de la jornada 14: AD Alcorcón 1–1 Real Zaragoza, disputado el 28 de noviembre de 2026 en el Estadio Santo Domingo."></a><figcaption>Ejemplo de resultado con el local y su estadio identificados. Abre la crónica para consultar los hechos.</figcaption></figure>
<p>El marcador final es la pieza principal. La ficha desarrolla cronología, alineaciones y contexto con las estadísticas que realmente están disponibles.</p>
<p class="studio-sources"><a href="../proyectos/real-zaragoza/jornada-14.html">Leer resultado y análisis completo →</a> · <a href="../proyectos/real-zaragoza/jugador-del-mes.html">Ver la edición de noviembre del jugador del mes →</a>.</p></article>
</div>
<p class="studio-matchroom-note"><strong>El flujo editorial y el taller visual cumplen funciones distintas.</strong> Estas plantillas preparan comunicación de partido; Studio crea gráficos y mapas con datos existentes. Ninguna pieza sustituye la comprobación humana de fuentes, cortes, cobertura y texto alternativo.</p>
</section>'''
