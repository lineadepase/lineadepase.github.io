"""Regresiones adicionales de navegador. Herramienta de desarrollo, no parte de la web.
Requiere Playwright para Python y Chromium: python -m playwright install chromium.
python herramientas/probar-regresiones.py [carpeta-evidencias]
"""
from datetime import datetime, timezone
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import json, sys, subprocess
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
catalog=json.loads(subprocess.check_output(['node','-e',"const fs=require('fs'),vm=require('vm'),x={window:{}};vm.runInNewContext(fs.readFileSync('casos.js','utf8'),x);console.log(JSON.stringify(x.window.FOOTBOKU_CASOS.map(c=>c.fecha)))"],cwd=ROOT,text=True))
after_calendar=datetime.fromisoformat(max(catalog)).timestamp()+2*86400
OUT=Path(sys.argv[1]) if len(sys.argv)>1 else ROOT/'evidencias'
OUT.mkdir(parents=True,exist_ok=True)
class Handler(SimpleHTTPRequestHandler):
 fail=False
 def log_message(self,*_):pass
 def do_GET(self):
  if self.fail and self.path.split('?')[0]=='/casos.js':self.send_error(404);return
  super().do_GET()
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=str(ROOT)))
Thread(target=server.serve_forever,daemon=True).start();url=f'http://127.0.0.1:{server.server_port}/'
results=[]
def ok(s):results.append(s);print('OK '+s)
try:
 with sync_playwright() as pw:
  browser=pw.chromium.launch()
  def page_at(iso,storage=None,view=None):
   context=browser.new_context(viewport=view or {'width':1280,'height':1000},timezone_id='America/Los_Angeles')
   page=context.new_page();page.clock.install(time=datetime.fromisoformat(iso))
   values={'footboku-tutorial-visto':'true',**(storage or {})}
   page.add_init_script('for (const [k,v] of Object.entries('+json.dumps(values)+')) localStorage.setItem(k,v);')
   return context,page
  context,p=page_at('2026-12-13T10:00:00+00:00',{'footboku-estadisticas-v1':'{}','footboku-caso-1':'{"positions":{"11":0},"checked":null,"notes":null,"won":true}'})
  errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.goto(url+'?caso=1');assert p.locator('#board .cell').count()==36
  assert not p.locator('#win').is_visible();assert 'Aún no' in p.locator('#ranking').inner_text();assert not errors;ok('Estadísticas vacías, estado mal formado y clasificación sin spoilers')
  p.locator('#hint').click();a=p.locator('#status').inner_text();p.locator('#hint').click();b=p.locator('#status').inner_text();p.locator('#hint').click();c=p.locator('#status').inner_text();assert len({a,b,c})==3;ok('Tres niveles de pistas diferentes sin mover camisetas')
  p.locator('#players .player').filter(has=p.locator('.number',has_text='2')).click();assert p.locator('.player.reference').count()>0;ok('Referencias de las declaraciones resaltadas')
  p.screenshot(path=str(OUT/'web-escritorio.png'),full_page=True);context.close()
  context,p=page_at('2026-12-11T12:00:00+00:00');p.goto(url+'?caso=1');assert 'Todavía no' in p.locator('#app').inner_text();assert p.locator('#board').count()==0;ok('Ningún caso se adelanta antes del estreno');context.close()
  context,p=page_at(datetime.fromtimestamp(after_calendar,timezone.utc).isoformat());p.goto(url);assert p.locator('#day-notice').is_visible();assert 'no hay un caso nuevo' in p.locator('#day-notice').inner_text();ok('Aviso claro al terminar el calendario');context.close()
  context,p=page_at('2026-12-12T22:59:55+00:00');p.goto(url);assert '#1' in p.locator('#kicker').inner_text();p.clock.fast_forward(11000);assert p.locator('#day-notice').is_visible();assert '#1' in p.locator('#kicker').inner_text();p.locator('#day-notice a').click();assert '#2' in p.locator('#kicker').inner_text();ok('Medianoche de Madrid desde otro huso; conserva partida y permite ir al nuevo caso');context.close()
  context,p=page_at('2026-12-12T12:00:00+00:00',view={'width':375,'height':812});p.goto(url);p.locator('#help').click();p.locator('#training button').nth(2).click();p.locator('#training button').nth(4).click();assert '¡Hecho!' in p.locator('#training-text').inner_text();p.locator('#tutorial-close').click();assert p.evaluate('document.documentElement.scrollWidth <= innerWidth');p.screenshot(path=str(OUT/'web-movil.png'),full_page=True);ok('Entrenamiento de dos movimientos y móvil sin desbordamiento');context.close()
  # Cachés de terceros del mismo origen no deben borrarse al activar Footboku.
  context,p=page_at('2026-12-12T12:00:00+00:00');p.goto(url+'icono.svg');p.evaluate("caches.open('otra-aplicacion').then(c=>c.put('/otro',new Response('conservar')))");p.goto(url)
  p.evaluate('navigator.serviceWorker.ready');p.reload();p.wait_for_function('navigator.serviceWorker.controller !== null')
  assert 'otra-aplicacion' in p.evaluate('caches.keys()');ok('Service worker conserva las cachés de otras aplicaciones')
  Handler.fail=True;p.evaluate("fetch('casos.js').then(r=>r.status)");p.wait_for_timeout(200);Handler.fail=False
  context.set_offline(True)
  cached=p.evaluate("caches.open('footboku-v2').then(c=>c.match(new URL('casos.js',location.href).href)).then(r=>r.status)");assert cached==200
  p.goto(url+'?caso=1');assert p.locator('#board .cell').count()==36;ok('Un 404 no reemplaza la copia válida; archivo jugable sin conexión');context.close()
  browser.close()
finally:server.shutdown()
(OUT/'regresiones.json').write_text(json.dumps({'comprobaciones':results,'resultado':'correcto'},ensure_ascii=False,indent=2),encoding='utf-8')
