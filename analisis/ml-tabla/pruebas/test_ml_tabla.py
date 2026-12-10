import sys
import unittest
from collections import Counter
from pathlib import Path
import importlib.util

CODE = Path(__file__).resolve().parents[1] / "codigo"

def load_module(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    module = importlib.util.module_from_spec(spec)
    sys.modules[name] = module
    spec.loader.exec_module(module)
    return module


elo = load_module("ml_tabla_elo", CODE / "elo.py")
modelo = load_module("ml_tabla_modelo", CODE / "modelo.py")


class ModeloTablaTests(unittest.TestCase):
    def test_logistic_probability_falls_as_rank_worsens(self):
        rows = [
            {"posicion": 1, "top5_final": 1}, {"posicion": 2, "top5_final": 1},
            {"posicion": 3, "top5_final": 1}, {"posicion": 4, "top5_final": 1},
            {"posicion": 5, "top5_final": 1}, {"posicion": 6, "top5_final": 0},
            {"posicion": 10, "top5_final": 0}, {"posicion": 15, "top5_final": 0},
            {"posicion": 18, "top5_final": 0}, {"posicion": 20, "top5_final": 0},
        ]
        b0, b1 = modelo.ajustar(rows)
        early = modelo.sigmoide(b0 + b1 * ((2 - modelo.MEDIA_POSICION) / modelo.ESCALA_POSICION))
        late = modelo.sigmoide(b0 + b1 * ((18 - modelo.MEDIA_POSICION) / modelo.ESCALA_POSICION))
        self.assertGreater(early, late)

    def test_historical_rows_have_complete_groups(self):
        rows = modelo.leer_datos()
        self.assertEqual(len(rows), 600)
        self.assertEqual({r["jornada"] for r in rows}, {15, 19, 28})


class EloTests(unittest.TestCase):
    def test_probabilities_are_valid_and_rating_moves_home_expectation(self):
        even = elo.probabilidades(1500, 1500)
        stronger = elo.probabilidades(1600, 1500)
        self.assertAlmostEqual(sum(even), 1.0)
        self.assertAlmostEqual(even[1], elo.PROB_EMPATE)
        self.assertGreater(stronger[0], even[0])

    def test_match_data_has_20_teams_and_10_games_per_round(self):
        matches = elo.cargar_partidos()
        self.assertEqual(len(matches), 150)
        self.assertEqual(Counter(m["jornada"] for m in matches), {j: 10 for j in range(1, 16)})

    def test_evaluation_uses_only_seven_complete_test_rounds(self):
        result, predictions = elo.evaluar(elo.cargar_partidos())
        self.assertEqual(result["partidos"], 70)
        self.assertEqual({p["jornada"] for p in predictions}, set(range(9, 16)))
        self.assertLess(result["brier_elo"], 1.0)

    def test_sensitivity_is_descriptive_and_keeps_all_parameters_visible(self):
        matches = elo.cargar_partidos()
        result = elo.sensibilidad(matches)
        self.assertEqual(result["configuraciones"], 27)
        self.assertEqual(result["partidos_evaluados"], 70)
        self.assertEqual(len(result["casos"]), 27)
        self.assertEqual(sum(r["parametros_publicados"] for r in result["casos"]), 1)
        published = next(r for r in result["casos"] if r["parametros_publicados"])
        default, _ = elo.evaluar(matches)
        self.assertAlmostEqual(published["brier"], default["brier_elo"])
        self.assertAlmostEqual(published["logloss"], default["logloss_elo"])
        self.assertEqual(result["resumen"]["configuraciones_que_superan_la_referencia_en_brier"], 26)
        self.assertEqual(result["resumen"]["puesto_elo_real_zaragoza_minimo"], 1)
        self.assertEqual(result["resumen"]["puesto_elo_real_zaragoza_maximo"], 1)
        self.assertIn("no para escoger", result["lectura"])

    def test_reproducible_outputs_and_public_page_use_stable_main_links(self):
        result = elo.ejecutar()
        self.assertEqual(result["sensibilidad"]["configuraciones"], 27)
        self.assertTrue((elo.PUBLIC / "sensibilidad-elo.svg").is_file())
        page = (elo.PUBLIC / "index.html").read_text(encoding="utf-8")
        self.assertIn("/proyectos/ml-tabla/sensibilidad-elo.svg", page)
        self.assertIn("/blob/main/analisis/ml-tabla/codigo/elo.py", page)
        self.assertNotIn("/blob/mejora/investigacion-ml-top5/", page)


if __name__ == "__main__":
    unittest.main()
