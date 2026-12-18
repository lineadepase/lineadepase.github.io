import unittest
from estudiar_estilos import ventanas, recuperaciones, caracteristicas, patrones
from validar_ventanas import seleccionar
import numpy as np


class PruebasEstilos(unittest.TestCase):
    def test_recuperacion(self):
        lista = [(0, 1, 1, "Pass", 0, None), (2, 2, 2, "Pass", 1, None),
                 (5, 3, 1, "Pass", 1, None)]
        r = recuperaciones([(1, lista)])
        self.assertEqual(r["perdidas"], 1)
        self.assertEqual(r["retornos"], 1)
        self.assertEqual(r["segundos_medianos"], 5)

    def test_interrupcion(self):
        lista = [(0, 1, 1, "Pass", 0, None), (2, 2, 2, "Pass", 1, None),
                 (3, 3, 0, "Foul", None, None), (5, 4, 1, "Pass", 1, None)]
        self.assertEqual(recuperaciones([(1, lista)])["retornos"], 0)

    def test_ventanas(self):
        lista = [(0, 1, 1, "Pass", 1, None), (7, 2, 1, "Pass", 0, None)]
        r = ventanas([(1, lista)])
        self.assertEqual(r["5"]["pares"], 0)
        self.assertEqual(r["10"]["pares"], 1)
        x = np.zeros((2, 13)); x[:, 10] = [4, 7]
        self.assertEqual(seleccionar(x, 5).tolist(), [True, False])


if __name__ == "__main__":
    unittest.main()
