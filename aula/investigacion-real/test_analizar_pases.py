import sys
import unittest
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
import analizar_pases as estudio


class PruebasEstudioPases(unittest.TestCase):
    def test_etiquetas_de_exito_y_fallo_se_leen_del_diccionario(self):
        self.assertEqual(estudio.etiqueta_pase([{"id": 1801}]), 1)
        self.assertEqual(estudio.etiqueta_pase([{"id": 1802}]), 0)
        self.assertIsNone(estudio.etiqueta_pase([]))
        self.assertIsNone(estudio.etiqueta_pase([{"id": 1801}, {"id": 1802}]))

    def test_variables_usan_el_inicio_y_no_la_llegada(self):
        self.assertEqual(estudio.variables_desde_origen(30, 40), [30, 40, 9, 16, 12])

    def test_corte_cronologico_mantiene_juntos_los_partidos_del_mismo_dia(self):
        partidos = [
            {"wyId": 1, "dateutc": "2020-01-01 10:00:00"},
            {"wyId": 2, "dateutc": "2020-01-02 10:00:00"},
            {"wyId": 3, "dateutc": "2020-01-03 10:00:00"},
            {"wyId": 4, "dateutc": "2020-01-04 10:00:00"},
            {"wyId": 5, "dateutc": "2020-01-05 10:00:00"},
            {"wyId": 6, "dateutc": "2020-01-05 20:00:00"},
        ]
        division = estudio.separar_por_fecha(partidos, 0.8)
        self.assertEqual(division["ajuste"], {1, 2, 3, 4})
        self.assertEqual(division["examen"], {5, 6})
        self.assertTrue(division["ajuste"].isdisjoint(division["examen"]))

    def test_brier_y_log_loss_evalúan_probabilidades(self):
        objetivo = np.array([0, 0, 1, 1])
        modelo = np.array([0.1, 0.3, 0.7, 0.9])
        referencia = np.full(4, 0.5)
        self.assertLess(estudio.metricas(objetivo, modelo)["brier"], estudio.metricas(objetivo, referencia)["brier"])
        self.assertLess(estudio.metricas(objetivo, modelo)["logLoss"], estudio.metricas(objetivo, referencia)["logLoss"])

    def test_bootstrap_por_partido_es_reproducible_y_pareado(self):
        partidos = np.array([1, 1, 2, 2, 3, 3, 4, 4])
        objetivo = np.array([0, 1, 0, 1, 0, 1, 0, 1])
        modelo = np.array([0.1, 0.9] * 4)
        referencia = np.full(8, 0.5)
        primero = estudio.bootstrap_por_partido(partidos, objetivo, modelo, referencia)
        segundo = estudio.bootstrap_por_partido(partidos, objetivo, modelo, referencia)
        self.assertEqual(primero, segundo)
        self.assertEqual(primero["partidos"], 4)
        self.assertLess(primero["diferenciaMediaBrierModeloMenosReferencia"], 0)


if __name__ == "__main__":
    unittest.main()
