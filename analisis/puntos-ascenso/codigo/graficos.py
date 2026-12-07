"""Gráficos del estudio con la identidad de Línea de pase (analisis/comun/estilo.py).

Formatos: web y LinkedIn 1600 × 900, Facebook 1200 × 630, Instagram 1080 × 1350 (carrusel de 6).
Todas las cifras que se escriben en los gráficos salen de datos/salida/.
"""
import json
import textwrap
from pathlib import Path
import sys

import matplotlib.pyplot as plt
import numpy as np
import pandas as pd

ESTUDIO = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ESTUDIO.parent / 'comun'))
from estilo import cierre, colores, estilo_ejes, guardar, lienzo, portada, preparar  # noqa: E402
from matplotlib.ticker import FuncFormatter  # noqa: E402
from pagina import numero  # noqa: E402

SALIDA = ESTUDIO / 'datos' / 'salida'
GRAFICOS = ESTUDIO / 'graficos'
ETIQUETA = 'Investigación 03 · Primera Federación'
PIE = ('Primera RFEF / Primera Federación, 2021/22–2025/26 · Fuente: Wikipedia (CC BY-SA 4.0), consultada el {fecha}\n'
       '10 grupos de 20 equipos y 38 partidos · Análisis propio con remuestreo; Zaragoza: simulación del grupo 2 tras la J{jz}')


def cargar():
    global ASC
    ASC = pd.read_csv(SALIDA / 'ascendidos.csv')
    umb = pd.read_csv(SALIDA / 'umbrales_por_grupo.csv')
    res = json.loads((SALIDA / 'resumen_umbrales.json').read_text(encoding='utf-8'))
    lid = pd.read_csv(SALIDA / 'lideres_a_mitad.csv')
    z = json.loads((SALIDA / 'zaragoza_ritmo.json').read_text(encoding='utf-8'))
    man = json.loads((ESTUDIO / 'documentacion' / 'manifiesto_descargas.json').read_text(encoding='utf-8'))
    fecha = max(m['fecha_consulta'] for m in man)
    y, m, d = fecha.split('-')
    return umb, res, lid, z, f'{int(d)}/{int(m)}/{y}'


def pie(z, fecha):
    return PIE.format(fecha=fecha, jz=z['tras_jornada'])


def ajustar(titulo, formato):
    """En vertical el titular es más grande: se reparte en líneas de hasta 30 caracteres."""
    if formato != 'instagram':
        return titulo
    return '\n'.join(textwrap.wrap(' '.join(titulo.split()), 30))


def n0(x):
    return numero(x, 0)


def n1(x):
    return numero(x, 1)


