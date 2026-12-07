"""Descarga y lectura de las clasificaciones finales de Primera RFEF / Primera Federación.

Fuente: Wikipedia en español (CC BY-SA 4.0), una página por temporada con las tablas de los dos
grupos y la posición de cada equipo en cada jornada. La descarga guarda el texto en una carpeta
local (no se sube al repositorio) y un manifiesto con la revisión y el SHA-256 de cada página.
Los resultados se contrastan con la clasificación oficial de la RFEF antes de publicar.
"""
import hashlib
import json
import re
import time
import urllib.parse
import urllib.request
from datetime import date
from pathlib import Path

TEMPORADAS = {
    '2021/22': 'Primera División RFEF 2021-22',
    '2022/23': 'Primera Federación 2022-23',
    '2023/24': 'Primera Federación 2023-24',
    '2024/25': 'Primera Federación 2024-25',
    '2025/26': 'Primera Federación 2025-26',
}
API = 'https://es.wikipedia.org/w/api.php'
AGENTE = 'LineaDePaseEstudio/1.0 (https://lineadepase.com)'


def nombre_archivo(temporada):
    return temporada.replace('/', '-') + '.json'


def descargar(cache, esperas=(5, 30, 60, 120, 180)):
    """Descarga las páginas que falten en `cache`; reintenta si Wikipedia limita las peticiones."""
    cache = Path(cache)
    cache.mkdir(parents=True, exist_ok=True)
    for temporada, titulo in TEMPORADAS.items():
        destino = cache / nombre_archivo(temporada)
        if destino.exists() and destino.stat().st_size > 10_000:
            continue
        url = API + '?' + urllib.parse.urlencode({'action': 'parse', 'page': titulo, 'prop': 'wikitext|revid',
                                                  'redirects': 1, 'format': 'json'})
        for espera in (0,) + tuple(esperas):
            time.sleep(espera)
            try:
                with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': AGENTE}), timeout=60) as r:
                    datos = json.loads(r.read().decode('utf-8'))
                destino.write_text(json.dumps(datos, ensure_ascii=False), encoding='utf-8')
                break
            except (OSError, ValueError):
                continue
        else:
            raise RuntimeError(f'No se pudo descargar {titulo}')
        time.sleep(20)


def leer_pagina(cache, temporada):
    d = json.loads((Path(cache) / nombre_archivo(temporada)).read_text(encoding='utf-8'))['parse']
    return d['title'], d['revid'], d['wikitext']['*']


def manifiesto(cache):
    filas = []
    for temporada in TEMPORADAS:
        ruta = Path(cache) / nombre_archivo(temporada)
        titulo, revid, texto = leer_pagina(cache, temporada)
        filas.append({'temporada': temporada, 'pagina': titulo, 'revision': revid,
                      'url': 'https://es.wikipedia.org/w/index.php?title=' + urllib.parse.quote(titulo.replace(' ', '_')) +
                             f'&oldid={revid}',
                      'sha256': hashlib.sha256(texto.encode('utf-8')).hexdigest(),
                      'fecha_consulta': date.today().isoformat(), 'licencia': 'CC BY-SA 4.0'})
    return filas


def limpiar_nombre(crudo):
    t = crudo.replace("'''", '').replace("''", '').strip()
    m = re.search(r'\[\[(?:[^\]|]*\|)?([^\]]*)\]\]', t)
    t = m.group(1) if m else t
    t = re.sub(r'\{\{[^}]*\}\}|<[^>]+>', '', t).replace('"', '').replace('&nbsp;', ' ')
    return re.sub(r'\s+', ' ', t).strip()


def bloques_tabla(texto):
    """Cada «Football table» del texto (uno por grupo) hasta su cierre."""
    bloques = []
    for m in re.finditer(r'\{\{#invoke:Football table\|main', texto):
        fin = texto.find('\n}}', m.start())
        bloques.append(texto[m.start():fin])
    return bloques


