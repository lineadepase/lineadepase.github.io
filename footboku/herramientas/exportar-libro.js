/* Cuatro investigaciones exclusivas para la muestra en papel: no entran en la web. */
const fs=require('fs'),path=require('path'),vm=require('vm'),F=require('../motor');
const ctx={window:{}};vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../plantilla.js'),'utf8'),ctx);
const banco=JSON.parse(fs.readFileSync(path.join(__dirname,'banco-libro-exclusivo.json'),'utf8'));
const historias=[
 ['El derbi del despertador','El delegado adelantó veinte minutos todos los despertadores del vestuario para que nadie llegara tarde. Los jugadores llegaron puntuales; el autobús, también. El problema fue que se fueron al campo del año pasado. Cuando por fin empezó el derbi, el míster pidió concentración. Hubo tanta que nadie oyó el grito del portero. Ahora tienes el vídeo, dos fotos y una carpeta que huele a café.'],
 ['Una bufanda en la cámara','La peña regaló una bufanda al cámara y el cámara la colocó donde mejor se veía: delante del objetivo. Conservamos el principio de la jugada, un trozo de césped y el sonido de alguien diciendo «mía». La bufanda ha sido declarada inocente. Para los jugadores todavía no hay veredicto.'],
 ['La pizarra con ruedas','El míster estrenaba una pizarra móvil. En la charla previa explicó cómo cerraría todos los huecos; durante la explicación, la pizarra salió rodando por el aparcamiento. El delegado la recuperó justo a tiempo para apuntar el gol rival. Dice que, al menos, ahora la flecha se puede borrar.'],
 ['El silencio del bocadillo','El utillero prometió bocadillos si acabábamos el entrenamiento sin regalar un gol. Durante cuarenta y nueve minutos no se oyó una queja. Después hubo un gol, seis explicaciones simultáneas y un bocadillo que nadie quiso mirar. La cámara no vio el último toque, pero sí quedaron suficientes referencias para reconstruirlo.']
];
const {firma}=require('./calidad');vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../casos.js'),'utf8'),ctx);
const usadas=new Set(ctx.window.FOOTBOKU_CASOS.map(c=>c.firma));
const casos=banco.casos.map((it,k)=>{
 const raw=JSON.parse(JSON.stringify(it.caso));
 raw.numero=k+1;raw.fecha=F.siguienteFecha('2099-01-01',k);raw.titulo=historias[k][0];raw.relato=historias[k][1];raw.tipo='propia';
 raw.entradilla='El último desvío ocurrió en '+raw.contacto.join(' o ')+'. Solo un jugador del Ribera ocupaba esa zona. Los rivales fotografiados bloquean su casilla, pero no filas ni columnas.';
 const caso=F.preparar(raw,ctx.window.FOOTBOKU_PLANTILLA),calidad=F.analizar(caso);
 if(calidad.problemas.length)throw Error(calidad.problemas.join('; '));
 for(const p of caso.jugadores)p.texto=Object.hasOwn(caso.posicionesFijas,p.id)?'La imagen confirma mi posición en '+F.coord(caso.posicionesFijas[p.id])+'.':p.declaracion.map(r=>{const t=F.textoRestriccion(caso,r);return /^(estaba|no estaba)/.test(t)?t:'estaba '+t;}).join('; además, ')+'.';
 const huella=firma(caso,calidad.solucion);if(usadas.has(huella))throw Error('El cuaderno repite una estructura de esta edición.');usadas.add(huella);caso.firma=huella;
 const deduccion=F.deducir(caso),pistas=[F.ayuda(caso,caso.posicionesFijas,0).texto,F.ayuda(caso,caso.posicionesFijas,1).texto];
 return {caso,calidad,deduccion,pistas,exclusivo:true};
});
const {expediente}=require('../experiencia');
fs.writeFileSync(process.argv[2]||'libro-exclusivo.json',JSON.stringify({equipo:ctx.window.FOOTBOKU_PLANTILLA.equipo,exclusivo:true,meta:expediente('2099-01-05'),casos},null,2));
console.log(casos.length+' investigaciones exclusivas verificadas para el cuaderno.');
