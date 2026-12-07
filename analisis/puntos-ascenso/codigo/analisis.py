"""Cuánto cuesta subir desde Primera Federación: umbrales de puntos, ritmo y líderes a mitad de curso.

Entradas (datos/salida/): clasificaciones_finales.csv y evolucion_posiciones.csv, que escribe datos.py.
Para el Zaragoza usa los archivos ya publicados de la simulación del grupo 2 (se leen, no se recalculan).
Cada cifra del estudio sale de los archivos que escribe este módulo.
"""
import json
from pathlib import Path

import numpy as np
import pandas as pd

ESTUDIO = Path(__file__).resolve().parents[1]
RAIZ = ESTUDIO.parents[1]
SALIDA = ESTUDIO / 'datos' / 'salida'
SIMULACION = RAIZ / 'analisis' / 'grupo2-simulacion'
SEGUIMIENTO = RAIZ / 'analisis' / 'real-zaragoza' / 'datos' / 'salida'
REMUESTRAS = 10_000
SEMILLA = 20261207
JORNADAS_LIDERES = (14, 19, 28)
PARTIDOS = 38


def umbrales(finales):
    """Puntos del 1.º, 2.º... 6.º de cada grupo y del peor ascendido por playoff."""
    filas = []
    for (temporada, grupo), g in finales.groupby(['temporada', 'grupo']):
        g = g.sort_values('puesto')
        fila = {'temporada': temporada, 'grupo': grupo}
        for p in range(1, 7):
            fila[f'puntos_{p}'] = int(g.loc[g.puesto == p, 'puntos'].iloc[0])
        fila['campeon'] = g.loc[g.puesto == 1, 'equipo'].iloc[0]
        fila['quinto'] = g.loc[g.puesto == 5, 'equipo'].iloc[0]
        fila['ascendidos_por_playoff'] = int((g.ascendio & ~g.campeon).sum())
        fila['ppp_1'] = round(fila['puntos_1'] / PARTIDOS, 3)
        fila['ppp_5'] = round(fila['puntos_5'] / PARTIDOS, 3)
        fila['ajuste_en_el_top5'] = int(g[g.puesto <= 5].ajuste.abs().sum())
        filas.append(fila)
    return pd.DataFrame(filas)


def ascendidos(finales):
    """Los 20 ascensos de las cinco temporadas: 10 campeones y 10 equipos por playoff."""
    a = finales[finales.ascendio].copy()
    a['via'] = np.where(a.campeon, 'campeón', 'playoff')
    return a[['temporada', 'grupo', 'puesto', 'equipo', 'puntos', 'via']].sort_values(['temporada', 'grupo', 'puesto'])


def remuestreo(valores, estadistico, rng):
    v = np.asarray(valores)
    muestras = rng.choice(v, size=(REMUESTRAS, len(v)), replace=True)
    est = np.apply_along_axis(estadistico, 1, muestras)
    return [float(np.percentile(est, 5)), float(np.percentile(est, 95))]


def resumen_serie(valores, rng):
    v = np.asarray(valores, dtype=float)
    return {'n': int(len(v)), 'minimo': float(v.min()), 'maximo': float(v.max()), 'media': round(float(v.mean()), 2),
            'mediana': float(np.median(v)), 'desviacion': round(float(v.std(ddof=1)), 2),
            'ic90_media': [round(x, 1) for x in remuestreo(v, np.mean, rng)],
            'ic90_mediana': [round(x, 1) for x in remuestreo(v, np.median, rng)],
            'ordenados': sorted(int(x) for x in v)}


def resumen(umb, asc):
    rng = np.random.default_rng(SEMILLA)
    r = {'grupos': int(len(umb)), 'remuestras': REMUESTRAS, 'semilla': SEMILLA}
    for p in (1, 2, 5, 6):
        r[f'puntos_{p}'] = resumen_serie(umb[f'puntos_{p}'], rng)
    pl = asc[asc.via == 'playoff']
    r['ascendidos_playoff'] = {**resumen_serie(pl.puntos, rng),
                               'por_puesto': {int(k): int(v) for k, v in pl.puesto.value_counts().sort_index().items()}}
    r['campeones_por_encima_de'] = {str(x): int((umb.puntos_1 >= x).sum()) for x in range(60, 90, 2)}
    r['quintos_por_encima_de'] = {str(x): int((umb.puntos_5 >= x).sum()) for x in range(50, 70, 2)}
    # Sensibilidad: sin la primera temporada y solo las tres últimas
    for nombre, filtro in (('sin_2021_22', umb.temporada != '2021/22'),
                           ('ultimas_3', umb.temporada.isin(['2023/24', '2024/25', '2025/26']))):
        sub = umb[filtro]
        r.setdefault('sensibilidad', {})[nombre] = {
            'grupos': int(len(sub)), 'mediana_1': float(sub.puntos_1.median()), 'media_1': round(float(sub.puntos_1.mean()), 2),
            'mediana_5': float(sub.puntos_5.median()), 'media_5': round(float(sub.puntos_5.mean()), 2)}
    return r


