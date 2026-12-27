"""Pruebas del paquete de calidad en Chromium, Firefox y WebKit.
   python herramientas/probar-calidad.py evidencias-calidad
"""
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
import http.server,threading,functools,json,sys
if hasattr(sys.stdout,'reconfigure'):sys.stdout.reconfigure(encoding='utf-8')
ROOT=Path(__file__).resolve().parents[1];OUT=Path(sys.argv[1])if len(sys.argv)>1 else ROOT/'evidencias-calidad';OUT.mkdir(parents=True,exist_ok=True)
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(ROOT)));threading.Thread(target=server.serve_forever,daemon=True).start();URL=f'http://127.0.0.1:{server.server_port}/?caso=10&simular=2026-12-21';NS='footboku-v4-';report=[]
def datos(p):return p.evaluate('''() => {let raw=window.FOOTBOKU_CASOS[9],F=window.Footboku,c=F.preparar(JSON.parse(JSON.stringify(raw)),window.FOOTBOKU_PLANTILLA),s=F.soluciones(c,null,1)[0];return {c,s,id:F.culpableDe(c,s)};}''')
def acusar(p,d,correcta=True):
 etapa='responsable'
 try:
  p.locator('#early').click();sospechoso=p.locator('#accuse-choices button').nth(d['c']['ids'].index(d['id']));sospechoso.click();expect(sospechoso).to_have_attribute('aria-pressed','true')
  etapa='casilla';i=d['s'][str(d['id'])]if correcta else next(i for i in d['c']['contactoIdx']if i!=d['s'][str(d['id'])]);casilla=p.locator(f'#proof-cell button[data-cell="{i}"]');casilla.click();expect(casilla).to_have_attribute('aria-pressed','true')
  etapa='confirmacion';expect(p.locator('#proof-confirm')).to_be_enabled();p.locator('#proof-confirm').click();expect(p.locator('#accusation')).to_be_hidden()
 except Exception:
  # Conserva el fallo original; la evidencia no repite ni fuerza la interacción.
  try:
   nombre=f'acusacion-{p.context.browser.browser_type.name}-{correcta}'
   estado=p.evaluate('''()=>({resumen:document.getElementById('proof-summary')?.textContent,estado:document.getElementById('status')?.textContent,foco:document.activeElement?.id,confirmarDesactivado:document.getElementById('proof-confirm')?.disabled,otraPestana:document.getElementById('sync-note')?.hidden===false,casillas:[...document.querySelectorAll('#proof-cell button')].map(b=>({casilla:b.dataset.cell,elegida:b.getAttribute('aria-pressed')})),sospechosos:[...document.querySelectorAll('#accuse-choices button')].map(b=>({texto:b.textContent,elegido:b.getAttribute('aria-pressed')}))})''')
   (OUT/f'{nombre}.json').write_text(json.dumps({'etapa':etapa,'estado':estado},ensure_ascii=False,indent=2),encoding='utf-8');p.screenshot(path=str(OUT/f'{nombre}.png'),full_page=False)
  except Exception as e:print('No se pudo guardar la evidencia de acusación: '+str(e))
  raise
