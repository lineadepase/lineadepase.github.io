import unittest

from evaluar_ajuste_rival import observaciones, amenaza_retorno


class PruebasAjusteRival(unittest.TestCase):
    def test_equipo_y_rival(self):
        filas = [(0, i, equipo, equipo == 1, 0, "Pass", 1, (10, 20, 15, 20))
                 for i in range(30) for equipo in (1, 2)]
        r = observaciones([(7, "2018-01-01", filas)])
        self.assertEqual(len(r), 2)
        self.assertEqual((r[0][2], r[0][3], r[0][5]), ("1", "2", 5))

    def test_valor_retorno(self):
        filas = [(0, 0, 1, True, 0, "Pass", 0, (0, 0, 10, 0)),
                 (0, 2, 2, False, 0, "Pass", 1, (10, 0, 20, 0)),
                 (0, 4, 1, True, 0, "Shot", None, (10, 10, 10, 10))]
        self.assertEqual(amenaza_retorno([(1, "fecha", filas)], [0.2] * 48),
                         {"retornos": 1, "con_zona": 1, "valor_medio": 0.2})


if __name__ == "__main__":
    unittest.main()
