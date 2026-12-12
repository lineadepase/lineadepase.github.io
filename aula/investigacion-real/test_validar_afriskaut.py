import unittest

import validar_afriskaut as analisis


class OrientacionAfriskautTests(unittest.TestCase):
    def test_sentido_ataque_segun_convencion_del_proveedor(self):
        self.assertEqual(analisis.direccion_en_mitad("left", 1), "right")
        self.assertEqual(analisis.direccion_en_mitad("right", 1), "left")
        self.assertEqual(analisis.direccion_en_mitad("left", 2), "left")
        self.assertEqual(analisis.direccion_en_mitad("right", 2), "right")

    def test_normaliza_coordenadas_solo_cuando_ataca_hacia_la_izquierda(self):
        izquierda = {"home_team": "local", "away_team": "visitante", "home_team_starting_direction": "left", "away_team_starting_direction": "right"}
        pase_derecha = {"team_id": "local", "event_half": 1, "event_start_x": 100, "event_start_y": 80, "event_outcome": "SUCCESSFUL"}
        pase_izquierda = {"team_id": "visitante", "event_half": 1, "event_start_x": 100, "event_start_y": 80, "event_outcome": "SUCCESSFUL"}
        normalizado_derecha, error_derecha = analisis.convertir_pase(pase_derecha, izquierda)
        normalizado_izquierda, error_izquierda = analisis.convertir_pase(pase_izquierda, izquierda)
        self.assertIsNone(error_derecha)
        self.assertIsNone(error_izquierda)
        self.assertAlmostEqual(normalizado_derecha["x"], 100 * 100 / 497)
        self.assertAlmostEqual(normalizado_derecha["y"], 100 * 80 / 328)
        self.assertAlmostEqual(normalizado_izquierda["x"], 100 * 397 / 497)
        self.assertAlmostEqual(normalizado_izquierda["y"], 100 * 248 / 328)

    def test_no_convierte_etiquetas_de_intencion_en_resultado(self):
        meta = {"home_team": "local", "away_team": "visitante", "home_team_starting_direction": "left", "away_team_starting_direction": "right"}
        evento = {"team_id": "local", "event_half": 1, "event_start_x": 100, "event_start_y": 80, "event_outcome": "KEY_PASS"}
        pase, motivo = analisis.convertir_pase(evento, meta)
        self.assertIsNone(pase)
        self.assertEqual(motivo, "resultado_ambiguo")

    def test_rechaza_direccion_desconocida(self):
        with self.assertRaises(ValueError):
            analisis.direccion_en_mitad("unknown", 1)


if __name__ == "__main__":
    unittest.main()
