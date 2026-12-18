import unittest
import numpy as np
from diagnosticar_pases import predecir, parejas, resumen


class PruebasDiagnostico(unittest.TestCase):
    def test_motor(self):
        motor = {"base": 0, "arboles": [[[0, 5, 1, 2], [-1], [1]]], "pendiente": 1, "intercepto": 0}
        p = predecir(np.array([[0], [10]]), motor)
        self.assertTrue(p[0] < .5 < p[1])

    def test_zonas_limite(self):
        x = np.array([[0, 0, 100, 100, 100, 0, 0, 0]])
        self.assertEqual(parejas(x)[0], 11)

    def test_grupo_pequeno(self):
        self.assertFalse(resumen(np.array([1]), np.array([.5]), np.array([1]))["publicable"])


if __name__ == "__main__":
    unittest.main()
