// Añade un lote generado después de revisarlo. Conserva el formato de los casos existentes.
// node herramientas/importar.js reserva.json
const fs=require('fs'),path=require('path'),vm=require('vm'),Base=require('../motor.js'),F=Base;
const file=path.join(__dirname,'..','casos.js'),src=fs.readFileSync(file,'utf8'),ctx={window:{}};
vm.runInNewContext(src,ctx); vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..','plantilla.js'),'utf8'),ctx);
const batch=JSON.parse(fs.readFileSync(process.argv[2],'utf8')).casos;
if(!Array.isArray(batch)||!batch.length)throw Error('Lote vacío o inválido');
const {revisar}=require('./calidad');
const all=[...ctx.window.FOOTBOKU_CASOS,...batch],dates=new Set(),nums=new Set(),firmas=new Set();
for(const raw of all){
 const engine=Base.para(raw.tamano || 6); const errors=engine.validarEstructura(raw); if(errors.length)throw Error(errors.join('; '));
 if(!F.fechaValida(raw.fecha)||dates.has(raw.fecha)||!Number.isInteger(raw.numero)||raw.numero<1||nums.has(raw.numero))throw Error('Fecha o número inválido/repetido');
 dates.add(raw.fecha);nums.add(raw.numero);
 const info=engine.analizar(engine.preparar(JSON.parse(JSON.stringify(raw)),ctx.window.FOOTBOKU_PLANTILLA));
 if(info.problemas.length)throw Error(info.problemas.join('; '));
 const calidad=revisar(raw,ctx.window.FOOTBOKU_PLANTILLA);if(calidad.problemas.length)throw Error(calidad.problemas.join('; '));if(firmas.has(calidad.firma))throw Error('Estructura duplicada: '+raw.numero);firmas.add(calidad.firma);raw.firma=calidad.firma;raw.revision=calidad.revision;
}
const ordered=[...dates].sort();for(let i=1;i<ordered.length;i++)if(F.siguienteFecha(ordered[i-1])!==ordered[i])throw Error('El lote deja un hueco en el calendario');
const updated='/* Catálogo importado y verificado. */\nwindow.FOOTBOKU_CASOS = '+JSON.stringify(all,null,2)+';\n';
vm.runInNewContext(updated,{window:{}}); // Comprueba la sintaxis antes de escribir.
fs.writeFileSync(file+'.tmp',updated);fs.renameSync(file+'.tmp',file);
require('./metadatos').actualizar(path.dirname(file));
console.log('Importados '+batch.length+' casos. Pasa node herramientas/verificar.js antes de publicar.');
