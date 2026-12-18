import unittest
from sensibilidad_pases import valorar
from estudiar_secuencias import estabilidad
import numpy as np


class PruebasSecuencias(unittest.TestCase):
    def test_coste(self):
        self.assertAlmostEqual(valorar(.7, .02, .1, .01), .047)
        self.assertAlmostEqual(valorar(1, .02, .1, .5), .08)

    def test_estabilidad(self):
        r = estabilidad(np.array([1, 0]), np.array([1., 0.]), np.array([0., 1.]), np.array([1, 2]))
        self.assertEqual(r["mejora"], 2)
        self.assertEqual(r["intervalo"], [-1., -1.])


if __name__ == "__main__":
    unittest.main()
