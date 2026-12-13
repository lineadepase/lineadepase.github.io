/* Mantiene 30–45 días de reserva. No publica; la tarea de GitHub verifica y sube.
   node footboku/herramientas/mantener-reserva.js [fecha-de-comprobacion]
   Trabaja en una copia temporal y solo reemplaza casos.js cuando todo es válido. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),vm=require('node:vm'),crypto=require('node:crypto'),{execFileSync}=require('node:child_process'),F=require('../motor.js');
const root=path.join(__dirname,'..'),file=path.join(root,'casos.js'),original=fs.readFileSync(file,'utf8');
const today=process.argv[2]||F.hoyISO();if(!F.fechaValida(today))throw Error('Fecha de control inválida');
const ctx={window:{}};vm.runInNewContext(original,ctx);
const all=ctx.window.FOOTBOKU_CASOS, dates=all.map(c=>c.fecha).sort();
const minimum=F.siguienteFecha(today,30),target=F.siguienteFecha(today,45),last=dates.at(-1);
if(!last||dates.some(d=>!F.fechaValida(d))||new Set(dates).size!==dates.length)throw Error('Calendario de origen inválido');
for(let i=1;i<dates.length;i++)if(F.siguienteFecha(dates[i-1])!==dates[i])throw Error('El calendario contiene un hueco previo');
if(dates[0]>today)throw Error('Todavía no hay un caso para la fecha de control');
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'footboku-reserva-'));
try{
 fs.mkdirSync(path.join(temp,'herramientas'));
 for(const name of ['motor.js','plantilla.js','casos.js'])fs.copyFileSync(path.join(root,name),path.join(temp,name));
 if(fs.existsSync(path.join(root,'version.json')))fs.copyFileSync(path.join(root,'version.json'),path.join(temp,'version.json'));
 for(const name of ['reserva.js','reserva-ribera.js','generar-rivales.js','calidad.js','verificar-calidad.js','metadatos.js','importar.js','verificar.js'])fs.copyFileSync(path.join(__dirname,name),path.join(temp,'herramientas',name));
 const run=(name,args=[])=>execFileSync(process.execPath,[path.join(temp,'herramientas',name),...args],{cwd:temp,stdio:'inherit',timeout:12*60*1000});
 if(last<minimum){
  const count=Math.round((Date.parse(target)-Date.parse(last))/86400000);
  if(count>100)throw Error('Más de 100 días pendientes: se necesita recuperación del calendario');
  const seed=crypto.createHash('sha256').update(last+'|'+target+'|footboku-v3').digest().readUInt32BE(0)%2147483646+1;
  run('reserva.js',[String(count),F.siguienteFecha(last),String(seed),'reserva.json','150000']);
  run('importar.js',['reserva.json']);
  run('verificar.js');run('verificar-calidad.js');
  if(fs.readFileSync(file,'utf8')!==original)throw Error('El catálogo cambió durante la generación; no se sobrescribe');
  fs.writeFileSync(file+'.tmp',fs.readFileSync(path.join(temp,'casos.js')));fs.renameSync(file+'.tmp',file);
  require('./metadatos').actualizar(root);
  console.log('Reserva ampliada hasta '+target+'; lote verificado e incorporado.');
 }else{
  run('verificar.js');run('verificar-calidad.js');console.log('Reserva suficiente: hasta '+last+'; sin cambios.');
 }
 const final={window:{}};vm.runInNewContext(fs.readFileSync(file,'utf8'),final);
 const end=final.window.FOOTBOKU_CASOS.map(c=>c.fecha).sort().at(-1);
 const status={version:3,fechaComprobacion:today,ultimoCaso:end,diasPorDelante:Math.round((Date.parse(end)-Date.parse(today))/86400000),minimo:30,objetivo:45};
 fs.writeFileSync(path.join(root,'estado-reserva.json'),JSON.stringify(status,null,2)+'\n');
}finally{
 if(path.dirname(path.resolve(temp))!==path.resolve(os.tmpdir()) || !path.basename(temp).startsWith('footboku-reserva-'))throw Error('Ruta temporal fuera del ámbito de limpieza');
 fs.rmSync(temp,{recursive:true,force:true});
}
