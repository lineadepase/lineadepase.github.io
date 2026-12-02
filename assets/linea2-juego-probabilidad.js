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