def leer_tabla(bloque):
    """Equipos de un grupo: partidos, goles, ajuste de puntos, orden final y estado (A = ascendió, C = campeón)."""
    codigos = re.findall(r'\|\s*nombre_([^=\s]+)\s*=\s*([^\n]*)', bloque)
    nombres = {c: limpiar_nombre(v) for c, v in codigos}
    enlaces = {c: enlace_de(v) for c, v in codigos}
    filas = {}
    for c in nombres:
        fila = {}
        for clave in ('ganados', 'empates', 'perdidos', 'gf', 'gc'):
            m = re.search(rf'\|\s*{clave}_{re.escape(c)}\s*=\s*(-?\d+)', bloque)
            fila[clave] = int(m.group(1)) if m else None
        m = re.search(rf'ajustar_puntos_{re.escape(c)}\s*=\s*(-?\d+)', bloque)
        fila['ajuste'] = int(m.group(1)) if m else 0
        m = re.search(rf'\|\s*estado_{re.escape(c)}\s*=\s*([A-Z,]+)', bloque)
        fila['estado'] = m.group(1) if m else ''
        filas[c] = fila
    orden = [x.strip() for x in re.search(r'orden_equipo\s*=\s*([^\n|]+)', bloque).group(1).split(',')]
    for c in filas:
        filas[c]['enlace'] = enlaces[c]
    return nombres, filas, orden


def enlace_de(crudo):
    """Destino del primer enlace [[destino|texto]] de una celda, normalizado para comparar."""
    m = re.search(r'\[\[([^\]|]+)', crudo)
    return re.sub(r'\s+', ' ', m.group(1).replace('_', ' ')).strip().lower() if m else ''


def valor_celda(trozo):
    t = trozo.strip().lstrip('|').rsplit('|', 1)[-1]
    t = re.sub(r"['*#+†]|&nbsp;", '', t).strip()   # marcas de partido aplazado u otras notas
    return int(t) if re.fullmatch(r'\d+', t) else None


def leer_evolucion(texto, enlaces_por_grupo):
    """Posición de cada equipo en cada jornada, de las tablas «Evolución de la clasificación».

    Devuelve, por grupo, {enlace del equipo: [posición en la jornada 1, 2, ...]}.
    """
    partes = re.split(r'=+\s*Evoluci[óo]n de la clasificaci[óo]n\s*=+', texto)[1:]
    resultado = []
    for parte in partes[:len(enlaces_por_grupo)]:
        parte = re.sub(r'<!--.*?-->', '', parte, flags=re.S).split('\n|}')[0]
        filas = {}
        for fila in re.split(r'\n\|-[^\n]*', parte)[1:]:
            lineas = [x for x in fila.split('\n') if x.strip()]
            if not lineas or '[[' not in lineas[0]:
                continue
            enlace = enlace_de(lineas[0])
            celdas = re.split(r'\|\||\n\|', '\n'.join(lineas[1:]))
            valores = [valor_celda(c) for c in celdas]
            valores = [v for v in valores if v is not None]
            filas[enlace] = valores
        resultado.append(filas)
    return resultado


def serie_por_puesto_final(pos, enlaces_tabla, puesto):
    """Si el enlace del equipo no coincide entre las dos tablas, se usa la única serie sin asignar
    que termina en su puesto final (se comprueba que sea única)."""
    candidatas = [v for k, v in pos.items() if k not in enlaces_tabla and v and v[-1] == puesto]
    return candidatas[0] if len(candidatas) == 1 else None


