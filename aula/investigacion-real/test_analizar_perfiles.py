"""Comprueba exposición, regularización y separación de partidos."""
import unittest

import numpy as np

import analizar_perfiles as perfiles


class PerfilesTest(unittest.TestCase):
    def test_minutos_con_cambios_y_expulsion(self):
        formacion = {"lineup": [{"playerId": i, "redCards": "0"} for i in range(1, 12)],
                     "bench": [{"playerId": 12, "redCards": "0"}],
                     "substitutions": [{"playerOut": 1, "playerIn": 12, "minute": 60}]}
        formacion["lineup"][1]["redCards"] = "75"
        minutos = perfiles.minutos_equipo(formacion)
        self.assertEqual((minutos[1], minutos[2], minutos[12]), (60, 75, 30))
        formacion["substitutions"].append({"playerOut": 1, "playerIn": 12, "minute": 70})
        with self.assertRaises(ValueError):
            perfiles.minutos_equipo(formacion)

    def test_nombres_unicode(self):
        self.assertEqual(perfiles.nombre_publico(r"Rakiti\u0107"), "Rakitić")

    def test_intervalo_reproducible_y_finito(self):
        partidos = [(10, 8, 7.5, 2), (20, 17, 16, 3), (0, 0, 0, 0)]
        intervalo = perfiles.intervalo(partidos, 1, 42)
        self.assertEqual(intervalo, perfiles.intervalo(partidos, 1, 42))
        self.assertLessEqual(intervalo[0], intervalo[1])
        self.assertTrue(np.isfinite(intervalo).all())

    def test_predicciones_fuera_de_partido(self):
        grupos = np.repeat(np.arange(10), 4)
        y = np.tile([0, 1, 0, 1], 10)
        X = np.column_stack((np.arange(40), y + np.arange(40) % 3))
        pred = perfiles.ajustar_fuera_de_partido(X, y, grupos)
        self.assertEqual(len(pred), len(y))
        self.assertTrue(((pred >= 0) & (pred <= 1)).all())

    def test_contexto_con_categoria_desconocida(self):
        X = np.arange(60).reshape(30, 2)
        y = np.tile([0, 1], 15)
        contexto = np.asarray([["equipo", str(i % 3)] for i in range(30)])
        pred = perfiles.predecir_contexto(X, y, contexto, X[:2], np.asarray([["nuevo", "9"], ["equipo", "0"]]))
        self.assertTrue(((pred >= 0) & (pred <= 1)).all())

    def test_sensibilidad_usa_esperado_contextual(self):
        filas = {i: [[100, 80 + i, 70, 0, 79, 10, 70, 20]] for i in range(1, 5)}
        jugadores = {i: {"role": {"code2": "MD"}} for i in filas}
        resultado = perfiles.sensibilidad_prior(filas, set(filas), jugadores, {"MD": 0})
        self.assertEqual(resultado["MD"]["0"]["coincidencias_10"], 4)
        self.assertEqual(resultado["MD"]["500"]["total"], 4)


if __name__ == "__main__":
    unittest.main()
