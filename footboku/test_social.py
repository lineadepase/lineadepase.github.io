"""Pruebas del calendario de publicación y de la condición de lanzamiento."""
from contextlib import contextmanager
import importlib.util
from pathlib import Path
from unittest import TestCase, main
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location('redes', ROOT / 'herramientas/footboku_redes.py')
redes = importlib.util.module_from_spec(spec)
spec.loader.exec_module(redes)


class SocialTests(TestCase):
    def game(self, date):
        return {'date': date, 'number': 1}

    def test_plan_diario_y_frecuencia_por_red(self):
        saturday = redes.publication_plan(self.game('2026-12-12'), {'status': 'not_checked'})
        monday = redes.publication_plan(self.game('2026-12-14'), {'status': 'verified'})
        self.assertEqual(len(saturday['posts']), 4)
        self.assertEqual(len(monday['posts']), 5)
        self.assertEqual(len({p['id'] for p in monday['posts']}), 5)
        self.assertEqual(monday['publication_status'], 'not_scheduled')
        self.assertEqual(next(p for p in monday['posts'] if p['network'] == 'linkedin')['publish_at'], '2026-12-14T11:05:00+01:00')
        self.assertEqual(next(p for p in saturday['posts'] if p['network'] == 'linkedin')['publish_at'], '2026-12-12T11:05:00+01:00')
        for post in monday['posts']:
            self.assertIn('utm_source=' + post['network'], post['link'])
            self.assertIn('utm_content=' + post['format'], post['link'])
            self.assertNotIn('{link}', post['text'])
            self.assertEqual(post['status'], 'prepared')
            self.assertNotIn('solution', post)

    def test_horario_madrid_respeta_cambio_de_hora(self):
        for date, offset in [('2027-03-27', '+01:00'), ('2027-03-28', '+02:00'), ('2027-10-30', '+02:00'), ('2027-10-31', '+01:00')]:
            plan = redes.publication_plan(self.game(date), {'status': 'not_checked'})
            first = plan['posts'][0]
            self.assertEqual(first['publish_at'], date + 'T07:15:00' + offset)

    def test_no_confunde_una_404_con_un_juego_publicado(self):
        @contextmanager
        def fake(request, **_):
            class Response:
                status = 200
                url = request.full_url
                def read(self):
                    return b'<html>Pagina no encontrada</html>'
            yield Response()
        with patch.object(redes, 'urlopen', fake):
            self.assertEqual(redes.live_check()['status'], 'blocked')

    def test_publicacion_exige_el_mismo_motor(self):
        for same_engine in [True, False]:
            @contextmanager
            def fake(request, **_):
                class Response:
                    status = 200
                    url = request.full_url
                    def read(self):
                        if request.full_url.endswith('core9.js'):
                            return (ROOT / 'footboku/core9.js').read_bytes() if same_engine else b'old-engine'
                        return b'<div id="fb-board"></div><script src="/footboku/core9.js"></script>'
                yield Response()
            with patch.object(redes, 'urlopen', fake):
                self.assertEqual(redes.live_check()['status'], 'verified' if same_engine else 'blocked')


if __name__ == '__main__':
    main()
