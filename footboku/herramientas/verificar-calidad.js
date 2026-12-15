/* Puerta técnica de la edición; no mide retención ni sustituye pruebas humanas. */
const fs=require('fs'),path=require('path'),vm=require('vm'),{revisar}=require('./calidad');
const root=path.join(__dirname,'..'),ctx={window:{}};for(const f of ['plantilla.js','casos.js'])vm.runInNewContext(fs.readFileSync(path.join(root,f),'utf8'),ctx);
const firmas=new Map(),titulos=new Set(),relatos=new Set(),casos=[];let fallos=0;
for(const c of ctx.window.FOOTBOKU_CASOS){
 const i=revisar(c,ctx.window.FOOTBOKU_PLANTILLA),problemas=[...i.problemas];
 if(c.revision!==i.revision)problemas.push('La revisión exacta no coincide con el tablero');
 if(c.firma!==i.firma)problemas.push('La firma guardada no coincide con la lógica');
 if(firmas.has(i.firma))problemas.push('Duplicado del caso '+firmas.get(i.firma)+' incluso al girar/reflejar el campo');
 if(titulos.has(c.titulo))problemas.push('Título repetido');
 if(!c.relato||c.relato.length<70||relatos.has(c.relato))problemas.push('Introducción ausente, demasiado corta o repetida');
 if(c.reglasVersion===2 && (i.fichasPendientes<4||i.fichasPendientes>5))problemas.push('Fuera del objetivo de cuatro o cinco fichas por deducir');
 if(c.reglasVersion===2){
  const F=require('../motor').para(c.tamano||6),permitida=x=>c.tipo==='centro'?(F.col(x)===0||F.col(x)===F.N-1)&&F.row(x)>0&&F.row(x)<F.N-1:c.tipo==='perdida'?F.ZONAS.circulo.test(x):['propia','marca'].includes(c.tipo)?F.ZONAS.area.test(x):F.ZONAS.campoPropio.test(x);
  if(c.contacto.some(s=>!permitida(F.cell(s))))problemas.push('Zona que no encaja con la jugada');
  const portero=c.jugadores.find(p=>p.id===1);if(portero&&!F.ZONAS.area.test(i.solucion[1]))problemas.push('Portero fuera del área en este generador');
 }
 firmas.set(i.firma,c.numero);titulos.add(c.titulo);relatos.add(c.relato);
 casos.push({numero:c.numero,firma:i.firma,unica:i.unica,declaracionesNecesarias:i.declaracionesParaCulpable,totalDeclaraciones:i.totalDeclaraciones,fichasPendientes:i.fichasPendientes,problemas});
 if(problemas.length)fallos++;console.log((problemas.length?'✗':'✓')+' #'+c.numero+' · '+(problemas.join('; ')||'lógica, variedad, relato y rivales'));
}
const informe={version:1,correcto:fallos===0,total:casos.length,estructurasDistintas:firmas.size,casos,limites:'Las firmas descartan duplicados exactos por simetría y cambio de nombres; no prueban originalidad comercial ni diversión humana.'};
if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(informe,null,2));
console.log(casos.length+' casos · '+firmas.size+' estructuras distintas · '+fallos+' fallos');process.exitCode=fallos?1:0;
