(function(){
'use strict';
const $=id=>document.getElementById(id);
const root=$('danger-matchup');if(!root)return;
const rounds=[
 {label:'Comparación 1',score:'Equipo A 1–2 Equipo B',teams:[{name:'Equipo A',shots:[.30,.18,.14,.10],goals:1},{name:'Equipo B',shots:[.25,.12,.08,.06],goals:2}]},
 {label:'Comparación 2',score:'Equipo A 0–1 Equipo B',teams:[{name:'Equipo A',shots:[.13,.11,.07,.09],goals:0},{name:'Equipo B',shots:[.24,.20,.14,.12],goals:1}]},
 {label:'Comparación 3',score:'Equipo A 2–0 Equipo B',teams:[{name:'Equipo A',shots:[.29,.21,.16,.09],goals:2},{name:'Equipo B',shots:[.30,.22,.13,.08],goals:0}]}
];
const progress=$('danger-progress'),answers=$('danger-answers'),feedback=$('danger-feedback'),next=$('danger-next'),summary=$('danger-summary'),question=$('danger-question');
const fmt=n=>new Intl.NumberFormat('es-ES',{minimumFractionDigits:2,maximumFractionDigits:2}).format(n);
let index=0,score=0,answered=false;
const total=team=>team.shots.reduce((a,b)=>a+b,0);
function render(){const round=rounds[index];answered=false;progress.textContent=round.label+' · Aciertos: '+score+' de '+rounds.length;feedback.textContent='';summary.hidden=true;next.disabled=true;next.textContent=index===rounds.length-1?'Ver resultado':'Siguiente comparación';
 root.replaceChildren(...round.teams.map(team=>{const card=document.createElement('article');card.className='danger-team';const h=document.createElement('h5');h.textContent=team.name;const shots=document.createElement('p');shots.className='danger-shots';shots.textContent='xG de los remates: '+team.shots.map(fmt).join(' + ');const goals=document.createElement('p');goals.className='danger-score';goals.textContent='Goles en el marcador: '+team.goals;card.append(h,shots,goals);return card;}));
 answers.replaceChildren(...round.teams.map((team,i)=>{const button=document.createElement('button');button.type='button';button.textContent='El equipo '+team.name.slice(-1)+' sumó más xG';button.addEventListener('click',()=>choose(i));return button;}));question.textContent='¿Qué equipo acumuló más goles esperados (xG)?';
}
function choose(choice){if(answered)return;answered=true;const round=rounds[index],sums=round.teams.map(total),correct=sums[0]===sums[1]?-1:(sums[0]>sums[1]?0:1);if(choice===correct)score++;
 [...answers.children].forEach((button,i)=>{button.disabled=true;if(i===correct)button.dataset.state='correct';else if(i===choice)button.dataset.state='incorrect';});
 const a=round.teams[0],b=round.teams[1];feedback.textContent=(choice===correct?'Bien leído. ':'La suma mayor era del '+round.teams[correct].name+'. ')+a.name+': '+a.shots.map(fmt).join(' + ')+' = '+fmt(sums[0])+' xG; '+b.name+': '+b.shots.map(fmt).join(' + ')+' = '+fmt(sums[1])+' xG. Marcador: '+round.score+'. El xG resume la calidad de las ocasiones; no explica por sí solo el partido.';
 progress.textContent=round.label+' · Aciertos: '+score+' de '+rounds.length;next.disabled=false;
}
next.addEventListener('click',()=>{if(!answered)return;if(index<rounds.length-1){index++;render();question.focus();return;}progress.textContent='Reto completado · '+score+' de '+rounds.length+' comparaciones correctas.';next.disabled=true;summary.hidden=false;summary.replaceChildren();const h=document.createElement('h4');h.textContent='¿Qué estabas poniendo a prueba?';const p=document.createElement('p');p.textContent='Has sumado valores xG y comparado la calidad estimada de las ocasiones con los goles. Un equipo puede acumular más xG y marcar menos en una muestra corta. Eso describe el resultado observado; no basta para juzgar todo su rendimiento.';const note=document.createElement('p');note.textContent='Las tres comparaciones son ficticias, fijas y didácticas. Este reto comprueba si puedes leer y sumar una métrica; no evalúa conocimiento táctico ni predice partidos.';summary.append(h,p,note);});
$('danger-reset').addEventListener('click',()=>{index=0;score=0;render();question.focus();});render();
})();
