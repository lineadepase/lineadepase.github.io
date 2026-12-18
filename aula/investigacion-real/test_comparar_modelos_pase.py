import unittest
import numpy as np
from comparar_modelos_pase import predecir_exportado, diferencia_brier, metricas


class PruebasModelos(unittest.TestCase):
    def test_arbol(self):
        motor = {"base": 0, "arboles": [[[0, 5, 1, 2], [-1], [1]]], "pendiente": 1, "intercepto": 0}
        p = predecir_exportado(np.array([[0], [10]]), motor)
        self.assertTrue(p[0] < .5 < p[1])

    def test_comparacion_pareada(self):
        r = diferencia_brier(np.array([1, 0]), np.array([1., 0.]), np.array([0., 1.]), np.array([1, 2]))
        self.assertEqual(r, [-1., -1., -1.])

    def test_metricas(self):
        m = metricas(np.array([0, 1]), np.array([.1, .9]))
        self.assertAlmostEqual(m["brier"], .01)
        self.assertEqual(m["auc"], 1)


if __name__ == "__main__":
    unittest.main()
