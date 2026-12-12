// Añade un lote generado después de revisarlo. Conserva el formato de los casos existentes.
// node herramientas/importar.js reserva.json
const fs=require('fs'),path=require('path'),vm=require('vm'),F=require('../motor.js');
const file=path.join(__dirname,'..','casos.js'),src=fs.readFileSync(file,'utf8'),ctx={window:{}};
vm.runInNewContext(src,ctx); vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..','plantilla.js'),'utf8'),ctx);
const batch=JSON.parse(fs.readFileSync(process.argv[2],'utf8')).casos;
if(!Array.isArray(batch)||!batch.length)throw Error('Lote vacío o inválido');
const all=[...ctx.window.FOOTBOKU_CASOS,...batch],dates=new Set(),nums=new Set();
for(const raw of all){
 const errors=F.validarEstructura(raw); if(errors.length)throw Error(errors.join('; '));
 if(!F.fechaValida(raw.fecha)||dates.has(raw.fecha)||!Number.isInteger(raw.numero)||raw.numero<1||nums.has(raw.numero))throw Error('Fecha o número inválido/repetido');
 dates.add(raw.fecha);nums.add(raw.numero);
 const info=F.analizar(F.preparar(JSON.parse(JSON.stringify(raw)),ctx.window.FOOTBOKU_PLANTILLA));
 if(info.problemas.length)throw Error(info.problemas.join('; '));
}
const ordered=[...dates].sort();for(let i=1;i<ordered.length;i++)if(F.siguienteFecha(ordered[i-1])!==ordered[i])throw Error('El lote deja un hueco en el calendario');
const end=src.lastIndexOf('];');if(end<0)throw Error('Formato de casos.js desconocido');
const updated=src.slice(0,end).trimEnd()+',\n'+batch.map(c=>JSON.stringify(c,null,2)).join(',\n')+'\n];\n';
vm.runInNewContext(updated,{window:{}}); // Comprueba la sintaxis antes de escribir.
fs.writeFileSync(file+'.tmp',updated);fs.renameSync(file+'.tmp',file);
console.log('Importados '+batch.length+' casos. Pasa node herramientas/verificar.js antes de publicar.');
