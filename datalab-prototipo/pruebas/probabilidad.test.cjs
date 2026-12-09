const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const script=fs.readFileSync(path.join(__dirname,'../../assets/linea2.js'),'utf8');
function boot(n=5,p=15,initial=null,blocked=false,transfer=false,search=""){
 const elements={},store=new Map(initial?[['ldp-pasaporte-v2',initial]]:[]),answers=[],downloads=[],blobs=[],revoked=[];
 function el(){return {value:'',textContent:'',style:{},children:[],events:{},dataset:{},attrs:{},setAttribute(k,v){this.attrs[k]=v},click(){downloads.push(this)},focus(){this.focused=true},addEventListener(k,fn){this.events[k]=fn},append(...v){this.children.push(...v)},replaceChildren(...v){this.children=v},querySelectorAll(){return this.children.flatMap(c=>c.children||[]).filter(c=>c.type==='checkbox')}};}
 for(const id of ['reto-tema','tiros','prob','n','p','resultado','barra','esperados','simulacion','simular','studio-form','studio-jornada_a','studio-jornada_b','studio-estado','respuesta','reto-historial','reto-resumen','reto-pregunta','reto-progreso','reto-siguiente','reto-reiniciar','progreso','guardado','sellos','nota','exportar','borrar'])elements[id]=el();
 if(transfer)for(const id of ['pasaporte-json','pasaporte-archivo','pasaporte-importacion','pasaporte-aplicar','pasaporte-barra','pasaporte-retomar','sello-datalab','sello-museo','sello-play','sello-zaragoza','sello-pro','sello-studio','sello-media'])elements[id]=el();
 elements.tiros.value=n;elements.prob.value=p;
 for(const a of ['50','75','100']){const b=el();b.dataset.answer=a;answers.push(b);}
 vm.runInNewContext(script,{location:{search},LDP2:require('../../assets/linea2-core.js'),document:{getElementById:id=>elements[id],querySelectorAll:()=>answers,createElement:el,createTextNode:x=>x},localStorage:{getItem:k=>{if(blocked)throw Error();return store.get(k)||null},setItem:(k,v)=>{if(blocked)throw Error();store.set(k,v)},removeItem:k=>{if(blocked)throw Error();store.delete(k)}},Blob,URL:{createObjectURL:blob=>{blobs.push(blob);return 'blob:pasaporte'},revokeObjectURL:url=>revoked.push(url)},setTimeout:fn=>fn(),Intl,Math,Number,JSON,Array,Set});
 return {e:elements,store,answers,downloads,blobs,revoked,q:parseFloat(elements.barra.style.width)};
}
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-9);
test('límites y cálculos exactos',()=>{near(boot(30,0).q,0);near(boot(1,100).q,100);near(boot(2,50).q,75);near(boot().q,55.62946875)});
test('probabilidad creciente',()=>{assert.ok(boot(10,15).q>boot(5,15).q);assert.ok(boot(5,25).q>boot(5,15).q)});
test('simulación en los extremos',()=>{for(const p of [0,100]){const {e}=boot(5,p);e.simular.events.click();assert.match(e.simulacion.textContent,new RegExp('^'+(p?5:0)+' goles'));}});
test('recorrido, bloqueo de respuestas repetidas y reinicio',()=>{const {e,answers}=boot();answers[0].events.click();assert.match(e.respuesta.textContent,/La respuesta/);answers[1].events.click();assert.match(e['reto-progreso'].textContent,/Aciertos: 0/);e['reto-siguiente'].events.click();answers[1].events.click();assert.match(e.respuesta.textContent,/Correcto/);e['reto-siguiente'].events.click();answers[1].events.click();e['reto-siguiente'].events.click();answers[1].events.click();e['reto-siguiente'].events.click();answers[0].events.click();e['reto-siguiente'].events.click();assert.match(e['reto-progreso'].textContent,/2 de 5 aciertos/);e['reto-reiniciar'].events.click();assert.match(e['reto-progreso'].textContent,/Pregunta 1 de 5/);assert.equal(answers[0].disabled,false)});
test('persistencia y borrado del pasaporte',()=>{const {e,store}=boot();const input=e.sellos.children[0].children[0];input.checked=true;input.events.change();e.nota.value='Mi descubrimiento';e.nota.events.input();assert.equal(JSON.parse(store.get('ldp-pasaporte-v2')).nota,'Mi descubrimiento');assert.match(e.progreso.textContent,/1 de 7/);e.borrar.events.click();assert.equal(store.size,0);assert.equal(input.checked,false);assert.equal(e.nota.value,'')});
test('datos locales inválidos o no disponibles',()=>{assert.doesNotThrow(()=>boot(5,15,'{'));const {e}=boot(5,15,null,true);e.nota.events.input();assert.match(e.guardado.textContent,/No se puede guardar/)});
test('restaura solo las áreas conocidas',()=>{const {e}=boot(5,15,JSON.stringify({areas:['Play','inconnue'],nota:'Hola'}));assert.match(e.progreso.textContent,/1 de 7/);assert.equal(e.nota.value,'Hola')});

