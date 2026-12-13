/* Relato, recompensas y expediente opcional. No cambia la lógica diaria. */
(() => {
 'use strict';
 const WEEK_KEY='footboku-v4-semanas';
 const {expediente,permutar}=typeof module==='object'&&module.exports?require('./semana'):window.FootbokuSemana;
 // Se exporta también para verificar el minicaso sin DOM ni dependencias.
 if(typeof module==='object' && module.exports) {module.exports={expediente,permutar};return;}
 window.addEventListener('footboku:listo',event=> {
   const {caso,F,stats,solucion,culpable}=event.detail, $=id=>document.getElementById(id);
   // El contorno de las áreas coincide con las dos filas lógicas en cada tamaño.
   const cw=600/F.N,ch=780/F.N,box=2*ch,left=cw,right=600-cw;
   document.querySelector('.pitch-art').innerHTML=`<defs><pattern id="grass-ribera" width="600" height="${ch*2}" patternUnits="userSpaceOnUse"><rect width="600" height="${ch}" fill="#1d6b49"/><rect y="${ch}" width="600" height="${ch}" fill="#185a3e"/></pattern></defs><rect width="600" height="780" fill="url(#grass-ribera)"/><g fill="none" stroke="#d7e8ba" stroke-width="3" opacity=".8"><rect x="7" y="7" width="586" height="766"/><path d="M7 390H593 M${left} 773V${780-box}H${right}V773 M${2*cw} 773V${780-ch*.7}H${600-2*cw}V773 M${left} 7V${box}H${right}V7 M${2*cw} 7V${ch*.7}H${600-2*cw}V7"/><ellipse cx="300" cy="390" rx="${cw*(F.N%2?1.5:1)}" ry="${ch*(F.N%2?1.5:1)}"/><circle cx="300" cy="390" r="4"/><circle cx="300" cy="${1.5*ch}" r="4"/><circle cx="300" cy="${780-1.5*ch}" r="4"/><path d="M${300-cw*.6} ${box}Q300 ${box+ch*.5} ${300+cw*.6} ${box} M${300-cw*.6} ${780-box}Q300 ${780-box-ch*.5} ${300+cw*.6} ${780-box}"/></g>`;
   const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
   const inicio=f=>{const d=new Date(f+'T12:00:00Z').getUTCDay();return F.siguienteFecha(f,-((d+6)%7));};
   const semana=inicio(caso.fecha), meta=expediente(semana);
   const enSemana=window.FOOTBOKU_CASOS.filter(c=>inicio(c.fecha)===semana);
   const necesarios=Math.min(3,enSemana.length), cerrados=()=>enSemana.filter(c=>stats.resueltos[c.numero]);
   function leer() {try {const r=JSON.parse(localStorage.getItem(WEEK_KEY)||'{}');return r&&typeof r==='object'&&!Array.isArray(r)?Object.fromEntries(Object.entries(r).filter(([f,v])=>F.fechaValida(f)&&v===true)):{};}catch{return {};}}
   function guardar(x) {try {localStorage.setItem(WEEK_KEY,JSON.stringify(x));}catch{}}
   function weekly() {
     const n=cerrados().length, notas=Math.min(3,Math.floor(n*3/necesarios)), guardado=leer();
     $('weekly-case').innerHTML=`<h3>El expediente de las cuatro cajas</h3><p class="detail">El delegado ha guardado un termo, una cámara, un acta y una pizarra en cajas numeradas del 1 al 4, una cosa por caja. Recupera las tres notas resolviendo ${necesarios} casos de esta semana; el archivo también cuenta.</p><ol class="weekly-notes">${meta.pistas.map((p,k)=>'<li>'+(k<notas?esc(p.texto):'Nota sellada · sigue investigando')+'</li>').join('')}</ol>`;
     if(n<necesarios) { $('weekly-case').insertAdjacentHTML('beforeend',`<p>${n}/${necesarios} expedientes cerrados. No hace falta jugar días consecutivos.</p>`); return; }
     $('weekly-case').insertAdjacentHTML('beforeend',`<p><b>¿En qué caja está ${esc(meta.preguntaConArticulo)}?</b></p><div class="weekly-choices"></div><p id="weekly-feedback" role="status"></p>`);
     for(let k=1;k<=4;k++) {
       const b=document.createElement('button');b.type='button';b.textContent='Caja '+k;
       b.onclick=()=>{if(k===meta.respuesta){guardado[semana]=true;guardar(guardado);weekly();}else $('weekly-feedback').textContent='Esa caja no permite ordenar las cuatro cosas cumpliendo las tres notas. Puedes volver a pensarlo.';};
       $('weekly-case').querySelector('.weekly-choices').append(b);
     }
     if(guardado[semana]) { $('weekly-feedback').textContent=`Expediente cerrado: ${meta.orden.map((x,k)=>'caja '+(k+1)+', '+x).join('; ')}. El delegado ha encontrado todo menos la llave del almacén.`; $('weekly-case').querySelectorAll('button').forEach(b=>b.disabled=true); }
   }
   function dossiers() {
     const casos=window.FOOTBOKU_CASOS.filter(c=>stats.resueltos[c.numero]);
     $('dossiers').innerHTML=casos.length?casos.slice().reverse().map(c=>`<div class="dossier"><b>Expediente #${c.numero} · ${esc(c.titulo)}</b><small>${stats.resueltos[c.numero].solucion?'Consulta con solución':'Investigación cerrada'} · ${stats.resueltos[c.numero].pistas} pistas · ${stats.resueltos[c.numero].fallos} fallos</small></div>`).join(''):'Cada caso cerrado deja una ficha propia, aunque repita el responsable.';
   }
   const zonas=$('zone-reference');
   zonas.innerHTML=Object.values(F.ZONAS).map(z=>{
     const celdas=Array.from({length:F.N*F.N},(_,i)=>i).filter(z.test).map(F.coord);
     return `<strong>${esc(z.nombre)}:</strong> ${celdas.join(', ')}.`;
   }).join('<br>');
   let pasoRepeticion=0;
   function replay() {
     if($('win').hidden) return;
     const host=$('var-opts'), svg=host.querySelector('svg');
     if(!svg) return; $('var-box').querySelectorAll('.step-controls').forEach(el=>el.remove());
     svg.classList.add('replay-frame');svg.dataset.step=String(pasoRepeticion);
     const panel=document.createElement('div');panel.className='step-controls';
     for(const [k,texto] of [[0,'1 · Posición'],[1,'2 · Error']]) {
       const b=document.createElement('button');b.type='button';b.className='secondary';b.textContent=texto;
       b.setAttribute('aria-pressed',String(k===pasoRepeticion));
       b.onclick=()=>{pasoRepeticion=k;svg.dataset.step=String(k);panel.querySelectorAll('button').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===k)));};panel.append(b);
     }
     host.after(panel);
     // Keep the control outside the repeatedly painted SVG container.
     panel.dataset.replay='true';
     $('case-reward').innerHTML=`<p class="reward">📁 <b>Ficha #${caso.numero} incorporada al archivo.</b> ${Math.min(cerrados().length,necesarios)}/${necesarios} expedientes para el misterio semanal.</p><button class="secondary" id="open-weekly" type="button">Abrir expediente semanal</button>`;
     $('open-weekly').onclick=()=>{document.querySelector('.season-fold').open=true;$('weekly-case').scrollIntoView({block:'start'});};
   }
   const actualizar=()=>{weekly();dossiers();replay();};
   // Cada redibujado del resultado crea un SVG nuevo: enlaza sus controles de nuevo.
   window.addEventListener('footboku:resultado',actualizar);
   actualizar();
 });
})();
