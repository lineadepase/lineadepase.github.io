/* Pruebas del prototipo Acusa y demuestra, con Chromium de Playwright de desarrollo.
   node herramientas/probar.js. La web no requiere esta dependencia. */
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const F= require('../motor.js');
const {chromium}=require(process.env.FOOTBOKU_PLAYWRIGHT||'playwright'),Base=require('../motor.js'),root=path.join(__dirname,'..'),ctx={window:{}};
for(const name of ['plantilla.js','casos.js'])vm.runInNewContext(fs.readFileSync(path.join(root,name),'utf8'),ctx);
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.webmanifest':'application/manifest+json'};
const server=http.createServer((q,r)=>{
 const name=decodeURIComponent(new URL(q.url,'http://local').pathname),file=path.resolve(root,'.'+name.replace(/\/$/,'/index.html'));
 if(path.relative(root,file).startsWith('..')||!fs.existsSync(file)||!fs.statSync(file).isFile()){r.writeHead(404);r.end();return;}
 r.writeHead(200,{'Content-Type':types[path.extname(file)]||'text/plain'});fs.createReadStream(file).pipe(r);
});
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const base=`http://127.0.0.1:${server.address().port}/`,browser=await chromium.launch();let failures=0;
 const create=async date=>{
  const context=await browser.newContext({viewport:{width:390,height:844},timezoneId:'Europe/Madrid'}),p=await context.newPage();
  await p.clock.install({time:new Date(date+'T12:00:00+01:00')});await p.addInitScript(()=>localStorage.setItem('footboku-v4-tutorial-visto','true'));
  return {context,p};
 };
 const place=async(p,id,i)=>{await p.locator(`#players .player:has(.number:text-is("${id}"))`).click();await p.locator('#board .cell').nth(i).click();};
 const proof=async(p,c,id,i)=>{await p.locator('#accuse-choices button').filter({hasText:c.jugadores.find(p=>p.id===id).nombre}).click();await p.locator(`#proof-cell button[data-cell="${i}"]`).click();await p.locator('#proof-confirm').click();};
 for(const raw of ctx.window.FOOTBOKU_CASOS){
  const F=Base.para(raw.tamano || 6);
  const c=F.preparar(JSON.parse(JSON.stringify(raw)),ctx.window.FOOTBOKU_PLANTILLA),sol=F.soluciones(c,null,1)[0],culpable=F.culpableDe(c,sol),{context,p}=await create(c.fecha),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  try{
   await p.goto(base+'?caso='+c.numero);assert.equal(await p.locator('#title').textContent(),c.titulo);assert.match(await p.locator('#ranking').innerText(),/Aún no/);
   for(const id of ['hint','pencil'])assert.equal(await p.locator('#'+id).isEnabled(),true,'Ayuda retirada por el día');
   if(c.mentiroso)assert.equal(await p.locator('#early').isVisible(),false);
   if(!c.mentiroso&&c.numero%3===0){
    await p.locator('#early').click();assert.equal(await p.locator('#proof-confirm').isDisabled(),true);await proof(p,c,culpable,sol[culpable]);assert.equal(await p.locator('#win').isVisible(),true);assert.equal(await p.locator('#board .jersey').count(),Object.keys(c.posicionesFijas).length,'Autocompletado no solicitado');
    await p.reload();assert.equal(await p.locator('#win').isVisible(),true);assert.equal(await p.locator('#board .jersey').count(),Object.keys(c.posicionesFijas).length);
    await p.locator('.more').evaluate(el=>el.open=true);await p.locator('#reveal-rest').click();assert.equal(await p.locator('#board .jersey').count(),c.activos.length);
   }else{
    if(!c.mentiroso&&c.numero%3===1&&c.reglasVersion!==2){
     const id=c.ids.find(id=>id!==c.fijo.id),bad=[...Array(36).keys()].find(i=>i!==sol[id]&&F.row(i)!==F.row(c.fijoIdx)&&F.col(i)!==F.col(c.fijoIdx));
     await place(p,id,bad);await p.locator('#early').click();await proof(p,c,culpable,sol[culpable]);assert.equal(await p.locator('#win').isVisible(),false,'Gana con posiciones incorrectas');assert.equal(await p.locator('#board .jersey').count(),2);
     await p.locator('#undo').click();assert.equal(await p.locator('#early').isVisible(),false,'Deshacer recupera el intento');
     await p.locator('#reset').click();await p.locator('#reset-yes').click();assert.equal(await p.locator('#early').isVisible(),false,'Reiniciar recupera el intento');
     await p.reload();assert.equal(await p.locator('#early').isVisible(),false,'Recargar recupera el intento');
    }
    for(const id of c.activos.filter(id=>!Object.hasOwn(c.posicionesFijas,id)))await place(p,id,sol[id]);
    await p.locator('#check').click();await proof(p,c,culpable,sol[culpable]);assert.equal(await p.locator('#win').isVisible(),true);
    await p.reload();assert.equal(await p.locator('#win').isVisible(),true,'Se pierde la victoria tras una acusación inicial fallida');
   }
   assert.equal(await p.locator('#undo').isDisabled(),true);assert.equal(await p.locator('.step-controls button').count(),2,'Falta la repetición en dos pasos');assert.match(await p.locator('#share-preview').textContent(),new RegExp('caso='+c.numero));assert.equal(await p.locator('#early').isVisible(),false);assert.deepEqual(errors,[]);
   console.log(`✓ #${c.numero}: hipótesis, casilla, coherencia, intento persistente y cierre`);
  }catch(e){failures++;console.error('✗ #'+c.numero+': '+e.message);}
  await context.close();
 }
 const {context,p}=await create('2026-12-13');
 try{
  await p.goto(base+'?caso=2');assert.match(await p.locator('#temporada').textContent(),/0\/2/,'Objetivo inicial imposible');
  await p.goto(base+'?caso=8');assert.equal(await p.locator('#title').textContent(),ctx.window.FOOTBOKU_CASOS.find(c=>c.numero===2).titulo,'Se abrió un caso futuro');
  await p.goto(base+'?caso=8&simular=2026-12-19');assert.equal(await p.locator('#title').textContent(),ctx.window.FOOTBOKU_CASOS.find(c=>c.numero===8).titulo);assert.match(await p.locator('.laboratorio').innerText(),/Fecha simulada/);
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);console.log('✓ Semana inicial, futuro bloqueado, reloj local explícito y móvil');
 }catch(e){failures++;console.error(e.message);}
 await context.close();await browser.close();server.close();if(failures)process.exitCode=1;console.log(failures?`${failures} fallos`:'Todo correcto');
})().catch(e=>{console.error(e);server.close();process.exit(1);});
