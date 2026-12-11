const {test,expect}=require('@playwright/test');
const AxeBuilder=require('@axe-core/playwright').default;
const fs=require('node:fs/promises');
test('museo mantiene separados los años y el texto; Machine Learning muestra impresión funcional',async({page})=>{
 test.skip(!process.env.LDP_CANDIDATE_DIR,'Necesita copia de candidata');
 await page.goto('/museo/');
 const rows=page.locator('.history-timeline>article');
 expect(await rows.count()).toBeGreaterThan(10);
 for(const row of await rows.all()){
  const bounds=await row.evaluate(el=>{const year=el.querySelector('.history-year').getBoundingClientRect(),entry=el.querySelector('.history-entry').getBoundingClientRect();return {yearRight:year.right,textLeft:entry.left};});
  expect(bounds.textLeft,`el año ${await row.locator('.history-year').textContent()} no debe invadir el texto`).toBeGreaterThanOrEqual(bounds.yearRight);
 }
 await page.goto('/proyectos/ml-tabla/');
 const print=page.locator('[data-imprimir-pagina]');
 await expect(print).toBeVisible();
 await expect(print).toHaveText('Imprimir / Guardar en PDF');
 await expect(print).toHaveCSS('min-height','44px');
 await page.evaluate(()=>window.print=()=>window.__printCalled=true);
 await print.click();
 await expect.poll(()=>page.evaluate(()=>window.__printCalled===true)).toBeTruthy();
 await page.emulateMedia({media:'print'});
 await expect(page.locator('.ml-page-actions')).toBeHidden();
 await expect(page.locator('header.page-intro h1')).toBeVisible();
 await expect(page.locator('.ml-hero')).toBeVisible();
 await expect(page.locator('.ml-chart img').first()).toBeVisible();
 await page.goto('/pro/');
 await page.emulateMedia({media:'print'});
 await expect(page.locator('main h1')).toBeVisible();
 await expect(page.locator('main .pro-workbench')).toBeVisible();
 const dimensions=await page.evaluate(()=>({viewport:innerWidth,document:document.documentElement.scrollWidth}));
 expect(dimensions.document,`desbordamiento horizontal en ${dimensions.viewport}px`).toBeLessThanOrEqual(dimensions.viewport);
});
// El WebKit de Windows no recorre enlaces con Tab en esta configuración; CI sí prueba la secuencia real.
const avanzarFoco=(page,destino)=>process.env.LDP_ENGINE==='webkit'&&process.platform==='win32'?destino.focus():page.keyboard.press('Tab');
test.beforeEach(async({page})=>{await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());});
test('estudio Elo: sensibilidad, fuentes, compartir y lectura adaptable',async({page})=>{
 test.skip(!process.env.LDP_CANDIDATE_DIR,'Necesita copia de candidata');
 await page.goto('/proyectos/ml-tabla/');
 await expect(page.locator('h1')).toHaveText('Los puntos engañan');
 await expect(page.locator('section#elo-sensibilidad')).toContainText('27 configuraciones');
 await expect(page.locator('section#elo-sensibilidad')).toContainText('1541,3–1610,5');
 const chart=page.locator('#elo-sensibilidad figure img');
 await expect(chart).toHaveAttribute('alt',/27 combinaciones/);
 await expect(chart).toBeVisible();
 await chart.scrollIntoViewIfNeeded();
 await expect.poll(()=>chart.evaluate(el=>el.complete&&el.naturalWidth===900),{timeout:10000}).toBeTruthy();
 await expect(page.locator('section#elo-prospectiva')).toContainText('36,5 %');
 await expect(page.locator('section#elo-prospectiva')).toContainText('38,5 %');
 await expect(page.locator('section#elo-prospectiva')).toContainText('resultado verificado queda pendiente');
 await expect(page.locator('a[href="/proyectos/ml-tabla/pronosticos-prospectivos.json"]')).toBeVisible();
 const influence=page.locator('#elo-influencia');
 await expect(influence).toContainText('en las siete exclusiones');
 await expect(influence.locator('tbody tr')).toHaveCount(7);
 await expect(influence).toContainText('−0,0089');
 const early=page.locator('#elo-ventana-temprana');
 await expect(early).toContainText('100 PARTIDOS');
 await expect(early).toContainText('J6–J15');
 await expect(early).toContainText('0,626');
 const earlyChart=early.locator('figure img');
 await expect(earlyChart).toHaveAttribute('alt',/varían notablemente/);
 await earlyChart.scrollIntoViewIfNeeded();
 await expect.poll(()=>earlyChart.evaluate(el=>el.complete&&el.naturalWidth===900),{timeout:10000}).toBeTruthy();
 const earlyChartViewport=early.locator('.ml-chart-scroll');
 await expect(earlyChartViewport).toHaveAttribute('aria-label',/desplázate horizontalmente/);
 const earlyChartWidths=await earlyChartViewport.evaluate(el=>({viewport:el.clientWidth,content:el.scrollWidth}));
 if(page.viewportSize().width<700)expect(earlyChartWidths.content).toBeGreaterThan(earlyChartWidths.viewport);
 await expect(page.locator('section#elo-calibracion')).toContainText('bandas del 20 %');
 const calibration=page.locator('#elo-calibracion figure img');
 await expect(calibration).toHaveAttribute('alt',/seis puntos/);
 await calibration.scrollIntoViewIfNeeded();
 await expect.poll(()=>calibration.evaluate(el=>el.complete&&el.naturalWidth===900),{timeout:10000}).toBeTruthy();
 const calibrationViewport=page.locator('#elo-calibracion .ml-chart-scroll');
 await expect(calibrationViewport).toHaveAttribute('aria-label',/desplázate horizontalmente/);
 const calibrationWidths=await calibrationViewport.evaluate(el=>({viewport:el.clientWidth,content:el.scrollWidth}));
 if(page.viewportSize().width<700)expect(calibrationWidths.content).toBeGreaterThan(calibrationWidths.viewport);
 await expect(page.locator('[data-ldp-share] a[data-share-network]')).toHaveCount(6);
 await expect(page.locator('[data-ldp-share]')).toHaveAttribute('aria-label','Compartir este contenido');
 await expect(page.locator('a[href="https://github.com/lineadepase/lineadepase.github.io/tree/main/analisis/ml-tabla"]')).toBeVisible();
 const provenance=page.locator('#elo-procedencia');
 await expect(provenance).toContainText('140 de 140');
 await expect(provenance).toContainText('150 de 150');
 await expect(provenance).toContainText('Futbolme');
 await expect(provenance).toHaveAttribute('aria-label',/desplazamiento horizontal disponible/);
 const provenanceWidths=await provenance.evaluate(el=>({viewport:el.clientWidth,content:el.scrollWidth}));
 if(page.viewportSize().width<700)expect(provenanceWidths.content).toBeGreaterThan(provenanceWidths.viewport);
 await expect(page.locator('#ml-fuentes').locator('..')).toContainText(/no reemplaza el.*fuente_url/);
 const pageWidth=await page.evaluate(()=>({viewport:innerWidth,document:document.documentElement.scrollWidth}));
 expect(pageWidth.document,`desbordamiento horizontal en ${pageWidth.viewport}px`).toBeLessThanOrEqual(pageWidth.viewport);
 const results=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();
 expect(results.violations.map(({id,impact,nodes})=>({id,impact,targets:nodes.map(n=>n.target)}))).toEqual([]);
});
test('títulos comunes, accesos de Real Zaragoza e imagen de resultado sincronizada con Inicio',async({page})=>{
 test.skip(!process.env.LDP_CANDIDATE_DIR,'Necesita copia de candidata');
 await page.goto('/');
 const homeTitle=page.locator('main h1');
 const homeStyle=await homeTitle.evaluate(el=>({font:getComputedStyle(el).fontFamily,size:getComputedStyle(el).fontSize,weight:getComputedStyle(el).fontWeight,spacing:getComputedStyle(el).letterSpacing}));
 const homeImage=await page.locator('.home-update--featured img').getAttribute('src');
 await expect(page.locator('link[rel="stylesheet"][href*="linea2-identidad.css"]')).toHaveAttribute('href',/20261209header5/);
 const homeLogoWidth=await page.locator('header .brand-original').evaluate(el=>el.getBoundingClientRect().width);
 for(const path of ['/datalab/','/museo/','/play/','/zaragoza/','/pro/','/studio/','/media/','/pasaporte/','/aula/','/sobre-mi/']){
  await page.goto(path);
  const title=page.locator(path==='/sobre-mi/'?'.about-page-intro h1':'main h1').first();
  await expect(title,`un título principal en ${path}`).toHaveCount(1);
  await expect(page.locator('.page-intro-title-line .area-page-summary'),`una descripción junto al título en ${path}`).toHaveCount(1);
  const logoWidth=await page.locator('header .brand-original').evaluate(el=>el.getBoundingClientRect().width);
  expect(logoWidth,`el tamaño del logo en ${path}`).toBeCloseTo(homeLogoWidth,1);
  const titleAndSummary=await page.locator('.page-intro-title-line').evaluate(el=>{
   const title=el.querySelector('h1').getBoundingClientRect(),summary=el.querySelector('.area-page-summary').getBoundingClientRect();
   return {viewport:innerWidth,title:{x:title.x,y:title.y,right:title.right,bottom:title.bottom},summary:{x:summary.x,y:summary.y}};
  });
  if(titleAndSummary.viewport>760){
   expect(titleAndSummary.summary.x,`descripción a la derecha del título en ${path}`).toBeGreaterThan(titleAndSummary.title.right);
   expect(Math.abs(titleAndSummary.summary.y-titleAndSummary.title.y),`descripción alineada con el título en ${path}`).toBeLessThan(80);
  }else{
   expect(titleAndSummary.summary.y,`descripción debajo del título en ${path}`).toBeGreaterThanOrEqual(titleAndSummary.title.bottom-2);
  }
  const style=await title.evaluate(el=>({font:getComputedStyle(el).fontFamily,size:getComputedStyle(el).fontSize,weight:getComputedStyle(el).fontWeight,spacing:getComputedStyle(el).letterSpacing}));
  expect(style,`tipografía común en ${path}`).toEqual(homeStyle);
 }
 await page.goto('/zaragoza/');
 const shortcuts=page.locator('nav.page-index a[href^="/zaragoza/#"]');
 await expect(shortcuts.nth(0)).toHaveAttribute('href','/zaragoza/#zaragoza-forma');
 await expect(shortcuts.nth(0)).toHaveText('Rendimiento por jornada');
 await expect(shortcuts.nth(1)).toHaveAttribute('href','/zaragoza/#jugador-mes');
 await expect(shortcuts.nth(1)).toHaveText('Jugador del mes');
 if((await page.evaluate(()=>innerWidth))<=600){
  await expect(page.locator('nav.page-index')).toHaveCSS('display','grid');
  const first=await shortcuts.nth(0).boundingBox(),second=await shortcuts.nth(1).boundingBox();
  expect(Math.abs(first.y-second.y)).toBeLessThan(3);
 }
 await expect(page.locator('#zaragoza-forma')).toContainText('EVOLUCIÓN JORNADA A JORNADA');
 const resultImage=page.locator('.match-template-feature img');
 await expect(resultImage).toBeVisible();
 await expect(resultImage).toHaveAttribute('src',/resultado-zaragoza-aguilas\.webp$/);
 await resultImage.scrollIntoViewIfNeeded();
 await expect.poll(()=>resultImage.evaluate(el=>el.complete&&el.naturalWidth>0),{timeout:10000}).toBeTruthy();
 expect(await resultImage.getAttribute('src')).toBe(homeImage);
});
test('accesibilidad automática de inicio y áreas con sus controles activos',async({page},info)=>{
 const paths=['inicio','datalab','museo','play','zaragoza','pro','studio','media','pasaporte'];
 if(info.project.use.viewport.width>=1000)paths.push('historico-videos','historico-jornada','historico-archivo','historico-perfiles');
 const legacy={'historico-videos':'/videos/','historico-jornada':'/proyectos/real-zaragoza/jornada-13.html','historico-archivo':'/archivo-visual/','historico-perfiles':'/proyectos/liga-f-perfiles/'};
 for(const area of paths){
  const url=legacy[area]||(process.env.LDP_CANDIDATE_DIR?(area==='inicio'?'/':'/'+area+'/'):'/datalab-prototipo/'+area+'/');
  await page.goto(url);
  await expect(page.locator('[data-preferencias-cookies]'),`preferencias de cookies en ${url}`).toBeVisible();
  const consent=page.locator('section.consentimiento');
  if(await consent.isVisible())await consent.getByRole('button',{name:'Rechazar',exact:true}).click();
  await avanzarFoco(page,page.locator('.skip'));await expect(page.locator('.skip'),`enlace para saltar al contenido en ${url}`).toBeFocused();
  await expect(page.getByRole('link',{name:'Saltar al contenido'}),`un solo enlace de salto en ${url}`).toHaveCount(1);
  await page.keyboard.press('Enter');await expect(page.locator('#contenido'),`destino del enlace de salto en ${url}`).toBeFocused();
  await expect(page.locator('main'),`un único landmark principal en ${url}`).toHaveCount(1);
  await expect(page.locator('main h1'),`un título principal en ${url}`).toHaveCount(1);
  if(area==='pasaporte'){
   await expect(page.locator('h1')).toHaveText('Mi recorrido');
    await expect(page.getByRole('link',{name:'Mi recorrido ↗'})).toBeVisible();
    await expect(page.locator('main')).toContainText('Es opcional: puedes usar toda la web sin completar esta sección.');
    await expect(page.locator('main')).toContainText('El recorrido se guarda solo en este navegador. No se crea una cuenta ni se envían tus notas.');
  }
  if(area==='play'){
   await expect(page.locator('#probability-question')).toHaveCount(0);
   await expect(page.locator('#museo-quiz-pregunta')).toHaveText('¿En qué año se fundó el Real Zaragoza actual?');
   await page.locator('#museo-quiz-opciones button').getByText('1932',{exact:true}).click();
   await expect(page.locator('#museo-quiz-feedback')).toContainText('Zaragoza Foot-Ball Club de Ricardo Arribas pertenece a una etapa anterior');
   await expect(page.locator('#detective-pregunta')).toBeVisible();
   await expect(page.locator('#detective-pregunta')).toContainText('más posesión, pero menos xG');
   await expect(page.locator('#detective-opciones button')).toHaveCount(3);
   await page.locator('#detective-opciones button').first().click();
   await expect(page.locator('#detective-respuesta')).toContainText('La posesión describe quién tuvo más balón');
   await expect(page.locator('#cronologia-opciones button')).toHaveCount(2);
   await expect(page.locator('#cronologia-opciones')).not.toContainText(/19[0-9]{2}|20[0-9]{2}/);
   await page.locator('#cronologia-opciones button').first().click();
   await expect(page.locator('#cronologia-feedback')).toContainText('1932');
   await expect(page.locator('#cronologia-feedback')).toContainText('1941');
  }
  if(area==='museo'){
   await expect(page.locator('main')).toContainText('equipo de Ricardo Arribas, fundado en 1921');
   await expect(page.locator('main a[href*="TAZ-TFG-2020-2009.pdf"]')).toBeVisible();
   await expect(page.locator('.history-timeline>article[data-decade]')).toHaveCount(12);
   await expect(page.locator('.history-timeline>article[data-decade] .history-visual')).toHaveCount(12);
   await expect(page.locator('#historia-cronologia')).toContainText('ganó 5–4 en la tanda de penaltis');
   await expect(page.locator('.history-gallery')).not.toContainText('escudo-1951');
  }
  const results=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();
  const chartDescriptionIssues=await page.locator('svg[role="img"],canvas[role="img"]').evaluateAll(charts=>charts.flatMap(chart=>{
   const caption=chart.closest('figure')?.querySelector('figcaption');
   const describedBy=(chart.getAttribute('aria-describedby')||'').split(/\s+/).filter(Boolean);
   const labelIds=(chart.getAttribute('aria-labelledby')||'').split(/\s+/).filter(Boolean);
   const labelledBy=labelIds.map(id=>document.getElementById(id)?.textContent.trim()).filter(Boolean).join(' ');
   const hasName=Boolean((chart.getAttribute('aria-label')||'').trim()||labelledBy||chart.querySelector('title,desc')?.textContent.trim());
   const issues=[];
   if(!hasName)issues.push('gráfica sin nombre accesible');
   if(caption&&(!caption.id||!describedBy.includes(caption.id)))issues.push('la gráfica no anuncia su pie visible');
   if(describedBy.some(id=>!document.getElementById(id)))issues.push('aria-describedby apunta a un elemento inexistente');
   return issues.map(issue=>({id:chart.id||chart.className?.baseVal||chart.tagName,issue}));
  }));
  expect(chartDescriptionIssues,`nombres y pies accesibles en ${url}`).toEqual([]);
  await fs.writeFile(info.outputPath('axe-'+area+'.json'),JSON.stringify({url:page.url(),violations:results.violations,incomplete:results.incomplete},null,2));
  expect(results.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))})),area).toEqual([]);
 }
});


