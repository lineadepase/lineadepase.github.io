"""Casos de solución conocida; no dependen de descargar nada."""
from pathlib import Path
import sys
import unittest

import numpy as np
import pandas as pd

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'codigo'))
import analisis as an  # noqa: E402
import datos as dt  # noqa: E402

TABLA = """{{#invoke:Football table|main|estilo=WDL
|nombre_AAA=[[Club A|C. A.]]
|nombre_BBB='''[[Club B]]'''
|nombre_CCC=[[Club C (2012)|Club C]]
|ganados_AAA=20 |empates_AAA=10 |perdidos_AAA=8 |gf_AAA=50 |gc_AAA=30
|ganados_BBB=18 |empates_BBB=12 |perdidos_BBB=8 |gf_BBB=40 |gc_BBB=35
|ganados_CCC=15 |empates_CCC=8 |perdidos_CCC=15 |gf_CCC=30 |gc_CCC=40 |ajustar_puntos_CCC=-3
|orden_equipo= AAA, BBB, CCC
|estado_AAA=A,C
|estado_BBB=A
"""

EVOLUCION = """==== Evolución de la clasificación ====
{| class="wikitable"
|- style="font-size: 85%;"
|[[Club A|C. A.]]
|bgcolor=#a6f1a6|'''1'''||2*||bgcolor=#D8FEFF|1#
|- style="font-size: 85%;"
|{{nowrap|[[Club B]]}}
|2||1||2
|- style="font-size: 85%;"
|[[Club Otro|Otro]]
|3||3||3
|}
"""


class LecturaTests(unittest.TestCase):
    def test_nombres_y_puntos(self):
        nombres, filas, orden = dt.leer_tabla(TABLA)
        self.assertEqual(nombres, {'AAA': 'C. A.', 'BBB': 'Club B', 'CCC': 'Club C'})
        self.assertEqual(orden, ['AAA', 'BBB', 'CCC'])
        self.assertEqual(filas['CCC']['ajuste'], -3)
        self.assertEqual(filas['AAA']['estado'], 'A,C')
        self.assertEqual(filas['AAA']['enlace'], 'club a')

    def test_valor_celda_con_marcas(self):
        for crudo, esperado in (("bgcolor=#a6f1a6|'''1'''", 1), ('5*', 5), ('bgcolor=#d7f0ff|2#', 2), ('||11', 11), ('', None)):
            self.assertEqual(dt.valor_celda(crudo), esperado)

    def test_evolucion_por_enlace(self):
        tablas = [dt.leer_tabla(TABLA)]
        evo = dt.leer_evolucion(EVOLUCION, tablas)
        self.assertEqual(evo[0]['club a'], [1, 2, 1])
        self.assertEqual(evo[0]['club b'], [2, 1, 2])

    def test_serie_por_puesto_final(self):
        pos = {'otro enlace': [3, 3, 2], 'club b': [1, 1, 1]}
        self.assertEqual(dt.serie_por_puesto_final(pos, {'club b'}, 2), [3, 3, 2])
        self.assertIsNone(dt.serie_por_puesto_final(pos, {'club b'}, 5))
        pos['dos'] = [5, 4, 2]   # dos candidatas: no se adivina
        self.assertIsNone(dt.serie_por_puesto_final(pos, {'club b'}, 2))


def finales_juguete():
    filas = []
    for t, g, p1, p5 in (('2021/22', 1, 80, 60), ('2021/22', 2, 70, 58), ('2022/23', 1, 74, 62)):
        for puesto in range(1, 21):
            puntos = {1: p1, 5: p5}.get(puesto, 50 - puesto)
            filas.append({'temporada': t, 'grupo': g, 'puesto': puesto, 'equipo': f'{t}-{g}-{puesto}', 'codigo': f'E{puesto}',
                          'pj': 38, 'g': 0, 'e': 0, 'p': 0, 'gf': 0, 'gc': 0, 'ajuste': 0, 'puntos': puntos,
                          'ascendio': puesto in (1, 2), 'campeon': puesto == 1})
    return pd.DataFrame(filas)


