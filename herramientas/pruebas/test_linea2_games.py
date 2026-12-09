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
            'Una pregunta, una semana', 'titulo-reto-semanal', 'JUEGO 04 · 60 PREGUNTAS / TRES NIVELES',
            'museo-quiz-nivel', 'Inicio · repaso de los hitos', 'Experto · fechas y contexto',
        ):
            with self.subTest(expected=expected):
                self.assertIn(expected, html)
        for removed in ('¿Gol o no gol?', 'probability-question', 'probability-summary', 'game-probability'):
            with self.subTest(removed=removed):
                self.assertNotIn(removed, html)

    def test_el_trivial_no_promete_guardar_puntuaciones(self):
        html = game_content()
        self.assertIn('La puntuación solo vive en esta partida; no se guarda ni se envía.', html)
        self.assertIn('con partidos y datos existentes', html)
        self.assertIn('se guarda solo en este navegador', html)

    def test_reto_de_cronologia_guarda_solo_el_record_en_almacenamiento_local(self):
        html = game_content()
        script = (ROOT / 'assets' / 'linea2-cronologia-juego.js').read_text(encoding='utf-8')
        self.assertIn('cronologia-opciones', html)
        self.assertIn('ldp2.museo.cronologia.v1', script)
        self.assertIn('localStorage.setItem', script)
        self.assertNotIn('fetch(', script)

    def test_trivial_historico_vive_en_juegos_y_conserva_fuentes_primarias(self):
        from linea2_historia import history_exhibition
        html = game_content()
        for expected in ('trivial-historico', 'Trivial histórico del Real Zaragoza', 'museo-quiz-opciones', 'museo-quiz-siguiente', 'museo-quiz-epoca', 'museo-quiz-nivel', 'role="status"', 'aria-live="polite"'):
            self.assertIn(expected, html)
        museum = history_exhibition()
        self.assertIn('Ir al trivial histórico →', museum)
        self.assertIn('equipo de Ricardo Arribas, fundado en 1921', museum)
        self.assertIn('TAZ-TFG-2020-2009.pdf#page=7', museum)
        self.assertNotIn('id="museo-quiz"', museum)
        script = (ROOT / 'assets' / 'linea2-historia-quiz.js').read_text(encoding='utf-8')
        bank = (ROOT / 'assets' / 'linea2-historia-quiz-banco.js').read_text(encoding='utf-8')
        self.assertIn('¿En qué año se fundó el Real Zaragoza actual?', script)
        self.assertIn("a: ['1921', '1932', '1945'], c: 1", script)
        self.assertIn('El Zaragoza Foot-Ball Club de Ricardo Arribas pertenece a una etapa anterior.', script)
        self.assertIn('¿Qué dos clubes se unieron para fundar el Real Zaragoza actual en 1932?', script)
        self.assertNotIn('Zaragoza Foot-Ball Club, origen del Real Zaragoza actual', script)
        self.assertIn('¿En qué año fundó Ricardo Arribas el Zaragoza Foot-Ball Club que se unió al Stadium?', bank)
        self.assertIn("a: ['1921', '1903', '1932'], c: 0", bank)
        self.assertIn('No debe confundirse con el Real Zaragoza actual, nacido en 1932', bank)
        self.assertIn('TAZ-TFG-2020-2009.pdf#page=7', bank)
        for source in ('90-aniversario-del-real-zaragoza', 'la-romareda', '58-anos-del-primer-titulo', '92-anos-de-nobleza-y-valor', '16-anos-del-galacticazo', 'campeones-copa-1986', 'heroes-recopa', 'final-copera-el-titulo-de-2001'):
            with self.subTest(source=source):
                self.assertIn(source, script)
        for year in ('1986', '1994', '1995', '2001'):
            with self.subTest(year=year):
                self.assertIn(f'history-year">{year}', museum)
        for decade in ('1930s', '1940s', '1950s', '1960s', '1970s', '1980s', '1990s', '2000s', '2020s'):
            with self.subTest(decade=decade):
                self.assertIn(f'data-decade="{decade}"', museum)
        filters = (ROOT / 'assets' / 'linea2-museo-cronologia.js').read_text(encoding='utf-8')
        self.assertIn('hitos visibles', filters)

    def test_compartir_solo_compone_un_marcador_y_requiere_accion_del_usuario(self):
        script = (ROOT / 'assets' / 'linea2-compartir.js').read_text(encoding='utf-8')
        self.assertIn('Comparte solo el resultado', script)
        self.assertIn('navigator.share', script)
        self.assertIn('navigator.clipboard.writeText', script)
        self.assertNotIn('fetch(', script)


if __name__ == '__main__':
    unittest.main()
