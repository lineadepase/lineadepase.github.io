"""Confirmación real por ratón y teclado. No usa clics forzados ni reintentos.
python footboku/herramientas/probar-confirmacion.py [carpeta-evidencias]
"""
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
import http.server,threading,functools,json,sys

if hasattr(sys.stdout,'reconfigure'):sys.stdout.reconfigure(encoding='utf-8')
ROOT=Path(__file__).resolve().parents[1]
OUT=Path(sys.argv[1])if len(sys.argv)>1 else ROOT/'evidencias-confirmacion'
OUT.mkdir(parents=True,exist_ok=True)
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(ROOT)))
threading.Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}/'
report=[]
try:
 with sync_playwright()as pw:
  for motor in ['chromium','firefox','webkit']:
   b=getattr(pw,motor).launch()
   try:
    for numero,fecha in [(10,'2026-12-21'),(13,'2026-12-24'),(14,'2026-12-25')]:
     for width in [390,1280]:
      for correcta in [True,False]:
       for metodo in ['teclado','raton']:
        ctx=b.new_context(viewport={'width':width,'height':844},timezone_id='America/Los_Angeles',reduced_motion='reduce')
        p=ctx.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
        try:
         p.goto(base+f'?caso={numero}&simular={fecha}');p.wait_for_selector('#board .jersey')
         d=p.evaluate('''n=>{const raw=window.FOOTBOKU_CASOS.find(c=>c.numero===n),F=window.Footboku.para(raw.tamano||6),c=F.preparar(JSON.parse(JSON.stringify(raw)),window.FOOTBOKU_PLANTILLA),s=F.soluciones(c,null,1)[0];return {c,s,id:F.culpableDe(c,s)};}''',numero)
         # Repeat the contrast + reload sequence from the failing quality check.
         p.locator('.preferences').evaluate('(el)=>el.open=true');p.locator('#pref-contraste').check();p.reload();p.wait_for_selector('#board .jersey')
         p.locator('#early').click();id=d['id']if correcta else next(i for i in d['c']['ids']if i!=d['id'])
         candidate=p.locator('#accuse-choices button').nth(d['c']['ids'].index(id))
         candidate.press('Enter')if metodo=='teclado'else candidate.click()
         expect(candidate).to_have_attribute('aria-pressed','true')
         cell=d['s'][str(d['id'])];proof=p.locator(f'#proof-cell button[data-cell="{cell}"]')
         proof.press('Enter')if metodo=='teclado'else proof.click()
         expect(proof).to_have_attribute('aria-pressed','true')
         if metodo=='teclado':expect(proof).to_be_focused()
         confirm=p.locator('#proof-confirm');expect(confirm).to_be_enabled()
         confirm.press('Enter')if metodo=='teclado'else confirm.click()
         expect(p.locator('#accusation')).to_be_hidden()
         expect(p.locator('#win')).to_be_visible()if correcta else expect(p.locator('#win')).to_be_hidden()
         stored=p.evaluate('n=>JSON.parse(localStorage.getItem("footboku-v4-caso-"+n+"-intento"))',numero)
         assert stored['id']==id and stored['casilla']==cell and stored['correcta']is correcta
         p.reload();p.wait_for_selector('#board .jersey');expect(p.locator('#early')).to_be_hidden()
         expect(p.locator('#win')).to_be_visible()if correcta else expect(p.locator('#win')).to_be_hidden()
         assert not errors,errors
         report.append({'motor':motor,'caso':numero,'ancho':width,'metodo':metodo,'acusacionCorrecta':correcta,'correcto':True})
        except Exception:
         name=f'{motor}-{numero}-{width}-{metodo}-{correcta}'
         evidence=p.evaluate('''()=>({summary:document.getElementById('proof-summary')?.textContent,status:document.getElementById('status')?.textContent,focused:document.activeElement?.outerHTML,confirmDisabled:document.getElementById('proof-confirm')?.disabled,proof:[...document.querySelectorAll('#proof-cell button')].map(b=>({cell:b.dataset.cell,selected:b.getAttribute('aria-pressed')}))})''')
         (OUT/(name+'.json')).write_text(json.dumps({'estado':evidence,'erroresJS':errors},ensure_ascii=False,indent=2),encoding='utf-8')
         p.screenshot(path=str(OUT/(name+'.png')),full_page=False)
         raise
        finally:ctx.close()
    print('✓ '+motor+': ratón, teclado, foco, tres tamaños de tablero, aciertos, errores y recarga',flush=True)
   finally:b.close()
 (OUT/'confirmacion.json').write_text(json.dumps({'correcto':True,'recorridos':report},ensure_ascii=False,indent=2),encoding='utf-8')
finally:server.shutdown();server.server_close()
