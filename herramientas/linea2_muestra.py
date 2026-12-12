"""Muestra conservadora de partidos con estadísticas completas y trazables."""
import csv
import json
from html import escape


def load_sample(root):
    data = json.loads((root / 'datos/zaragoza.json').read_text(encoding='utf-8'))
    folder = root / 'analisis/real-zaragoza/datos/entrada'
    with (folder / 'tiros.csv').open(encoding='utf-8-sig', newline='') as stream:
        shots = {int(row['partido_id']): row for row in csv.DictReader(stream)}
    sample = []
    for match in data.get('partidos', []):
        if match.get('completo') is not True:
            continue
        source = shots.get(match['partido_id'])
        if not source or source.get('completo') != 'si':
            raise ValueError(f"J{match['jornada']}: la ficha completa no coincide con tiros.csv")
        values = {}
        for key, field in [('tiros', 'tiros_zaragoza'), ('tiros_rival', 'tiros_rival'),
                           ('a_puerta', 'a_puerta_zaragoza'), ('a_puerta_rival', 'a_puerta_rival'),
                           ('posesion', 'posesion_pct')]:
            expected = source.get(field)
            value = match.get(field)
            if expected in ('', None) or (value is not None and float(expected) != float(value)):
                raise ValueError(f"J{match['jornada']}: {key} sin validar con su fuente local")
            values[key] = float(expected)
        url = source.get('fuente_url', '')
        if not url.startswith('https://'):
            raise ValueError(f"J{match['jornada']}: falta enlace de procedencia")
        sample.append({
            'jornada': match['jornada'], 'fecha': match['fecha'], 'rival': match['rival'],
            'sede': match['sede'], 'marcador': f"{match['goles_favor']}–{match['goles_contra']}",
            **values, 'fuente': source.get('fuente', 'Fuente consultada'), 'url': url,
        })
    if not sample:
        raise ValueError('DataLab necesita al menos una ficha estadística completa')
    return {'corte': data['corte'], 'resultados_liga': len(data.get('partidos', [])), 'partidos': sample}


