"""Cierre, controles secundarios y continuación real, con los tres navegadores."""
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
import http.server,threading,functools,json,sys
if hasattr(sys.stdout,'reconfigure'):sys.stdout.reconfigure(encoding='utf-8')
ROOT=Path(__file__).resolve().parents[1]
OUT=Path(sys.argv[1])if len(sys.argv)>1 else ROOT/'evidencias-finales'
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
    for width in [390,1280]:
     ctx=b.new_context(viewport={'width':width,'height':844},accept_downloads=True)
     p=ctx.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
     p.goto(base+'?caso=10&simular=2026-12-21');p.wait_for_selector('#board .jersey')
     expect(p.locator('#archive-next')).to_be_hidden();expect(p.locator('#excuse')).to_be_hidden()
     expect(p.locator('#weekly-case')).to_be_hidden();expect(p.locator('#case-reward')).to_be_hidden()
     d=p.evaluate('''()=>{const r=window.FOOTBOKU_CASOS.find(c=>c.numero===10),F=window.Footboku.para(r.tamano||6),c=F.preparar(JSON.parse(JSON.stringify(r)),window.FOOTBOKU_PLANTILLA),s=F.soluciones(c,null,1)[0];return {c,s,id:F.culpableDe(c,s)};}''')
     p.locator('#early').click();p.locator('#accuse-choices button').nth(d['c']['ids'].index(d['id'])).click()
     p.locator(f'#proof-cell button[data-cell="{d["s"][str(d["id"]) ]}"]').click();p.locator('#proof-confirm').click()
     expect(p.locator('#win')).to_be_visible();expect(p.locator('#excuse')).to_contain_text('banderín estaba torcido')
     expect(p.locator('#share')).to_be_visible()
     expect(p.locator('#weekly-case')).to_be_hidden();expect(p.locator('#case-reward')).to_be_hidden()
     assert p.locator('#open-weekly').count()==0
     assert p.locator('details.more #weekly-case').count()==1
     assert p.locator('details.more #case-reward').count()==1
     for id in ['copy','image','challenge']:expect(p.locator('#'+id)).to_be_hidden()
     expect(p.locator('#archive-next-link')).to_contain_text('#1 ·');expect(p.locator('#teaser')).to_be_visible()
     # Primary control still copies when native sharing is unavailable.
     p.evaluate('''()=>{Object.defineProperty(navigator,'share',{value:undefined,configurable:true});Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>window.copied=t},configurable:true});}''')
     p.locator('#share').click();p.wait_for_function('window.copied?.includes("caso=10")')
     assert d['c']['jugadores'][d['c']['ids'].index(d['id'])]['nombre'] not in p.evaluate('window.copied')
     p.locator('details.more > summary').press('Enter')
     expect(p.locator('#weekly-case')).to_be_visible();expect(p.locator('#case-reward')).to_be_visible()
     expect(p.locator('#weekly-case')).to_contain_text('1/3 expedientes cerrados')
     expect(p.locator('#case-reward')).to_contain_text('Ficha #10')
     semana=p.evaluate('localStorage.getItem("footboku-v4-semanas")')
     p.locator('details.more > summary').press('Enter');expect(p.locator('#weekly-case')).to_be_hidden()
     assert p.evaluate('localStorage.getItem("footboku-v4-semanas")')==semana
     p.locator('details.more > summary').click();p.locator('#copy').click()
     with p.expect_download()as download:p.locator('#image').click()
     assert download.value.suggested_filename.endswith('.png')
     p.locator('#challenge').click();expect(p.locator('#challenge-output')).to_be_visible()
     assert 'reto=' in p.locator('#challenge-link').input_value()
     p.reload();p.wait_for_selector('#win',state='visible');expect(p.locator('#excuse')).to_contain_text('banderín estaba torcido')
     expect(p.locator('#weekly-case')).to_be_hidden();expect(p.locator('#case-reward')).to_be_hidden()
     # Completed cases are skipped; malformed revisions do not hide pending cases.
     p.evaluate('''()=>{const s=JSON.parse(localStorage.getItem('footboku-v4-estadisticas-v1'));for(const c of window.FOOTBOKU_CASOS.filter(c=>c.fecha<='2026-12-21'))s.resueltos[c.numero]={revision:c.revision,fecha:c.fecha,segundos:1,pistas:0,fallos:0};localStorage.setItem('footboku-v4-estadisticas-v1',JSON.stringify(s));}''')
     p.reload();p.wait_for_selector('#win',state='visible');expect(p.locator('#archive-next')).to_be_hidden();expect(p.locator('#teaser')).to_be_visible()
     p.evaluate('''()=>{const s=JSON.parse(localStorage.getItem('footboku-v4-estadisticas-v1'));s.resueltos[3].revision='incompatible';localStorage.setItem('footboku-v4-estadisticas-v1',JSON.stringify(s));}''')
     p.reload();p.wait_for_selector('#win',state='visible');expect(p.locator('#archive-next-link')).to_contain_text('#3 ·')
     p.locator('#archive-next-link').click();expect(p.locator('#title')).to_have_text('La excursión del portero');expect(p.locator('#win')).to_be_hidden()
     assert 'simular=2026-12-21' in p.url and 'reto=' not in p.url
     assert not errors,errors
     report.append({'motor':motor,'ancho':width,'correcto':True});ctx.close()
    print('✓ '+motor+': cierre, compartir, imagen, reto, recarga y archivo',flush=True)
   finally:b.close()
 (OUT/'finales.json').write_text(json.dumps({'correcto':True,'recorridos':report},ensure_ascii=False,indent=2),encoding='utf-8')
finally:server.shutdown();server.server_close()