test('candidata conserva las rutas previas y prepara metadatos de las nuevas',async({page,request},info)=>{
 test.skip(!process.env.LDP_CANDIDATE_DIR,'Necesita copia de candidata');
 const inventory=require('../../../documentacion/linea2-inventario.json');
 const j15=await request.get('/proyectos/real-zaragoza/previa-jornada-15.html');expect(j15.status()).toBe(200);
 const j15Html=await j15.text();
 expect(j15Html).toContain('Real Zaragoza 1–0 CDA Águilas FC: un córner en el minuto 8');
 expect(j15Html).toContain('graficos/jornada-15/resultado-zaragoza-aguilas.webp');
 expect(j15Html).toContain('El Real Zaragoza ganó 1–0 al CDA Águilas FC');
 expect(j15Html).toContain('corte de datos: jornada 14, 28/11/2026');
 expect(j15Html).toContain('19 de 21 puntos en casa');
 expect(j15Html).not.toContain('69 %, 19 %, 12 %');
 for(const [path,size] of [
  ['/proyectos/real-zaragoza/graficos/jornada-15/previa-zaragoza-aguilas-j15-portada.webp','image/webp'],
  ['/proyectos/real-zaragoza/graficos/jornada-15/previa-zaragoza-aguilas-j15-historia.webp','image/webp']
 ]){const asset=await request.get(path);expect(asset.status(),path).toBe(200);expect(asset.headers()['content-type']).toContain(size);}
 const rutasIndexables=[];
 for(const item of inventory.rutas.filter(r=>r.en_sitemap)){
  const response=await request.get(item.ruta);expect(response.status(),item.ruta).toBe(200);
  const expectedCanonical=item.canonical||'https://lineadepase.com'+item.ruta;
  const html=await response.text();expect(html,item.ruta).toContain('href="'+expectedCanonical+'"');
  if(!/<meta\s+name="robots"\s+content="[^"]*noindex/i.test(html))rutasIndexables.push(expectedCanonical);
 }
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 for(const area of ['','datalab','museo','play','zaragoza','pro','studio','media','pasaporte']){
  await page.goto('/'+(area?area+'/':''));
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href','https://lineadepase.com/'+(area?area+'/':''));
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content','https://lineadepase.com/'+(area?area+'/':''));
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content',area==='pasaporte'?'noindex,follow':'index,follow');
  expect(await page.locator('meta[name="description"]').getAttribute('content')).not.toContain('desarrollo');
  if(['','zaragoza','media'].includes(area)){
   if(area===''){
    expect(await page.locator('.home-perspective a').evaluateAll(links=>links.map(link=>link.getAttribute('href')))).toEqual(['/datalab/','/museo/','/play/']);
    await expect(page.locator('.home-perspective a')).toHaveText(['Explorar datos en DataLab →','Recorrer la historia en Museo →','Ponerte a prueba en Juegos →']);
    await page.locator('.home-updates').scrollIntoViewIfNeeded();
    await expect(page.locator('.home-update--featured')).toHaveCount(1);
    await expect(page.locator('.home-update--featured h3')).toHaveText('J15: Real Zaragoza 1–0 CDA Águilas FC');
    await expect(page.locator('.home-update--featured .home-update-copy>p').nth(1)).not.toBeEmpty();
    await expect(page.locator('.home-update--secondary')).toHaveCount(2);
    await expect.poll(()=>page.locator('.home-update-image img').evaluateAll(images=>images.length===3&&images.every(image=>image.complete&&image.naturalWidth>0))).toBe(true);
    await page.evaluate(()=>window.scrollTo(0,0));
   }
   await page.screenshot({path:info.outputPath('candidata-'+(area||'inicio')+'.png'),fullPage:true,style:'nav{position:static!important;}',animations:'disabled'});
  }
 }
 const sitemap=await(await request.get('/sitemap.xml')).text();const ubicaciones=[...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(match=>match[1]);expect(new Set(ubicaciones).size).toBe(ubicaciones.length);for(const url of rutasIndexables)expect(sitemap).toContain('<loc>'+url+'</loc>');expect(sitemap).toContain('https://lineadepase.com/proyectos/real-zaragoza/previa-jornada-15.html');expect(sitemap).toContain('https://lineadepase.com/aula/');expect(sitemap).not.toContain('https://lineadepase.com/pasaporte/');expect(sitemap).not.toContain('https://lineadepase.com/aviso-legal/');
 await page.goto('/condiciones-de-uso/');await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content','index,follow');await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href','https://lineadepase.com/condiciones-de-uso/');
 await page.goto('/privacidad/');await expect(page.locator('main')).toContainText('datos de eventos durante 2 meses');await expect(page.locator('main')).toContainText('datos de usuario durante 14 meses');await expect(page.locator('main')).toContainText('interacciones con formularios');await expect(page.locator('main')).toContainText('contacto@lineadepase.com');await expect(page.locator('main')).toContainText('Cloudflare Email Routing');await expect(page.locator('main')).toContainText('Microsoft Outlook');await expect(page.locator('main')).not.toContainText(/@hotmail\.com/i);
 await page.goto('/aviso-legal/');await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content','noindex,follow');await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href','https://lineadepase.com/aviso-legal/');await expect(page.locator('main')).toContainText('contacto@lineadepase.com');await expect(page.locator('main')).not.toContainText(/@hotmail\.com/i);
 await expect(page.getByText('Naturaleza del proyecto.')).toBeVisible();await expect(page.locator('main')).toContainText('portfolio personal de divulgación');await expect(page.locator('main')).toContainText('no obtiene ingresos');await expect(page.locator('main')).toContainText('no capta encargos remunerados');await expect(page.locator('main')).not.toContainText(/DNI|NIF|domicilio particular/i);
 for(const path of ['/','/sobre-mi/','/condiciones-de-uso/','/privacidad/','/aviso-legal/']){await page.goto(path);await expect(page.locator('footer').getByRole('link',{name:'Condiciones de uso'})).toHaveCount(1);await expect(page.locator('footer').getByRole('link',{name:'Aviso legal'})).toHaveCount(1);}
 await page.goto('/contacto/');await expect(page).toHaveURL(url=>url.pathname==='/sobre-mi/'&&url.hash==='#contacto');
 await page.goto('/play/');await page.locator('[data-resource="ciegas"]').getByRole('link').click();
 await expect(page.locator('[data-preferencias-cookies]')).toBeVisible();const panel=page.locator('section.consentimiento');if(await panel.isVisible())await panel.getByRole('button',{name:'Rechazar',exact:true}).click();
 await page.getByRole('link',{name:'Volver a Juegos →',exact:true}).click();await expect(page).toHaveURL(url=>url.pathname==='/play/');
 expect(errors).toEqual([]);
});

