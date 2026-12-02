import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'herramientas'))

from linea2_games import game_content


class GamesPageTests(unittest.TestCase):
    def test_juegos_incluye_trivial_y_casos_con_accesibilidad(self):
        html = game_content()
        for expected in (
            'Trivial de fútbol y datos', 'detective-opciones',
            'detective-progreso', 'detective-respuesta',
            'role="status"', 'aria-live="polite"',
            'JUEGO 01 · TRES RONDAS', 'JUEGO 02 · CINCO CASOS',
            '¿Gol o no gol?', 'probability-question', 'probability-summary',
            'Probabilidades y resultados simulados con fines didácticos.',
        ):
            with self.subTest(expected=expected):
                self.assertIn(expected, html)

    def test_el_trivial_no_promete_guardar_puntuaciones(self):
        html = game_content()
        self.assertIn('La puntuación solo vive en esta partida; no se guarda ni se envía.', html)
        self.assertIn('con partidos y datos existentes', html)


if __name__ == '__main__':
    unittest.main()
