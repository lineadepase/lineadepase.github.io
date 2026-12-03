"""Novedades verificadas de la temporada y sus piezas editoriales."""
import json
import csv
from html import escape


def team_context(root):
    """Resume resultados de liga con cálculos replicables, sin imputar métricas."""
    data = json.loads((root / 'datos/zaragoza.json').read_text(encoding='utf-8'))
    matches = data.get('partidos', [])
    if not matches:
        raise ValueError('El resumen del Zaragoza necesita partidos de origen')

    def aggregate(rows):
        gf = sum(row['goles_favor'] for row in rows)
        gc = sum(row['goles_contra'] for row in rows)
        outcomes = [row.get('resultado') or (
            'Victoria' if row['goles_favor'] > row['goles_contra'] else
            'Derrota' if row['goles_favor'] < row['goles_contra'] else 'Empate')
            for row in rows]
        wins = outcomes.count('Victoria')
        draws = outcomes.count('Empate')
        losses = outcomes.count('Derrota')
        points = sum(row.get('puntos', 3 if outcome == 'Victoria' else 1 if outcome == 'Empate' else 0)
                     for row, outcome in zip(rows, outcomes))
        return {'gf': gf, 'gc': gc, 'wins': wins, 'draws': draws,
                'losses': losses, 'points': points, 'played': len(rows)}

    overall = aggregate(matches)
    home = aggregate([row for row in matches if row['sede'] == 'Casa'])
    away = aggregate([row for row in matches if row['sede'] == 'Fuera'])
    cutoff = escape(data['corte'])
    from linea2_datos import freshness
    freshness_state = freshness(data['corte'])
    freshness_copy = escape(freshness_state['aviso'])
    freshness_age = freshness_state['dias']
    freshness_date = escape(freshness_state['revision'])
    freshness_label = {
        'reciente': 'Corte reciente',
        'revisar': 'Revisar el siguiente encuentro',
        'desactualizado': 'Actualización pendiente',
        'fecha_futura': 'Comprobar fecha del corte',
    }[freshness_state['estado']]
    points_per_match = overall['points'] / overall['played']
    points_pct = 100 * overall['points'] / (3 * overall['played'])
    source_path = root / 'analisis/real-zaragoza/datos/entrada/partidos.csv'
    source_urls = {}
    if source_path.exists():
        with source_path.open(encoding='utf-8-sig', newline='') as stream:
            source_urls = {int(row['partido_id']): row['fuente_url'] for row in csv.DictReader(stream)}
    trajectory = []
    running_points = 0
    for row in matches:
        if type(row.get('goles_favor')) is not int or type(row.get('goles_contra')) is not int:
            continue
        url = source_urls.get(row.get('partido_id'), '') or row.get('fuente_url', '')
        if url and not url.startswith('https://'):
            raise ValueError(f"J{row['jornada']}: falta fuente del marcador")
        running_points += row.get('puntos', 3 if row['goles_favor'] > row['goles_contra'] else 1 if row['goles_favor'] == row['goles_contra'] else 0)
        result = row.get('resultado') or ('Victoria' if row['goles_favor'] > row['goles_contra'] else 'Derrota' if row['goles_favor'] < row['goles_contra'] else 'Empate')
        trajectory.append({
            'jornada': row['jornada'], 'fecha': row['fecha'], 'rival': row['rival'],
            'sede': row['sede'], 'gf': row['goles_favor'], 'gc': row['goles_contra'],
            'puntos': row.get('puntos', 3 if result == 'Victoria' else 1 if result == 'Empate' else 0),
            'puntos_acumulados': running_points, 'resultado': result, 'url': url,
        })
    recent = trajectory[-5:]
    recent_points = sum(row['puntos'] for row in recent)
    recent_gf = sum(row['gf'] for row in recent)
    recent_gc = sum(row['gc'] for row in recent)
    trajectory_json = json.dumps(trajectory, ensure_ascii=True).replace('</', '<\\/')
    recent_list = ''.join(
        f'<li><span>J{row["jornada"]:02d} · {escape(row["rival"])}</span><strong>{row["gf"]}–{row["gc"]}</strong></li>'
        for row in recent
    )

    def split(label, item):
        return (f'<article><h4>{label}</h4><p><strong>{item["points"]} puntos</strong> · '
                f'{item["gf"]}–{item["gc"]} goles · {item["wins"]}V '
                f'{item["draws"]}E {item["losses"]}D</p></article>')

    return f'''<section class="zaragoza-team-context" aria-labelledby="zaragoza-balance-titulo">
<p class="eyebrow">BALANCE DE LIGA · CORTE {cutoff}</p><h3 id="zaragoza-balance-titulo">El resultado y el rendimiento no son lo mismo</h3>
<div class="team-context-lead"><p><strong>{overall['points']} de {3 * overall['played']} puntos</strong> · {points_per_match:.2f} por partido · {overall['gf']} goles a favor y {overall['gc']} en contra ({overall['gf'] - overall['gc']:+d}).</p><p>{points_pct:.1f} % de los puntos posibles en {overall['played']} jornadas.</p></div>
<aside class="team-context-freshness freshness-{freshness_state['estado']}" aria-label="Vigencia de los datos"><strong>{freshness_label}</strong><span>Último corte: {cutoff} · comprobado al generar: {freshness_date} ({freshness_age} días).</span><span>{freshness_copy} Los encuentros posteriores no están incluidos.</span></aside>
<div class="team-context-splits">{split('En casa', home)}{split('Fuera', away)}</div>
<p class="team-context-limit">Este balance resume resultados de liga, no estima la calidad de las ocasiones ni explica por sí solo el juego. Solo 6 de las 14 fichas tienen métricas de partido completas verificadas; esas métricas pendientes no se rellenan ni se mezclan en las medias.</p>
<div class="team-form" id="zaragoza-forma" aria-labelledby="zaragoza-forma-titulo"><p class="eyebrow">SEGUIMIENTO · FORMA POR JORNADA</p><h4 id="zaragoza-forma-titulo">Últimos cinco: {recent_points} de 15 puntos</h4><p>En ese tramo marcó {recent_gf} goles y encajó {recent_gc}. Cambia el gráfico para comparar puntos de cada jornada, acumulados o diferencia de goles. Los marcadores se enlazan a su fuente; el gráfico describe el resultado, no atribuye causas.</p><ol class="team-form-recent" aria-label="Resultados de los últimos cinco partidos">{recent_list}</ol><div class="history-chart-controls"><label for="zaragoza-forma-metrica">Ver</label><select id="zaragoza-forma-metrica"><option value="puntos">Puntos por jornada</option><option value="puntos_acumulados">Puntos acumulados</option><option value="diferencia">Diferencia de goles</option></select><p id="zaragoza-forma-resumen" role="status" aria-live="polite"></p></div><svg id="zaragoza-forma-grafico" class="history-chart" viewBox="0 0 900 300" role="img" aria-label="Gráfico del resultado de liga por jornada. La tabla incluye todos los marcadores y fuentes."></svg><details><summary>Ver los 14 resultados y su procedencia</summary><div class="table-scroll" role="region" tabindex="0" aria-label="Resultados de liga por jornada y fuente"><table><caption>Real Zaragoza · Primera Federación 2026/27 · corte {cutoff}</caption><thead><tr><th>Jornada</th><th>Fecha</th><th>Rival</th><th>Sede</th><th>Marcador</th><th>Puntos</th><th>Acumulado</th><th>Fuente</th></tr></thead><tbody>{''.join(f'<tr><th scope="row">J{row["jornada"]:02d}</th><td>{escape(row["fecha"])}</td><td>{escape(row["rival"])}</td><td>{escape(row["sede"])}</td><td>{row["gf"]}–{row["gc"]}</td><td>{row["puntos"]}</td><td>{row["puntos_acumulados"]}</td><td><a href="{escape(row["url"], quote=True)}" rel="external">Fuente del marcador</a></td></tr>' if row['url'] else f'<tr><th scope="row">J{row["jornada"]:02d}</th><td>{escape(row["fecha"])}</td><td>{escape(row["rival"])}</td><td>{escape(row["sede"])}</td><td>{row["gf"]}–{row["gc"]}</td><td>{row["puntos"]}</td><td>{row["puntos_acumulados"]}</td><td>No disponible en esta copia</td></tr>' for row in trajectory)}</tbody></table></div></details><script type="application/json" id="zaragoza-forma-datos">{trajectory_json}</script></div>
</section>'''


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
<div class="zaragoza-month-head"><p class="eyebrow">EDICIÓN HISTÓRICA · NOVIEMBRE DE 2026</p><h3 id="jugador-mes-titulo">Jaume Jardí lidera el índice ofensivo observable</h3>
<p>{leader['goles']} gol, {leader['asistencias']} asistencia, {leader['partidos']} partidos y {decimal(leader['minutos'])} minutos. Sumó <strong>{decimal(leader['por90'])} puntos por 90 minutos</strong> en el índice descriptivo publicado para noviembre.</p></div>
<figure class="zaragoza-month-art"><a href="../proyectos/real-zaragoza/jugador-del-mes.html"><img src="../proyectos/real-zaragoza/graficos/jugador-del-mes/jugador-mes-2026-11-web.webp" width="1920" height="1080" loading="eager" fetchpriority="high" decoding="async" alt="Gráfico original de noviembre de 2026: Jaume Jardí encabezó el índice ofensivo observable con 2,62 puntos por 90 minutos."></a><figcaption>Gráfico original de la edición de noviembre; la ficha explica qué mide y qué deja fuera.</figcaption></figure>
<p class="zaragoza-month-games"><strong>Partidos incluidos:</strong> {games}.</p>
<div class="table-scroll" role="region" aria-label="Clasificación del índice ofensivo observable" tabindex="0"><table><caption>Índice ofensivo observable por 90 minutos · liga · noviembre</caption><thead><tr><th scope="col">Puesto</th><th scope="col">Jugador</th><th scope="col">Puntos/90′</th><th scope="col">Goles</th><th scope="col">Asistencias</th><th scope="col">Partidos</th><th scope="col">Minutos</th></tr></thead><tbody>{rows}</tbody></table></div>
<aside class="zaragoza-award-limit"><strong>No equivale al mejor jugador global.</strong> El cálculo publicado solo observa goles, asistencias, minutos y tarjetas. No puntúa de forma comparable defensa, creación, presión ni rendimiento de portería; por eso esta edición no puede decidir de forma justa si un defensa fue el mejor. Pau Sans, por ejemplo, marcó dos goles en 138 minutos y quedó fuera por el umbral de 180.</aside>
<details class="zaragoza-month-method"><summary>Qué mide el índice de noviembre y cómo será la siguiente versión</summary><p>El índice histórico suma 3 puntos por gol, 2 por asistencia y 0,5 por cada 90 minutos; añade 1 al portero por portería a cero y resta 0,3 por amarilla y 2 por roja. Divide el total por minutos y lo expresa por 90. El componente de minutos se convierte en los mismos 0,5 puntos por 90 para todos: no distingue quién rindió mejor. El umbral de 180 minutos reduce, pero no elimina, el efecto de muestras cortas.</p><p>La próxima versión solo dará un premio global cuando haya datos individuales comparables para las cuatro áreas: ataque (incluida calidad de ocasión), creación/progresión, defensa/presión y portería. Comparará cada jugador con su rol, ajustará por minutos y oportunidades, exigirá cobertura mínima y publicará las variables, fuentes y límites. Así un defensa o un portero sí podrán ganar por su rendimiento. Con las fichas actuales no se puede recalcular noviembre de forma honesta.</p><p><a href="../proyectos/real-zaragoza/jugador-del-mes.html">Consultar la publicación original →</a> · <a href="../proyectos/real-zaragoza/jornada-14.html">Ver la jornada 14 y sus fuentes →</a></p></details>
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
<p class="studio-time-check"><strong>Horario confirmado:</strong> jueves 3 de diciembre de 2026 a las 21:00 (hora peninsular), en Ibercaja Estadio. <a href="https://rfef.es/es/noticias/establecidos-los-dias-horarios-y-canales-de-la-segunda-eliminatoria-de-copa" target="_blank" rel="noopener">Consultar horarios y canales</a>.</p></article>
<article class="studio-match-example studio-match-result"><p class="eyebrow">RESULTADO · PRIMERA FEDERACIÓN · J14</p>
<figure><a href="../proyectos/real-zaragoza/jornada-14.html"><img src="../proyectos/real-zaragoza/graficos/jornada-14/resultado-alcorcon-zaragoza.webp" width="1672" height="941" loading="lazy" decoding="async" alt="Resultado final de la jornada 14: AD Alcorcón 1–1 Real Zaragoza, disputado el 28 de noviembre de 2026 en el Estadio Santo Domingo."></a><figcaption>Ejemplo de resultado con el local y su estadio identificados. Abre la crónica para consultar los hechos.</figcaption></figure>
<p>El marcador final es la pieza principal. La ficha desarrolla cronología, alineaciones y contexto con las estadísticas que realmente están disponibles.</p>
<p class="studio-sources"><a href="../proyectos/real-zaragoza/jornada-14.html">Leer resultado y análisis completo →</a> · <a href="../proyectos/real-zaragoza/jugador-del-mes.html">Ver el índice descriptivo de noviembre →</a>.</p></article>
</div>
<p class="studio-matchroom-note"><strong>El flujo editorial y el taller visual cumplen funciones distintas.</strong> Estas plantillas preparan comunicación de partido; Studio crea gráficos y mapas con datos existentes. Ninguna pieza sustituye la comprobación humana de fuentes, cortes, cobertura y texto alternativo.</p>
</section>'''
