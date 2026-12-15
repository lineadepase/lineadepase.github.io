/* Preferencias, copias y valoración local. No contiene llamadas de red. */
(() => {
 'use strict';
 const memoria=new Map(),sinGuardar=new Set();
 window.addEventListener('footboku:registro',e=>{memoria.set(e.detail.clave,JSON.parse(JSON.stringify(e.detail.valor)));if(e.detail.guardado)sinGuardar.delete(e.detail.clave);else sinGuardar.add(e.detail.clave);});
 window.addEventListener('footboku:listo',event=>{
  const {caso,F}=event.detail,{PREFIJO,validar,combinar}=window.FootbokuPerfil,$=id=>document.getElementById(id),casos=window.FOOTBOKU_CASOS;
  const ahoraReal=()=>window.FOOTBOKU_AHORA_REAL?.()||new Date().toISOString();
  const leer=(k,fallback)=>{try{return JSON.parse(localStorage.getItem(PREFIJO+k)||'null')??memoria.get(PREFIJO+k)??fallback;}catch{return memoria.get(PREFIJO+k)??fallback;}};
  const guardar=(k,v)=>{memoria.set(PREFIJO+k,v);try{localStorage.setItem(PREFIJO+k,JSON.stringify(v));sinGuardar.delete(PREFIJO+k);return true;}catch{sinGuardar.add(PREFIJO+k);return false;}};
  let preferencias=leer('preferencias',{});if(!preferencias||typeof preferencias!=='object'||Array.isArray(preferencias))preferencias={};
  function visita(){if(!preferencias.prueba)return;const antes=leer('visitas',[]),dias=Array.isArray(antes)?antes.filter(x=>typeof x==='string'):[];guardar('visitas',[...new Set([...dias,F.hoyISO(new Date(ahoraReal()))])].sort().slice(-100));}
  for(const k of ['contraste','ampliar','prueba']) {
   const el=$('pref-'+k);el.checked=preferencias[k]===true;
   const aplicar=()=>{document.body.classList.toggle(k==='contraste'?'high-contrast':k==='ampliar'?'large-cells':'test-mode',el.checked);};
   aplicar();el.onchange=()=>{preferencias[k]=el.checked;aplicar();if(!guardar('preferencias',preferencias))$('backup-status').textContent='Este navegador no permite guardar las preferencias.';if(k==='prueba')visita();};
  }
  visita();
  function descargar(nombre,obj){const b=new Blob([JSON.stringify(obj,null,2)],{type:'application/json'}),u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=nombre;a.click();setTimeout(()=>URL.revokeObjectURL(u),1500);}
  function contenido(){const out={};try{for(let k=0;k<localStorage.length;k++){const key=localStorage.key(k);if(key?.startsWith(PREFIJO)){const suffix=key.slice(PREFIJO.length);try{out[suffix]=JSON.parse(localStorage.getItem(key));}catch{}}}}catch{}for(const [k,v]of memoria)if(k.startsWith(PREFIJO)&&(!Object.hasOwn(out,k.slice(PREFIJO.length))||sinGuardar.has(k)))out[k.slice(PREFIJO.length)]=v;return out;}
  $('backup-export').onclick=()=>{
   try{const copia={producto:'Footboku',version:2,exportado:ahoraReal(),catalogo:Object.fromEntries(casos.map(c=>[c.numero,c.revision])),datos:contenido()};validar(copia,casos);descargar('footboku-progreso.json',copia);$('backup-status').textContent='Copia descargada. Incluye progreso y valoraciones de esta edición.';}
   catch(e){$('backup-status').textContent='No se ha podido crear la copia: '+e.message;}
  };
  let pendiente=null,lectura=0;
  const cancelar=()=>{lectura++;pendiente=null;$('backup-preview').hidden=true;$('backup-file').value='';};$('backup-cancel').onclick=cancelar;
  $('backup-file').onchange=async()=>{
   const turno=++lectura;pendiente=null;$('backup-preview').hidden=true;const file=$('backup-file').files[0];if(!file)return;
   try{
    if(file.size>1024*1024)throw Error('La copia supera el límite de 1 MB.');
    const raw=await file.text();if(turno!==lectura)return;if(/"(?:__proto__|constructor|prototype)"\s*:/.test(raw))throw Error('La copia contiene campos no admitidos.');
    const copia=JSON.parse(raw);pendiente=validar(copia,casos);const n=Object.keys(pendiente).filter(k=>/^caso-\d+$/.test(k)).length,r=Object.keys(pendiente['estadisticas-v1']?.resueltos||{}).length;
    $('backup-summary').textContent=`Copia válida: ${n} partidas y ${r} resultados. Se conservarán los resultados e intentos ya registrados aquí; se restaurarán las posiciones de la copia.`;
    $('backup-preview').hidden=false;$('backup-status').textContent='Revisa el resumen antes de restaurar.';
   }catch(e){if(turno!==lectura)return;cancelar();$('backup-status').textContent='No se ha importado nada: '+e.message;}
  };
  $('backup-confirm').onclick=()=>{
   if(!pendiente)return;let antes;
   try{
    antes=contenido();const mezcla=combinar(antes,pendiente);
    // Validación completa antes de la primera escritura.
    validar({producto:'Footboku',version:2,catalogo:Object.fromEntries(casos.map(c=>[c.numero,c.revision])),datos:mezcla},casos);
    for(const [k,v]of Object.entries(mezcla))localStorage.setItem(PREFIJO+k,JSON.stringify(v));
    window.dispatchEvent(new Event('footboku:restaurando'));cancelar();location.reload();
   }catch(e){
    // Restablece solo las claves de este juego si falla una escritura.
    if(antes)try{const keys=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k?.startsWith(PREFIJO))keys.push(k);}for(const k of keys)if(!Object.hasOwn(antes,k.slice(PREFIJO.length)))localStorage.removeItem(k);for(const [k,v]of Object.entries(antes))localStorage.setItem(PREFIJO+k,JSON.stringify(v));}catch{}
    $('backup-status').textContent='No se ha podido restaurar la copia: '+e.message;
   }
  };
  let valoraciones=leer('valoraciones',{});if(!valoraciones||typeof valoraciones!=='object'||Array.isArray(valoraciones))valoraciones={};
  const previa=valoraciones[caso.numero];if(previa){$('feedback-difficulty').value=previa.dificultad;$('feedback-return').value=previa.volver;$('feedback-text').value=previa.texto;}
  $('feedback-form').onsubmit=e=>{e.preventDefault();valoraciones[caso.numero]={dificultad:$('feedback-difficulty').value,volver:$('feedback-return').value,texto:$('feedback-text').value.slice(0,500)};const ok=guardar('valoraciones',valoraciones);$('feedback-status').textContent=ok?'Valoración guardada aquí. No se ha enviado a ningún servicio.':'El navegador no permite guardarla. Puedes copiar tu comentario.';};
  $('feedback-export').onclick=()=>{
   const stats=leer('estadisticas-v1',{resueltos:{}}),visitas=leer('visitas',[]),opiniones=leer('valoraciones',{});
   descargar('footboku-prueba-local.json',{producto:'Footboku',tipo:'informe-local-de-prueba',version:1,exportado:ahoraReal(),registroDeVisitasActivado:preferencias.prueba===true,visitas:preferencias.prueba?visitas:[],casos:Object.entries(stats.resueltos||{}).map(([n,r])=>({numero:Number(n),pistas:r.pistas,fallos:r.fallos,segundos:r.segundos,consultaSolucion:r.solucion,valoracion:opiniones[n]||null})),aviso:'Resultados de un solo navegador. No representan retención global ni una prueba con usuarios distintos.'});
  };
 });
})();
