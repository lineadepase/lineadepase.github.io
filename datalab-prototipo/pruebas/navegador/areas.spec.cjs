const {test,expect}=require('@playwright/test');
const fs=require('node:fs/promises');
const entry='/datalab-prototipo/';
test.beforeEach(async({page})=>{
 await page.route('**/*',route=>new URL(route.request().url()).hostname==='127.0.0.1'?route.continue():route.abort());
});

test('inicio y ocho áreas funcionan aisladas y con navegación de retorno',async({page},info)=>{
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.goto(entry+'inicio/');
 await expect(page.locator('h1')).toHaveCount(1);await expect(page.locator('h1')).toHaveText('El partido acaba.La curiosidad sigue.');
 await expect(page.getByRole('link',{name:'Elige un recorrido ↓'})).toHaveAttribute('href','#recorridos');
 const mainNav=page.getByRole('navigation',{name:'Áreas de Línea de Pase'});
 await expect(mainNav.getByRole('link').first()).toHaveText('Inicio');
 await expect(mainNav.locator('[aria-current="page"]')).toHaveText('Inicio');
 await expect(page.locator('#tiros')).toHaveCount(0);
 const menuTitle=await page.locator('.area-directory h3').first().boundingBox();expect(menuTitle.width).toBeGreaterThan(100);
 await page.screenshot({path:info.outputPath('inicio.png'),fullPage:true,animations:'disabled'});
 for(const area of ['datalab','museo','play','zaragoza','pro','studio','media','pasaporte']){
  await page.getByRole('navigation',{name:'Áreas de Línea de Pase'}).getByRole('link',{name:new RegExp('^'+(area==='play'?'Juegos':area==='pasaporte'?'Mi recorrido':area)+'$','i')}).click();
  await expect(page).toHaveURL(new RegExp('/'+area+'/$'));
  await expect(page.locator('nav [aria-current="page"]')).toHaveCount(1);
  await expect(page.locator('main .area-page-title')).toHaveText(area==='play'?'Juegos':area==='pasaporte'?'Mi recorrido':new RegExp('^'+area+'$','i'));
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content','noindex,nofollow');
  const overflow=await page.evaluate(()=>({width:document.documentElement.scrollWidth,viewport:innerWidth,elements:[...document.querySelectorAll('body *')].map(el=>({el,rect:el.getBoundingClientRect()})).filter(({el,rect})=>rect.width>0&&(rect.right>innerWidth+1||rect.left< -1)).map(({el,rect})=>`${el.tagName.toLowerCase()}${el.id?'#'+el.id:''}.${String(el.className?.baseVal||el.className||'').trim().replace(/\s+/g,'.')} [${Math.round(rect.left)},${Math.round(rect.right)}]`).slice(0,12)}));
  expect(overflow.width<=overflow.viewport+1,`${area} overflow ${JSON.stringify(overflow)}`).toBe(true);
  if(area==='play'){
   await expect(page.locator('#tiros')).toHaveCount(0);
   await expect(page.locator('#probability-question')).toHaveCount(0);
   await expect(page.locator('#detective-pregunta')).toBeVisible();
   await expect(page.locator('#detective-pregunta')).toContainText('más posesión, pero menos xG');
   await expect(page.locator('#detective-opciones button')).toHaveCount(3);
   await page.locator('#detective-opciones button').first().click();
   await expect(page.locator('#detective-respuesta')).toContainText('La posesión describe quién tuvo más balón');
  }
  if(area==='museo'){
   await expect(page.locator('#historia-recorridos')).toBeVisible();
   await page.locator('#historia-decada').selectOption('1990s');
   await expect(page.locator('#historia-cronologia article[data-decade="1980s"]')).toBeHidden();
   await expect(page.locator('#historia-cronologia article[data-decade="1990s"]')).toHaveCount(2);
   await page.getByRole('button',{name:'Orígenes y estadio'}).click();
   await expect(page.locator('#historia-cronologia article[data-decade="1930s"]')).toBeVisible();
   await expect(page.locator('#historia-cronologia article[data-decade="1960s"]')).toBeHidden();
   await page.getByRole('button',{name:'Ver toda la cronología'}).click();
   await expect(page.locator('#historia-cronologia article:visible')).toHaveCount(12);
   await page.locator('#historia-decada').selectOption('1940s');
   await expect(page.locator('#historia-cronologia article:visible')).toHaveCount(1);
   await expect(page.locator('#historia-cronologia')).toContainText('Campeones de España de aficionados');
   for(const image of await page.locator('#museo .gallery img').all()){
    await image.scrollIntoViewIfNeeded();
    await expect(image).not.toHaveJSProperty('naturalWidth',0);
   }
  }
  if(area==='zaragoza'){
   await expect(page.locator('.team-context-freshness')).toBeVisible();
   await expect(page.locator('.team-context-freshness')).toContainText('Último corte:');
   await expect(page.locator('.team-context-freshness')).toContainText('Los encuentros posteriores no están incluidos.');
  }
  if(area==='datalab'){
   await page.locator('#prob').press('End');
   await expect(page.locator('#resultado')).toHaveText('100 %');
   await expect(page.locator('#temporada-datos')).toHaveCount(0);
   await expect(page.locator('#datalab-zaragoza-historico tbody tr')).toHaveCount(12);
   await expect(page.locator('#datalab-zaragoza-historico')).toContainText('504 partidos');
   await expect(page.locator('#datalab-zaragoza-historico')).toContainText('CC0');
  }
  await page.screenshot({path:info.outputPath(area+'.png'),fullPage:true,animations:'disabled',style:'nav{position:static!important;}'});
 }
 await mainNav.getByRole('link',{name:'Inicio',exact:true}).click();
 await expect(page).toHaveURL(/\/inicio\/$/);
 await expect(mainNav.locator('[aria-current="page"]')).toHaveText('Inicio');
 expect(errors).toEqual([]);
});