def umbrales(formato, umb, res, z, fecha, nombre):
    c = preparar()
    p1, p5 = res['puntos_1'], res['puntos_5']
    titulo = f'Para ganar el grupo hicieron falta entre\n{n0(p1["minimo"])} y {n0(p1["maximo"])} puntos'
    sub = (f'Puntos del campeón, del ascendido por playoff y del 5.º en cada uno de los {res["grupos"]} grupos.\n'
           f'Mediana del campeón: {n0(p1["mediana"])}; del 5.º: {n0(p5["mediana"])}.')
    fig, area = lienzo(formato, ajustar(titulo, formato), sub, pie(z, fecha), ETIQUETA,
                       lectura='Cada fila es un grupo. La banda azul es el rango 10–90 % de la simulación del Zaragoza (grupo 2, 2026/27).')
    desplazamiento = 0.05 if formato != 'instagram' else 0.09
    ax = fig.add_axes([area[0] + desplazamiento, area[1], area[2] - desplazamiento, area[3]])
    estilo_ejes(ax, rejilla='x')
    u = umb.reset_index(drop=True)
    ys = np.arange(len(u))[::-1]
    sim = z['simulacion']
    ax.axvspan(sim['puntos_p10'], sim['puntos_p90'], color='#2f6db5', alpha=0.13, lw=0)
    ax.axvline(sim['puntos_medios'], color='#2f6db5', lw=1.6, ls=(0, (4, 3)))
    peq = formato == 'facebook'
    tam = 9 if peq else 11
    for y, (_, r) in zip(ys, u.iterrows()):
        ax.plot([r.puntos_5, r.puntos_1], [y, y], color=c['linea'], lw=3, zorder=1, solid_capstyle='round')
        ax.scatter(r.puntos_5, y, s=70, facecolor=c['panel'], edgecolor=c['tinta_suave'], lw=2, zorder=3)
        ax.scatter(r.puntos_1, y, s=90, color=c['principal'], zorder=4)
        ax.text(r.puntos_1 + 0.7, y, n0(r.puntos_1), va='center', fontsize=tam, color=c['principal'], fontweight=700)
        ax.text(r.puntos_5 - 0.7, y, n0(r.puntos_5), va='center', ha='right', fontsize=tam, color=c['tinta_suave'])
        for _, a in ASC[(ASC.temporada == r.temporada) & (ASC.grupo == r.grupo) & (ASC.via == 'playoff')].iterrows():
            ax.scatter(a.puntos, y, marker='D', s=60, color=c['acento'], zorder=5)
    ax.set_yticks(ys)
    ax.set_yticklabels([f'{t} · G{g}' for t, g in zip(u.temporada, u.grupo)], fontsize=tam)
    ax.set_xlim(52, 90)
    ax.set_ylim(-0.7, len(u) - 0.3)
    ax.set_xlabel('Puntos al final de las 38 jornadas')
    ax.scatter([], [], s=90, color=c['principal'], label='Campeón (1.º)')
    ax.scatter([], [], marker='D', s=60, color=c['acento'], label='Ascendido por playoff')
    ax.scatter([], [], s=70, facecolor=c['panel'], edgecolor=c['tinta_suave'], lw=2, label='5.º')
    ax.plot([], [], color='#2f6db5', lw=1.6, ls=(0, (4, 3)), label=f'Zaragoza, simulación: {n1(sim["puntos_medios"])}')
    ax.legend(loc='lower right', frameon=False, fontsize=tam, ncol=1 if not peq else 2)
    guardar(fig, GRAFICOS, nombre)


def escalera(formato, umb, res, z, fecha, nombre):
    c = preparar()
    p1, p5 = res['puntos_1'], res['puntos_5']
    sim = z['simulacion']
    gan = z['ganaria_historicamente']
    titulo = f'Con {n1(sim["puntos_medios"])} puntos habría ganado\n{gan["con_los_puntos_medios_simulados"]} de {gan["grupos"]} grupos'
    sub = ('Grupos en los que el campeón (verde) o el 5.º (gris) tuvo como máximo esos puntos.\n'
           'La línea azul marca la media de la simulación del Zaragoza.')
    fig, area = lienzo(formato, ajustar(titulo, formato), sub, pie(z, fecha), ETIQUETA,
                       lectura='Lectura: con X puntos se habría ganado el grupo en tantos de los 10 como indica la línea verde.')
    ax = fig.add_axes(area)
    estilo_ejes(ax, rejilla='y')
    xs = np.arange(54, 89)
    for serie, color, nom in ((umb.puntos_1, c['principal'], 'Campeón'), (umb.puntos_5, c['tinta_suave'], '5.º')):
        ys = [(serie <= x).sum() for x in xs]
        ax.step(xs, ys, where='post', color=color, lw=3, label=nom)
    ax.axvline(sim['puntos_medios'], color='#2f6db5', lw=1.8, ls=(0, (4, 3)))
    ax.axvspan(sim['puntos_p10'], sim['puntos_p90'], color='#2f6db5', alpha=0.12, lw=0)
    ax.set_xlim(54, 88)
    ax.set_ylim(0, res['grupos'] + 0.4)
    ax.set_yticks(range(0, res['grupos'] + 1, 2))
    ax.set_xlabel('Puntos')
    ax.set_ylabel('Grupos cuyo campeón / 5.º tuvo esos puntos o menos')
    ax.legend(loc='upper left', frameon=False, fontsize=11)
    guardar(fig, GRAFICOS, nombre)


