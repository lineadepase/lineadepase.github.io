"""Comprueba la caché real en Chromium. El test registra el worker en localhost."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import http.server,threading,functools,json,sys
ROOT=Path(__file__).resolve().parents[1]
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(ROOT)));threading.Thread(target=server.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{server.server_port}'
with sync_playwright()as pw:
 browser=pw.chromium.launch();ctx=browser.new_context();p=ctx.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.clock.install(time='2026-12-21T12:00:00Z');p.goto(base+'/?caso=10');p.wait_for_selector('#board .jersey')
 p.evaluate("async()=>{await caches.open('otra-aplicacion');await navigator.serviceWorker.register('sw.js');await navigator.serviceWorker.ready;}");p.wait_for_function('navigator.serviceWorker.controller!==null')
 claves=p.evaluate('caches.keys()');assert 'otra-aplicacion'in claves
 assert p.evaluate("async()=>!!(await caches.match(new URL('perfil.js',location.href).href))")
 ctx.set_offline(True);p.reload();p.wait_for_selector('#board .jersey');assert p.locator('#title').inner_text()=='El banderín torcido'
 p.locator('#early').click();assert p.locator('#proof-confirm').is_disabled();assert not errors,errors
 p.goto(base+'/?caso=9');p.wait_for_selector('#board .jersey');assert p.locator('#board .cell').count()==36
 browser.close()
server.shutdown();resultado={'correcto':True,'motor':'Chromium','cacheReal':True,'recargaSinConexion':True,'navegacionArchivoSinConexion':True,'cacheAjenaConservada':True,'erroresJavaScript':errors,'limite':'Worker registrado explícitamente por el test en localhost. Sin publicación.'}
if len(sys.argv)>1:Path(sys.argv[1]).write_text(json.dumps(resultado,ensure_ascii=False,indent=2),encoding='utf-8')
print('OK: recarga y archivo sin conexion; cache ajena conservada.')
