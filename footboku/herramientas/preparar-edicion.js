/* Construye en disco un borrador de edición sin publicar nada. */
const fs=require('fs'),path=require('path'),vm=require('vm'),{generador}=require('./generar-rivales'),{revisar}=require('./calidad');
const root=path.join(__dirname,'..'),ctx={window:{}};for(const f of ['plantilla.js','casos.js'])vm.runInNewContext(fs.readFileSync(path.join(root,f),'utf8'),ctx);
const PL=ctx.window.FOOTBOKU_PLANTILLA,anteriores=ctx.window.FOOTBOKU_CASOS,G=generador(731913),firmas=new Set(),nuevo=[];
for(const original of anteriores) {
 let c=JSON.parse(JSON.stringify(original));
 if(c.numero>=10) {
  const N=c.numero===13?8:c.numero===14?7:6;
  const r=G.crear(N,50000,{tipo:c.tipo,rivalMovil:c.numero===15,excluidas:firmas});
  c={...r.caso,numero:c.numero,fecha:c.fecha,titulo:c.titulo,relato:c.relato,partido:c.partido};
  c.entradilla='El vídeo sitúa '+require('../motor').TIPOS[c.tipo].zona.toLowerCase()+' en '+c.contacto.join(' o ')+'. Solo uno de los nuestros ocupaba esa zona. Las fotos y las declaraciones son las pruebas.';
  c.hechos=c.entradilla;
  c.jugadores.forEach((p,k)=>p.comentario=['Yo colaboro, pero que conste que venía de correr.','El míster dijo que guardara mi sitio. No especificó durante cuánto tiempo.','Lo importante es que ninguno bajamos los brazos. Las piernas ya es otra historia.','¿La repetición sale también en el grupo de padres?'][(c.numero+k)%4]);
 }
 const informe=revisar(c,PL);if(informe.problemas.length)throw Error('#'+c.numero+': '+informe.problemas.join('; '));
 if(firmas.has(informe.firma))throw Error('Estructura repetida #'+c.numero);
 firmas.add(informe.firma);c.firma=informe.firma;c.revision=informe.revision;
 if(c.generacion)c.generacion.revisionEditorial='revisado-prototipo';nuevo.push(c);
 console.log('✓ #'+c.numero+' · '+(c.tamano||6)+'×'+(c.tamano||6)+' · '+informe.fichasPendientes+' fichas · '+informe.firma.slice(0,12));
 fs.writeFileSync(path.join(root,'edicion-candidata.json'),JSON.stringify({casos:nuevo,completo:nuevo.length===anteriores.length},null,2));
}
fs.writeFileSync(path.join(root,'casos.js'),'/* Edición privada: estructuras verificadas y sin duplicados por simetría. */\nwindow.FOOTBOKU_CASOS = '+JSON.stringify(nuevo,null,2)+';\n');
require('./metadatos').actualizar(root);
console.log('Edición completa: '+nuevo.length+' casos.');