test('la página J15 conserva el resultado confirmado y archiva de forma clara la previa anterior',async({page})=>{
 const resultImage='/proyectos/real-zaragoza/graficos/jornada-15/resultado-zaragoza-aguilas.webp';
 await page.goto('/');
 await expect(page.locator('.home-update--featured img')).toHaveAttribute('src',resultImage);
 for(const route of ['/proyectos/real-zaragoza/jornada-15.html','/proyectos/real-zaragoza/ultimo-partido.html']){
  await page.goto(route);
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content',`https://lineadepase.com${resultImage}`);
  await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute('content',`https://lineadepase.com${resultImage}`);
  await expect(page.getByRole('link',{name:'Abrir imagen para compartir'})).toHaveAttribute('href',resultImage);
 }
 await page.goto('/proyectos/real-zaragoza/previa-jornada-15.html');
 await expect(page.getByRole('heading',{level:1,name:/Real Zaragoza 1–0 CDA Águilas FC/})).toBeVisible();
 await expect(page.locator('.resultado-confirmado')).toContainText('1–0');
 await expect(page.locator('.archivo-previa-congelada summary')).toContainText('corte de datos: jornada 14, 28/11/2026');
 await expect(page.locator('.respuesta-pregunta')).toContainText('No hay cifras contrastadas de tiros ni xG');
 await expect(page.locator('.ficha-previa')).toContainText('Lunes 07 de diciembre de 2026, 20:30 h');
});