def lideres(formato, lid, res, z, fecha, nombre):
    c = preparar()
    a = lid[lid.jornada == z['tras_jornada']].iloc[0]
    titulo = (f'Tras la jornada {z["tras_jornada"]}, {n0(a.lideres_campeones)} de {n0(a.grupos_validos)} líderes\n'
              f'acabaron campeones')
    sub = ('Líder y equipos de los cinco primeros puestos en tres momentos del curso, frente a su final.\n'
           'Muestra corta: 10 grupos (solo cuentan las jornadas con la clasificación completa).')
    fig, area = lienzo(formato, ajustar(titulo, formato), sub, pie(z, fecha), ETIQUETA,
                       lectura='Verde: líderes que acabaron primeros. Gris: equipos de los cinco primeros que acabaron entre los cinco primeros.')
    ax = fig.add_axes(area)
    estilo_ejes(ax, rejilla='y')
    x = np.arange(len(lid))
    v1 = lid.lideres_campeones / lid.grupos_validos * 100
    v2 = lid.top5_acaban_top5 / lid.top5_total * 100
    ax.bar(x - 0.2, v1, 0.38, color=c['principal'], label='Líder → campeón')
    ax.bar(x + 0.2, v2, 0.38, color=c['apagado'], label='Top 5 → top 5')
    for xi, (a1, b1, t1, t2, g) in enumerate(zip(v1, v2, lid.lideres_campeones, lid.top5_acaban_top5, lid.grupos_validos)):
        ax.text(xi - 0.2, a1 + 1.5, f'{n0(t1)}/{n0(g)}', ha='center', fontsize=12, color=c['principal'], fontweight=700)
        ax.text(xi + 0.2, b1 + 1.5, f'{n0(t2)}/{n0(g * 5)}', ha='center', fontsize=12, color=c['tinta_suave'])
    ax.set_xticks(x)
    ax.set_xticklabels([f'Tras la J{j}' for j in lid.jornada], fontsize=13)
    ax.set_ylim(0, 112)
    ax.set_yticks(range(0, 101, 20))
    ax.set_yticklabels([f'{v} %' for v in range(0, 101, 20)])
    ax.legend(loc='upper left', frameon=False, fontsize=11, ncol=2)
    guardar(fig, GRAFICOS, nombre)


