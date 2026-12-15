"""Prueba local de una candidata preparada; no contacta con la web pública.
   python herramientas/probar-publicacion.py ruta/candidata evidencia
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import http.server,threading,functools,shutil,subprocess,os,json,sys
CAND=Path(sys.argv[1]).resolve();OUT=Path(sys.argv[2]).resolve();OUT.mkdir(parents=True,exist_ok=True);SERVE=OUT/'servidor';shutil.copytree(CAND,SERVE,dirs_exist_ok=True)
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(SERVE)));threading.Thread(target=server.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{server.server_port}/footboku/';env={**os.environ,'FOOTBOKU_BASE_URL':base}
cmd=['node',str(CAND/'footboku/herramientas/comprobar-publicacion.js')]
buena=subprocess.run(cmd,env=env,capture_output=True,text=True,encoding='utf-8');assert buena.returncode==0,buena.stdout+buena.stderr
with sync_playwright()as pw:
 b=pw.chromium.launch();p=b.new_page(viewport={'width':390,'height':844});errores=[];p.on('pageerror',lambda e:errores.append(str(e)));p.goto(base+'?caso=10&simular=2026-12-21');p.wait_for_selector('#board .jersey')
 assert p.locator('.prototype-notice').count()==0;assert p.locator('meta[name=robots]').get_attribute('content')=='index,follow';assert p.evaluate('window.FootbokuPerfil.PREFIJO')=='footboku-v4-';assert not p.evaluate('document.documentElement.scrollWidth>innerWidth');assert not errores,errores;p.screenshot(path=str(OUT/'candidata-movil.png'),full_page=False);b.close()
css=SERVE/'footboku/estilos.css';css.write_text(css.read_text(encoding='utf-8')+'\n/* Archivo desactualizado para la prueba */\n',encoding='utf-8');mala=subprocess.run(cmd,env=env,capture_output=True,text=True,encoding='utf-8');assert mala.returncode!=0 and 'estilos.css' in mala.stderr,mala.stdout+mala.stderr
server.shutdown();resultado={'correcto':True,'candidataLocalCompletaVerificada':True,'cssDiferenteRechazado':True,'sinCartelPrivado':True,'robotsPublicos':True,'historialSeparado':True,'erroresJavaScript':errores,'limite':'No confirma GitHub Actions, dominio público ni despliegue real.'};(OUT/'publicacion-local.json').write_text(json.dumps(resultado,ensure_ascii=False,indent=2),encoding='utf-8');print('OK: candidata local y rechazo de un CSS no coincidente.')
