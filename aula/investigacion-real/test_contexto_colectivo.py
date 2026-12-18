import unittest

from estudiar_contexto_colectivo import resumir, estabilidad


def fila(t, equipo, tipo, acierto=None, diferencia=0):
    return (0, t, equipo, equipo == 1, diferencia, tipo, acierto, (10, 20, 20, 20))


class PruebasContexto(unittest.TestCase):
    def test_retorno_con_tiro(self):
        r = resumir([(1, "fecha", [fila(0, 1, "Pass", 0), fila(2, 2, "Pass", 1),
                                    fila(4, 1, "Pass", 1), fila(6, 1, "Shot")])])
        self.assertEqual((r["recuperaciones"], r["con_tiro"]), (1, 1))

    def test_interrupcion_y_limite(self):
        for final in ([fila(3, 1, "Foul"), fila(4, 1, "Pass", 1)], [fila(21, 1, "Pass", 1)]):
            r = resumir([(1, "fecha", [fila(0, 1, "Pass", 0), fila(2, 2, "Pass", 1), *final])])
            self.assertEqual(r["recuperaciones"], 0)

    def test_marcador_previo(self):
        r = resumir([(1, "fecha", [fila(i, 1, "Pass", 1, 1) for i in range(100)])])
        self.assertEqual(r["estados"][0]["estado"], "Gana")
        self.assertEqual(r["estados"][0]["avance"], 10)

    def test_estabilidad_insuficiente(self):
        self.assertEqual(estabilidad([])["equipos"], 0)
        self.assertIsNone(estabilidad([])["rho"])


if __name__ == "__main__":
    unittest.main()
