import unittest

from analizar_decisiones import celda_apoyo, utilidad, variables


class PruebasDecisiones(unittest.TestCase):
    def test_variables(self):
        self.assertEqual(variables(10, 20, 40, 60), [10, 20, 30, 40, 40, 50, 9, 16])

    def test_limites_de_zona(self):
        self.assertEqual(celda_apoyo(0, 0), 0)
        self.assertEqual(celda_apoyo(100, 100), 11)
        self.assertEqual(celda_apoyo(25, 50), 4)

    def test_valor_esperado(self):
        self.assertAlmostEqual(utilidad(.5, .02, .10), .03)


if __name__ == "__main__":
    unittest.main()
