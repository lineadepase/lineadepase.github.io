import unittest
import numpy as np
from validar_decisiones import evaluar, resumen, intervalo


class PruebasValidacion(unittest.TestCase):
    def test_sin_partidos_suficientes(self):
        self.assertEqual(intervalo(np.array([1]), np.array([.5]), np.array([1])), [])

    def test_resumen(self):
        r = resumen(np.array([1, 0]), np.array([.8, .2]), np.array([1, 2]))
        self.assertEqual(r["observado"], .5)
        self.assertEqual(r["partidos"], 2)

    def test_grupos_pequenos_no_publicados(self):
        r = evaluar(np.zeros((2, 8)), np.array([0, 1]), np.array([1, 2]),
                    {"coeficientes": [0] * 8, "intercepto": 0})
        self.assertEqual(len(r["parejas"]), 12)
        self.assertTrue(all(x is None for fila in r["parejas"] for x in fila))
        self.assertEqual(sum(d["pases"] for d in r["distancias"]), 2)


if __name__ == "__main__":
    unittest.main()
