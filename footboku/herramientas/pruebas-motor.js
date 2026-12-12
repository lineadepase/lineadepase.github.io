/* Pruebas de regresión sin dependencias. */
const assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),vm=require('vm'),F=require('../motor.js');
const ctx={window:{}};for(const f of ['plantilla.js','casos.js'])vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..',f),'utf8'),ctx);
assert.equal(F.hoyISO(new Date('2026-12-12T23:01:00Z')),'2026-12-13');
assert.equal(F.hoyISO(new Date('2026-06-12T22:01:00Z')),'2026-06-13');
assert.equal(F.fechaValida('2026-02-30'),false);
assert.equal(F.siguienteFecha('2026-12-31'),'2027-01-01');
for(const raw of ctx.window.FOOTBOKU_CASOS){
 const prepare=r=>F.preparar(JSON.parse(JSON.stringify(r)),ctx.window.FOOTBOKU_PLANTILLA);
 const c=prepare(raw),a=F.analizar(c);assert.deepEqual(a.problemas,[]);
 const reverse=JSON.parse(JSON.stringify(raw));reverse.jugadores.reverse();for(const p of reverse.jugadores)p.declaracion?.reverse();
 const b=F.analizar(prepare(reverse));assert.equal(a.rondas,b.rondas);assert.equal(a.dificultad,b.dificultad);assert.deepEqual(a.solucion,b.solucion);assert.equal(a.declaracionesParaCulpable,b.declaracionesParaCulpable);
 const d=F.deducir(c);assert.equal(d.resuelto,true);
 if(c.mentiroso){assert.equal(d.hipotesis.filter(h=>!h.descartada).length,1);assert.equal(d.hipotesis.find(h=>!h.descartada).id,a.culpable);}
 for(let n=0;n<3;n++)assert.equal(typeof F.ayuda(c,{[c.fijo.id]:c.fijoIdx},n).texto,'string');
 const broken=JSON.parse(JSON.stringify(raw));broken.jugadores[0].id=broken.jugadores[1].id;assert.ok(F.validarEstructura(broken).length);
 console.log('✓ Motor, orden independiente y pistas #'+c.numero);
}
console.log('✓ Fechas Madrid, invierno/verano y validación');
