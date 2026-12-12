"""Prueba local de interacción: pip install playwright; python footboku/browser_test.py.

Opcional: FOOTBOKU_SCREENSHOTS=/ruta/salida para guardar capturas.
"""
from datetime import datetime, timezone
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import os
from pathlib import Path
from threading import Thread
from tempfile import TemporaryDirectory

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


def run():
    server = ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=str(ROOT)))
    Thread(target=server.serve_forever, daemon=True).start()
    url = f'http://127.0.0.1:{server.server_port}/footboku/'
    screenshots = os.environ.get('FOOTBOKU_SCREENSHOTS')
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch()
            context = browser.new_context(viewport={'width': 1365, 'height': 1000}, timezone_id='America/Los_Angeles')
            page = context.new_page()
            errors = []
            page.on('pageerror', lambda e: errors.append(str(e)))
            page.clock.install(time=datetime(2026, 12, 12, 12, tzinfo=timezone.utc))
            # Evita diálogos del sistema: se comprueba la alternativa de copiar texto.
            page.add_init_script("Object.defineProperty(navigator,'share',{value:undefined}); Object.defineProperty(navigator,'canShare',{value:()=>false}); Object.defineProperty(navigator,'clipboard',{value:{writeText:async()=>{throw new Error('test')}}});")
            page.goto(url)
            page.locator('#fb-board button').first.wait_for()
            reject = page.get_by_role('button', name='Rechazar', exact=True)
            if reject.is_visible():
                reject.click()
            assert page.locator('#fb-edition').inner_text().startswith('RETO #001')
            assert page.locator('#fb-board button').count() == 81
            assert page.locator('#fb-tactics-list button').count() == 3
            assert page.locator('#fb-board button:disabled').count() == 81
            game = page.evaluate("Footboku9.daily('2026-12-12')")
            index = game['puzzle'].index(0)
            page.locator('#fb-start').click()
            assert page.locator('#fb-progress').get_attribute('value') == '0'
            cell = page.locator('#fb-board button').nth(index)
            cell.click()
            page.locator('#fb-pencil').click()
            page.locator('[data-dorsal="2"]').click()
            assert 'notas 2' in cell.get_attribute('aria-label')
            page.locator('#fb-pencil').click()
            wrong = game['solution'][index] % 9 + 1
            page.locator(f'[data-dorsal="{wrong}"]').click()
            assert page.locator('#fb-progress').get_attribute('value') == '1'
            page.locator('#fb-check').click()
            assert 'is-error' in cell.get_attribute('class')
            page.locator('#fb-undo').click()
            assert 'notas 2' in cell.get_attribute('aria-label')
            assert page.locator('#fb-checks').inner_text() == '1'
            page.locator('#fb-hint').click()
            assert page.locator('#fb-hints').inner_text() == '1'
            page.locator('#fb-apply').click()
            page.locator('#fb-pause').click()
            assert page.locator('#fb-start').is_visible()
            page.reload()
            assert page.locator('#fb-hints').inner_text() == '1'
            assert page.locator('#fb-checks').inner_text() == '1'
            page.locator('#fb-start').click()
            if screenshots:
                out = Path(screenshots); out.mkdir(parents=True, exist_ok=True)
                page.evaluate('window.scrollTo({top:0,behavior:"instant"})')
                page.screenshot(path=str(out / 'footboku-escritorio.png'), full_page=True)
            for width in [360, 390, 768]:
                page.set_viewport_size({'width': width, 'height': 900})
                assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth'), f'Desbordamiento a {width}px'
                if width == 390 and screenshots:
                    page.evaluate('window.scrollTo({top:0,behavior:"instant"})')
                    page.screenshot(path=str(out / 'footboku-movil.png'), full_page=True)
            # Completar a través de los controles reales.
            page.set_viewport_size({'width': 1365, 'height': 1000})
            for i, initial in enumerate(game['puzzle']):
                if not initial:
                    page.locator('#fb-board button').nth(i).click()
                    page.locator(f'[data-dorsal="{game["solution"][i]}"]').click()
            assert page.locator('#fb-result').is_visible()
            assert '1 reto resuelto' in page.locator('#fb-stats').inner_text()
            page.locator('#fb-share').click()
            text = page.locator('#fb-share-text').input_value()
            assert 'Footboku #1' in text and '?fecha=2026-12-12' in text
            assert game['solution'].__str__() not in text
            page.reload()
            assert page.locator('#fb-result').is_visible()
            assert '1 reto resuelto' in page.locator('#fb-stats').inner_text()
            assert not page.locator('#fb-start').is_visible()
            with page.expect_download() as downloading:
                page.locator('#fb-card').click()
            download = downloading.value
            assert download.suggested_filename == 'footboku-2026-12-12.png'
            with TemporaryDirectory() as temp:
                target = Path(temp) / download.suggested_filename
                download.save_as(target)
                raw = target.read_bytes()
                assert raw[:8] == b'\x89PNG\r\n\x1a\n'
                assert int.from_bytes(raw[16:20], 'big') == 1080
                assert int.from_bytes(raw[20:24], 'big') == 1920
                if screenshots:
                    download.save_as(out / 'tarjeta-resultado.png')
            assert page.evaluate("(window.dataLayer||[]).filter(e=>e[0]==='event' && String(e[1]).startsWith('footboku_')).length") == 0
            page.goto(url + '?fecha=2099-01-01')
            assert 'no está disponible' in page.locator('#fb-status').inner_text()
            page.goto(url)
            page.clock.set_system_time(datetime(2026, 12, 12, 23, 0, 1, tzinfo=timezone.utc))
            page.clock.run_for(1100)
            assert page.locator('#fb-new-day').is_visible()
            page.locator('#fb-new-day a').click()
            assert page.locator('#fb-edition').inner_text().startswith('RETO #002')
            assert not page.locator('#fb-result').is_visible()
            page.locator('#fb-archive-date').fill('2026-12-12')
            page.locator('#fb-archive button').click()
            assert page.locator('#fb-edition').inner_text().startswith('RETO #001')
            assert page.locator('#fb-result').is_visible()
            # Navegador sin almacenamiento: el juego sigue funcionando.
            other = context.new_page()
            other.clock.install(time=datetime(2026, 12, 12, 12, tzinfo=timezone.utc))
            other.add_init_script("Object.defineProperty(window,'localStorage',{get(){throw new Error('blocked')}})")
            other.goto(url)
            assert other.locator('#fb-storage').is_visible()
            other.evaluate("window.__events=[]; window.gtag=(...args)=>window.__events.push(args); window['ga-disable-G-N6J2L7P4LP']=false")
            other.locator('#fb-start').click()
            assert other.locator('#fb-pause').is_visible()
            assert other.evaluate("window.__events.filter(e=>e[1]==='footboku_start').length") == 1
            page.goto(url + '?fecha=2026-12-12')
            assert page.locator('#fb-board button').count() == 36
            assert page.locator('#fb-tactics-card').is_hidden()
            assert not errors, errors
            browser.close()
            print('OK: partida, progreso, archivo, tarjeta PNG, consentimiento, compartir, medianoche, móvil y almacenamiento bloqueado.')
    finally:
        server.shutdown()


if __name__ == '__main__':
    run()
