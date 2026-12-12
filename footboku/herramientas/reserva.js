/* Lotes completos, con Node y sin paquetes. No publica ni modifica casos.js.
   node herramientas/reserva.js 7 2026-12-21 24680 reserva.json 20000 */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), F = require('../motor.js');
const ctx = { window: {} };
for (const f of ['plantilla.js','casos.js']) vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..',f),'utf8'),ctx);
const PL = ctx.window.FOOTBOKU_PLANTILLA, prev = ctx.window.FOOTBOKU_CASOS;
const count = Number(process.argv[2] || 7), start = process.argv[3] || F.siguienteFecha(prev.at(-1).fecha), initial = Number(process.argv[4] || 24680), dest = process.argv[5] || 'reserva.json', max = Number(process.argv[6] || 20000);
if (!Number.isInteger(count) || count < 1 || count > 100 || !F.fechaValida(start) || !Number.isInteger(initial) || initial < 1 || initial >= 2147483647 || !Number.isInteger(max) || max < 1) throw Error('Cantidad 1–100, fecha ISO y semilla 1–2147483646 válidas; límite positivo.');
let seed = initial;
const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const pick = a => a[Math.floor(rnd()*a.length)];
const shuffle = a => { a=[...a]; for(let i=a.length-1;i>0;i--) { const j=Math.floor(rnd()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
const scenes = [
 ['propia','El rechace del córner',['C5','D5'],'Un córner, un rebote y el balón dentro. La repetición identifica el lugar del último toque: C5 o D5.'],
 ['marca','Solo en el segundo palo',['D5','E5'],'El delantero remata solo. Su marca correspondía al compañero situado en D5 o E5.'],
 ['perdida','Una salida demasiado alegre',['C3','D4'],'Nos roban el balón en C3 o D4 y nos sorprenden a la contra. Quien estaba allí lo perdió.'],
 ['centro','El centro que nadie tapó',['F3','F4'],'El extremo centra desde F3 o F4. Quien estaba allí tenía que salir a presionarlo.'],
 ['fuera','Un paso de más',['B5','C5'],'La cámara de la línea señala B5 o C5: allí quedó quien habilitó al delantero.'],
 ['salida','El hueco a la espalda',['D4','E4'],'Una salida a destiempo desde D4 o E4 deja libre el camino del gol. Busca a quien estaba allí.']
];
function pool(j,ids,pos) {
 const a=[];
 for(const z of Object.keys(F.ZONAS)) a.push({t:'zona',j,z},{t:'noZona',j,z});
 for(const ref of ids.filter(id=>id!==j)) {
  for(const d of [-2,-1,1,2]) a.push({t:'filas',j,ref,d},{t:'columnas',j,ref,d});
  for(const t of ['izq','der','pegado','noPegado']) a.push({t,j,ref});
 }
 return shuffle(a.filter(r=>F.evaluar(r,pos)));
}
const batch=[], signatures=new Set(), number=Math.max(...prev.map(c=>c.numero)); let attempts=0;
while(batch.length<count && attempts++<max) {
 const [tipo,titulo,contacto,entradilla]=scenes[batch.length%scenes.length];
 const ids=shuffle(PL.jugadores.map(p=>p.dorsal)).slice(0,6), rows=shuffle([0,1,2,3,4,5]), cols=shuffle([0,1,2,3,4,5]);
 const pos=Object.fromEntries(ids.map((id,i)=>[id,rows[i]*6+cols[i]]));
 const guilty=ids.filter(id=>contacto.map(F.cell).includes(pos[id])); if(guilty.length!==1) continue;
 const fixed=pick(ids.filter(id=>id!==guilty[0])), free=ids.filter(id=>id!==fixed);
 const rules=Object.fromEntries(ids.map(id=>[id,[]])), bags=Object.fromEntries(free.map(id=>[id,pool(id,ids,pos)]));
 const raw={numero:number+batch.length+1,fecha:F.siguienteFecha(start,batch.length),tipo,titulo,contacto,entradilla,
 partido:{rival:['Unión Brumera','Deportivo Valdecauce','Sporting del Olmedal'][batch.length%3],minuto:35+Math.floor(rnd()*55),marcador:'1-1'},
 fijo:{id:fixed,casilla:F.coord(pos[fixed])},jugadores:ids.map(id=>({id,texto:'',declaracion:rules[id]})),generacion:{semilla:initial,intento:attempts,revisionEditorial:'pendiente'}};
 const make=()=>F.preparar(JSON.parse(JSON.stringify(raw)),PL);
 free.forEach(id=>rules[id].push(bags[id].pop())); let c=make();
 for(let guard=0; F.soluciones(c,null,2).length>1 && guard<5;guard++) {
  const id=pick(free.filter(id=>rules[id].length<2)); if(!id)break;
  rules[id].push(bags[id].pop()); c=make();
 }
 if(F.soluciones(c,null,2).length!==1)continue;
 for(const id of shuffle(free))for(const r of [...rules[id]]) {
  if(rules[id].length<2)continue;
  rules[id].splice(rules[id].indexOf(r),1);
  if(F.soluciones(make(),null,2).length!==1)rules[id].push(r);
 }
 c=make(); const info=F.analizar(c); if(info.problemas.length)continue;
 const signature=ids.map(id=>pos[id]).sort((a,b)=>a-b).join(',')+'|'+tipo;
 if(signatures.has(signature))continue; signatures.add(signature);
 for(const p of raw.jugadores) p.texto=p.id===fixed?`Estaba en ${raw.fijo.casilla}. Se ve en la imagen.`:p.declaracion.map(r=>{const t=F.textoRestriccion(c,r);return /^(estaba|no estaba)/.test(t)?t:'estaba '+t;}).join('; además, ')+'.';
 raw.pistaInicial='Cruza las relaciones y reserva la fila y la columna del dato inicial.';
 raw.razonamiento=F.deducir(c).traza.map(t=>`Ronda ${t.ronda}: ${c.jugadores.find(p=>p.id===t.id)?.nombre||t.id}, de ${t.antes.length} a ${t.despues.length} casillas. ${t.motivos.join('; ')}. Posibles: ${t.despues.map(F.coord).join(', ')}.`);
 batch.push(raw); console.error(`Aceptado #${raw.numero}: ${info.dificultad}, ${info.declaracionesParaCulpable}/${info.totalDeclaraciones} declaraciones necesarias.`);
}
if(batch.length!==count){console.error(`Solo ${batch.length}/${count} en ${max} intentos. No se escribe un lote incompleto. Aumenta el límite o cambia la semilla.`);process.exitCode=1;}
else{fs.writeFileSync(dest,JSON.stringify({semilla:initial,intentos:attempts,aviso:'Lógica verificada. Revisar textos y probar con personas antes de publicar.',casos:batch},null,2));console.log('Lote completo: '+dest);}
