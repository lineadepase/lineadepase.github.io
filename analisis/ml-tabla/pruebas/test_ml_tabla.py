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
        counts = Counter(m["jornada"] for m in matches)
        self.assertGreaterEqual(max(counts), 15)
        self.assertEqual(counts, {j: 10 for j in range(1, max(counts) + 1)})
        self.assertEqual(len(matches), max(counts) * 10)
        self.assertTrue(all(m["fuente_url"].startswith("https://") for m in matches))

    def test_source_manifest_keeps_match_level_and_round_level_references(self):
        manifest = elo.resumen_procedencia(elo.cargar_partidos())
        self.assertEqual(manifest["partidos"], 170)
        self.assertEqual(manifest["partidos_con_url_https"], 170)
        self.assertEqual(manifest["partidos_sin_fuente"], 0)
        self.assertEqual(manifest["urls_unicas"], 170)
        self.assertEqual(manifest["referencias_por_dominio"], {"flashscore.com": 170})
        rounds = {row["jornada"]: row for row in manifest["por_jornada"]}
        self.assertEqual((rounds[1]["partidos"], rounds[1]["urls_unicas"]), (10, 10))
        first_reference = rounds[1]["referencias_por_partido"][0]
        self.assertIn(first_reference["local"], {m["local_nombre"] for m in elo.cargar_partidos()})
        self.assertTrue(first_reference["url"].startswith("https://www.flashscore.com/match/"))
        self.assertEqual((rounds[15]["partidos"], rounds[15]["urls_unicas"], rounds[15]["dominios"]),
                         (10, 10, {"flashscore.com": 10}))
        contrast = manifest["contrastes_documentados"][0]
        self.assertEqual((contrast["jornada"], contrast["dominio"], contrast["partidos_cubiertos"]),
                         (15, "as.com", 10))
        self.assertIn("no es la fuente_url registrada", contrast["naturaleza"])
        self.assertIn("no verifica automáticamente", manifest["control"])
        with self.assertRaises(ValueError):
            elo.resumen_procedencia([{**elo.cargar_partidos()[0], "fuente_url": "http://example.com"}])

    def test_evaluation_uses_only_seven_complete_test_rounds(self):
        result, predictions = elo.evaluar(elo.cargar_partidos())
        self.assertEqual(result["partidos"], 70)
        self.assertEqual({p["jornada"] for p in predictions}, set(range(9, 16)))
        self.assertLess(result["brier_elo"], 1.0)

    def test_jornada_influence_excludes_whole_round_without_recomputing_forecasts(self):
        result = elo.influencia_jornada(elo.cargar_partidos())
        self.assertEqual(result["partidos_completos"], 70)
        self.assertEqual(result["jornadas_evaluadas"], list(range(9, 16)))
        self.assertFalse(result["reevaluacion_del_modelo"])
        self.assertEqual(len(result["exclusiones"]), 7)
        self.assertTrue(all(row["partidos_restantes"] == 60 for row in result["exclusiones"]))
        self.assertTrue(all(row["diferencia_brier_elo_menos_referencia"] < 0
                            for row in result["exclusiones"]))
        self.assertTrue(all(row["diferencia_logloss_elo_menos_referencia"] < 0
                            for row in result["exclusiones"]))
        self.assertEqual(result["resumen"]["exclusiones_elo_mejor_brier"], 7)
        self.assertEqual(result["resumen"]["exclusiones_elo_mejor_logloss"], 7)
        page = (elo.PUBLIC / "index.html").read_text(encoding="utf-8")
        self.assertIn("id=\"elo-influencia\"", page)
        for row in result["exclusiones"]:
            for field in ("diferencia_brier_elo_menos_referencia",
                          "diferencia_logloss_elo_menos_referencia"):
                value = row[field]
                rendered = ("−" if value < 0 else "+") + f"{abs(value):.4f}".replace(".", ",")
                self.assertIn(rendered, page)

    def test_early_window_uses_only_prior_rounds_and_preserves_primary_backtest(self):
        matches = elo.cargar_partidos()
        early = elo.evaluar_ventana_temprana(matches)
        self.assertEqual(early["calentamiento_jornadas"], 5)
        self.assertEqual([(r["jornada"], r["partidos"], r["resultados_previos"])
                          for r in early["por_jornada"]],
                         [(j, 10, (j - 1) * 10) for j in range(6, 16)])
        windows = {r["nombre"]: r for r in early["ventanas"]}
        self.assertEqual(windows["Arranque evaluado"]["partidos"], 30)
        self.assertEqual(windows["J6–J15 combinado"]["partidos"], 100)
        original, _ = elo.evaluar(matches)
        for field in ("brier_elo", "brier_frecuencias_previas", "logloss_elo",
                      "logloss_frecuencias_previas"):
            self.assertAlmostEqual(windows["Backtest principal"][field], original[field])
        self.assertIn("no una validación independiente", early["lectura"])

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

    def test_calibration_bands_preserve_each_class_denominator_and_small_samples(self):
        _, predictions = elo.evaluar(elo.cargar_partidos())
        result = elo.calibracion(predictions)
        self.assertEqual(result["partidos"], 70)
        self.assertEqual(result["ancho_banda"], 0.2)
        self.assertEqual({label: sum(r["partidos"] for r in result["bandas"] if r["clase"] == label)
                          for label in ("Local", "Empate", "Visitante")},
                         {"Local": 70, "Empate": 70, "Visitante": 70})
        draw = next(r for r in result["bandas"] if r["clase"] == "Empate")
        self.assertAlmostEqual(draw["probabilidad_media"], 0.25)
        self.assertAlmostEqual(draw["frecuencia_observada"], 20 / 70)
        self.assertEqual(min(r["partidos"] for r in result["bandas"]), 2)
        with self.assertRaises(ValueError):
            elo.calibracion(predictions, ancho=0)

    def test_prospective_forecast_is_frozen_at_declared_cut_and_has_no_outcome(self):
        matches = elo.cargar_partidos()
        history = [m for m in matches if m["jornada"] <= 15]
        actual = elo.pronosticos_prospectivos(history)["pronosticos"][0]
        self.assertEqual(actual["fecha_captura"], "2026-12-10")
        self.assertEqual(actual["corte_jornada"], 15)
        self.assertEqual(actual["jornada"], 16)
        self.assertEqual(actual["local"], "Real Madrid Castilla")
        self.assertEqual(actual["visitante"], "Real Zaragoza")
        self.assertAlmostEqual(actual["probabilidad_local"], 0.3649275531)
        self.assertAlmostEqual(actual["probabilidad_empate"], 0.25)
        self.assertAlmostEqual(actual["probabilidad_visitante"], 0.3850724469)
        self.assertIsNone(actual["goles_local"])
        self.assertIsNone(actual["goles_visitante"])
        self.assertEqual(actual["estado_evaluacion"], "Pendiente de resultado verificado")
        self.assertIsNone(actual["resultado"])
        self.assertTrue(all(source.startswith("https://") for source in actual["fuentes_partido"]))
        future_result = {**matches[0], "jornada": 16, "fecha": "2026-12-12", "local": "real madrid castilla",
                         "visitante": "real zaragoza", "local_nombre": "Real Madrid Castilla",
                         "visitante_nombre": "Real Zaragoza", "goles_local": 9, "goles_visitante": 0}
        after = elo.pronosticos_prospectivos(history + [future_result])["pronosticos"][0]
        self.assertEqual(actual["probabilidad_visitante"], after["probabilidad_visitante"])
        self.assertEqual(after["estado_evaluacion"], "Evaluado tras incorporar el resultado")
        self.assertEqual((after["goles_local"], after["goles_visitante"]), (9, 0))
        self.assertAlmostEqual(after["brier_multiclase"], sum(
            (after[f"probabilidad_{name}"] - (1 if index == 0 else 0)) ** 2
            for index, name in enumerate(("local", "empate", "visitante"))))

    def test_reproducible_outputs_and_public_page_use_stable_main_links(self):
        result = elo.ejecutar()
        self.assertEqual(result["sensibilidad"]["configuraciones"], 27)
        self.assertEqual(result["procedencia"]["partidos_con_url_https"], 170)
        self.assertEqual(result["procedencia"]["urls_unicas"], 170)
        self.assertEqual(result["procedencia"]["por_jornada"][-1]["urls_unicas"], 10)
        self.assertEqual(result["procedencia"]["contrastes_documentados"][0]["dominio"], "as.com")
        self.assertEqual(result["influencia_jornada"]["resumen"]["exclusiones_elo_mejor_brier"], 7)
        self.assertEqual(result["evaluacion_ventana_temprana"]["ventanas"][-1]["partidos"], 100)
        self.assertTrue((elo.PUBLIC / "brier-por-jornada.svg").is_file())
        graph = (elo.PUBLIC / "brier-por-jornada.svg").read_text(encoding="utf-8")
        self.assertIn("role=\"img\"", graph)
        self.assertTrue((elo.PUBLIC / "sensibilidad-elo.svg").is_file())
        self.assertTrue((elo.PUBLIC / "calibracion-elo.svg").is_file())
        self.assertEqual(result["calibracion"]["partidos"], 70)
        forecast = result["pronosticos_prospectivos"]["pronosticos"][0]
        self.assertEqual(forecast["estado_evaluacion"], "Evaluado tras incorporar el resultado")
        self.assertEqual((forecast["goles_local"], forecast["goles_visitante"]), (0, 2))
        self.assertAlmostEqual(forecast["probabilidad_visitante"], 0.3850724469)
        self.assertTrue((elo.PUBLIC / "pronosticos-prospectivos.json").is_file())
        page = (elo.PUBLIC / "index.html").read_text(encoding="utf-8")
        self.assertIn("/proyectos/ml-tabla/sensibilidad-elo.svg", page)
        self.assertIn("/proyectos/ml-tabla/calibracion-elo.svg", page)
        self.assertIn("/proyectos/ml-tabla/pronosticos-prospectivos.json", page)
        self.assertIn("id=\"elo-procedencia\"", page)
        self.assertIn("170 de 170", page)
        self.assertIn("10 fichas individuales de Flashscore", page)
        self.assertIn("AS publicó un resumen", page)
        self.assertIn("En móvil, desliza la tabla en horizontal", page)
        self.assertIn("/blob/main/analisis/ml-tabla/codigo/elo.py", page)
        self.assertNotIn("/blob/mejora/investigacion-ml-top5/", page)


if __name__ == "__main__":
    unittest.main()
