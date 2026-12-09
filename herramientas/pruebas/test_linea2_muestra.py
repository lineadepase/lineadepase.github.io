import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'herramientas'))

from linea2_muestra import load_sample, observed_sample, historical_second_division, SEGUNDA_ZARAGOZA


class ObservedSampleTests(unittest.TestCase):
    def test_historial_segunda_separa_marcadores_de_metricas_avanzadas_y_tiene_descargas(self):
        self.assertEqual(len(SEGUNDA_ZARAGOZA), 12)
        self.assertTrue(all(row['pj'] == row['g'] + row['e'] + row['p'] == 42 for row in SEGUNDA_ZARAGOZA))
        self.assertEqual(sum(row['pj'] for row in SEGUNDA_ZARAGOZA), 504)
        html = historical_second_division()
        for expected in ('Doce temporadas', '504 partidos', 'xG ni datos de rendimiento individual', 'openfootball.github.io', 'repositorio CC0', 'real-zaragoza-segunda-2013-2025.csv'):
            self.assertIn(expected, html)
        self.assertIn('href="datos/real-zaragoza-segunda-2013-2025.csv"', html)
        self.assertIn('href="datos/real-zaragoza-segunda-2013-2025.json"', html)

    def test_solo_incluye_partidos_completos_con_valores_y_fuentes_contrastables(self):
        data = load_sample(ROOT)
        self.assertEqual(len(data['partidos']), 6)
        self.assertEqual(data['resultados_liga'], 15)
        self.assertTrue(all(match['url'].startswith('https://') for match in data['partidos']))
        self.assertTrue(all(match['tiros'] >= match['a_puerta'] >= 0 for match in data['partidos']))
        self.assertTrue(all(0 <= match['posesion'] <= 100 for match in data['partidos']))

    def test_modulo_publica_alcance_muestra_fuentes_y_exportacion_local(self):
        html = observed_sample(ROOT)
        for expected in ('datalab-muestra-zaragoza', 'datalab-muestra-metrica', '6 de 15 resultados',
                         'datalab-muestra-csv', 'datalab-muestra-json', 'besoccer.com', 'realzaragoza.com',
                         'no especifican autorización para republicar sus ficheros'):
            self.assertIn(expected, html)


if __name__ == '__main__':
    unittest.main()