with sync_playwright()as pw:
 for motor in ['chromium','firefox','webkit']:
  browser=getattr(pw,motor).launch();errors=[];remote=[]
  for width in [320,390,768,1280]:
   ctx=browser.new_context(viewport={'width':width,'height':844},timezone_id='America/Los_Angeles',reduced_motion='reduce');p=ctx.new_page();p.on('pageerror',lambda e:errors.append(str(e)));p.goto(URL);p.wait_for_selector('#board .jersey')
   assert p.locator('#board [role=row]').count()==6;assert p.locator('#board').get_attribute('aria-rowcount')=='6';assert not p.evaluate('document.documentElement.scrollWidth>innerWidth'),(motor,width)
   assert p.locator('#title').inner_text()=='El banderín torcido';assert not p.locator('#tutorial').is_visible()
   p.locator('#board .cell').nth(0).focus();p.keyboard.press('Control+End');assert p.locator('#board .cell').nth(35).evaluate('(el)=>el===document.activeElement');p.keyboard.press('Home');assert p.locator('#board .cell').nth(30).evaluate('(el)=>el===document.activeElement')
   if width==320:
    p.locator('#hint').click();p.locator('#reset').click();p.locator('#reset-yes').click();assert '1 pista usada' in p.locator('#counter').text_content()
   d=datos(p);p.locator('#early').click();p.locator('#accuse-choices button').nth(0).click();fuera=next(i for i in range(36)if i not in d['c']['contactoIdx']);p.locator('#board .cell').nth(fuera).click();assert p.locator('#proof-confirm').is_disabled();p.keyboard.press('Escape');assert not p.locator('#accusation').is_visible()
   p.locator('.preferences').evaluate('(el)=>el.open=true');p.locator('#pref-contraste').check();p.reload();assert p.locator('body').evaluate('(el)=>el.classList.contains("high-contrast")')
   if width==390:
    p.screenshot(path=str(OUT/f'{motor}-movil.png'),full_page=False);acusar(p,d);expect(p.locator('#win')).to_be_visible()
    p.locator('.step-controls button').nth(1).click();assert p.locator('.replay-frame').get_attribute('data-step')=='1';assert p.locator('.replay-path').evaluate('(el)=>getComputedStyle(el).animationName')=='none'
    p.locator('#feedback-panel').evaluate('(el)=>el.open=true');p.locator('#feedback-difficulty').select_option('justa');p.locator('#feedback-return').select_option('si');p.locator('#feedback-text').fill('<img src=x onerror="window.inyectado=true">');p.locator('#feedback-form button').click();assert not p.evaluate('window.inyectado===true')
    p.locator('.data-panel').evaluate('(el)=>el.open=true');p.locator('#pref-prueba').check()
    with p.expect_download()as dl:p.locator('#backup-export').click()
    copia=OUT/f'copia-{motor}.json';dl.value.save_as(copia);contenido=json.loads(copia.read_text(encoding='utf-8'));assert len(contenido['datos']['visitas'])==1
    ctx2=browser.new_context(viewport={'width':390,'height':844});q=ctx2.new_page();q.on('pageerror',lambda e:errors.append(str(e)));q.goto(URL);q.wait_for_selector('#board .jersey');acusar(q,d,False);assert not q.locator('#win').is_visible()
    q.evaluate("localStorage.setItem('otra-aplicacion','conservar')");q.locator('.data-panel').evaluate('(el)=>el.open=true')
    mala=json.loads(copia.read_text(encoding='utf-8'));mala['catalogo']['10']='otra-edicion';mal=OUT/f'invalida-{motor}.json';mal.write_text(json.dumps(mala),encoding='utf-8');q.locator('#backup-file').set_input_files(mal);q.wait_for_function("document.getElementById('backup-status').textContent.includes('No se ha importado nada')");assert not q.locator('#backup-preview').is_visible()
    q.locator('#backup-file').set_input_files(copia);q.wait_for_selector('#backup-preview',state='visible');q.locator('#backup-confirm').click();q.wait_for_selector('#win',state='visible');assert q.evaluate("JSON.parse(localStorage.getItem('"+NS+"caso-10-intento')).correcta")is False;assert q.evaluate("localStorage.getItem('otra-aplicacion')")=='conservar'
    assert q.locator('body').evaluate('(el)=>el.classList.contains("high-contrast")');ctx2.close()
    p.locator('#win').scroll_into_view_if_needed();p.screenshot(path=str(OUT/f'{motor}-resultado.png'),full_page=False)
   # Enlarged 8×8 stays inside its own scroll region.
   p.goto(URL.replace('caso=10&simular=2026-12-21','caso=13&simular=2026-12-24'));p.wait_for_selector('#board .jersey');p.locator('.preferences').evaluate('(el)=>el.open=true');p.locator('#pref-ampliar').check();assert not p.evaluate('document.documentElement.scrollWidth>innerWidth');assert p.locator('#board .cell').nth(0).bounding_box()['width']>=44
   ctx.close();report.append({'motor':motor,'ancho':width,'correcto':True})
  # With storage writes blocked, a confirmed attempt still lasts for this session.
  ctx=browser.new_context();p=ctx.new_page();p.on('pageerror',lambda e:errors.append(str(e)));p.add_init_script("Storage.prototype.setItem=function(){throw new DOMException('Bloqueado','QuotaExceededError');}");p.goto(URL);p.wait_for_selector('#board .jersey');d=datos(p);acusar(p,d,False);assert not p.locator('#early').is_visible();p.locator('#reset').click();p.locator('#reset-yes').click();assert not p.locator('#early').is_visible();assert p.locator('#storage-note').is_visible();p.locator('.data-panel').evaluate('(el)=>el.open=true')
  with p.expect_download()as dl:p.locator('#backup-export').click()
  mem=OUT/f'sin-almacenamiento-{motor}.json';dl.value.save_as(mem);assert json.loads(mem.read_text(encoding='utf-8'))['datos']['caso-10-intento']['correcta']is False
  ctx.close();assert not errors,errors;browser.close();print('✓ '+motor+': 4 tamaños, teclado, preferencias, copias, valoración y almacenamiento bloqueado')
server.shutdown();(OUT/'calidad-navegadores.json').write_text(json.dumps({'correcto':True,'matriz':report,'limite':'WebKit de escritorio no sustituye una prueba en un iPhone real.'},ensure_ascii=False,indent=2),encoding='utf-8')
