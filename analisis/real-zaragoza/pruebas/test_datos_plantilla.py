"""Pruebas de los datos que comparten las plantillas (jugador del partido y del mes)."""
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "codigo"))
import datos_plantilla as dp  # noqa: E402


class JugadorDelMes(unittest.TestCase):
    def test_respeta_el_minimo_de_minutos(self):
        r = dp.jugador_del_mes(2026, 11)
        self.assertTrue(r["ranking"])
        for x in r["ranking"]:
            self.assertGreaterEqual(x["minutos"], r["minimo_minutos"])
        self.assertEqual([x["por90"] for x in r["ranking"]], sorted((x["por90"] for x in r["ranking"]), reverse=True))

    def test_mes_sin_partidos(self):
        self.assertIsNone(dp.jugador_del_mes(2026, 7))

    def test_jugador_del_partido_sigue_igual(self):
        self.assertEqual(dp.jugador_del_partido("2026-11-21")["jugador"], "Marco Sangalli")


if __name__ == "__main__":
    unittest.main()