test('Mi recorrido y el borrador de Pro continúan entre páginas',async({page})=>{
 await page.goto(entry+'datalab/');
 await page.locator('#sello-datalab').click();
 await page.getByRole('navigation').getByRole('link',{name:'Mi recorrido',exact:true}).click();
 await expect(page.locator('#progreso')).toHaveText('1 de 7 áreas exploradas');
 await page.locator('#nota').fill('Mi nota permanece entre áreas.');
 await expect(page.locator('#pasaporte-retomar')).toHaveAttribute('href','../museo/');
 await page.locator('#pasaporte-retomar').click();await page.locator('#sello-museo').click();
 await page.getByRole('navigation').getByRole('link',{name:'Pro',exact:true}).click();
 await page.locator('#pro-pregunta').fill('Mi investigación');await page.locator('#pro-guardar').click();
 await page.getByRole('navigation').getByRole('link',{name:'Mi recorrido',exact:true}).click();
 await expect(page.locator('#progreso')).toHaveText('2 de 7 áreas exploradas');
 await expect(page.locator('#nota')).toHaveValue('Mi nota permanece entre áreas.');
 await page.getByRole('navigation').getByRole('link',{name:'Pro',exact:true}).click();
 await expect(page.locator('#pro-pregunta')).toHaveValue('Mi investigación');
 // La vista continua conserva las mismas claves de almacenamiento.
 await page.goto(entry+'#pasaporte');
 await expect(page.locator('#progreso')).toHaveText('2 de 7 áreas exploradas');
 await expect(page.locator('#nota')).toHaveValue('Mi nota permanece entre áreas.');
});

