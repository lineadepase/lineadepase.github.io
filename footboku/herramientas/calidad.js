/* Firma geométrica y lógica: ignora nombres/dorsales, orden y las ocho simetrías.
   No equivale a medir dificultad ni diversión humanas. */
'use strict';
const crypto=require('node:crypto'),Base=require('../motor');
function firma(c,sol) {
 const F=Base.para(c.tamano||6),N=F.N,actores=c.activos,own=new Set(c.ids),fijos=c.posicionesFijas;
 const versiones=[];
 for(const swap of [false,true])for(const sx of [-1,1])for(const sy of [-1,1]) {
  const xy=i=>{const x=i%N,y=Math.floor(i/N),a=swap?y:x,b=swap?x:y;return [sx<0?N-1-a:a,sy<0?N-1-b:b];};
  const celda=i=>{const [x,y]=xy(i);return y*N+x;};
  const actor=id=>(own.has(id)?'P':'R')+celda(sol[id]);
  const eje=(original,d,cmp)=>{
   const nuevo=swap?(original==='x'?'y':'x'):original,signo=nuevo==='x'?sx:sy;
   return {eje:nuevo,...(d===undefined?{cmp:signo<0?(cmp==='<'?'>':'<'):cmp}:{d:d*signo})};
  };
  const reglas=c.restricciones.map(r=>{
   const q={de:actor(r.de),j:actor(r.j)};
   if(r.ref!==undefined)q.ref=actor(r.ref);
   if(['filas','columnas'].includes(r.t))Object.assign(q,{t:'distancia'},eje(r.t==='filas'?'y':'x',r.d));
   else if(['izq','der'].includes(r.t))Object.assign(q,{t:'orden'},eje('x',undefined,r.t==='izq'?'<':'>'));
   else if(['zona','noZona'].includes(r.t)){q.t=r.t;q.celdas=Array.from({length:N*N},(_,k)=>k).filter(F.ZONAS[r.z].test).map(celda).sort((a,b)=>a-b);}
   else q.t=r.t;
   return JSON.stringify(q);
  }).sort();
  const entidades=actores.map(id=>({id:actor(id),fijo:Object.hasOwn(fijos,id),foto:c.dominiosIniciales[id]?.map(celda).sort((a,b)=>a-b)})).sort((a,b)=>a.id.localeCompare(b.id));
  versiones.push(JSON.stringify({N,mentiroso:!!c.mentiroso,entidades,contacto:c.contactoIdx.map(celda).sort((a,b)=>a-b),reglas}));
 }
 return crypto.createHash('sha256').update(versiones.sort()[0]).digest('hex');
}
function revision(raw) {
 // Identidad exacta para progreso. Aquí NO se renombran ni giran actores.
 const ordenar=a=>[...a].sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b)));
 const actor=p=>({id:p.id,declaracion:ordenar((p.declaracion||[]).map(r=>Object.fromEntries(['t','j','ref','d','z'].filter(k=>r[k]!==undefined).map(k=>[k,r[k]]))))});
 const dato={version:1,numero:raw.numero,fecha:raw.fecha,N:raw.tamano||6,reglas:raw.reglasVersion||1,mentiroso:!!raw.mentiroso,tipo:raw.tipo||'propia',fijo:{id:raw.fijo.id,casilla:raw.fijo.casilla},fijos:ordenar((raw.fijos||[raw.fijo]).map(f=>({id:f.id,casilla:f.casilla}))),contacto:ordenar(raw.zona?.casillas||raw.contacto),jugadores:ordenar(raw.jugadores.map(actor)),rivales:raw.reglasVersion===2?ordenar((raw.rivales||[]).map(r=>({...actor(r),casilla:r.casilla,posibles:r.posibles?ordenar(r.posibles):undefined}))):[]};
 return crypto.createHash('sha256').update(JSON.stringify(dato)).digest('hex');
}
function revisar(raw,PL) {
 const F=Base.para(raw.tamano||6),errores=F.validarEstructura(raw);if(errores.length)return {unica:false,problemas:errores};
 const c=F.preparar(JSON.parse(JSON.stringify(raw)),PL),a=F.analizar(c);
 const problemas=[...a.problemas];
 if(!a.unica)return {...a,problemas};
 if(c.reglasVersion===2)for(const rival of c.rivales) {
  const sin=JSON.parse(JSON.stringify(raw));sin.rivales=sin.rivales.filter(r=>r.id!==rival.id);
  sin.jugadores.forEach(p=>p.declaracion=p.declaracion.filter(r=>r.ref!==rival.id));
  if(F.soluciones(F.preparar(sin,PL),null,2).length<2)problemas.push('Rival decorativo: '+rival.id);
 }
 return {...a,problemas,firma:firma(c,a.solucion),revision:revision(raw),fichasPendientes:c.activos.filter(id=>!Object.hasOwn(c.posicionesFijas,id)).length};
}
module.exports={firma,revision,revisar};
