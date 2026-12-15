/* Lote reproducible de reserva: lógica verificada y relato diferente en cada caso.
   No publica. Se mantiene la interfaz CLI de reserva.js para el mantenedor. */
const fs=require('fs'),path=require('path'),vm=require('vm'),F=require('../motor'),{generador}=require('./generar-rivales');
const ctx={window:{}};for(const f of ['plantilla.js','casos.js'])vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..',f),'utf8'),ctx);
const existentes=ctx.window.FOOTBOKU_CASOS,PL=ctx.window.FOOTBOKU_PLANTILLA;
const cantidad=Number(process.argv[2]||7),inicio=process.argv[3]||F.siguienteFecha(existentes.at(-1).fecha),semilla=Number(process.argv[4]||24680),destino=process.argv[5]||'reserva.json',max=Number(process.argv[6]||20000);
if(!Number.isInteger(cantidad)||cantidad<1||cantidad>100||!F.fechaValida(inicio)||!Number.isInteger(semilla)||semilla<1||semilla>=2147483647||!Number.isInteger(max)||max<1)throw Error('Parámetros de reserva inválidos');
const {revisar,revision}=require('./calidad');const firmas=new Set(existentes.map(c=>revisar(c,PL).firma));
const G=generador(semilla),batch=[],titulos=new Set(existentes.map(c=>c.titulo)),relatos=new Set(existentes.map(c=>c.relato)),numero=Math.max(...existentes.map(c=>c.numero));
const inicios=[
 ['La caja de botas','El delegado puso la cámara sobre una caja de botas para grabar el partido.'],
 ['El cristal del bar','El dueño del bar limpió la ventana para que se pudiera grabar desde dentro.'],
 ['La silla del presidente','El presidente cedió su silla al cámara y pidió salir desenfocado.'],
 ['La libreta nueva','El míster estrenaba una libreta. En la primera página escribió «orden».'],
 ['El paraguas del cámara','El delegado sujetaba un paraguas encima de la cámara y otro encima de sus apuntes.'],
 ['La visita del utillero','El utillero había ordenado el almacén por primera vez desde la pretemporada.'],
 ['El silbato de repuesto','El segundo entrenador encontró un silbato de repuesto y decidió probarlo.'],
 ['El bocadillo reservado','El delegado reservó un bocadillo para quien terminara antes el informe.'],
 ['La cinta del archivo','La grabación apareció en una carpeta llamada «no borrar esta de verdad».'],
 ['La grada de madera','El cámara eligió la grada de madera porque desde allí se veía todo el campo.'],
 ['El rotulador rojo','Cuesta pidió que el rotulador rojo se utilizara solo después de oír a los interesados.'],
 ['La servilleta táctica','El míster llevaba toda la mañana buscando una servilleta con sus mejores ideas.']
];
const incidentes=[
 ['y el informe urgente','El presidente quería un informe breve. El vestuario entregó seis explicaciones largas.'],
 ['y el café frío','El café se enfrió mientras el míster repetía que no iba a señalar a nadie.'],
 ['y la charla pendiente','La charla iba a durar dos minutos. El índice ocupó los tres primeros.'],
 ['y el acta sin firma','El delegado preparó el acta. Cuesta pidió que la palabra «culpa» quedara entre comillas.'],
 ['y la flecha borrada','Alguien borró una flecha de la pizarra. Nadie recuerda qué arreglaba aquella flecha.'],
 ['y el lunes del míster','El míster aseguró que lo importante era aprender. El capitán preguntó si podía ser sentado.'],
 ['y la carpeta amarilla','El análisis acabó en la carpeta amarilla, junto al presupuesto de la ducha.'],
 ['y los testigos tranquilos','Todos quisieron declarar a la vez. El delegado repartió turnos y paciencia.'],
 ['y el vídeo del grupo','El vídeo llegó al grupo del vestuario con el mensaje «por favor, sin comentarios».'],
 ['y la reunión de urgencia','La directiva convocó una reunión urgente y pidió que alguien trajera sillas.'],
 ['y el debate del descanso','En el descanso, Toral habló de responsabilidad colectiva. Requena preguntó si incluía correr.'],
 ['y las gafas del delegado','El delegado se limpió las gafas dos veces. La segunda fue por esperanza.']
];
for(let k=0;k<cantidad;k++) {
 const tipo=['propia','marca','perdida','centro','fuera','salida'][k%6],r=G.crear(6,max,{tipo,excluidas:firmas}),c=r.caso;firmas.add(r.firma);c.firma=r.firma;let narracion;
 for(let turno=0;turno<inicios.length*incidentes.length;turno++){
  const i=(semilla+k*17+turno)%inicios.length,j=Math.floor((semilla+k*17+turno)/inicios.length)%incidentes.length;
  const titulo=inicios[i][0]+' '+incidentes[j][0],relato=inicios[i][1]+' '+incidentes[j][1]+' Ahora tienes las fotos y las declaraciones. Tu trabajo es reconstruir la jugada antes de que el míster vuelva a dibujar la misma flecha.';
  if(!titulos.has(titulo)&&!relatos.has(relato)){narracion={titulo,relato};break;}
 }
 if(!narracion)throw Error('Se ha agotado el banco de relatos distintos: amplíalo antes de continuar.');
 Object.assign(c,narracion,{numero:numero+k+1,fecha:F.siguienteFecha(inicio,k),mentiroso:false});
 c.tipo=tipo;
 c.entradilla='El vídeo sitúa '+F.TIPOS[c.tipo].zona.toLowerCase()+' en '+c.contacto.join(' o ')+'. Solo uno de los nuestros ocupaba esa zona. Las fotos y las declaraciones permiten reconstruirlo.';
 c.hechos=c.entradilla;c.partido={rival:['Unión Brumera','Deportivo Aldera','CD Vallejo','Sporting del Silo'][k%4],minuto:15+(c.numero*13)%76,marcador:['0-1','1-1','1-2'][k%3]};
 c.generacion={...c.generacion,revisionEditorial:'automatica-pendiente-de-prueba-humana'};
 const preparado=F.preparar(JSON.parse(JSON.stringify(c)),PL),calidad=F.analizar(preparado);if(calidad.problemas.length)throw Error(calidad.problemas.join('; '));
 c.revision=revision(c);batch.push(c);titulos.add(c.titulo);relatos.add(c.relato);console.error('Aceptado #'+c.numero+' · '+c.titulo);
}
fs.writeFileSync(destino,JSON.stringify({semilla,casos:batch,aviso:'Lógica verificada; relato compuesto automáticamente. Probar antes de publicar.'},null,2));
console.log('Lote completo: '+destino);
