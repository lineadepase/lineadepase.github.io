const {test,expect}=require('@playwright/test');
const AxeBuilder=require('@axe-core/playwright').default;
const fs=require('node:fs/promises');
test.beforeEach(async({page})=>{await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());});
test('accesibilidad automática de inicio y áreas con sus controles activos',async({page},info)=>{
 const paths=['inicio','datalab','museo','play','zaragoza','pro','studio','media','pasaporte'];
 if(info.project.use.viewport.width>=1000)paths.push('historico-videos','historico-jornada','historico-archivo','historico-perfiles');
 const legacy={'historico-videos':'/videos/','historico-jornada':'/proyectos/real-zaragoza/jornada-13.html','historico-archivo':'/archivo-visual/','historico-perfiles':'/proyectos/liga-f-perfiles/'};
 for(const area of paths){
  const url=legacy[area]||(process.env.LDP_CANDIDATE_DIR?(area==='inicio'?'/':'/'+area+'/'):'/datalab-prototipo/'+area+'/');
  await page.goto(url);
  if(legacy[area]){await expect(page.locator('[data-preferencias-cookies]')).toBeVisible();const panel=page.locator('section.consentimiento');if(await panel.isVisible())await panel.getByRole('button',{name:'Rechazar',exact:true}).click();}
  const results=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();
  await fs.writeFile(info.outputPath('axe-'+area+'.json'),JSON.stringify({url:page.url(),violations:results.violations,incomplete:results.incomplete},null,2));
  expect(results.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))})),area).toEqual([]);
 }
});


test('candidata conserva las rutas previas y prepara metadatos de las nuevas',async({page,request},info)=>{
 test.skip(!process.env.LDP_CANDIDATE_DIR,'Necesita copia de candidata');
 const inventory=require('../../../documentacion/linea2-inventario.json');
 const j15=await request.get('/proyectos/real-zaragoza/previa-jornada-15.html');expect(j15.status()).toBe(200);
 expect(await j15.text()).toContain('Real Zaragoza–Águilas: el líder vuelve a casa');
 for(const item of inventory.rutas.filter(r=>r.en_sitemap)){
  const response=await request.get(item.ruta);expect(response.status(),item.ruta).toBe(200);
  expect(await response.text(),item.ruta).toContain('href="'+item.canonical+'"');
 }
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 for(const area of ['','datalab','museo','play','zaragoza','pro','studio','media','pasaporte']){
  await page.goto('/'+(area?area+'/':''));
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href','https://lineadepase.com/'+(area?area+'/':''));
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content','https://lineadepase.com/'+(area?area+'/':''));
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content',area==='pasaporte'?'noindex,follow':'index,follow');
  expect(await page.locator('meta[name="description"]').getAttribute('content')).not.toContain('desarrollo');
  if(['','zaragoza','media'].includes(area))await page.screenshot({path:info.outputPath('candidata-'+(area||'inicio')+'.png'),fullPage:true,style:'nav{position:static!important;}',animations:'disabled'});
 }
 const sitemap=await(await request.get('/sitemap.xml')).text();expect((sitemap.match(/<loc>/g)||[]).length).toBe(70);expect(sitemap).toContain('https://lineadepase.com/proyectos/real-zaragoza/previa-jornada-15.html');expect(sitemap).not.toContain('https://lineadepase.com/pasaporte/');expect(sitemap).not.toContain('https://lineadepase.com/aviso-legal/');
 await page.goto('/condiciones-de-uso/');await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content','index,follow');await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href','https://lineadepase.com/condiciones-de-uso/');
 await page.goto('/privacidad/');await expect(page.locator('main')).toContainText('datos de eventos durante 2 meses');await expect(page.locator('main')).toContainText('datos de usuario durante 14 meses');await expect(page.locator('main')).toContainText('interacciones con formularios');await expect(page.locator('main')).toContainText('contacto@lineadepase.com');await expect(page.locator('main')).toContainText('Cloudflare Email Routing');await expect(page.locator('main')).toContainText('Microsoft Outlook');await expect(page.locator('main')).not.toContainText(/@hotmail\.com/i);
 await page.goto('/aviso-legal/');await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content','noindex,follow');await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href','https://lineadepase.com/aviso-legal/');await expect(page.locator('main')).toContainText('contacto@lineadepase.com');await expect(page.locator('main')).not.toContainText(/@hotmail\.com/i);
 await expect(page.getByText('Borrador pendiente de datos del titular.')).toBeVisible();
 for(const path of ['/','/sobre-mi/','/condiciones-de-uso/','/privacidad/','/aviso-legal/']){await page.goto(path);await expect(page.locator('footer').getByRole('link',{name:'Condiciones de uso'})).toHaveCount(1);await expect(page.locator('footer').getByRole('link',{name:'Aviso legal'})).toHaveCount(1);}
 await page.goto('/contacto/');await expect(page).toHaveURL(url=>url.pathname==='/sobre-mi/'&&url.hash==='#contacto');
 await page.goto('/play/');await page.locator('[data-resource="ciegas"]').getByRole('link').click();
 await expect(page.locator('[data-preferencias-cookies]')).toBeVisible();const panel=page.locator('section.consentimiento');if(await panel.isVisible())await panel.getByRole('button',{name:'Rechazar',exact:true}).click();
 await page.getByRole('link',{name:'Volver a Juegos →',exact:true}).click();await expect(page).toHaveURL(url=>url.pathname==='/play/');
 expect(errors).toEqual([]);
});

