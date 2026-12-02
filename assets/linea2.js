// Generado por herramientas/linea2_runtime.py; editar los módulos de área.
(function(){
'use strict';
const $=id=>document.getElementById(id),fmt=new Intl.NumberFormat('es-ES',{maximumFractionDigits:1});
if(!$('tiros'))return;
const tiros=$('tiros'),prob=$('prob');
if(globalThis.location&&globalThis.LDP2){const view=globalThis.LDP2.readView(globalThis.location.search);if(view.shots!==undefined)tiros.value=String(view.shots);if(view.probability!==undefined)prob.value=String(view.probability);}
function actualizar(){const n=Number(tiros.value),p=Number(prob.value)/100,q=1-Math.pow(1-p,n);$('n').value=n;$('p').value=fmt.format(p*100)+' %';$('resultado').textContent=fmt.format(q*100)+' %';$('barra').style.width=q*100+'%';$('esperados').textContent='Goles esperados: '+fmt.format(n*p);$('simulacion').textContent='';}
tiros.addEventListener('input',actualizar);prob.addEventListener('input',actualizar);actualizar();
$('simular').addEventListener('click',()=>{let goles=0;for(let i=0;i<Number(tiros.value);i++)if(Math.random()<Number(prob.value)/100)goles++;$('simulacion').textContent=goles+' goles en esta serie. Repite: el azar produce resultados distintos incluso con la misma probabilidad.';});

})();

