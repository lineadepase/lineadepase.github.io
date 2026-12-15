"""Regresiones de móvil, rivales, semana y archivo local. Playwright de desarrollo."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import http.server,threading,functools,json,sys
ROOT=Path(__file__).resolve().parents[1]
OUT=Path(sys.argv[1]) if len(sys.argv)>1 else ROOT/'evidencias';OUT.mkdir(parents=True,exist_ok=True)
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(ROOT)));threading.Thread(target=server.serve_forever,daemon=True).start()
BASE=f'http://127.0.0.1:{server.server_port}/'
info=[]
with sync_playwright() as pw:
 browser=pw.chromium.launch()
 context=browser.new_context(viewport={'width':390,'height':844},timezone_id='Europe/Madrid');page=context.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 def abrir(n,fecha):
  page.goto(BASE+f'?caso={n}&simular={fecha}');page.wait_for_selector('#board .jersey')
  return page.evaluate('''() => {let raw=window.FOOTBOKU_CASOS.find(c=>c.numero===Number(new URLSearchParams(location.search).get('caso'))), F=window.Footboku.para(raw.tamano || 6), c=F.preparar(JSON.parse(JSON.stringify(raw)),window.FOOTBOKU_PLANTILLA), sol=F.soluciones(c,null,1)[0];return {c,sol,cul:F.culpableDe(c,sol)};}''')
 def prueba(d,id,cell):
  numero=[p['id']for p in d['c']['jugadores']].index(id)
  page.locator('#accuse-choices button').nth(numero).click();page.locator(f'#proof-cell button[data-cell="{cell}"]').click();page.locator('#proof-confirm').click()
 def colocar(id,idx):
  page.locator('#players .player').filter(has=page.locator('.number',has_text=str(id))).filter(has_text='').first
  page.locator('#players .player').filter(has=page.locator('.number')).evaluate_all('(els,id)=>els.find(el=>el.querySelector(".number").textContent===String(id)).click()',id)
  page.locator('#board .cell').nth(idx).click()
 d=abrir(10,'2026-12-21');inicio=page.locator('#board .jersey').count();y=page.locator('#board').bounding_box()['y'];assert y<720,y
 assert not page.evaluate('document.documentElement.scrollWidth>innerWidth')
 page.screenshot(path=str(OUT/'movil-inicio.png'),full_page=False)
 page.locator('#early').click();mal=next(i for i in d['c']['contactoIdx']if i!=d['sol'][str(d['cul'])]);prueba(d,d['cul'],mal);assert not page.locator('#win').is_visible()
 for action in ['undo','reset']:
  if action=='undo' and page.locator('#undo').is_disabled():continue
  page.locator('#'+action).click()
  if action=='reset':page.locator('#reset-yes').click()
  assert not page.locator('#early').is_visible()
 page.reload();assert not page.locator('#early').is_visible()
 for id in d['c']['activos']:
  if str(id)not in d['c']['posicionesFijas']:colocar(id,d['sol'][str(id)])
 page.locator('#check').click();prueba(d,d['cul'],d['sol'][str(d['cul'])]);assert page.locator('#win').is_visible()
 page.reload();assert page.locator('#win').is_visible();assert page.locator('.step-controls button').count()==2
 page.locator('.step-controls button').nth(1).click();assert page.locator('.replay-frame').get_attribute('data-step')=='1'
 page.locator('#win').scroll_into_view_if_needed();page.screenshot(path=str(OUT/'movil-resultado.png'),full_page=False)
 text=page.locator('#share-preview').text_content();name=next(p['nombre']for p in d['c']['jugadores']if p['id']==d['cul']);assert name not in text
 assert d['sol'][str(d['cul'])] is not None
 info.append('Acusación incorrecta, recarga, reconstrucción final, repetición y resultado sin spoiler')
 for n,fecha,N in [(13,'2026-12-24',8),(14,'2026-12-25',7),(15,'2026-12-26',6)]:
  d=abrir(n,fecha);assert page.locator('#board .cell').count()==N*N
  if n==15:
   rival=next(r for r in d['c']['rivales']if not r.get('casilla'))
   antes=page.locator('#board .jersey').count();colocar(rival['id'],next(i for i in range(36)if i not in d['c']['dominiosIniciales'][rival['id']]and i not in d['c']['posicionesFijas'].values()));assert page.locator('#board .jersey').count()==antes
   assert 'foto' in page.locator('#status').text_content().lower()
  antes=page.locator('#board .jersey').count();page.locator('#early').click();prueba(d,d['cul'],d['sol'][str(d['cul'])]);assert page.locator('#win').is_visible();assert page.locator('#board .jersey').count()==antes
  page.reload();assert page.locator('#win').is_visible();assert page.locator('#board .jersey').count()==antes
  assert not page.evaluate('document.documentElement.scrollWidth>innerWidth')
  info.append(f'{N}×{N}, caso {n}: cierre anticipado sin autorrelleno y persistencia')
 # Unlock a genuine weekly inference by closing three cases from the same episode.
 for n,fecha in [(3,'2026-12-14'),(4,'2026-12-15'),(5,'2026-12-16')]:
  d=abrir(n,fecha);page.locator('#early').click();prueba(d,d['cul'],d['sol'][str(d['cul'])])
 page.locator('.season-fold').evaluate('(el)=>el.open=true');assert page.locator('.weekly-choices button').count()==4
 respuesta=page.evaluate("window.FootbokuSemana.expediente('2026-12-14').respuesta");page.locator('.weekly-choices button').nth(respuesta%4).click();assert 'no permite' in page.locator('#weekly-feedback').text_content()
 page.locator('.weekly-choices button').nth(respuesta-1).click();assert 'Expediente cerrado' in page.locator('#weekly-feedback').text_content()
 page.reload();page.locator('.season-fold').evaluate('(el)=>el.open=true');assert 'Expediente cerrado' in page.locator('#weekly-feedback').text_content()
 info.append('Expediente semanal: notas desbloqueadas, deducción y premio persistente')
 keys=page.evaluate('Object.keys(localStorage)');assert all(k.startswith('footboku-v4-')for k in keys)
 assert not errors,errors
 context.close();browser.close()
server.shutdown()
(OUT/'regresiones.json').write_text(json.dumps({'correcto':True,'comprobaciones':info,'erroresJavaScript':errors,'campoY390':y},ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps(info,ensure_ascii=False))
