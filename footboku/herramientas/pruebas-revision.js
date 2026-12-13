/* Regresiones de la auditoría 0.4.1, sin dependencias. */
const assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),vm=require('vm'),F=require('../motor'),{revision,revisar}=require('./calidad'),Perfil=require('../perfil');
const ctx={window:{}};for(const f of ['plantilla.js','casos.js'])vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..',f),'utf8'),ctx);
const casos=ctx.window.FOOTBOKU_CASOS,raw=casos[9],copiar=x=>JSON.parse(JSON.stringify(x));
assert.equal(revision(raw),raw.revision);
const cambiado=copiar(raw),a=cambiado.jugadores.filter(p=>!cambiado.fijos.some(f=>f.id===p.id)).slice(0,2).map(p=>p.id),cambiar=id=>id===a[0]?a[1]:id===a[1]?a[0]:id;
for(const p of cambiado.jugadores){p.id=cambiar(p.id);for(const r of p.declaracion){r.j=cambiar(r.j);if(typeof r.ref==='number')r.ref=cambiar(r.ref);}}
const q=revisar(cambiado,ctx.window.FOOTBOKU_PLANTILLA);assert.deepEqual(q.problemas,[]);assert.equal(q.firma,raw.firma);assert.notEqual(q.revision,raw.revision);
const c=F.preparar(copiar(raw),ctx.window.FOOTBOKU_PLANTILLA),datos={'caso-10':{positions:{...c.posicionesFijas},hints:0,fallos:0,segundos:0}},catalogo=Object.fromEntries(casos.map(c=>[c.numero,c.revision]));
const copia={producto:'Footboku',version:2,catalogo,datos};assert.ok(Perfil.validar(copia,casos));
const otraEdicion=casos.map(c=>c.numero===10?{...cambiado,revision:q.revision}:c);assert.throws(()=>Perfil.validar(copia,otraEdicion));
const legada={...copia,version:1,catalogo:Object.fromEntries(casos.map(c=>[c.numero,c.firma]))};assert.ok(Perfil.validar(legada,casos));assert.throws(()=>Perfil.validar(legada,otraEdicion));
const actual={'caso-10':{positions:c.posicionesFijas,won:true,cierre:{id:4,casilla:30},hints:2,fallos:1,segundos:50}},antes={'caso-10':{positions:c.posicionesFijas,won:false,hints:0,fallos:0,segundos:10}};
const mezcla=Perfil.combinar(actual,antes);assert.equal(mezcla['caso-10'].won,true);assert.deepEqual(mezcla['caso-10'].cierre,actual['caso-10'].cierre);assert.equal(mezcla['caso-10'].segundos,50);
for(const f of ['2026-02-30','2026-13-01']){const mala=copiar(copia);mala.datos.visitas=[f];assert.throws(()=>Perfil.validar(mala,casos));}
const invalidos=[c=>c.fijos=null,c=>c.rivales={},c=>c.mentiroso='false',c=>c.reglasVersion=99,c=>c.fijos.push({...c.fijos[0]}),c=>c.fijos[0].casilla='A9',c=>c.fijos=c.fijos.slice(1),c=>{c.zona={casillas:c.contacto};c.contacto=4;},c=>c.rivales[0].posibles=[c.rivales[0].casilla]];
for(const mutar of invalidos){const mal=copiar(raw);mutar(mal);let errores;assert.doesNotThrow(()=>errores=F.validarEstructura(mal));assert.ok(errores.length);assert.doesNotThrow(()=>revisar(mal,ctx.window.FOOTBOKU_PLANTILLA));}
console.log('OK: una permutación de jugadores mantiene firma pero cambia revisión exacta.');
console.log('OK: copias 0.4.0 compatibles; revisión distinta rechazada; victoria y contadores preservados.');
console.log('OK: fechas imposibles y nueve formas de caso inválido rechazadas sin excepciones.');