def ritmo(formato, z, res, fecha, nombre):
    c = preparar()
    titulo = f'Igualar al campeón mediano pide\n{numero(z["umbrales"][0]["puntos_por_partido_restante"], 2)} puntos por partido hasta el final'
    sub = (f'Real Zaragoza tras la J{z["tras_jornada"]}: {n0(z["puntos"])} puntos en {n0(z["pj"])} partidos '
           f'({numero(z["puntos_por_partido"], 2)} por partido), quedan {n0(z["partidos_restantes"])}.\n'
           f'Puntos por partido que necesitaría en lo que queda para igualar cada referencia histórica.')
    fig, area = lienzo(formato, ajustar(titulo, formato), sub, pie(z, fecha), ETIQUETA,
                       lectura='La línea marca su ritmo actual. Un listón por debajo de esa línea se alcanza aunque baje el ritmo.')
    desplazamiento = 0.14 if formato != 'instagram' else 0.22
    ax = fig.add_axes([area[0] + desplazamiento, area[1], area[2] - desplazamiento, area[3]])
    estilo_ejes(ax, rejilla='x')
    u = z['umbrales'][::-1]
    ys = np.arange(len(u))
    vals = [r['puntos_por_partido_restante'] for r in u]
    ax.barh(ys, vals, color=[c['principal'] if 'campe' in r['umbral'] else c['apagado'] for r in u], height=0.6)
    for y, r in zip(ys, u):
        ax.text(r['puntos_por_partido_restante'] + 0.03, y, f'{numero(r["puntos_por_partido_restante"], 2)}  ({n0(r["puntos"])} pts, faltan {n0(r["faltan"])})',
                va='center', fontsize=11, color=c['tinta'], zorder=6, bbox=dict(facecolor=c['papel'], edgecolor='none', pad=2))
    ax.axvline(z['puntos_por_partido'], color='#2f6db5', lw=1.8, ls=(0, (4, 3)))
    ax.text(z['puntos_por_partido'] - 0.03, len(u) - 0.45, f'Ritmo actual {numero(z["puntos_por_partido"], 2)}', ha='right',
            fontsize=11, color='#2f6db5')
    ax.set_yticks(ys)
    ax.set_yticklabels([textwrap.fill(r['umbral'].capitalize(), 20 if formato != 'instagram' else 14) for r in u], fontsize=12)
    ax.xaxis.set_major_formatter(FuncFormatter(lambda v, _: numero(v, 1)))
    ax.set_xlim(0, max(vals + [z['puntos_por_partido']]) * 1.75)
    ax.set_xlabel('Puntos por partido en los partidos que quedan')
    guardar(fig, GRAFICOS, nombre)


def carrusel(umb, res, lid, z, fecha):
    p1, p5 = res['puntos_1'], res['puntos_5']
    sim = z['simulacion']
    fig = portada('¿Cuántos puntos cuesta\nsubir desde\nPrimera Federación?',
                  entradilla=f'Cinco temporadas, {res["grupos"]} grupos y una pregunta para el Zaragoza.',
                  cifra=f'{n0(p1["minimo"])}–{n0(p1["maximo"])}', cifra_texto='puntos del campeón de grupo',
                  etiqueta=ETIQUETA, antetitulo='Investigación de diciembre')
    guardar(fig, GRAFICOS, '01_portada_instagram')
    umbrales('instagram', umb, res, z, fecha, '02_umbrales_instagram')
    escalera('instagram', umb, res, z, fecha, '03_escalera_instagram')
    lideres('instagram', lid, res, z, fecha, '04_lideres_instagram')
    ritmo('instagram', z, res, fecha, '05_ritmo_instagram')
    puntos = [
        f'Son {res["grupos"]} grupos: una muestra corta. Los rangos son lo observado, no un límite.',
        'Los puntos del campeón dependen también de lo que haga el segundo.',
        'La simulación del Zaragoza usa sus resultados de este curso; no es una promesa.',
        'Los datos son de Wikipedia y aún no se han contrastado con la clasificación oficial de la RFEF.']
    fig = cierre('Lo que no dice\neste estudio', [textwrap.fill(p, 44) for p in puntos])
    guardar(fig, GRAFICOS, '06_cierre_instagram')


def crear_todo():
    GRAFICOS.mkdir(exist_ok=True)
    plt.rcParams['text.hinting'] = 'none'
    umb, res, lid, z, fecha = cargar()
    for f, suf in (('web', 'web'), ('linkedin', 'linkedin')):
        umbrales(f, umb, res, z, fecha, f'01_umbrales_{suf}')
        escalera(f, umb, res, z, fecha, f'02_escalera_{suf}')
        lideres(f, lid, res, z, fecha, f'03_lideres_{suf}')
        ritmo(f, z, res, fecha, f'04_ritmo_{suf}')
    escalera('facebook', umb, res, z, fecha, '02_escalera_facebook')
    umbrales('facebook', umb, res, z, fecha, '01_umbrales_facebook')
    carrusel(umb, res, lid, z, fecha)
    escalera('facebook', umb, res, z, fecha, 'compartir')


if __name__ == '__main__':
    crear_todo()
