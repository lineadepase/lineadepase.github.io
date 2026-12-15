const assert=require('node:assert/strict'),F=require('../motor'),{firma}=require('./calidad');
const raw={reglasVersion:2,tamano:6,tipo:'propia',fijo:{id:1,casilla:'B6'},fijos:[{id:1,casilla:'B6'},{id:11,casilla:'A1'}],contacto:['C5','D5'],rivales:[{id:'R7',nombre:'Rival 7',casilla:'E3'},{id:'R9',nombre:'Rival 9',casilla:'D5'}],jugadores:[{id:1,declaracion:[]},{id:11,declaracion:[]},{id:2,declaracion:[{t:'filas',j:2,ref:'R7',d:-1}]},{id:4,declaracion:[{t:'filas',j:4,ref:2,d:2}]},{id:6,declaracion:[{t:'pegado',j:6,ref:'R7'}]},{id:9,declaracion:[{t:'columnas',j:9,ref:2,d:-1}]}]};
const c=F.preparar(JSON.parse(JSON.stringify(raw))),s=F.soluciones(c,null,2);assert.equal(s.length,1);const huella=firma(c,s[0]);
for(const swap of [false,true])for(const sx of [-1,1])for(const sy of [-1,1]){
 const r=JSON.parse(JSON.stringify(raw)),coord=q=>{const x='ABCDEF'.indexOf(q[0]),y=+q[1]-1,a=swap?y:x,b=swap?x:y;return 'ABCDEF'[sx<0?5-a:a]+((sy<0?5-b:b)+1);};
 r.fijos.forEach(f=>f.casilla=coord(f.casilla));r.fijo=r.fijos[0];r.contacto=r.contacto.map(coord);r.rivales.forEach(x=>x.casilla=coord(x.casilla));
 for(const p of r.jugadores)for(const d of p.declaracion){if(['filas','columnas'].includes(d.t)){const eje=d.t==='filas'?'y':'x',nuevo=swap?(eje==='x'?'y':'x'):eje;d.t=nuevo==='x'?'columnas':'filas';d.d*=nuevo==='x'?sx:sy;}}
 const p=F.preparar(r),sol=F.soluciones(p,null,2);assert.equal(sol.length,1);assert.equal(firma(p,sol[0]),huella);
}
console.log('OK: las ocho simetrias tienen la misma firma y conservan la solucion unica.');
