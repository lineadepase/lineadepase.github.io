'use strict';
const assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),vm=require('vm'),{validar,combinar}=require('../perfil'),{firma,revisar}=require('./calidad'),F=require('../motor');
const ctx={window:{}};for(const f of ['plantilla.js','casos.js'])vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..',f),'utf8'),ctx);
const casos=ctx.window.FOOTBOKU_CASOS,raw=casos[9],c=F.preparar(JSON.parse(JSON.stringify(raw)),ctx.window.FOOTBOKU_PLANTILLA),a=F.analizar(c),pos={...c.posicionesFijas};
const copia={producto:'Footboku',version:1,catalogo:Object.fromEntries(casos.map(c=>[c.numero,c.firma])),datos:{['caso-'+c.numero]:{positions:pos,hints:0,fallos:0,segundos:5}}};
assert.equal(validar(copia,casos),copia.datos);
for(const mutar of [x=>x.version=99,x=>x.catalogo[c.numero]='otra-edicion',x=>x.datos.otroJuego={},x=>x.datos['caso-'+c.numero].positions[c.fijo.id]=35,x=>x.datos['caso-'+c.numero].hints=-1]){
 const otra=JSON.parse(JSON.stringify(copia));mutar(otra);assert.throws(()=>validar(otra,casos));
}
const local={['caso-'+c.numero+'-intento']:{id:a.culpable,casilla:0,correcta:false},['caso-'+c.numero]:{hints:3,fallos:1,solutionSeen:true},'estadisticas-v1':{resueltos:{10:{fallos:1}}}},remoto={['caso-'+c.numero+'-intento']:{correcta:true},['caso-'+c.numero]:{hints:0,fallos:0},'estadisticas-v1':{resueltos:{10:{fallos:0},11:{fallos:0}}}};
const mezcla=combinar(local,remoto);assert.deepEqual(mezcla['caso-'+c.numero+'-intento'],local['caso-'+c.numero+'-intento']);assert.equal(mezcla['caso-'+c.numero].hints,3);assert.equal(mezcla['caso-'+c.numero].solutionSeen,true);assert.equal(mezcla['estadisticas-v1'].resueltos[10].fallos,1);assert.ok(mezcla['estadisticas-v1'].resueltos[11]);
// Testeamos la propiedad que promete la firma, con coordenadas, reglas y dorsales transformados.
const reflejado=JSON.parse(JSON.stringify(raw)),coord=s=>'ABCDEF'[5-'ABCDEF'.indexOf(s[0])]+s.slice(1),mapa=new Map(reflejado.jugadores.map(p=>[p.id,p.id+100]));
reflejado.fijos=reflejado.fijos.map(p=>({id:mapa.get(p.id),casilla:coord(p.casilla)}));reflejado.fijo=reflejado.fijos[0];reflejado.contacto=reflejado.contacto.map(coord);reflejado.rivales.forEach(r=>{if(r.casilla)r.casilla=coord(r.casilla);if(r.posibles)r.posibles=r.posibles.map(coord);});
reflejado.jugadores.reverse();for(const p of reflejado.jugadores){p.id=mapa.get(p.id);for(const r of p.declaracion){r.j=mapa.get(r.j);if(typeof r.ref==='number')r.ref=mapa.get(r.ref);if(r.t==='columnas')r.d=-r.d;if(['izq','der'].includes(r.t))r.t=r.t==='izq'?'der':'izq';if(r.z)r.z=({bandaDer:'bandaIzq',bandaIzq:'bandaDer'})[r.z]||r.z;}p.declaracion.reverse();}
const otro=F.preparar(reflejado,ctx.window.FOOTBOKU_PLANTILLA),s=F.soluciones(otro,null,2);assert.equal(s.length,1);assert.equal(firma(c,a.solucion),firma(otro,s[0]));
console.log('✓ Copias: edición y datos válidos, rechazo de errores y conservación de intentos/resultados');
console.log('✓ Firma: mismo resultado tras reflejar el campo, cambiar dorsales y reordenar reglas');
