/* Minicasos semanales reproducibles. Se enumeran las 24 ordenaciones. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.FootbokuSemana=factory();})(typeof self!=='undefined'?self:this,function(){
 'use strict';
 const permutar=xs=>xs.length?xs.flatMap((x,k)=>permutar(xs.filter((_,i)=>i!==k)).map(p=>[x,...p])):[[]];
 const evaluar=(r,p)=>{const a=p.indexOf(r.a),b=p.indexOf(r.b);return r.t==='antes'?a<b:r.t==='junto'?Math.abs(a-b)===1:r.t==='separado'?Math.abs(a-b)>1:Math.abs(a-b)===2;};
 const etiqueta=x=>({termo:'el termo','cámara':'la cámara',acta:'el acta',pizarra:'la pizarra'})[x];
 function expediente(semana) {
  if(!/^\d{4}-\d{2}-\d{2}$/.test(semana))throw Error('Semana inválida');
  let seed=[...semana].reduce((n,c)=>(Math.imul(n,31)+c.charCodeAt(0))>>>0,2166136261);
  const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
  const nombres=['termo','cámara','acta','pizarra'],todas=permutar(nombres),orden=shuffle(nombres),objetivo=Math.floor(rnd()*4),pregunta=orden[objetivo];
  const pool=[];
  for(const a of nombres)for(const b of nombres)if(a!==b)for(const t of ['antes','junto','separado','distancia2']){
   if(t!=='antes'&&a>b)continue;const r={t,a,b};if(evaluar(r,orden))pool.push(r);
  }
  let pistas;
  for(let intento=0;intento<1200;intento++) {
   const rs=shuffle(pool).slice(0,3),ss=todas.filter(p=>rs.every(r=>evaluar(r,p)));
   if(ss.length!==1)continue;
   // Cada nota debe importar también para la respuesta, no solo para ordenar lo demás.
   if(rs.some((_,k)=>new Set(todas.filter(p=>rs.filter((_,j)=>j!==k).every(r=>evaluar(r,p))).map(p=>p.indexOf(pregunta))).size<2))continue;
   pistas=rs;break;
  }
  if(!pistas)pistas=orden.slice(0,3).map((a,k)=>({t:'antes',a,b:orden[k+1]}));
  pistas=pistas.map(r=>{
   const a=etiqueta(r.a),b=etiqueta(r.b),caja=x=>'la caja de '+x;
   const texto=r.t==='antes'?`${caja(a)} tiene un número menor que ${caja(b)}.`:r.t==='junto'?`${caja(a)} y ${caja(b)} tienen números consecutivos.`:r.t==='separado'?`${caja(a)} y ${caja(b)} no tienen números consecutivos.`:`Entre ${caja(a)} y ${caja(b)} hay exactamente otra caja.`;
   return {...r,texto:texto[0].toUpperCase()+texto.slice(1).replace(/de el /g,'del ')};
  });
  const soluciones=todas.filter(p=>pistas.every(r=>evaluar(r,p)));
  if(soluciones.length!==1)throw Error('Expediente semanal ambiguo');
  return {orden,pistas,soluciones,pregunta,preguntaConArticulo:etiqueta(pregunta),respuesta:objetivo+1,version:2};
 }
 return {expediente,permutar,evaluar};
});