test('reto semanal y trivial histórico permiten jugar y compartir un resultado mínimo',async({page})=>{
 await page.addInitScript(()=>{Object.defineProperty(navigator,'share',{configurable:true,value:async payload=>{window.__sharedPayload=payload;}});});
 await page.goto(entry+'play/');
 await expect(page.locator('#reto-semanal-fecha')).toContainText('Semana ISO');
 await page.locator('#reto-semanal-opciones button').first().click();
 await expect(page.locator('#reto-semanal-resumen')).toBeVisible();
 await page.locator('#reto-semanal-resumen').getByRole('button',{name:'Compartir resultado'}).click();
 const weekly=await page.evaluate(()=>window.__sharedPayload);
 expect(weekly.text).toMatch(/Reto semanal: [01] de 1 aciertos/);
 expect(weekly.text).not.toMatch(/nombre|respuesta|correo/i);
 await page.goto(entry+'museo/');
 await expect(page.locator('#museo-quiz')).toHaveCount(0);
 await page.getByRole('link',{name:'Ir al trivial histórico →',exact:true}).click();
 await expect(page).toHaveURL(/\/play\/#trivial-historico$/);
 const correct=[1,0,0,1,0];
 for(let i=0;i<correct.length;i++){
  await page.locator('#museo-quiz-opciones button').nth(correct[i]).click();
  if(i<correct.length-1)await page.locator('#museo-quiz-siguiente').click();
 }
 await expect(page.locator('#museo-quiz-feedback a')).toHaveAttribute('href',/realzaragoza\.com/);
 await page.locator('#museo-quiz-siguiente').click();
 await expect(page.locator('#museo-quiz-resumen')).toContainText('5 de 5');
 await page.locator('#museo-quiz-resumen').getByRole('button',{name:'Compartir resultado'}).click();
 const history=await page.evaluate(()=>window.__sharedPayload);
 expect(history.text).toContain('Trivial histórico del Real Zaragoza: 5 de 5');
 expect(history.text).not.toMatch(/nombre|respuesta|correo/i);
 await page.locator('#museo-quiz-epoca').selectOption('nuevo-milenio');
 await expect(page.locator('#museo-quiz-progreso')).toContainText('Pregunta 1 de 5 · Nivel Inicio · Aciertos: 0');
 await expect(page.locator('#museo-quiz-pregunta')).toContainText('final de Copa de 2001');
 await page.locator('#museo-quiz-opciones button').nth(0).click();
 await expect(page.locator('#museo-quiz-feedback')).toContainText('Correcto.');
 await expect(page.locator('#museo-quiz-feedback a')).toHaveAttribute('href',/final-copera-el-titulo-de-2001/);
 await page.locator('#museo-quiz-epoca').selectOption('fundacion');
 await expect(page.locator('#museo-quiz-pregunta')).toContainText('¿En qué año se fundó el Real Zaragoza actual?');
 await page.locator('#museo-quiz-nivel').selectOption('medio');
 await expect(page.locator('#museo-quiz-progreso')).toContainText('Nivel Medio');
 await expect(page.locator('#museo-quiz-pregunta')).toContainText('apodos identificaban');
 await expect(page.locator('#museo-quiz-feedback a')).toHaveCount(0);
 await page.locator('#museo-quiz-nivel').selectOption('experto');
 await expect(page.locator('#museo-quiz-progreso')).toContainText('Pregunta 1 de 5 · Nivel Experto · Aciertos: 0');
 await expect(page.locator('#museo-quiz-pregunta')).toContainText('Campo de Torrero');
});

test('reto de cronología oculta las fechas hasta responder y guarda la mejor marca',async({page})=>{
 await page.goto(entry+'play/');
 await expect(page.locator('#cronologia-opciones button')).toHaveCount(2);
 await expect(page.locator('#cronologia-opciones')).not.toContainText(/19[0-9]{2}|20[0-9]{2}/);
 for(let i=0;i<5;i++){
  await page.locator('#cronologia-opciones button').first().click();
  if(i===0){await expect(page.locator('#cronologia-feedback')).toContainText('1932');await expect(page.locator('#cronologia-feedback')).toContainText('1941');await expect(page.locator('#cronologia-fuente')).toBeVisible();}
  await page.locator('#cronologia-siguiente').click();
 }
 await expect(page.locator('#cronologia-record')).toContainText('Mejor puntuación en este navegador:');
 const saved=await page.evaluate(()=>localStorage.getItem('ldp2.museo.cronologia.v1'));
 expect(Number(saved)).toBeGreaterThanOrEqual(0);expect(Number(saved)).toBeLessThanOrEqual(5);
 await page.reload();
 await expect(page.locator('#cronologia-record')).toContainText('Mejor puntuación en este navegador: '+saved+' de 5');
});

test('DataLab descarga fichas reproducibles con los valores actuales de los cinco experimentos',async({page})=>{
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.goto(entry+'datalab/');
 for(const [id,value] of [['tiros','8'],['prob','25'],['muestra-tiros','40'],['muestra-goles','9']])
  await page.locator('#'+id).evaluate((el,next)=>{el.value=next;el.dispatchEvent(new Event('input',{bubbles:true}));},value);
 let [download]=await Promise.all([page.waitForEvent('download'),page.locator('#datalab-ficha-json').click()]);
 let book=JSON.parse(await fs.readFile(await download.path(),'utf8'));
 expect(book.experimentos).toHaveLength(5);
 expect(book.experimentos[0].parametros).toEqual({remates:8,probabilidadPorRemate:0.25});
 expect(book.experimentos[0].resultados.golesEsperados).toBe(2);
 expect(book.experimentos[2].parametros).toEqual({remates:40,golesObservados:9});
 expect(book.experimentos[4].parametros.probabilidadesPorRemate).toEqual([0.1,0.2,0.3]);
 expect(book.experimentos.every(item=>item.formula&&item.supuestos&&item.resultados)).toBeTruthy();
 [download]=await Promise.all([page.waitForEvent('download'),page.locator('#datalab-ficha-csv').click()]);
 const csv=await fs.readFile(await download.path(),'utf8');
 expect(csv).toContain('Mismo xG, distinta historia');
 expect(csv).toContain('supuestos');
 await expect(page.locator('#datalab-muestra-grafico li')).toHaveCount(6);
 await expect(page.locator('#datalab-muestra-media')).toContainText('14,3 tiros de media en 6 partidos');
 await page.locator('#datalab-muestra-metrica').selectOption('posesion');
 await expect(page.locator('#datalab-muestra-media')).toContainText('60,5 % de media en 6 partidos');
 [download]=await Promise.all([page.waitForEvent('download'),page.locator('#datalab-muestra-json').click()]);
 const sample=JSON.parse(await fs.readFile(await download.path(),'utf8'));
 expect(sample.partidos).toHaveLength(6);
 expect(sample.partidos.every(match=>match.url.startsWith('https://'))).toBeTruthy();
 [download]=await Promise.all([page.waitForEvent('download'),page.locator('#datalab-muestra-csv').click()]);
 const sampleCsv=await fs.readFile(await download.path(),'utf8');
 expect(sampleCsv).toContain('FC Cartagena');
 expect(sampleCsv).toContain('besoccer.com');
 await expect(page.locator('#datalab-zaragoza-historico')).toContainText('Doce temporadas');
 await expect(page.locator('#datalab-historico-grafico rect')).toHaveCount(12);
 await page.locator('#datalab-historico-metrica').selectOption('difference');
 await expect(page.locator('#datalab-historico-resumen')).toContainText('diferencia de goles');
 await expect(page.locator('#datalab-historico-grafico rect')).toHaveCount(12);
 for(const ext of ['csv','json']){
  const link=page.locator(`#datalab-zaragoza-historico a[href$=".${ext}"]`);
  const response=await page.request.get(new URL(await link.getAttribute('href'),page.url()).toString());
  expect(response.status(),`descarga histórica ${ext}`).toBe(200);
 }
 expect(errors).toEqual([]);
});

test('Zaragoza pasa dos identificadores a Studio y sus fuentes conservan la ruta',async({page},info)=>{
 await page.goto(entry+'zaragoza/');
 expect(await page.locator('#temporada-datos').evaluate(el=>JSON.parse(el.textContent).corte)).toBe('2026-11-28');
 await expect(page.locator('#jugador-mes')).toContainText('Jaume Jardí');
 await page.locator('#jugador-mes img').scrollIntoViewIfNeeded();
 await expect(page.locator('#jugador-mes img')).toHaveJSProperty('complete',true);
 await expect(page.locator('#jugador-mes img')).not.toHaveJSProperty('naturalWidth',0);
 await expect(page.locator('#zaragoza-forma-grafico rect')).toHaveCount(14);
 await page.locator('#zaragoza-forma-metrica').selectOption('puntos_acumulados');
 await expect(page.locator('#zaragoza-forma-resumen')).toContainText('acumulado:');
 await page.locator('#zaragoza-forma details').first().locator('summary').click();
 await expect(page.locator('#zaragoza-forma tbody tr')).toHaveCount(14);
 await expect(page.locator('#zaragoza-forma tbody a[href^="https://"]')).toHaveCount(14);
 await page.screenshot({path:info.outputPath('zaragoza-actualidad.png'),fullPage:true,animations:'disabled'});
 const boxes=page.locator('[data-compare-id]');await boxes.nth(1).check();await boxes.nth(2).check();
 const compare=new URL(await page.locator('#temporada-studio').getAttribute('href'));
 expect(compare.pathname).toBe('/archivo-visual/');
 await page.locator('#temporada-redaccion').click();
 await expect(page).toHaveURL(/\/studio\/\?partido_a=.*partido_b=/);
 expect(page.url()).not.toContain('nota=');
 await expect(page.locator('#editorial-a')).toHaveValue('1');await expect(page.locator('#editorial-b')).toHaveValue('2');
 await page.locator('#editorial-pregunta').fill('¿Qué muestran estas jornadas?');
 await page.getByRole('button',{name:'Preparar borrador',exact:true}).click();
 const download=page.waitForEvent('download');await page.locator('#editorial-descargar').click();
 const text=await fs.readFile(await(await download).path(),'utf8');
 expect(text).toContain('/proyectos/real-zaragoza/jornada-2.html');
 expect(text).not.toContain('/datalab-prototipo/proyectos/');
 await page.goto(entry+'studio/?partido_a=invalido&partido_b=invalido');
 await expect(page.locator('#editorial-estado')).toContainText('no está disponible');
});

test('Studio conserva la previa y muestra el resultado final de Copa',async({page},info)=>{
 await page.goto(entry+'studio/');
 await expect(page.locator('#piezas-de-jornada')).toContainText('Antes se plantea la pregunta');
 await expect(page.locator('#piezas-de-jornada img')).toHaveCount(2);
 for(const image of await page.locator('#piezas-de-jornada img').all()){
  await image.scrollIntoViewIfNeeded();
  await expect(image).toHaveJSProperty('complete',true);
  expect(await image.evaluate(el=>el.naturalWidth)).toBeGreaterThan(0);
 }
 await expect(page.locator('#piezas-de-jornada')).toContainText('Real Zaragoza 5–0 Burgos CF');
 await expect(page.getByRole('link',{name:'Crónica oficial del Real Zaragoza'})).toHaveAttribute('href',/realzaragoza\.com/);
 await expect(page.getByRole('link',{name:'Consultar la imagen de la previa archivada →'})).toHaveAttribute('href',/real-zaragoza-burgos-copa-2026-12-03-card\.webp$/);
 await page.screenshot({path:info.outputPath('studio-plantillas.png'),fullPage:true,animations:'disabled'});
});

test('la previa J15 separa liga y Copa y ofrece horario, fuente y calendario',async({page,request},info)=>{
 await page.goto('/proyectos/real-zaragoza/previa-jornada-15.html');
 await expect(page.locator('h1')).toHaveText('Real Zaragoza–Águilas: el líder vuelve a casa');
 await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href','https://lineadepase.com/proyectos/real-zaragoza/previa-jornada-15.html');
 await expect(page.locator('.ficha-previa')).toContainText('Lunes 07 de diciembre de 2026, 19:30 h');
 await expect(page.locator('.ficha-previa')).toContainText('Ibercaja Estadio');
 await expect(page.locator('table').first()).toContainText('31');
 await expect(page.locator('table').first()).toContainText('17.º');
 await expect(page.locator('#forma-zaragoza-j15').locator('..')).toContainText('Once puntos de quince');
 await expect(page.locator('#forma-zaragoza-j15').locator('..')).toContainText('5–0 al Burgos');
 await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content',/previa-zaragoza-aguilas-j15\.webp$/);
 const calendar=await request.get('/calendario/previa-jornada-15.ics');
 expect(calendar.ok()).toBe(true);
 const event=await calendar.text();expect(event).toContain('DTSTART:20261207T183000Z');expect(event).toContain('LOCATION:Ibercaja Estadio');
 const dimensions=await page.evaluate(()=>({width:document.documentElement.scrollWidth,viewport:innerWidth}));
 expect(dimensions.width).toBeLessThanOrEqual(dimensions.viewport+1);
 if(info.project.name==='escritorio')await page.screenshot({path:info.outputPath('previa-j15.png'),fullPage:true,animations:'disabled'});
});

test('vistas compartidas y cuaderno de Museo conservan enlaces desde las áreas',async({page})=>{
 await page.goto(entry+'datalab/?n=2&p=50&mn=20&mk=4#datalab');
 await expect(page.locator('#resultado')).toHaveText('75 %');
 await page.locator('#laboratorios-enlace').click();
 const link=await page.locator('#laboratorios-url').inputValue();expect(new URL(link).pathname).toBe(entry+'datalab/');
 await page.goto(link);await expect(page.locator('#resultado')).toHaveText('75 %');
 await page.getByRole('navigation').getByRole('link',{name:'Museo',exact:true}).click();
 const crest=page.locator('img[alt*="1951"]');
 await crest.scrollIntoViewIfNeeded();
 await expect(crest).toHaveJSProperty('complete',true);
 await expect(crest).not.toHaveJSProperty('naturalWidth',0);
 const stadium=page.locator('img[alt*="2016"]');
 await stadium.scrollIntoViewIfNeeded();
 await expect(stadium).toHaveJSProperty('complete',true);
 await expect(stadium).not.toHaveJSProperty('naturalWidth',0);
 await expect(page.locator('#historia-cronologia')).toContainText('El proyecto de La Romareda llegaría después');
 await page.locator('#museo-observo').fill('Mi observación.');
 const download=page.waitForEvent('download');await page.getByRole('button',{name:'Descargar mi cuaderno de visita'}).click();
 const text=await fs.readFile(await(await download).path(),'utf8');
  expect(text).toContain('/museo/');expect(text).not.toContain('StatsBomb');expect(text).not.toContain('/datalab-prototipo/proyectos/');
});


test('inicio por recorridos y entradas siguen navegables sin JavaScript',async({browser,baseURL},info)=>{
 const context=await browser.newContext({javaScriptEnabled:false,baseURL,viewport:info.project.use.viewport});
 const page=await context.newPage();await page.goto(entry+'inicio/');
 await page.getByRole('navigation',{name:'Áreas de Línea de Pase'}).getByRole('link',{name:'Studio',exact:true}).click();
 await expect(page).toHaveURL(/studio\/$/);
 await expect(page.locator('#studio-form')).toHaveAttribute('action','../../archivo-visual/#titulo-comparar');
 await page.getByRole('link',{name:'← Inicio por recorridos',exact:true}).click();
 await page.locator('#indice-experiencias summary').click();
 await page.locator('#indice-experiencias').getByRole('link',{name:'Preparar mi cuaderno de visita',exact:true}).click();
 await expect(page).toHaveURL(/museo\/#museo-cuaderno-titulo$/);
 await context.close();
});