(function(){
'use strict';
const $=id=>document.getElementById(id),fmt=new Intl.NumberFormat('es-ES',{maximumFractionDigits:1});
if(!$('reto-pregunta'))return;
const intuitionQuestions=[
 {text:'Con dos disparos independientes al 50 %, ¿cuál es la probabilidad de marcar al menos una vez?',options:['50 %','75 %','100 %'],correct:1,why:'Solo no marcas si fallas ambos: 0,5 × 0,5 = 0,25. Por tanto, marcas al menos una vez en el 75 % de las series.'},
 {text:'Un equipo acumula 2 xG. ¿Qué significa?',options:['Marcará exactamente 2 goles','Sus ocasiones suman 2 goles esperados','Tiene un 200 % de probabilidad de ganar'],correct:1,why:'El xG suma probabilidades de los remates. No garantiza un marcador ni mide directamente la probabilidad de victoria.'},
 {text:'Un jugador marca 3 goles con 1 xG en un partido. ¿Demuestra que siempre define mejor que la media?',options:['Sí, ya está demostrado','No, un solo partido no basta','Sí, si su equipo gana'],correct:1,why:'Una muestra pequeña mezcla habilidad y variación aleatoria. Necesitamos más remates, contexto y una evaluación de la incertidumbre.'},
 {text:'Un remate tiene 0,30 xG. ¿Qué describe mejor ese número?',options:['La probabilidad del modelo para ese remate, alrededor del 30 %','La garantía de que acabará en gol','El 30 % de los goles del equipo'],correct:0,why:'El modelo asigna una probabilidad estimada según las características del remate y sus datos de referencia. No predice con certeza una acción individual.'},
 {text:'Dos equipos generan 1,2 xG cada uno en un encuentro. ¿Qué conclusión es correcta?',options:['Ambos marcarán exactamente 1,2 goles','Sus ocasiones sumaron el mismo valor esperado; el marcador puede ser distinto','El partido debe terminar empatado'],correct:1,why:'El xG describe la calidad agregada de las ocasiones. Los goles observados son números enteros y pueden desviarse de esa expectativa en un partido.'}
];
const banks={intuicion:intuitionQuestions,lectura:[
 {text:'Dos equipos tienen un 60 % y un 40 % de posesión. ¿Quién ha creado más peligro?',options:['El del 60 %','El del 40 %','La posesión sola no permite saberlo'],correct:2,why:'La posesión mide una parte del juego. Para describir el peligro necesitamos conocer las ocasiones y su calidad.'},
 {text:'Una ficha no tiene datos de tiros. ¿Cómo debe aparecer en una media de tiros?',options:['Como cero tiros','Como dato ausente, indicando la muestra disponible','Con la media del rival'],correct:1,why:'Ausencia de dato no significa cero. La media debe informar cuántos partidos tienen ese dato disponible.'},
 {text:'El equipo gana más en casa en una selección de partidos. ¿Qué podemos concluir?',options:['Jugar en casa causa todas esas victorias','Ganará su próximo partido en casa','La selección describe una asociación, no demuestra causalidad'],correct:2,why:'El rival, el calendario y otras variables pueden influir. Una comparación descriptiva no aísla sus efectos.'},
 {text:'Un equipo remata el doble que el rival. ¿Ya sabemos quién creó las mejores ocasiones?',options:['Sí: más remates siempre significa más peligro','No: conviene comparar su calidad y ubicación','Sí: el equipo que remata más tiene mayor xG'],correct:1,why:'El volumen de tiros no informa por sí solo de su calidad. El xG y el contexto de cada ocasión ayudan a describir el peligro.'},
 {text:'El equipo remonta después de hacer un cambio. ¿Qué permite afirmar la secuencia?',options:['Que el cambio causó la remontada','Que el cambio ocurrió antes; hacen falta más pruebas para atribuirle el efecto','Que el cambio fue irrelevante'],correct:1,why:'Que un hecho ocurra antes que otro no demuestra causalidad. Para valorar el cambio hay que examinar el contexto y otras explicaciones posibles.'}
],metodo:[
 {text:'Antes de comparar dos estadísticas de proveedores distintos, ¿qué conviene revisar?',options:['Solo los colores del gráfico','Que las definiciones y la cobertura sean comparables','Que ambos números sean altos'],correct:1,why:'Una misma etiqueta puede usar criterios diferentes. Hay que comprobar definición, periodo, unidades y cobertura.'},
 {text:'¿Para qué se reserva una muestra que no se usó al ajustar un modelo?',options:['Para evaluar su capacidad de generalizar','Para garantizar que siempre acierte','Para ocultar los errores'],correct:0,why:'Evaluar con datos separados ayuda a detectar sobreajuste. La separación debe respetar el tiempo cuando se pretende predecir el futuro.'},
 {text:'¿Qué debe acompañar una conclusión de investigación?',options:['Solo un titular rotundo','Únicamente los resultados favorables','Fuentes, método, incertidumbre y límites'],correct:2,why:'Estos elementos permiten valorar la evidencia y reproducir el análisis. Un resultado no elimina sus limitaciones.'},
 {text:'¿Cómo evalúas un modelo con datos de fútbol?',options:['Con los mismos datos usados para ajustarlo','Con datos separados y respetando el orden temporal','Solo con el partido que mejor predice'],correct:1,why:'Una evaluación separada ayuda a estimar cómo generaliza. Si se pretende anticipar el futuro, la separación debe respetar el tiempo.'},
 {text:'Una conclusión se basa en ocho partidos con datos completos de veinte. ¿Qué conviene comunicar?',options:['La media sin más detalles','La media junto al tamaño de la muestra y su cobertura','Los doce partidos sin dato como ceros'],correct:1,why:'La cobertura y el tamaño de la muestra cambian cómo interpretamos una media. Un dato ausente no equivale a cero.'}
]};
let questions=banks.intuicion;
const answerButtons=[...document.querySelectorAll('[data-answer]')];let round=0,score=0,answered=false,history=[];
function showQuestion(){const q=questions[round];$('reto-pregunta').textContent=q.text;$('reto-progreso').textContent='Pregunta '+(round+1)+' de '+questions.length+' · Aciertos: '+score;answerButtons.forEach((b,i)=>{b.textContent=q.options[i];b.disabled=false;b.dataset.state=''});$('respuesta').textContent='';$('reto-siguiente').disabled=true;$('reto-siguiente').textContent=round===questions.length-1?'Ver resultado':'Siguiente pregunta';answered=false;if($('reto-resumen'))$('reto-resumen').hidden=true;}
function review(){
 if($('reto-historial'))$('reto-historial').replaceChildren(...history.map((correct,i)=>{const item=document.createElement('li');item.textContent='Pregunta '+(i+1)+' · '+(correct?'Acierto':'Para repasar');return item;}));
}
function summary(){
 const panel=$('reto-resumen');if(!panel)return;panel.replaceChildren();panel.hidden=false;const title=document.createElement('h3');title.textContent=score===questions.length?'Has completado el reto':'Ahora, a revisar la jugada';const text=document.createElement('p');text.textContent='Has acertado '+score+' de '+questions.length+'. Puedes repetir o profundizar en los conceptos.';panel.append(title,text);const passportLink=document.createElement('a');passportLink.href='#sello-play';passportLink.textContent='Guardar Juegos en mi pasaporte →';panel.append(passportLink);const sources=[['Experimentar con la probabilidad',globalThis.LDP2.areaLink('datalab',document.body?.dataset.areaRoot)],['Comprender los goles esperados',(document.body?.dataset.siteRoot||'../')+'proyectos/xg/'],['Leer los conceptos y sus límites',(document.body?.dataset.siteRoot||'../')+'conceptos/']];sources.forEach(([label,href])=>{const p=document.createElement('p'),link=document.createElement('a');link.textContent=label;link.href=href;p.append(link);panel.append(p);});if(globalThis.LDP2Share)globalThis.LDP2Share.attach(panel,'Trivial de fútbol y datos',score,questions.length);
}
answerButtons.forEach((b,i)=>b.addEventListener('click',()=>{if(answered)return;answered=true;const q=questions[round],correct=i===q.correct;if(correct)score++;history.push(correct);answerButtons.forEach((button,index)=>{button.dataset.state=index===q.correct?'correct':index===i?'incorrect':'neutral';if(index===q.correct)button.textContent='✓ '+q.options[index];else if(index===i)button.textContent='× '+q.options[index];});review();$('respuesta').textContent=(correct?'Correcto. ':'La respuesta es «'+q.options[q.correct]+'». ')+q.why;answerButtons.forEach(button=>button.disabled=true);$('reto-siguiente').disabled=false;$('reto-progreso').textContent='Pregunta '+(round+1)+' de '+questions.length+' · Aciertos: '+score;}));
$('reto-siguiente').addEventListener('click',()=>{if(!answered)return;if(round<questions.length-1){round++;showQuestion();$('reto-pregunta').focus();}else{$('reto-progreso').textContent='Recorrido completado: '+score+' de '+questions.length+' aciertos.';$('reto-siguiente').disabled=true;summary();$('reto-progreso').focus();}});
function restart(){round=0;score=0;history=[];review();showQuestion();$('reto-pregunta').focus();}
$('reto-reiniciar').addEventListener('click',restart);
$('reto-tema').addEventListener('change',()=>{questions=banks[$('reto-tema').value]||banks.intuicion;restart();});showQuestion();

const caseTitle=$('detective-pregunta');
if(caseTitle){
 const cases=[
  {text:'Un equipo tiene más posesión, pero menos xG. ¿Qué mirarías después?',options:['La calidad y ubicación de las ocasiones','Solo el porcentaje de posesión','El resultado de su próximo partido'],correct:0,why:'La posesión describe quién tuvo más balón. Para estudiar el peligro, compara las ocasiones, su ubicación y la calidad estimada.'},
  {text:'Un delantero suma 4 goles con 1,5 xG en cuatro partidos. ¿Qué comprobarías antes de llamarlo una tendencia?',options:['El color de la camiseta','Una muestra más amplia y los minutos jugados','Solo si su equipo ganó esos cuatro partidos'],correct:1,why:'Cuatro partidos son una muestra corta. Amplía el periodo y revisa minutos, remates y contexto antes de hablar de una capacidad estable.'},
  {text:'La ficha de un partido no incluye los tiros. ¿Cómo la incorporas a una media de tiros?',options:['Como cero tiros','Con el valor del partido anterior','La dejas como dato ausente e indicas la muestra usada'],correct:2,why:'No tener el dato no significa que el equipo no tirara. Exclúyelo de esa media y comunica cuántos partidos sí aportan información.'},
  {text:'Dos páginas ofrecen un xG distinto para el mismo partido. ¿Cuál es el primer paso?',options:['Promediar los dos números','Revisar definiciones, modelo, cobertura y fuente','Elegir el número más alto'],correct:1,why:'Los modelos y proveedores pueden usar criterios diferentes. Comprueba qué mide cada cifra antes de compararla o combinarla.'},
  {text:'Un gol llega dos minutos después de una sustitución. ¿Qué puedes concluir solo con esa secuencia?',options:['La sustitución causó el gol','La sustitución ocurrió antes; la causa requiere más evidencia','El cambio no tuvo ningún efecto'],correct:1,why:'El orden temporal no demuestra causalidad. También pudieron influir el rival, la situación del partido y otras acciones.'}
 ];
 const options=$('detective-opciones'),status=$('detective-progreso'),feedback=$('detective-respuesta'),next=$('detective-siguiente');
 let index=0,caseScore=0,caseAnswered=false,caseHistory=[];
 function drawCase(){
  const item=cases[index];caseTitle.textContent=item.text;status.textContent='Caso '+(index+1)+' de '+cases.length+' · Aciertos: '+caseScore;
  options.replaceChildren(...item.options.map((label,i)=>{const button=document.createElement('button');button.type='button';button.dataset.detectiveAnswer=String(i);button.textContent=label;button.addEventListener('click',()=>answerCase(i));return button;}));
  feedback.textContent='';next.disabled=true;next.textContent=index===cases.length-1?'Ver resultado':'Siguiente caso';caseAnswered=false;$('detective-resumen').hidden=true;
 }
 function answerCase(choice){
  if(caseAnswered)return;caseAnswered=true;const item=cases[index],correct=choice===item.correct;if(correct)caseScore++;caseHistory.push(correct);
  [...options.querySelectorAll('button')].forEach((button,i)=>{button.disabled=true;button.dataset.state=i===item.correct?'correct':i===choice?'incorrect':'neutral';if(i===item.correct)button.textContent='✓ '+item.options[i];else if(i===choice)button.textContent='× '+item.options[i];});
  feedback.textContent=(correct?'Lectura acertada. ':'La opción más prudente es «'+item.options[item.correct]+'». ')+item.why;status.textContent='Caso '+(index+1)+' de '+cases.length+' · Aciertos: '+caseScore;next.disabled=false;
  $('detective-historial').replaceChildren(...caseHistory.map((hit,i)=>{const li=document.createElement('li');li.textContent='Caso '+(i+1)+' · '+(hit?'Acertado':'Para revisar');return li;}));
 }
 function resetCases(){index=0;caseScore=0;caseHistory=[];$('detective-historial').replaceChildren();drawCase();caseTitle.focus();}
 next.addEventListener('click',()=>{if(!caseAnswered)return;if(index<cases.length-1){index++;drawCase();caseTitle.focus();return;}status.textContent='Casos completados: '+caseScore+' de '+cases.length+' aciertos.';next.disabled=true;const panel=$('detective-resumen');panel.replaceChildren();panel.hidden=false;const heading=document.createElement('h4');heading.textContent=caseScore===cases.length?'¡Buen ojo para los datos!':'Buen entrenamiento: revisa las explicaciones';const p=document.createElement('p');p.textContent='Has acertado '+caseScore+' de '+cases.length+'. En análisis de fútbol, la calidad de la evidencia importa tanto como el marcador.';const link=document.createElement('a');link.href='#sello-play';link.textContent='Guardar Juegos en mi pasaporte →';panel.append(heading,p,link);if(globalThis.LDP2Share)globalThis.LDP2Share.attach(panel,'Detective de datos',caseScore,cases.length);status.focus();});
 $('detective-reiniciar').addEventListener('click',resetCases);drawCase();
}

})();