test('la navegación común explica y agrupa las áreas sin ocultar las rutas',async({page})=>{
 test.skip(!process.env.LDP_CANDIDATE_DIR,'Necesita copia de candidata');
 const nav=page.getByRole('navigation',{name:'Navegación principal'});
 await page.goto('/');
 await expect(nav.locator(':scope > a')).toHaveText(['Inicio','DataLab','Real Zaragoza','Sobre mí']);
 await expect(page.locator('.directory-zaragoza h3 a')).toHaveText('Real Zaragoza →');
 await expect(page.locator('body')).not.toContainText('Real Real Zaragoza');
 await expect(nav.getByRole('link',{name:'Sobre mí',exact:true})).toHaveAttribute('href','/sobre-mi/');
 await expect(page.locator('header').getByRole('link',{name:'Mi recorrido ↗'})).toHaveAttribute('href','/pasaporte/');
 await expect(nav.locator('details.nav-group')).toHaveCount(2);
 await nav.getByRole('link',{name:'Sobre mí',exact:true}).click();
 await expect(page).toHaveURL(/\/sobre-mi\/$/);
 await expect(page.getByRole('heading',{level:1,name:'Ángel Marqueta Alonso'})).toBeVisible();
 await page.goto('/');
 await nav.locator('details.nav-group').evaluateAll(groups=>groups.forEach(group=>group.removeAttribute('name')));
 await nav.getByText('Descubrir',{exact:true}).click();
 await expect(nav.locator('details[open]')).toHaveCount(1);
 await expect(nav.locator('details[open] summary')).toHaveText('Descubrir');
 await nav.getByText('Recursos',{exact:true}).click();
 await expect(nav.locator('details[open]')).toHaveCount(1);
 await expect(nav.locator('details[open] summary')).toHaveText('Recursos');
 await nav.getByText('Descubrir',{exact:true}).click();
 await expect(nav.locator('details[open]')).toHaveCount(1);
 await expect(nav.locator('details[open] summary')).toHaveText('Descubrir');
 await expect(nav.getByRole('link',{name:/^Museo Historia y archivo/})).toBeVisible();
 await expect(nav.getByRole('link',{name:/^Juegos Retos y trivial/})).toBeVisible();
 await expect(nav.getByRole('link',{name:/^Media Vídeos, artículos/})).toBeVisible();
 await nav.getByRole('link',{name:/^Museo Historia/}).click();
 await expect(page).toHaveURL(/\/museo\/$/);
 await expect(nav.locator('details.is-active summary')).toHaveText('Descubrir');
 await expect(nav.locator('details[open]')).toHaveCount(0);
 await nav.getByText('Recursos',{exact:true}).click();
 await expect(nav.getByRole('link',{name:/^Pro Método y proyectos/})).toBeVisible();
 await expect(nav.getByRole('link',{name:/^Studio Crear láminas/})).toBeVisible();
 await nav.getByRole('link',{name:/^Pro Método/}).click();
 await expect(page).toHaveURL(/\/pro\/$/);
 await expect(nav.locator('details.is-active summary')).toHaveText('Recursos');
 await expect(nav.locator('details[open]')).toHaveCount(0);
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

test('artículos y retos se comparten con iconos accesibles y enlaces de vista previa correctos',async({page})=>{
 test.skip(!process.env.LDP_CANDIDATE_DIR,'Necesita copia de candidata');
 await page.goto('/proyectos/real-zaragoza/previa-copa-burgos-20261203.html');
 const share=page.locator('.ldp-share').first();
 await expect(share).toBeVisible();
 await expect(page.locator('link[rel="stylesheet"][href*="linea2-compartir.css"]')).toHaveAttribute('href',/social4/);
 const canonical=await page.locator('link[rel="canonical"]').getAttribute('href');
 for(const [network,base] of [['whatsapp','https://wa.me/'],['telegram','https://t.me/share/url'],['x','https://x.com/intent/tweet'],['linkedin','https://www.linkedin.com/sharing/share-offsite/'],['facebook','https://www.facebook.com/sharer/sharer.php'],['instagram','https://www.instagram.com/']]){
  const link=share.locator(`[data-share-network="${network}"]`);
  await expect(link).toHaveAttribute('aria-label',new RegExp('Compartir en'));
  await expect(link).toHaveAttribute('target','_blank');
  await expect(link).toHaveAttribute('rel',/noopener/);
  await expect(link).toHaveText('');
  expect(new URL(await link.getAttribute('href')).href).toContain(base);
  const computed=await link.evaluate(el=>({width:el.getBoundingClientRect().width,height:el.getBoundingClientRect().height}));
  expect(computed.width).toBe(44);expect(computed.height).toBe(44);
  const glyph=await link.locator('svg').evaluate(el=>({width:el.getBoundingClientRect().width,height:el.getBoundingClientRect().height}));
  expect(glyph.width).toBe(19);expect(glyph.height).toBe(19);
 }
 const brandedStyles=await share.locator('[data-share-network]').evaluateAll(els=>Object.fromEntries(els.map(el=>[el.dataset.shareNetwork,{color:getComputedStyle(el).color,background:getComputedStyle(el).backgroundColor,image:getComputedStyle(el).backgroundImage,border:getComputedStyle(el).borderWidth}])));
 for(const name of ['whatsapp','telegram','x','linkedin','facebook']){
  expect(brandedStyles[name].color).toBe('rgb(255, 255, 255)');
  expect(brandedStyles[name].background).not.toBe('rgba(0, 0, 0, 0)');
  expect(brandedStyles[name].border).toBe('0px');
 }
 await share.locator('[data-share-network="whatsapp"]').focus();
 const nextIcon=share.locator('[data-share-network="telegram"]');
 await avanzarFoco(page,nextIcon);
 await expect(nextIcon).toBeFocused();
 const focusStyle=await nextIcon.evaluate(el=>({width:getComputedStyle(el).outlineWidth,style:getComputedStyle(el).outlineStyle}));
 expect(focusStyle.width).not.toBe('0px');expect(focusStyle.style).not.toBe('none');
 expect(brandedStyles.instagram.color).toBe('rgb(255, 255, 255)');
 expect(brandedStyles.instagram.image).toContain('linear-gradient');
 const instagram=share.locator('[data-share-network="instagram"]');
 await expect(instagram).toHaveAttribute('href','https://www.instagram.com/');
 await expect(instagram).toHaveAttribute('target','_blank');
 const telegram=new URL(await share.locator('[data-share-network="telegram"]').getAttribute('href'));
 expect(telegram.searchParams.get('url')).toBe(canonical);
 expect(telegram.searchParams.get('text')).toContain('Real Zaragoza 5–0 Burgos: tres goles en doce minutos');
 await expect(share.locator('[data-share-copy]')).toBeVisible();
 await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content',/real-zaragoza-burgos-copa-2026-12-03-plantilla\.webp$/);

 await page.goto('/museo/');
 await expect(page.locator('.ldp-share')).toBeVisible();
 const museumImage=await page.locator('meta[property="og:image"]').getAttribute('content');
 expect(museumImage).toContain('/assets/compartir/museo-index.png');
 expect((await page.request.get(new URL(museumImage).pathname)).ok()).toBeTruthy();

 await page.goto('/play/');
 await expect(page.locator('.ldp-share')).toBeVisible();
 const gameLink=await page.locator('.ldp-share [data-share-network="telegram"]').getAttribute('href');
 expect(new URL(gameLink).searchParams.get('url')).toBe('https://lineadepase.com/play/#trivial-historico');

 await page.goto('/datalab/');
 await page.locator('#laboratorios-enlace').click();
 const statePanel=page.locator('#laboratorios-compartir');
 await expect(statePanel).toBeVisible();
 const stateUrl=await page.locator('#laboratorios-url').inputValue();
 const stateShare=statePanel.locator('[data-ldp-share]');
 await expect(stateShare).toBeVisible();
 const stateTelegram=new URL(await stateShare.locator('[data-share-network="telegram"]').getAttribute('href'));
 expect(stateTelegram.searchParams.get('url')).toBe(stateUrl);
 expect(new URL(stateUrl).searchParams.has('n')).toBeTruthy();
 const labCard=await page.locator('meta[property="og:image"]').getAttribute('content');
 expect(labCard).toContain('/assets/compartir/datalab-index.png');
});

test('el acceso Volver arriba aparece al bajar y devuelve el foco visual al inicio',async({page})=>{
 test.skip(!process.env.LDP_CANDIDATE_DIR,'Necesita copia de candidata');
 await page.goto('/');
 const rejectAnalytics=page.getByRole('button',{name:'Rechazar',exact:true});
 if(await rejectAnalytics.isVisible().catch(()=>false)) await rejectAnalytics.click();
 const backTop=page.locator('[data-back-to-top]');
 await expect(backTop).toBeHidden();
 await page.evaluate(()=>window.scrollTo(0,document.documentElement.scrollHeight));
 await expect(backTop).toBeVisible();
 await expect(backTop).toHaveAttribute('href','#top');
 await backTop.click();
 await expect.poll(()=>page.evaluate(()=>window.scrollY)).toBeLessThan(80);
 await expect(backTop).toBeHidden();
});

test('DataLab, Pro, Juegos y Studio muestran piezas visuales propias',async({page})=>{
 test.skip(!process.env.LDP_CANDIDATE_DIR,'Necesita copia de candidata');
 for (const [route,count] of [['/datalab/',2],['/pro/',2],['/play/',2],['/studio/',2]]) {
  await page.goto(route);
  const gallery=page.locator('.area-art');
  await expect(gallery).toBeVisible();
  await expect(gallery.locator('figure')).toHaveCount(count);
  const captions=await gallery.locator('figcaption').allTextContents();
  expect(captions.every(text=>!/^\s*(?:un\s+)?gr[aá]fico\s+del\b/i.test(text))).toBeTruthy();
  if(route==='/datalab/') {
   expect(captions[0]).toContain('El eje horizontal compara tiros por partido');
   expect(captions[1]).toContain('no demuestra que tener más balón cause más ocasiones');
  }
  if(route==='/pro/') {
   expect(captions[0]).toContain('ascenso directo, playoff, zona media y descenso');
   expect(captions[1]).toContain('93 %');
  }
  if(await page.locator('.page-index').count()) {
   const galleryBox=await gallery.boundingBox();
   const indexBox=await page.locator('.page-index').first().boundingBox();
   expect(galleryBox.y).toBeLessThan(indexBox.y);
  }
  for (const image of await gallery.locator('img').all()) {
   await image.scrollIntoViewIfNeeded();
   await expect(image).toHaveAttribute('alt',/.{12,}/);
   await expect(image).toHaveJSProperty('complete',true);
   expect(await image.evaluate(node=>node.naturalWidth)).toBeGreaterThan(100);
  }
 }
});

test('gráficas del análisis, simulación y ML cargan con pies explicativos',async({page})=>{
 test.skip(!process.env.LDP_CANDIDATE_DIR,'Necesita copia de candidata');
 for(const route of [
  '/proyectos/real-zaragoza/grupo-2.html',
  '/proyectos/real-zaragoza/simulacion.html',
  '/proyectos/ml-tabla/',
  '/proyectos/futbol-femenino/'
 ]) {
  await page.goto(route);
  const figures=page.locator('main figure').filter({has:page.locator('img')});
  expect(await figures.count(),route).toBeGreaterThan(0);
  for(const figure of await figures.all()) {
   const image=figure.locator('img').first();
   await image.scrollIntoViewIfNeeded();
   await expect(image,route).toHaveAttribute('alt',/.{12,}/);
   const source=await image.evaluate(node=>`${node.getAttribute('src')} [${node.currentSrc}]`);
   await expect.poll(()=>image.evaluate(node=>node.complete&&node.naturalWidth>100),{timeout:15000,message:`imagen visible y cargada: ${route} (${source})`}).toBeTruthy();
   await expect(figure.locator('figcaption'),route).toBeVisible();
   await expect(figure.locator('figcaption'),route).toHaveText(/.{12,}/);
  }
 }
 await page.goto('/proyectos/real-zaragoza/evolucion.html');
 for(const id of ['g-puntos','g-goles','g-tramos','g-tiros']) {
  const chart=page.locator(`#${id}`);
  await expect(chart).toBeVisible();
  const descriptionId=await chart.getAttribute('aria-describedby');
  expect(descriptionId,`descripción enlazada para ${id}`).toBeTruthy();
  await expect(page.locator(`#${descriptionId}`)).toHaveText(/.{20,}/);
 }
});

test('la ficha de Copa conserva la previa y presenta el resultado contrastado',async({page})=>{
 const path='/proyectos/real-zaragoza/previa-copa-burgos-20261203.html';
 const response=await page.goto(path);expect(response.status()).toBe(200);
 await expect(page.getByRole('heading',{level:1,name:'Real Zaragoza 5–0 Burgos: tres goles en doce minutos y una revancha cumplida'})).toBeVisible();
 const state=page.locator('.estado-partido-detalle');
 await expect(state).toHaveAttribute('data-resultado-confirmado','true');
 await expect(state).toHaveAttribute('data-marcador','5–0');
 await expect(page.getByRole('link',{name:/Real Zaragoza: ficha del partido/})).toBeVisible();
 await expect(page.getByRole('link',{name:/Aragón Digital: El vendaval Real Zaragoza/})).toBeVisible();
 await expect(page.locator('.resultado-confirmado')).toContainText('5–0');
 await expect(page.locator('article')).toContainText('Todo se decidió entre el minuto 26 y el 38');
 const image=page.locator('figure.imagen-editorial-previa img').first();
 await expect(image).toBeVisible();
 await expect(image).toHaveAttribute('src',/real-zaragoza-burgos-copa-2026-12-03-plantilla\.webp$/);
 await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content',/real-zaragoza-burgos-copa-2026-12-03-(?:plantilla|resultado-plantilla-card)\.webp$/);
 await image.scrollIntoViewIfNeeded();await expect.poll(()=>image.evaluate(node=>node.complete&&node.naturalWidth>0),{timeout:10000}).toBe(true);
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
 await page.goto(prefix+'/datalab/');const cookies=page.locator('section.consentimiento');if(await cookies.isVisible())await cookies.getByRole('button',{name:'Rechazar',exact:true}).click();await avanzarFoco(page,page.locator('.skip'));await expect(page.locator('.skip')).toBeFocused();
 await page.keyboard.press('Enter');await expect(page.locator('#contenido')).toBeFocused();
 const first=page.locator('main details').first();await expect(first).not.toHaveAttribute('open');
 await page.emulateMedia({media:'print'});await page.evaluate(()=>window.dispatchEvent(new Event('beforeprint')));
 await expect(page.locator('nav[aria-label="Áreas de Línea de Pase"]')).toBeHidden();await expect(page.locator('.page-index')).toBeHidden();await expect(first).toHaveJSProperty('open',true);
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
