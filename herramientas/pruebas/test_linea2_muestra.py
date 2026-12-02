import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'herramientas'))

from linea2_muestra import load_sample, observed_sample


class ObservedSampleTests(unittest.TestCase):
    def test_solo_incluye_partidos_completos_con_valores_y_fuentes_contrastables(self):
        data = load_sample(ROOT)
        self.assertEqual(len(data['partidos']), 6)
        self.assertEqual(data['resultados_liga'], 14)
        self.assertTrue(all(match['url'].startswith('https://') for match in data['partidos']))
        self.assertTrue(all(match['tiros'] >= match['a_puerta'] >= 0 for match in data['partidos']))
        self.assertTrue(all(0 <= match['posesion'] <= 100 for match in data['partidos']))

    def test_modulo_publica_alcance_muestra_fuentes_y_exportacion_local(self):
        html = observed_sample(ROOT)
        for expected in ('datalab-muestra-zaragoza', 'datalab-muestra-metrica', '6 de 14 resultados',
                         'datalab-muestra-csv', 'datalab-muestra-json', 'besoccer.com', 'realzaragoza.com',
                         'no especifican autorización para republicar sus ficheros'):
            self.assertIn(expected, html)


if __name__ == '__main__':
    unittest.main()