(function(){
'use strict';
const $=id=>document.getElementById(id);
const title=$('probability-question');
if(!title)return;
const chances=[
 {name:'Remate lejano',probability:.12},
 {name:'Cabezazo escorado',probability:.22},
 {name:'Disparo frontal',probability:.38},
 {name:'Mano a mano',probability:.61},
 {name:'Ocasión muy clara',probability:.78}
];
const status=$('probability-progress'),value=$('probability-value'),feedback=$('probability-feedback');
const yes=$('probability-yes'),no=$('probability-no'),next=$('probability-next');
let index=0,guesses=0,goals=0,expected=0,answered=false,history=[];
const percent=n=>new Intl.NumberFormat('es-ES',{style:'percent',maximumFractionDigits:0}).format(n);
function render(){
 const chance=chances[index];
 title.textContent=chance.name+' · ¿Habrá gol?';
 value.textContent=percent(chance.probability);
 status.textContent='Ocasión '+(index+1)+' de '+chances.length+' · Aciertos: '+guesses;
 feedback.textContent='';
 yes.disabled=false;no.disabled=false;next.disabled=true;
 next.textContent=index===chances.length-1?'Ver resultado':'Siguiente ocasión';
 $('probability-summary').hidden=true;answered=false;
}
function choose(prediction){
 if(answered)return;
 answered=true;
 const chance=chances[index],goal=Math.random()<chance.probability,correct=prediction===goal;
 if(correct)guesses++;
 if(goal)goals++;
 expected+=chance.probability;
 history.push({goal,correct});
 yes.disabled=true;no.disabled=true;next.disabled=false;
 feedback.textContent=(goal?'Hubo gol. ':'No hubo gol. ')+(correct?'Acertaste. ':'Esta vez no coincidió tu elección. ')+
  'La probabilidad era '+percent(chance.probability)+'. Es una estimación para ocasiones comparables; no asegura el resultado de esta jugada.';
 $('probability-history').replaceChildren(...history.map((item,i)=>{
  const li=document.createElement('li');
  li.textContent='Ocasión '+(i+1)+' · '+(item.goal?'Gol':'Sin gol')+' · '+(item.correct?'Acierto':'Para repasar');
  return li;
 }));
 status.textContent='Ocasión '+(index+1)+' de '+chances.length+' · Aciertos: '+guesses;
}
function reset(){index=0;guesses=0;goals=0;expected=0;history=[];$('probability-history').replaceChildren();render();title.focus();}
yes.addEventListener('click',()=>choose(true));
no.addEventListener('click',()=>choose(false));
next.addEventListener('click',()=>{
 if(!answered)return;
 if(index<chances.length-1){index++;render();title.focus();return;}
 status.textContent='Tanda completada · '+guesses+' aciertos de '+chances.length+'.';
 next.disabled=true;
 const panel=$('probability-summary');panel.replaceChildren();panel.hidden=false;
 const heading=document.createElement('h4');heading.textContent='La probabilidad no escribe el marcador';
 const result=document.createElement('p');
 const expectedText=new Intl.NumberFormat('es-ES',{minimumFractionDigits:2,maximumFractionDigits:2}).format(expected);
 result.textContent='En esta simulación hubo '+goals+' goles. La suma de probabilidades era '+expectedText+' goles esperados. Con cinco ocasiones, ambos recuentos pueden diferir.';
 const note=document.createElement('p');note.textContent='La tanda usa situaciones y probabilidades ficticias para enseñar la idea. No evalúa a jugadores ni predice partidos.';
 const link=document.createElement('a');link.href='#sello-play';link.textContent='Guardar Juegos en mi pasaporte →';
 panel.append(heading,result,note,link);status.focus();
 if(window.LDP2Share)window.LDP2Share.attach(panel,'¿Gol o no gol?',guesses,chances.length);
});
$('probability-reset').addEventListener('click',reset);
render();
})();

