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
            'Una pregunta, una semana', 'titulo-reto-semanal', 'JUEGO 05 · CINCO PREGUNTAS',
        ):
            with self.subTest(expected=expected):
                self.assertIn(expected, html)

    def test_el_trivial_no_promete_guardar_puntuaciones(self):
        html = game_content()
        self.assertIn('La puntuación solo vive en esta partida; no se guarda ni se envía.', html)
        self.assertIn('con partidos y datos existentes', html)

    def test_trivial_historico_vive_en_juegos_y_conserva_fuentes_primarias(self):
        from linea2_historia import history_exhibition
        html = game_content()
        for expected in ('trivial-historico', 'Trivial histórico del Real Zaragoza', 'museo-quiz-opciones', 'museo-quiz-siguiente', 'museo-quiz-epoca', 'role="status"', 'aria-live="polite"'):
            self.assertIn(expected, html)
        museum = history_exhibition()
        self.assertIn('Ir al trivial histórico →', museum)
        self.assertNotIn('id="museo-quiz"', museum)
        script = (ROOT / 'assets' / 'linea2-historia-quiz.js').read_text(encoding='utf-8')
        for source in ('90-aniversario-del-real-zaragoza', 'la-romareda', '58-anos-del-primer-titulo', '92-anos-de-nobleza-y-valor', '16-anos-del-galacticazo', 'campeones-copa-1986', 'heroes-recopa', 'final-copera-el-titulo-de-2001'):
            with self.subTest(source=source):
                self.assertIn(source, script)
        for year in ('1986', '1994', '1995', '2001'):
            with self.subTest(year=year):
                self.assertIn(f'history-year">{year}', museum)

    def test_compartir_solo_compone_un_marcador_y_requiere_accion_del_usuario(self):
        script = (ROOT / 'assets' / 'linea2-compartir.js').read_text(encoding='utf-8')
        self.assertIn('Comparte solo el resultado', script)
        self.assertIn('navigator.share', script)
        self.assertIn('navigator.clipboard.writeText', script)
        self.assertNotIn('fetch(', script)


if __name__ == '__main__':
    unittest.main()
