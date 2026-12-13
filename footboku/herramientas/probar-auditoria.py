"""Regresiones de restauración y archivo semanal de 0.4.1."""
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
import http.server,functools,threading,json,sys
ROOT=Path(__file__).resolve().parents[1];OUT=Path(sys.argv[1])if len(sys.argv)>1 else ROOT/'evidencias-auditoria';OUT.mkdir(parents=True,exist_ok=True)
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(ROOT)));threading.Thread(target=server.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{server.server_port}/';report=[]
def abrir(p,n=10,f='2026-12-21'):
 p.goto(base+f'?caso={n}&simular={f}');p.wait_for_selector('#board .jersey')
 return p.evaluate('''n=>{const raw=window.FOOTBOKU_CASOS.find(c=>c.numero===n),F=window.Footboku.para(raw.tamano||6),c=F.preparar(JSON.parse(JSON.stringify(raw)),window.FOOTBOKU_PLANTILLA),s=F.soluciones(c,null,1)[0];return {c,s,id:F.culpableDe(c,s)};}''',n)
def cerrar(p,d):
 p.locator('#early').click();p.locator('#accuse-choices button').nth(d['c']['ids'].index(d['id'])).click();p.locator(f'#proof-cell button[data-cell="{d["s"][str(d["id"])]}"]').click();p.locator('#proof-confirm').click();p.wait_for_selector('#accusation',state='hidden');expect(p.locator('#win')).to_be_visible()
with sync_playwright()as pw:
 for motor in ['chromium','firefox','webkit']:
  b=getattr(pw,motor).launch();ctx=b.new_context();p=ctx.new_page();errores=[];p.on('pageerror',lambda e:errores.append(str(e)));d=abrir(p)
  p.locator('.data-panel').evaluate('(el)=>el.open=true')
  with p.expect_download()as dl:p.locator('#backup-export').click()
  anterior=OUT/f'antes-{motor}.json';dl.value.save_as(anterior);assert json.loads(anterior.read_text(encoding='utf-8'))['version']==2
  cerrar(p,d);p.locator('.step-controls button').nth(1).click();p.locator('#timer-toggle').click();assert p.locator('#var-opts svg').get_attribute('data-step')=='1';p.locator('.step-controls button').nth(0).click();assert p.locator('#var-opts svg').get_attribute('data-step')=='0';p.locator('.more').evaluate('(el)=>el.open=true');p.locator('#reveal-rest').click();p.locator('.step-controls button').nth(1).click();assert p.locator('#var-opts svg').get_attribute('data-step')=='1';assert p.locator('.step-controls button').count()==2
  p.locator('.data-panel').evaluate('(el)=>el.open=true');p.locator('#backup-file').set_input_files(anterior);p.wait_for_selector('#backup-preview',state='visible');p.locator('#backup-confirm').click();p.wait_for_selector('#win',state='visible');assert not p.locator('#early').is_visible()
  # A genuinely old-format backup remains valid for the unchanged 0.4.0 board.
  p.locator('.data-panel').evaluate('(el)=>el.open=true')
  with p.expect_download()as dl:p.locator('#backup-export').click()
  actual=OUT/f'actual-{motor}.json';dl.value.save_as(actual);legada=json.loads(actual.read_text(encoding='utf-8'));legada['version']=1;legada['catalogo']=p.evaluate('Object.fromEntries(window.FOOTBOKU_CASOS.map(c=>[c.numero,c.firma]))')
  for k,v in legada['datos'].items():
   if k.startswith('caso-'):v.pop('revision',None)
   if k=='estadisticas-v1':
    for r in v['resueltos'].values():r.pop('revision',None)
  file=OUT/f'legada-{motor}.json';file.write_text(json.dumps(legada),encoding='utf-8');otro=b.new_context();q=otro.new_page();q.on('pageerror',lambda e:errores.append(str(e)));abrir(q);q.locator('.data-panel').evaluate('(el)=>el.open=true');q.locator('#backup-file').set_input_files(file);q.wait_for_selector('#backup-preview',state='visible');q.locator('#backup-confirm').click();q.wait_for_selector('#win',state='visible');otro.close()
  p.evaluate("localStorage.setItem('footboku-v4-semanas','null')")
  for n,f in [(3,'2026-12-14'),(4,'2026-12-15'),(5,'2026-12-16')]:cerrar(p,abrir(p,n,f))
  p.locator('.season-fold').evaluate('(el)=>el.open=true');assert p.locator('.weekly-choices button').count()==4
  respuesta=p.evaluate("window.FootbokuSemana.expediente('2026-12-14').respuesta");p.locator('.weekly-choices button').nth(respuesta-1).click();assert 'Expediente cerrado' in p.locator('#weekly-feedback').text_content();assert not errores,errores
  catalogo=p.evaluate('window.FOOTBOKU_CASOS');[c.pop('revision',None)for c in catalogo]
  parcial=b.new_context();r=parcial.new_page();r.on('pageerror',lambda e:errores.append(str(e)));r.add_init_script("localStorage.setItem('footboku-v4-caso-10','preservar')");r.route('**/casos.js',lambda route:route.fulfill(content_type='application/javascript',body='window.FOOTBOKU_CASOS = '+json.dumps(catalogo)+';'));r.goto(base+'?caso=10&simular=2026-12-21');r.get_by_role('button',name='Recargar el juego',exact=True).wait_for();assert r.evaluate("localStorage.getItem('footboku-v4-caso-10')")=='preservar';assert not errores,errores;parcial.close()
  ctx.close();b.close();report.append({'motor':motor,'copiaAntiguaConservaVictoria':True,'copia040Aceptada':True,'archivoSemanalNuloRecuperado':True,'catalogoParcialNoSobrescribeProgreso':True,'repeticionTrasCambiarTiempoYRevelar':True,'erroresJavaScript':errores});print('OK: '+motor)
server.shutdown();(OUT/'auditoria-navegadores.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
