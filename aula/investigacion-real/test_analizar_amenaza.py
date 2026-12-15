"""Comprueba los límites de la cuadrícula y las transiciones espaciales."""
import unittest

import numpy as np

import analizar_amenaza as amenaza


class AmenazaTest(unittest.TestCase):
    def test_zonas_y_limites(self):
        self.assertEqual(amenaza.zona({"x": 0, "y": 0}), 0)
        self.assertEqual(amenaza.zona({"x": 100, "y": 100}), 47)
        self.assertEqual(amenaza.zona({"x": -1, "y": 20}), -1)
        self.assertEqual(amenaza.zona({}), -1)

    def test_recompensa_y_transicion(self):
        acciones = [(1, "fecha", 1, 1, "Pass", 0, 1, True, False, 1, 1),
                    (1, "fecha", 1, 2, "Shot", 1, -1, False, True, -1, 1)]
        valores, referencia = amenaza.ajustar(acciones)
        self.assertEqual(valores[0], 1)
        self.assertEqual(valores[1], 1)
        self.assertTrue(np.all((referencia >= 0) & (referencia <= 1)))

    def test_evaluacion_por_partido(self):
        acciones = [(1, "fecha", 1, 1, "Shot", 0, -1, False, True, -1, 1),
                    (2, "fecha", 2, 2, "Pass", 1, -1, False, False, -1, 0)]
        valores, referencia = amenaza.ajustar(acciones)
        resultado = amenaza.evaluar(acciones, valores, referencia)
        self.assertEqual(resultado["partidos"], 2)
        self.assertEqual(resultado["acciones"], 2)


if __name__ == "__main__":
    unittest.main()