def observed_sample(root):
    try:
        data = load_sample(root)
    except FileNotFoundError:
        return '''<section class="lab-wide observed-sample" id="datalab-muestra-zaragoza" aria-labelledby="titulo-muestra-zaragoza"><p class="eyebrow">LABORATORIO 06 / DATOS OBSERVADOS</p><h3 id="titulo-muestra-zaragoza">Muestra en preparación</h3><p>Esta copia no incluye las tablas de procedencia necesarias para validar partidos. No se muestran estadísticas hasta que estén disponibles.</p></section>'''
    metrics = [
        ('tiros', 'Tiros totales', 'remates'),
        ('a_puerta', 'Tiros a puerta', 'remates a puerta'),
        ('posesion', 'Posesión del Zaragoza', '%'),
    ]
    options = ''.join(f'<option value="{key}">{label}</option>' for key, label, _ in metrics)
    items = []
    for match in data['partidos']:
        value = match['tiros']
        width = min(100, max(0, value / max(item['tiros'] for item in data['partidos']) * 100))
        items.append(
            f'<li><div class="sample-row-heading"><span>J{match["jornada"]:02d} · {escape(match["rival"])}</span>'
            f'<strong>{value:g} tiros</strong></div><div class="sample-bar" aria-hidden="true"><span style="width:{width:.1f}%"></span></div>'
            f'<p>{escape(match["marcador"])} · {escape(match["sede"])} · {escape(match["fecha"])} · '
            f'<a href="{escape(match["url"], quote=True)}" rel="external">Fuente: {escape(match["fuente"])}</a></p></li>'
        )
    average = sum(match['tiros'] for match in data['partidos']) / len(data['partidos'])
    payload = json.dumps(data, ensure_ascii=False).replace('</', '<\\/')
    return f'''<section class="lab-wide observed-sample" id="datalab-muestra-zaragoza" aria-labelledby="titulo-muestra-zaragoza">
<p class="eyebrow">LABORATORIO 06 / DATOS OBSERVADOS</p><h3 id="titulo-muestra-zaragoza">Del modelo didáctico a una muestra del Zaragoza</h3>
<p>Explora estadísticas de partidos con cobertura completa y verificación contra el archivo de trabajo. No es una media de toda la temporada: solo entran <strong>{len(data['partidos'])} de {data['resultados_liga']} resultados</strong> con las tres variables validadas.</p>
<div class="observed-sample-controls"><label for="datalab-muestra-metrica">Variable que quieres comparar</label><select id="datalab-muestra-metrica">{options}</select>
<div class="observed-sample-result"><p id="datalab-muestra-media" class="observed-average" aria-live="polite">{f'{average:.1f}'.replace('.', ',')} tiros de media en {len(data['partidos'])} partidos</p><p id="datalab-muestra-corte">Corte de datos: {escape(data['corte'])} · Media descriptiva, sin valor predictivo.</p></div></div>
<ol class="observed-sample-chart" id="datalab-muestra-grafico">{''.join(items)}</ol>
<details class="observed-sample-table"><summary>Ver la tabla completa y las fuentes de cada partido</summary><div class="table-scroll" role="region" tabindex="0" aria-label="Estadísticas de los partidos completos de la muestra"><table><caption>Partidos incluidos en la muestra observada</caption><thead><tr><th>Jornada</th><th>Rival</th><th>Marcador</th><th>Tiros</th><th>A puerta</th><th>Posesión</th><th>Fuente</th></tr></thead><tbody>{''.join(f'<tr><th scope="row">J{m["jornada"]:02d}</th><td>{escape(m["rival"])}</td><td>{escape(m["marcador"])}</td><td>{m["tiros"]:g}</td><td>{m["a_puerta"]:g}</td><td>{m["posesion"]:g}%</td><td><a href="{escape(m["url"], quote=True)}" rel="external">{escape(m["fuente"])}</a></td></tr>' for m in data['partidos'])}</tbody></table></div></details>
<p class="observed-sample-note">La muestra omite los partidos con datos ausentes o incompletos; un cero no sustituye un dato que falta. Las estadísticas se anotaron y contrastaron partido a partido. El CSV de FutPythonTrader no se distribuye desde esta página: los términos compartidos permiten uso personal, académico y analítico, pero no especifican autorización para republicar sus ficheros.</p>
<div class="game-actions"><button id="datalab-muestra-csv" type="button">Descargar esta muestra · CSV</button><button id="datalab-muestra-json" class="quiet-button" type="button">Descargar esta muestra · JSON</button></div><p id="datalab-muestra-estado" role="status" aria-live="polite"></p>
<script type="application/json" id="datalab-muestra-json-datos">{payload}</script><noscript><p>La tabla completa y sus fuentes siguen disponibles sin JavaScript. Actívalo para cambiar la métrica del gráfico y descargar la muestra.</p></noscript></section>'''


SEGUNDA_ZARAGOZA = [
    {"temporada":"2013/14","pj":42,"g":13,"e":14,"p":15,"gf":49,"gc":53},
    {"temporada":"2014/15","pj":42,"g":15,"e":16,"p":11,"gf":61,"gc":58},
    {"temporada":"2015/16","pj":42,"g":17,"e":13,"p":12,"gf":50,"gc":44},
    {"temporada":"2016/17","pj":42,"g":12,"e":14,"p":16,"gf":50,"gc":52},
    {"temporada":"2017/18","pj":42,"g":20,"e":11,"p":11,"gf":57,"gc":44},
    {"temporada":"2018/19","pj":42,"g":13,"e":12,"p":17,"gf":49,"gc":51},
    {"temporada":"2019/20","pj":42,"g":18,"e":11,"p":13,"gf":59,"gc":53},
    {"temporada":"2020/21","pj":42,"g":13,"e":11,"p":18,"gf":37,"gc":43},
    {"temporada":"2021/22","pj":42,"g":12,"e":20,"p":10,"gf":39,"gc":46},
    {"temporada":"2022/23","pj":42,"g":12,"e":17,"p":13,"gf":40,"gc":39},
    {"temporada":"2023/24","pj":42,"g":12,"e":15,"p":15,"gf":42,"gc":42},
    {"temporada":"2024/25","pj":42,"g":13,"e":12,"p":17,"gf":56,"gc":63},
]