test('la navegación común explica y agrupa las áreas sin ocultar las rutas',async({page})=>{
 test.skip(!process.env.LDP_CANDIDATE_DIR,'Necesita copia de candidata');
 const nav=page.getByRole('navigation',{name:'Navegación principal'});
 await page.goto('/');
 await expect(nav.locator(':scope > a')).toHaveText(['Inicio','DataLab','Zaragoza','Pasaporte']);
 await expect(nav.locator('details.nav-group')).toHaveCount(2);
 await nav.getByText('Descubrir',{exact:true}).click();
 await expect(nav.getByRole('link',{name:/^Museo Historia y archivo/})).toBeVisible();
 await expect(nav.getByRole('link',{name:/^Juegos Retos y trivial/})).toBeVisible();
 await expect(nav.getByRole('link',{name:/^Media Vídeos, artículos/})).toBeVisible();
 await nav.getByRole('link',{name:/^Museo Historia/}).click();
 await expect(page).toHaveURL(/\/museo\/$/);
 await expect(nav.locator('details[open]')).toHaveCount(1);
 await nav.getByText('Recursos',{exact:true}).click();
 await expect(nav.getByRole('link',{name:/^Pro Método y proyectos/})).toBeVisible();
 await expect(nav.getByRole('link',{name:/^Studio Crear láminas/})).toBeVisible();
 await nav.getByRole('link',{name:/^Pro Método/}).click();
 await expect(page).toHaveURL(/\/pro\/$/);
 await expect(nav.locator('details[open] summary')).toHaveText('Recursos');
 for(const path of ['/videos/','/archivo-visual/','/proyectos/real-zaragoza/']){
  await page.goto(path);
  const consent=page.locator('section.consentimiento');
  if(await consent.isVisible())await consent.getByRole('button',{name:'Rechazar',exact:true}).click();
  const mobileMenu=page.getByRole('button',{name:'Menú',exact:true});
  if(await mobileMenu.count()&&await mobileMenu.isVisible())await mobileMenu.click();
  await expect(page.getByRole('navigation',{name:'Navegación principal'})).toBeVisible();
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href',new RegExp(path.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'$'));
 }
});

test('la ficha de Copa conserva la previa y presenta el resultado contrastado',async({page})=>{
 const path='/proyectos/real-zaragoza/previa-copa-burgos-20261203.html';
 const response=await page.goto(path);expect(response.status()).toBe(200);
 await expect(page.getByRole('heading',{level:1,name:'Real Zaragoza 5–0 Burgos CF: noche de Copa en el Ibercaja Estadio'})).toBeVisible();
 const state=page.locator('.estado-partido-detalle');
 await expect(state).toHaveAttribute('data-resultado-confirmado','true');
 await expect(state).toHaveAttribute('data-marcador','5–0');
 await expect(page.getByRole('link',{name:'ficha oficial del partido',exact:true})).toBeVisible();
 await expect(page.getByRole('link',{name:'crónica oficial del Real Zaragoza',exact:true})).toBeVisible();
 await expect(page.locator('.resultado-confirmado')).toContainText('5–0');
 await expect(page.getByRole('link',{name:'Copa · Burgos'})).toBeVisible();
 const image=page.locator('figure.imagen-editorial-previa img').first();
 await expect(image).toBeVisible();
 expect(await image.evaluate(node=>node.complete&&node.naturalWidth>0)).toBe(true);
 await page.goto(process.env.LDP_CANDIDATE_DIR?'/zaragoza/':'/datalab-prototipo/zaragoza/');
 await expect(page.getByRole('link',{name:'Copa · Burgos'})).toHaveCount(0);
 await expect(page.getByRole('link',{name:'Leer la previa del partido →'})).toHaveCount(0);
});