def lideres(finales, evol):
    """Quién acabó donde estaba en una jornada de mitad de curso."""
    f = finales[['temporada', 'grupo', 'codigo', 'equipo', 'puesto']].rename(columns={'puesto': 'puesto_final'})
    e = evol.merge(f, on=['temporada', 'grupo', 'codigo', 'equipo'])
    filas, detalle = [], []
    for j in JORNADAS_LIDERES:
        ej = e[e.jornada == j]
        valido = ej.groupby(['temporada', 'grupo']).posicion.apply(lambda x: sorted(x) == list(range(1, 21)))
        grupos_validos = set(valido[valido].index)
        ej = ej[[(t, g) in grupos_validos for t, g in zip(ej.temporada, ej.grupo)]]
        lid = ej[ej.posicion == 1]
        top5 = ej[ej.posicion <= 5]
        filas.append({'jornada': j, 'grupos_validos': len(grupos_validos), 'lideres_campeones': int((lid.puesto_final == 1).sum()),
                      'lideres_top2': int((lid.puesto_final <= 2).sum()), 'lideres_top5': int((lid.puesto_final <= 5).sum()),
                      'top5_acaban_top5': int((top5.puesto_final <= 5).sum()), 'top5_total': int(len(top5)),
                      'campeones_que_eran_lideres': int(((ej.puesto_final == 1) & (ej.posicion == 1)).sum()),
                      'campeones_que_eran_top5': int(((ej.puesto_final == 1) & (ej.posicion <= 5)).sum()),
                      'campeones_posicion_maxima': int(ej[ej.puesto_final == 1].posicion.max()) if len(ej) else 0})
        d = lid[['temporada', 'grupo', 'equipo', 'puesto_final']].copy()
        d.insert(2, 'jornada', j)
        detalle.append(d)
    return pd.DataFrame(filas), pd.concat(detalle)


def zaragoza(res, umb):
    """Lo que piden los umbrales históricos al Zaragoza, con los datos publicados de la simulación."""
    validacion = json.loads((SIMULACION / 'documentacion' / 'validacion.json').read_text(encoding='utf-8'))
    tras = int(validacion['tras_jornada'])
    clas = pd.read_csv(SEGUIMIENTO / 'clasificacion.csv', encoding='utf-8-sig')
    clas = clas[clas.tras_jornada == tras]
    z = clas[clas.equipo == 'Real Zaragoza'].iloc[0]
    prob = pd.read_csv(SIMULACION / 'datos' / 'salida' / 'probabilidades.csv')
    pz = prob[prob.equipo == 'Real Zaragoza'].iloc[0]
    pj, pts = int(z.pj), int(z.puntos)
    quedan = PARTIDOS - pj
    out = {'tras_jornada': tras, 'puesto': int(z.posicion), 'pj': pj, 'puntos': pts,
           'puntos_por_partido': round(pts / pj, 3), 'partidos_restantes': quedan,
           'segundo': {'equipo': clas.iloc[1].equipo, 'puntos': int(clas.iloc[1].puntos)},
           'quinto': {'equipo': clas.iloc[4].equipo, 'puntos': int(clas.iloc[4].puntos)},
           'simulacion': {'ascenso_directo': float(pz.ascenso_directo), 'ascenso_o_playoff': float(pz.ascenso_o_playoff),
                          'puntos_medios': float(pz.puntos_medios), 'puntos_p10': float(pz.puntos_p10),
                          'puntos_p90': float(pz.puntos_p90), 'simulaciones': int(validacion['simulaciones'])},
           'ritmo_proyectado_actual': round(pts / pj * PARTIDOS, 1), 'umbrales': []}
    cuando = {'mediana de los campeones': res['puntos_1']['mediana'], 'campeón más alto': res['puntos_1']['maximo'],
              'campeón más bajo': res['puntos_1']['minimo'], 'mediana del 5.º': res['puntos_5']['mediana'],
              'mediana de los ascendidos por playoff': res['ascendidos_playoff']['mediana'],
              'ascendido por playoff más bajo': res['ascendidos_playoff']['minimo']}
    for nombre, valor in cuando.items():
        faltan = max(0.0, valor - pts)
        out['umbrales'].append({'umbral': nombre, 'puntos': valor, 'faltan': faltan,
                                'puntos_por_partido_restante': round(faltan / quedan, 3),
                                'victorias_equivalentes': round(faltan / 3, 1)})
    out['ganaria_historicamente'] = {
        'con_los_puntos_medios_simulados': int((umb.puntos_1 <= out['simulacion']['puntos_medios']).sum()),
        'con_p10': int((umb.puntos_1 <= out['simulacion']['puntos_p10']).sum()),
        'con_p90': int((umb.puntos_1 <= out['simulacion']['puntos_p90']).sum()),
        'grupos': int(len(umb))}
    return out


def ejecutar():
    finales = pd.read_csv(SALIDA / 'clasificaciones_finales.csv')
    evol = pd.read_csv(SALIDA / 'evolucion_posiciones.csv')
    umb = umbrales(finales)
    umb.to_csv(SALIDA / 'umbrales_por_grupo.csv', index=False)
    asc = ascendidos(finales)
    asc.to_csv(SALIDA / 'ascendidos.csv', index=False)
    res = resumen(umb, asc)
    (SALIDA / 'resumen_umbrales.json').write_text(json.dumps(res, ensure_ascii=False, indent=2), encoding='utf-8')
    lid, det = lideres(finales, evol)
    lid.to_csv(SALIDA / 'lideres_a_mitad.csv', index=False)
    det.to_csv(SALIDA / 'lideres_detalle.csv', index=False)
    z = zaragoza(res, umb)
    (SALIDA / 'zaragoza_ritmo.json').write_text(json.dumps(z, ensure_ascii=False, indent=2), encoding='utf-8')
    return umb, res, lid, z


if __name__ == '__main__':
    ejecutar()