class AnalisisTests(unittest.TestCase):
    def test_umbrales(self):
        u = an.umbrales(finales_juguete())
        self.assertEqual(list(u.puntos_1), [80, 70, 74])
        self.assertEqual(list(u.puntos_5), [60, 58, 62])
        self.assertEqual(list(u.ascendidos_por_playoff), [1, 1, 1])
        self.assertAlmostEqual(u.ppp_1[0], 80 / 38, places=3)

    def test_ascendidos(self):
        a = an.ascendidos(finales_juguete())
        self.assertEqual(len(a), 6)
        self.assertEqual(int((a.via == 'campeón').sum()), 3)

    def test_resumen_y_remuestreo_reproducible(self):
        f = finales_juguete()
        u, a = an.umbrales(f), an.ascendidos(f)
        r1, r2 = an.resumen(u, a), an.resumen(u, a)
        self.assertEqual(an.json.dumps(r1), an.json.dumps(r2))
        self.assertEqual(r1['puntos_1']['mediana'], 74)
        self.assertEqual(r1['puntos_1']['minimo'], 70)
        lo, hi = r1['puntos_1']['ic90_media']
        self.assertTrue(lo <= r1['puntos_1']['media'] <= hi)
        self.assertEqual(r1['campeones_por_encima_de']['74'], 2)

    def test_remuestreo_de_constantes(self):
        rng = np.random.default_rng(1)
        self.assertEqual(an.remuestreo([7, 7, 7, 7], np.mean, rng), [7.0, 7.0])

    def test_lideres(self):
        f = finales_juguete()
        filas = []
        for (t, g), x in f.groupby(['temporada', 'grupo']):
            for _, r in x.iterrows():
                for j in an.JORNADAS_LIDERES:
                    # el líder en todas las jornadas es el equipo con código E2 (acaba segundo)
                    pos = {2: 1, 1: 2}.get(r.puesto, r.puesto)
                    filas.append({'temporada': t, 'grupo': g, 'codigo': r.codigo, 'equipo': r.equipo, 'jornada': j, 'posicion': pos})
        lid, det = an.lideres(f, pd.DataFrame(filas))
        self.assertEqual(list(lid.lideres_campeones), [0, 0, 0])
        self.assertEqual(list(lid.lideres_top2), [3, 3, 3])
        self.assertEqual(list(lid.top5_acaban_top5), [15, 15, 15])
        self.assertEqual(len(det), 9)

    def test_jornada_incoherente_se_descarta(self):
        f = finales_juguete()
        filas = [{'temporada': r.temporada, 'grupo': r.grupo, 'codigo': r.codigo, 'equipo': r.equipo, 'jornada': j,
                  'posicion': 1 if r.puesto in (1, 2) else r.puesto}   # dos equipos primeros: no es una clasificación
                 for _, r in f.iterrows() for j in an.JORNADAS_LIDERES]
        lid, _ = an.lideres(f, pd.DataFrame(filas))
        self.assertEqual(list(lid.grupos_validos), [0, 0, 0])


class DatosPublicadosTests(unittest.TestCase):
    """Comprobaciones sobre los archivos de salida ya generados."""

    @classmethod
    def setUpClass(cls):
        cls.f = pd.read_csv(an.SALIDA / 'clasificaciones_finales.csv')

    def test_diez_grupos_de_veinte_con_38_partidos(self):
        self.assertEqual(self.f.groupby(['temporada', 'grupo']).ngroups, 10)
        self.assertTrue((self.f.groupby(['temporada', 'grupo']).size() == 20).all())
        self.assertTrue((self.f.pj == 38).all())

    def test_puntos_recalculados(self):
        self.assertTrue(((3 * self.f.g + self.f.e + self.f.ajuste) == self.f.puntos).all())

    def test_cuatro_ascensos_por_temporada(self):
        self.assertTrue((self.f.groupby('temporada').ascendio.sum() == 4).all())
        self.assertTrue((self.f.groupby('temporada').campeon.sum() == 2).all())

    def test_ritmo_del_zaragoza_cuadra(self):
        z = an.json.loads((an.SALIDA / 'zaragoza_ritmo.json').read_text(encoding='utf-8'))
        self.assertEqual(z['pj'] + z['partidos_restantes'], 38)
        for u in z['umbrales']:
            self.assertAlmostEqual(u['faltan'], max(0, u['puntos'] - z['puntos']))
            self.assertAlmostEqual(u['puntos_por_partido_restante'], u['faltan'] / z['partidos_restantes'], places=3)


if __name__ == '__main__':
    unittest.main()