test('Studio impide comparar una jornada consigo misma',()=>{const {e}=boot();let prevented=false;e['studio-jornada_a'].value='2026/27|13';e['studio-jornada_b'].value='2026/27|13';e['studio-form'].events.submit({preventDefault(){prevented=true}});assert.equal(prevented,true);assert.match(e['studio-estado'].textContent,/distintas/);assert.equal(e['studio-jornada_b'].focused,true);prevented=false;e['studio-jornada_b'].value='2026/27|12';e['studio-form'].events.submit({preventDefault(){prevented=true}});assert.equal(prevented,false)});
test('descarga del pasaporte con nota y áreas',async()=>{const {e,downloads,blobs,revoked}=boot(5,15,JSON.stringify({areas:['Museo'],nota:'Aprendí a leer redes'}));e.exportar.events.click();assert.equal(downloads[0].download,'linea-de-pase-mi-recorrido.txt');const text=await blobs[0].text();assert.match(text,/Museo/);assert.match(text,/Aprendí a leer redes/);assert.deepEqual(revoked,['blob:pasaporte'])});
test('no afirma haber borrado si el navegador rechaza la operación',()=>{const {e}=boot(5,15,null,true);e.borrar.events.click();assert.match(e.guardado.textContent,/no permitió borrar/)});

test('copia JSON y restauración requieren aplicar explícitamente',async()=>{const {e,store,blobs}=boot(5,15,null,false,true);e.nota.value='Nota actual';e.nota.events.input();e['pasaporte-json'].events.click();assert.equal(JSON.parse(await blobs[0].text()).nota,'Nota actual');e['pasaporte-archivo'].files=[{size:100,text:async()=>JSON.stringify({version:1,areas:['Museo'],nota:'Importada'})}];await e['pasaporte-archivo'].events.change();assert.equal(e.nota.value,'Nota actual');assert.equal(e['pasaporte-aplicar'].disabled,false);e['pasaporte-aplicar'].events.click();assert.equal(e.nota.value,'Importada');assert.deepEqual(JSON.parse(store.get('ldp-pasaporte-v2')).areas,['Museo']);});
test('copia inválida y excesiva conservan el recorrido',async()=>{const {e}=boot(5,15,null,false,true);e.nota.value='Conservar';e.nota.events.input();for(const file of [{size:10,text:async()=>'{mal'},{size:30000,text:async()=>{throw Error('No debería leer')}}]){e['pasaporte-archivo'].files=[file];await e['pasaporte-archivo'].events.change();assert.equal(e['pasaporte-aplicar'].disabled,true);assert.equal(e.nota.value,'Conservar');}});

test('guardar un área sincroniza botones, casillas y recorrido siguiente',()=>{const {e,store}=boot(5,15,null,false,true);e['sello-datalab'].events.click();assert.equal(e['sello-datalab'].attrs['aria-pressed'],'true');assert.equal(e.sellos.children[0].children[0].checked,true);assert.equal(e['pasaporte-retomar'].href,'#museo');assert.equal(e['pasaporte-barra'].value,1);assert.deepEqual(JSON.parse(store.get('ldp-pasaporte-v2')).areas,['DataLab']);e['sello-datalab'].events.click();assert.equal(e['pasaporte-barra'].value,0);assert.equal(e.sellos.children[0].children[0].checked,false);});
test('un enlace de experimento restaura también las etiquetas y el resultado principal',()=>{const {e,q}=boot(5,15,null,false,false,'?n=2&p=50');assert.equal(e.n.value,2);assert.equal(e.p.value,'50 %');assert.equal(q,75);});

test('respuesta visual, historial y resumen permanecen coherentes',()=>{const {e,answers}=boot();answers[0].events.click();assert.equal(answers[0].dataset.state,'incorrect');assert.equal(answers[1].dataset.state,'correct');assert.match(answers[1].textContent,/^✓/);assert.equal(e['reto-historial'].children.length,1);e['reto-siguiente'].events.click();assert.equal(e['reto-pregunta'].focused,true);assert.equal(answers[0].dataset.state,'');answers[1].events.click();e['reto-siguiente'].events.click();answers[1].events.click();e['reto-siguiente'].events.click();answers[1].events.click();e['reto-siguiente'].events.click();answers[0].events.click();e['reto-siguiente'].events.click();assert.equal(e['reto-resumen'].hidden,false);assert.equal(e['reto-historial'].children.length,5);assert.match(e['reto-resumen'].children[1].textContent,/2 de 5/);e['reto-reiniciar'].events.click();assert.equal(e['reto-historial'].children.length,0);assert.equal(e['reto-resumen'].hidden,true);});

test('trivial reinicia puntuación e historial al cambiar de tema',()=>{
 const {e,answers}=boot();
 answers[1].events.click();
 e['reto-tema'].value='lectura';e['reto-tema'].events.change();
 assert.match(e['reto-pregunta'].textContent,/posesión/);
 assert.match(e['reto-progreso'].textContent,/Aciertos: 0/);
 assert.equal(e['reto-historial'].children.length,0);
 answers[2].events.click();assert.match(e.respuesta.textContent,/Correcto/);
 e['reto-tema'].value='metodo';e['reto-tema'].events.change();
 assert.match(e['reto-pregunta'].textContent,/proveedores/);
 answers[1].events.click();assert.match(e.respuesta.textContent,/definición/);
});
