throw new Error('Esta edición usa preparar-edicion.js; crear-variantes.js es una plantilla histórica.');
/* Catálogo de laboratorio reproducible. No modifica el catálogo publicado.
   Las variantes usan una familia lógica explícita, no se presentan como casos
   matemáticamente independientes. Cada transformación se vuelve a verificar. */
const fs=require('fs'),path=require('path'),vm=require('vm');
const base=path.join(__dirname,'..'),ctx={window:{}};
for(const f of ['plantilla.js','casos-originales.js','historia.js']) vm.runInNewContext(fs.readFileSync(path.join(base,f),'utf8'),ctx);
const motor=require('../motor.js'), PL=ctx.window.FOOTBOKU_PLANTILLA, H=ctx.window.FOOTBOKU_HISTORIA;
const originales=ctx.window.FOOTBOKU_CASOS;
const banco=JSON.parse(fs.readFileSync(path.join(__dirname,'banco-rivales.json'),'utf8')).casos.map(x=>x.caso);
function desdeBanco(original,k) {
 const c=JSON.parse(JSON.stringify(banco[k%banco.length])),F=motor;
 const sx=k%2===1,sy=Math.floor(k/2)%2===1;
 const coord=s=>'ABCDEF'[sx?5-'ABCDEF'.indexOf(s[0]):'ABCDEF'.indexOf(s[0])]+(sy?7-Number(s[1]):s[1]);
 const dorsales=PL.jugadores.map(p=>p.dorsal), rot=(k*5)%dorsales.length;
 const cambio=Object.fromEntries(c.jugadores.map((p,i)=>[p.id,dorsales[(rot+i)%dorsales.length]]));
 const id=x=>typeof x==='number'?cambio[x]:x;
 const zona=z=>{if(sx)z=({bandaDer:'bandaIzq',bandaIzq:'bandaDer'})[z]||z;if(sy)z=({area:'areaRival',areaRival:'area',campoPropio:'campoRival',campoRival:'campoPropio'})[z]||z;return z;};
 c.fijos=c.fijos.map(f=>({id:id(f.id),casilla:coord(f.casilla)}));c.fijo=c.fijos[0];
 c.rivales=c.rivales.map(r=>({...r,casilla:coord(r.casilla)}));c.contacto=c.contacto.map(coord);
 c.jugadores=c.jugadores.map(p=>({...p,id:id(p.id),declaracion:p.declaracion.map(r=>{
  const q={...r,j:id(r.j)};if(r.ref!==undefined)q.ref=id(r.ref);
  if(q.t==='filas'&&sy)q.d=-q.d;if(q.t==='columnas'&&sx)q.d=-q.d;
  if(sx&&['izq','der'].includes(q.t))q.t=q.t==='izq'?'der':'izq';if(q.z)q.z=zona(q.z);return q;
 })}));
 c.numero=original.numero;c.fecha=original.fecha;c.tipo=original.tipo;c.partido=JSON.parse(JSON.stringify(original.partido));
 c.entradilla='El vídeo sitúa el error en '+c.contacto.join(' o ')+'. Solo uno de los nuestros estaba en esas casillas. Las fotos y las declaraciones son las pruebas; los comentarios del vestuario no añaden condiciones.';
 c.zona={casillas:c.contacto};c.varianteLaboratorio=true;
 const listo=F.preparar(JSON.parse(JSON.stringify(c)),PL);
 for(const p of c.jugadores) {
  const f=c.fijos.find(f=>f.id===p.id);
  p.texto=f?'La imagen confirma mi posición en '+f.casilla+'.':p.declaracion.map(r=>{const t=F.textoRestriccion(listo,r);return /^(estaba|no estaba)/.test(t)?t:'estaba '+t;}).join('; además, ')+'.';
 }
 c.generacion={...c.generacion,revisionEditorial:'revisado-prototipo',transformacion:k};
 return c;
}
function variante(numero,N=6,movil=false) {
 const original=originales.find(c=>c.numero===numero), F=motor.para(N);
 const grupo=[1,2,4,6,9,11], otros=PL.jugadores.map(p=>p.dorsal).filter(id=>!grupo.includes(id));
 // Rotación de protagonistas; los dorsales no delatan al responsable.
 const disponibles=PL.jugadores.map(p=>p.dorsal), rot=(numero-10)%disponibles.length;
 const asignados=disponibles.map((_,k)=>disponibles[(k+rot)%disponibles.length]).slice(0,N);
 const ids=Object.fromEntries(grupo.map((id,k)=>[id,asignados[k]]));
 const espejoX=numero%2===1, espejoY=Math.floor(numero/2)%2===1;
 const tr=s=> {const x='ABCDEFGH'.indexOf(s[0]),y=+s.slice(1)-1;return 'ABCDEFGH'[espejoX?N-1-x:x]+((espejoY?N-1-y:y)+1);};
 const nombre=id=>PL.jugadores.find(p=>p.dorsal===id).apellido;
 const regla=(t,j,ref,d)=>({t,j:ids[j],ref:typeof ref==='number'?ids[ref]:ref,...(d===undefined?{}:{d:d*(t==='filas'?(espejoY?-1:1):(espejoX?-1:1))})});
 const rs={2:[regla('filas',2,'R7',-1)],4:[regla('filas',4,2,2)],6:[regla('pegado',6,'R7')],9:[regla('columnas',9,2,-1)]};
 const fijos=[{id:ids[1],casilla:tr('B6')},{id:ids[11],casilla:tr('A1')}];
 for(let k=6;k<N;k++) fijos.push({id:asignados[k],casilla:tr('ABCDEFGH'[k]+(k+1))});
 const rivales=[{id:'R7',dorsal:7,nombre:'Serrano (rival)',casilla:tr('E3')},{id:'R9',dorsal:9,nombre:'Montal (rival)',casilla:tr('D5')}];
 if(movil) {delete rivales[0].casilla;rivales[0].posibles=[tr('E3'),tr('E2')];rivales[0].texto='La cámara reduce mi posición a '+rivales[0].posibles.join(' o ')+'. Las declaraciones permiten decidir cuál.';}
 const c={...JSON.parse(JSON.stringify(original)),reglasVersion:2,tamano:N,mentiroso:false,fijo:fijos[0],fijos,rivales,contacto:[tr('C5'),tr('D5')],zona:{casillas:[tr('C5'),tr('D5')]},jugadores:asignados.map(id=>({id,declaracion:[]}))};
 delete c.generacion;delete c.razonamiento;delete c.excusa;delete c.pistaInicial;delete c.cierre;
 for(const [old,r] of Object.entries(rs)) c.jugadores.find(p=>p.id===ids[old]).declaracion=r;
 const prepar=F.preparar(JSON.parse(JSON.stringify(c)),PL);
 for(const p of c.jugadores) {
  const fijo=fijos.find(f=>f.id===p.id);
  p.texto=fijo ? 'La imagen confirma que estaba en '+fijo.casilla+'.' : 'Yo estaba '+p.declaracion.map(r=>F.textoRestriccion(prepar,r)).join(' y ')+'.';
 }
 c.tipo=original.tipo;
 c.entradilla='El vídeo confirma que el error corresponde al único jugador del Ribera en '+c.contacto.join(' o ')+'. Las posiciones de las fichas rojas también cuentan como pruebas; no reservan filas ni columnas.';
 c.familiaLogica='rivales-cadena-1';c.varianteLaboratorio=true;
 return c;
}
let turno=0;
const casos=originales.map(o=>o.numero<10?JSON.parse(JSON.stringify(o)):(o.numero!==10&&o.numero%13!==0&&o.numero%7!==0&&o.numero%5!==0?desdeBanco(o,turno++):variante(o.numero,o.numero%13===0?8:o.numero%7===0?7:6,o.numero%5===0 && o.numero!==10)));
for(const c of casos) {
 const relato=H.casos.find(h=>h.numeroWeb===c.numero);
 c.titulo=relato.tituloPropuesto;c.relato=relato.introduccionNarrativa;
 c.hechos=c.entradilla;
 c.jugadores.forEach((p,k)=>p.comentario=['Yo colaboro, pero que conste en acta que venía de correr.','El míster dijo que guardara mi sitio. No especificó durante cuánto tiempo.','Mi abogado dice que estar cerca no demuestra nada. Mi abogado es Cuesta.','Esto con el vídeo a velocidad normal parecía una buena idea.','Lo importante es que ninguno bajamos los brazos. Las piernas ya es otra historia.','¿La repetición sale también en el grupo de padres?'][((c.numero+k)%6)]);
 if(c.numero>=10) c.relato=c.relato.replace(/\bseis\b/g,String(c.tamano));
}
fs.writeFileSync(path.join(base,'casos.js'),'/* Catálogo privado: casos 10–46 exploran una familia lógica con rivales. */\nwindow.FOOTBOKU_CASOS = '+JSON.stringify(casos,null,2)+';\n');
console.log(casos.length+' expedientes con relato, '+casos.filter(c=>c.reglasVersion===2).length+' variantes con rivales.');