(function(){
'use strict';
const $=id=>document.getElementById(id),fmt=new Intl.NumberFormat('es-ES',{maximumFractionDigits:1});
const studioForm=$('studio-form');
if(studioForm)studioForm.addEventListener('submit',event=>{if($('studio-jornada_a').value===$('studio-jornada_b').value){event.preventDefault();$('studio-estado').textContent='Elige dos jornadas distintas para comparar.';$('studio-jornada_b').focus();}});

})();

(function(){
'use strict';
const $=id=>document.getElementById(id),fmt=new Intl.NumberFormat('es-ES',{maximumFractionDigits:1});
const key='ldp-pasaporte-v2',areas=['DataLab','Museo','Play','Zaragoza','Pro','Studio','Media'];let state={areas:[],nota:''},storage=true;
try{const s=JSON.parse(localStorage.getItem(key));if(s&&Array.isArray(s.areas)&&typeof s.nota==='string')state={areas:[...new Set(s.areas.filter(x=>areas.includes(x)))],nota:s.nota.slice(0,2000)};}catch(e){storage=false;}
const stamps=areas.map(name=>({name,button:$('sello-'+name.toLowerCase())})).filter(item=>item.button);
const areaLabel=name=>name==='Play'?'Juegos':name;
function render(){
 if($('progreso'))$('progreso').textContent=new Set(state.areas).size+' de '+areas.length+' áreas exploradas';
 if($('sellos'))$('sellos').querySelectorAll('input').forEach((input,i)=>input.checked=state.areas.includes(areas[i]));
 stamps.forEach(({name,button})=>{const marked=state.areas.includes(name);button.textContent=marked?areaLabel(name)+' guardado · Quitar del pasaporte':'Guardar '+areaLabel(name)+' en mi pasaporte';button.setAttribute('aria-pressed',String(marked));});
 if($('pasaporte-barra'))$('pasaporte-barra').value=state.areas.length;
 if($('pasaporte-retomar')){const next=areas.find(name=>!state.areas.includes(name));$('pasaporte-retomar').href=globalThis.LDP2.areaLink(next?next.toLowerCase():'datalab',document.body?.dataset.areaRoot);$('pasaporte-retomar').textContent=next?'Continuar por '+areaLabel(next)+' →':'Has explorado todas las áreas · Volver a DataLab →';}
}
stamps.forEach(({name,button})=>{button.hidden=false;button.addEventListener('click',()=>{state.areas=state.areas.includes(name)?state.areas.filter(item=>item!==name):[...state.areas,name];save();});});
function save(){try{localStorage.setItem(key,JSON.stringify(state));if($('guardado'))$('guardado').textContent='Guardado en este navegador.';}catch(e){storage=false;if($('guardado'))$('guardado').textContent='No se puede guardar en este navegador. Descarga tu pasaporte para conservarlo.';}render();}
if($('sellos'))areas.forEach(name=>{const label=document.createElement('label'),input=document.createElement('input');input.type='checkbox';input.checked=state.areas.includes(name);input.addEventListener('change',()=>{state.areas=state.areas.filter(x=>x!==name);if(input.checked)state.areas.push(name);save();});label.append(input,document.createTextNode(areaLabel(name)));$('sellos').append(label);});
if($('nota')){$('nota').value=state.nota;$('nota').addEventListener('input',()=>{state.nota=$('nota').value;save();});}
if($('exportar'))$('exportar').addEventListener('click',()=>{const blob=new Blob(['LÍNEA DE PASE · PASAPORTE\n\nÁreas exploradas: '+state.areas.map(areaLabel).join(', ')+'\n\nMi aprendizaje:\n'+state.nota],{type:'text/plain;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='linea-de-pase-pasaporte.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
if($('borrar'))$('borrar').addEventListener('click',()=>{state={areas:[],nota:''};let removed=true;try{localStorage.removeItem(key);}catch(e){removed=false;}$('nota').value='';$('sellos').querySelectorAll('input').forEach(i=>i.checked=false);if($('guardado'))$('guardado').textContent=removed?'Recorrido borrado.':'Recorrido vaciado en pantalla. El navegador no permitió borrar la copia guardada; elimínala desde los datos del sitio.';render();});render();if(!storage)if($('guardado'))$('guardado').textContent='Almacenamiento no disponible. Puedes descargar tu recorrido.';
if($('pasaporte-json')){
 let pending=null;
 $('pasaporte-json').addEventListener('click',()=>{const content=JSON.stringify({version:1,areas:state.areas,nota:state.nota},null,2),blob=new Blob([content],{type:'application/json;charset=utf-8'}),url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download='linea-de-pase-pasaporte.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
 let importRequest=0;
 $('pasaporte-archivo').addEventListener('change',async()=>{const request=++importRequest;pending=null;$('pasaporte-aplicar').disabled=true;const file=$('pasaporte-archivo').files[0];if(!file){$('pasaporte-importacion').textContent='No se ha elegido un archivo.';return;}try{if(file.size>25000)throw new Error('Archivo demasiado grande');const parsed=globalThis.LDP2.passport(JSON.parse(await file.text()),areas);if(request!==importRequest)return;pending=parsed;$('pasaporte-importacion').textContent='Copia válida: '+parsed.areas.length+' áreas y '+parsed.nota.length+' caracteres de nota. Confirma para sustituir tu recorrido.';$('pasaporte-aplicar').disabled=false;}catch(e){if(request===importRequest)$('pasaporte-importacion').textContent='No se pudo leer la copia. Elige un JSON de pasaporte válido, de hasta 25 KB y con una nota de hasta 2000 caracteres.';}});
 $('pasaporte-aplicar').addEventListener('click',()=>{if(!pending)return;state=pending;pending=null;$('nota').value=state.nota;if($('sellos'))$('sellos').querySelectorAll('input').forEach((input,i)=>input.checked=state.areas.includes(areas[i]));save();$('pasaporte-importacion').textContent='Copia aplicada al recorrido.';$('pasaporte-aplicar').disabled=true;});
}

})();
