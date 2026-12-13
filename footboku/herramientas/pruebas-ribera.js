/* Pruebas independientes de los modelos nuevos, sin librerías. */
const assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),vm=require('vm'),Base=require('../motor');
const {expediente,permutar,evaluar:evaluarSemana}=require('../semana');
const ctx={window:{}};
for(const f of ['plantilla.js','casos.js'])vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..',f),'utf8'),ctx);
function evaluar(r,p,N) {
 const a=p[r.j],b=p[r.ref],fila=i=>Math.floor(i/N),col=i=>i%N;
 const z=(n,i)=>({area:()=>fila(i)>=N-2&&col(i)>=1&&col(i)<=N-2,areaRival:()=>fila(i)<=1&&col(i)>=1&&col(i)<=N-2,circulo:()=>Math.abs(fila(i)-(N-1)/2)<=1&&Math.abs(col(i)-(N-1)/2)<=1,bandaDer:()=>col(i)===N-1,bandaIzq:()=>col(i)===0,campoPropio:()=>fila(i)>=Math.ceil(N/2),campoRival:()=>fila(i)<Math.floor(N/2)})[n]();
 switch(r.t){case 'filas':return fila(a)-fila(b)===r.d;case 'columnas':return col(a)-col(b)===r.d;case 'izq':return col(a)<col(b);case 'der':return col(a)>col(b);case 'pegado':return a!==b&&Math.abs(fila(a)-fila(b))<=1&&Math.abs(col(a)-col(b))<=1;case 'noPegado':return !(Math.abs(fila(a)-fila(b))<=1&&Math.abs(col(a)-col(b))<=1);case 'zona':return z(r.z,a);case 'noZona':return !z(r.z,a);default:throw Error(r.t);}
}
for(const raw of ctx.window.FOOTBOKU_CASOS) {
 const F=Base.para(raw.tamano || 6),N=F.N,c=F.preparar(JSON.parse(JSON.stringify(raw)),ctx.window.FOOTBOKU_PLANTILLA),inf=F.analizar(c),inicio={...c.posicionesFijas};
 assert.deepEqual(inf.problemas,[],'Caso '+c.numero);
 const sol=inf.solucion,cul=inf.culpable;
 assert.equal(F.validarAcusacion(c,inicio,cul,sol[cul]),true);
 assert.equal(F.validarAcusacion(c,inicio,cul,(sol[cul]+1)%(N*N)),false);
 const otro=c.ids.find(id=>!Object.hasOwn(inicio,id));
 assert.equal(F.validarAcusacion(c,{...inicio,[otro]:(sol[otro]+1)%(N*N)},cul,sol[cul]),false);
 assert.deepEqual(F.soluciones(c,null,2,{[c.fijo.id]:(c.fijoIdx+1)%(N*N)}),[]);
 const reverso=JSON.parse(JSON.stringify(raw));reverso.jugadores.reverse();for(const p of reverso.jugadores)p.declaracion?.reverse();
 const invertido=F.analizar(F.preparar(reverso,ctx.window.FOOTBOKU_PLANTILLA));
 assert.deepEqual(invertido.solucion,sol);assert.equal(invertido.rondas,inf.rondas);assert.equal(invertido.declaracionesParaCulpable,inf.declaracionesParaCulpable);
 if(c.reglasVersion===2) {
  // Exhaustive enumeration written independently: free row and column permutations.
  const libres=c.ids.filter(id=>!Object.hasOwn(inicio,id)), filas=Array.from({length:N},(_,k)=>k).filter(r=>!c.ids.some(id=>Object.hasOwn(inicio,id)&&Math.floor(inicio[id]/N)===r)),cols=Array.from({length:N},(_,k)=>k).filter(k=>!c.ids.some(id=>Object.hasOwn(inicio,id)&&inicio[id]%N===k));
  let cuenta=0,unica;
  for(const ff of permutar(filas))for(const cc of permutar(cols)) {
   const p={...inicio};libres.forEach((id,k)=>p[id]=ff[k]*N+cc[k]);
   function rivales(k) {
    if(k<c.rivales.length) {
     const r=c.rivales[k];for(const i of r.casilla?[F.cell(r.casilla)]:r.posibles.map(F.cell)){p[r.id]=i;rivales(k+1);}return;
    }
    if(new Set(Object.values(p)).size!==c.activos.length)return;
    if(c.ids.filter(id=>c.contactoIdx.includes(p[id])).length!==1)return;
    if(!c.restricciones.every(r=>evaluar(r,p,N)))return;
    cuenta++;unica={...p};
   }rivales(0);
  }
  assert.equal(cuenta,1,'Enumeración independiente #'+c.numero);assert.deepEqual(unica,sol);
  for(const rival of c.rivales)assert.equal(F.validarAcusacion(c,inicio,rival.id,sol[cul]),false,'No se acusa a rivales');
  for(const rival of c.rivales) {
   const sin=JSON.parse(JSON.stringify(raw));sin.rivales=sin.rivales.filter(r=>r.id!==rival.id);
   sin.jugadores.forEach(p=>p.declaracion=p.declaracion.filter(r=>r.ref!==rival.id));
   assert.ok(F.soluciones(F.preparar(sin,ctx.window.FOOTBOKU_PLANTILLA),null,2).length>1,'Rival decorativo #'+c.numero+' '+rival.id);
  }
  for(const id of c.ids)for(const rival of c.rivales) {
   const cell=sol[id],r=sol[rival.id];assert.equal(F.compatibles(c,id,cell,rival.id,cell),false);
   if(cell!==r && (Math.floor(cell/N)===Math.floor(r/N)||cell%N===r%N))assert.equal(F.compatibles(c,id,cell,rival.id,r),true);
  }
 }
 for(let nivel=0;nivel<3;nivel++)assert.equal(typeof F.ayuda(c,inicio,nivel).texto,'string');
 console.log('✓ #'+c.numero+' · unicidad, acusación, orden de pistas'+(c.reglasVersion===2?' y enumeración independiente':''));
}
const respuestas=new Set(),patrones=new Set();
for(let k=0;k<104;k++) {
 const semana=Base.siguienteFecha('2026-12-07',k*7),e=expediente(semana);
 assert.equal(e.soluciones.length,1);assert.equal(e.soluciones[0].indexOf(e.pregunta)+1,e.respuesta);respuestas.add(e.respuesta);patrones.add(e.pistas.map(r=>r.t).sort().join(','));
 for(let j=0;j<3;j++)assert.ok(new Set(permutar(e.orden).filter(p=>e.pistas.filter((_,i)=>i!==j).every(r=>evaluarSemana(r,p))).map(p=>p.indexOf(e.pregunta))).size>1);
 assert.deepEqual(e,expediente(semana));
}
assert.equal(respuestas.size,4);assert.ok(patrones.size>=3);
console.log('✓ 104 semanas: respuestas variadas, tres notas necesarias y varios tipos de relación');
assert.equal(Base.hoyISO(new Date('2026-06-12T22:01:00Z')),'2026-06-13');
assert.equal(Base.hoyISO(new Date('2026-12-12T23:01:00Z')),'2026-12-13');
assert.equal(Base.fechaValida('2026-02-30'),false);
console.log('✓ Expediente semanal: solución única y tres notas necesarias · fechas Madrid');
