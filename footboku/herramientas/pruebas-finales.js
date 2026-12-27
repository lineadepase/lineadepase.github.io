/* Cierres editoriales y archivo: sin alterar reglas ni revisiones. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const Finales=require('../finales'),{revision}=require('./calidad');
const ctx={window:{}};vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../casos.js'),'utf8'),ctx);
const casos=JSON.parse(JSON.stringify(ctx.window.FOOTBOKU_CASOS)),jugador={excusas:['Recurso A','Recurso B']};
const editoriales=casos.filter(c=>c.numero<=46);
assert.equal(editoriales.length,46);
const remates=editoriales.map(c=>Finales.excusa(c,jugador));
assert.equal(new Set(remates).size,editoriales.length);
for(const c of casos)assert.equal(revision(c),c.revision);
for(const c of editoriales){assert.equal(revision(c),c.revision);const r=Finales.excusa(c,jugador);assert.ok(r.length>30);assert.ok(!jugador.excusas.includes(r));assert.ok(!/\{\d+\}/.test(r));}
assert.equal(Finales.excusa({...casos[0],excusa:'Mi texto'},jugador),'Mi texto');
assert.equal(Finales.excusa({...casos[0],revision:'otra'},jugador),'Recurso B');
assert.equal(Finales.excusa({numero:999,revision:'nueva'},{excusas:[]}), '');
assert.equal(Finales.excusa({numero:999},jugador),'Recurso B');
const actual=casos[9],hoy=actual.fecha;
assert.equal(Finales.pendiente(casos,actual,hoy,{}).numero,1);
assert.equal(Finales.pendiente(casos,casos[0],hoy,{}).numero,2);
const resueltos=Object.fromEntries(casos.filter(c=>c.fecha<=hoy).map(c=>[c.numero,{}]));
assert.equal(Finales.pendiente(casos,actual,hoy,resueltos),null);
delete resueltos[3];assert.equal(Finales.pendiente(casos,actual,hoy,resueltos).numero,3);
assert.equal(Finales.pendiente([actual,...casos.filter(c=>c.fecha>hoy)],actual,hoy,{}),null);
assert.deepEqual(Finales.pendiente([...casos].reverse(),actual,hoy,resueltos),casos[2]);
console.log(`OK: ${editoriales.length} remates distintos, revisiones intactas, alternativas y archivo sin futuros ni resueltos.`);
