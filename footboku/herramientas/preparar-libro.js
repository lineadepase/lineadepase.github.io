/* Banco exclusivo y con firma diferente a cada caso de la web. */
const fs=require('fs'),path=require('path'),vm=require('vm'),{generador}=require('./generar-rivales'),{revisar}=require('./calidad');
const root=path.join(__dirname,'..'),ctx={window:{}};for(const f of ['plantilla.js','casos.js'])vm.runInNewContext(fs.readFileSync(path.join(root,f),'utf8'),ctx);
const firmas=new Set(ctx.window.FOOTBOKU_CASOS.map(c=>c.firma)),G=generador(9001314),casos=[];
for(let k=0;k<4;k++){
 const r=G.crear(6,50000,{tipo:'propia',excluidas:firmas});firmas.add(r.firma);casos.push(r);console.log('✓ Caso exclusivo '+(k+1)+' · '+r.firma.slice(0,12));
}
fs.writeFileSync(path.join(__dirname,'banco-libro-exclusivo.json'),JSON.stringify({revisionEditorial:'revisado-prototipo',casos},null,2));