def construir(cache):
    """Tabla final y evolución por jornada de los 10 grupos."""
    finales, evolucion = [], []
    for temporada in TEMPORADAS:
        _, _, texto = leer_pagina(cache, temporada)
        tablas = [leer_tabla(b) for b in bloques_tabla(texto)]
        if len(tablas) != 2:
            raise ValueError(f'{temporada}: se esperaban 2 grupos y hay {len(tablas)}')
        evo = leer_evolucion(texto, tablas)
        for g, ((nombres, filas, orden), pos) in enumerate(zip(tablas, evo), start=1):
            for puesto, c in enumerate(orden, start=1):
                f = filas[c]
                finales.append({'temporada': temporada, 'grupo': g, 'puesto': puesto, 'equipo': nombres[c], 'codigo': c,
                                'pj': f['ganados'] + f['empates'] + f['perdidos'], 'g': f['ganados'], 'e': f['empates'],
                                'p': f['perdidos'], 'gf': f['gf'], 'gc': f['gc'], 'ajuste': f['ajuste'],
                                'puntos': 3 * f['ganados'] + f['empates'] + f['ajuste'],
                                'ascendio': 'A' in f['estado'].split(','), 'campeon': 'C' in f['estado'].split(',')})
                serie = pos.get(f['enlace'])
                if serie is None:
                    serie = serie_por_puesto_final(pos, {x['enlace'] for x in filas.values()}, puesto)
                for j, p in enumerate(serie or [], start=1):
                    evolucion.append({'temporada': temporada, 'grupo': g, 'codigo': c, 'equipo': nombres[c],
                                      'jornada': j, 'posicion': p})
    return finales, evolucion


def comprobar(finales, evolucion):
    """Comprobaciones internas de los datos leídos; devuelve un registro (no corrige nada)."""
    import pandas as pd
    f, e = pd.DataFrame(finales), pd.DataFrame(evolucion)
    reg = {'grupos': int(f.groupby(['temporada', 'grupo']).ngroups), 'incidencias': []}
    for (t, g), x in f.groupby(['temporada', 'grupo']):
        x = x.sort_values('puesto')
        if len(x) != 20 or set(x.pj) != {38}:
            reg['incidencias'].append(f'{t} grupo {g}: equipos={len(x)}, partidos={sorted(set(x.pj))}')
        if (x.puntos.diff().dropna() > 0).any():
            reg['incidencias'].append(f'{t} grupo {g}: el orden publicado no es de más a menos puntos (desempates o ajustes)')
        if x.gf.sum() != x.gc.sum():
            reg['incidencias'].append(f'{t} grupo {g}: goles a favor ({x.gf.sum()}) y en contra ({x.gc.sum()}) no coinciden')
        if x.g.sum() != x.p.sum():
            reg['incidencias'].append(f'{t} grupo {g}: victorias ({x.g.sum()}) y derrotas ({x.p.sum()}) no coinciden')
        if x.ascendio.sum() != (2 if (t, g) else 0) and x.ascendio.sum() not in (1, 2, 3):
            reg['incidencias'].append(f'{t} grupo {g}: ascendidos marcados = {x.ascendio.sum()}')
    por_temporada = f.groupby('temporada').ascendio.sum()
    for t, n in por_temporada.items():
        if n != 4:
            reg['incidencias'].append(f'{t}: ascendidos marcados en los dos grupos = {n} (se esperaban 4)')
    cuenta = e.groupby(['temporada', 'grupo', 'codigo']).jornada.count()
    reg['series_completas'] = int((cuenta == 38).sum())
    reg['series_total'] = int(len(f))
    if reg['series_completas'] != reg['series_total']:
        reg['incidencias'].append('series de evolución incompletas: ' + str(int(reg['series_total'] - reg['series_completas'])))
    u = e[e.jornada == 38].merge(f, on=['temporada', 'grupo', 'codigo'])
    reg['jornada_38_distinta_del_orden_final'] = int((u.posicion != u.puesto).sum())
    perm = e.groupby(['temporada', 'grupo', 'jornada']).posicion.apply(lambda x: sorted(x) == list(range(1, 21)))
    reg['jornadas_con_posiciones_incoherentes'] = [f'{t} grupo {g} J{j}' for (t, g, j), ok in perm.items() if not ok]
    return reg