test('el marco de 2.0 no desplaza la página en horizontal',async({page})=>{
 test.skip(!process.env.LDP_CANDIDATE_DIR,'Necesita copia de candidata');
 for(const path of ['/','/datalab/','/museo/','/play/','/zaragoza/','/pro/','/studio/','/media/','/pasaporte/']){
  await page.goto(path);
  const width=await page.evaluate(()=>({viewport:document.documentElement.clientWidth,content:document.documentElement.scrollWidth,offenders:[...document.querySelectorAll('body *')].map(el=>{const r=el.getBoundingClientRect();return{tag:el.tagName,id:el.id,cls:typeof el.className==='string'?el.className:'',left:Math.round(r.left),right:Math.round(r.right),width:Math.round(r.width),scroll:el.scrollWidth,client:el.clientWidth,overflow:getComputedStyle(el).overflowX};}).filter(el=>el.right>innerWidth+2&&el.width>40).sort((a,b)=>b.right-a.right).slice(0,12)}));
  expect(width.content,`${path}: contenido ${width.content}px, ventana ${width.viewport}px; desbordes: ${JSON.stringify(width.offenders)}`).toBeLessThanOrEqual(width.viewport);
 }
});

test('teclado e impresión conservan el acceso y las explicaciones',async({page},info)=>{
 const prefix=process.env.LDP_CANDIDATE_DIR?'':'/datalab-prototipo';
 await page.goto(prefix+'/datalab/');await page.keyboard.press('Tab');await expect(page.locator('.skip')).toBeFocused();
 await page.keyboard.press('Enter');await expect(page.locator('#contenido')).toBeFocused();
 const first=page.locator('main details').first();await expect(first).not.toHaveAttribute('open');
 await page.evaluate(()=>window.dispatchEvent(new Event('beforeprint')));await page.emulateMedia({media:'print'});
 await expect(page.locator('nav[aria-label="Áreas de Línea de Pase"]')).toBeHidden();await expect(page.locator('.page-index')).toBeHidden();await expect(first).toHaveAttribute('open','');
 await expect(page.locator('#datalab')).toHaveCSS('background-color','rgb(255, 255, 255)');
 await page.screenshot({path:info.outputPath('impresion-datalab.png'),fullPage:true,animations:'disabled'});
 await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')));await page.emulateMedia({media:'screen'});await expect(first).not.toHaveAttribute('open');
});

test('primera carga mide recursos reales y no envía datos a servicios externos',async({page},info)=>{
 const responses=[];page.on('response',r=>responses.push(r));
 const url=process.env.LDP_CANDIDATE_DIR?'/':'/datalab-prototipo/inicio/';await page.goto(url);
 const resources=await Promise.all(responses.map(async r=>({url:r.url(),status:r.status(),bytes:Number(await r.headerValue('content-length')||0)})));
 const navigation=await page.evaluate(()=>{const e=performance.getEntriesByType('navigation')[0];return e?{domContentLoaded:e.domContentLoadedEventEnd,response:e.responseEnd}:null;});
 const total=resources.reduce((a,r)=>a+r.bytes,0);
 await fs.writeFile(info.outputPath('rendimiento-local.json'),JSON.stringify({url:page.url(),resources,totalBodyBytes:total,navigation,limitacion:'Servidor estático local, sin compresión ni red móvil; no son métricas de campo.'},null,2));
 expect(total).toBeGreaterThan(10000);expect(total).toBeLessThan(1024*1024);
 expect(resources.every(r=>new URL(r.url).hostname==='127.0.0.1')).toBe(true);
});

test('sin almacenamiento se conserva la nota en pantalla y se informa del fallo',async({page})=>{
 await page.addInitScript(()=>{Storage.prototype.setItem=function(){throw new DOMException('Bloqueado en la prueba','SecurityError');};});
 const prefix=process.env.LDP_CANDIDATE_DIR?'':'/datalab-prototipo';await page.goto(prefix+'/pasaporte/');
 await page.locator('#nota').fill('Mi nota sigue disponible para descargar.');
 await expect(page.locator('#guardado')).toContainText('No se puede guardar');await expect(page.locator('#nota')).toHaveValue('Mi nota sigue disponible para descargar.');
 const download=page.waitForEvent('download');await page.locator('#exportar').click();expect((await fs.readFile(await(await download).path(),'utf8'))).toContain('Mi nota sigue disponible');
});