def historical_second_division():
    rows = []
    for row in SEGUNDA_ZARAGOZA:
        points = row['g'] * 3 + row['e']
        rows.append(f"<tr><th scope=\"row\">{row['temporada']}</th>" + ''.join(
            f"<td>{row[key]}</td>" for key in ('pj','g','e','p','gf','gc')) + f"<td>{points}</td></tr>")
    payload = json.dumps([{**row, 'points': row['g'] * 3 + row['e']} for row in SEGUNDA_ZARAGOZA], ensure_ascii=True).replace('</', '<\\/')
    return f'''<section class="lab-wide observed-sample" id="datalab-zaragoza-historico" aria-labelledby="titulo-zaragoza-historico"><p class="eyebrow">ARCHIVO / RESULTADOS DE LIGA</p><h3 id="titulo-zaragoza-historico">Doce temporadas del Zaragoza en Segunda</h3><p>Un registro descriptivo de 504 partidos entre 2013/14 y 2024/25. Incluye victorias, empates, derrotas y goles de liga; no contiene tiros, xG ni datos de rendimiento individual.</p><div class="history-chart-controls"><label for="datalab-historico-metrica">Explorar temporadas por</label><select id="datalab-historico-metrica"><option value="points_per_game">Puntos por partido</option><option value="gf">Goles a favor</option><option value="gc">Goles en contra</option><option value="difference">Diferencia de goles</option></select><p id="datalab-historico-resumen" role="status" aria-live="polite"></p></div><svg id="datalab-historico-grafico" class="history-chart" viewBox="0 0 900 300" role="img" aria-label="Gráfico de resultados históricos. La tabla siguiente contiene las cifras exactas por temporada."></svg><div class="table-scroll" role="region" tabindex="0" aria-label="Resultados del Real Zaragoza en Segunda División por temporada"><table><caption>Real Zaragoza · Segunda División · 2013/14–2024/25</caption><thead><tr><th>Temporada</th><th>PJ</th><th>G</th><th>E</th><th>P</th><th>GF</th><th>GC</th><th>Pts*</th><th>Pts/PJ</th></tr></thead><tbody>{''.join(row.replace('</tr>',f'<td>{(int(SEGUNDA_ZARAGOZA[i]["g"]*3+SEGUNDA_ZARAGOZA[i]["e"])/42):.2f}</td></tr>') for i,row in enumerate(rows))}</tbody></table></div><p>*Puntos calculados con el sistema 3 por victoria y 1 por empate; no sustituyen la clasificación oficial en caso de sanciones o desempates. Cifras derivadas de resultados finales CC0 de OpenFootball. Se excluyen 2012/13 (el club jugaba en Primera) y 2025/26 (la serie consultada contiene solo parte de la temporada, no un registro cerrado); no representa la categoría actual.</p><p><a href="datos/real-zaragoza-segunda-2013-2025.csv" download>Descargar tabla histórica · CSV</a> · <a href="datos/real-zaragoza-segunda-2013-2025.json" download>Descargar · JSON</a></p><p class="history-source">Fuente y licencia: <a href="https://openfootball.github.io/espana/index.html">OpenFootball España · temporadas</a> · <a href="https://github.com/openfootball/espana">repositorio CC0</a>. Estadísticas derivadas por Línea de pase; cada temporada incluye 42 partidos.</p><script type="application/json" id="datalab-historico-datos">{payload}</script></section>'''
