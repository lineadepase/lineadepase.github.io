(function () {
  'use strict';
  const node=document.getElementById('zaragoza-forma-datos');
  if(!node)return;
  const rows=JSON.parse(node.textContent), select=document.getElementById('zaragoza-forma-metrica');
  const svg=document.getElementById('zaragoza-forma-grafico'), summary=document.getElementById('zaragoza-forma-resumen');
  const labels={puntos:'puntos',puntos_acumulados:'puntos acumulados',diferencia:'diferencia de goles'};
  const NS='http://www.w3.org/2000/svg', number=new Intl.NumberFormat('es-ES',{maximumFractionDigits:0});
  function el(tag,attrs,text){const item=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs||{}))item.setAttribute(k,String(v));if(text!==undefined)item.textContent=text;return item;}
  function render(){
    const metric=select.value, values=rows.map(row=>metric==='diferencia'?row.gf-row.gc:row[metric]);
    const min=metric==='diferencia'?Math.min(0,...values):0,max=Math.max(1,...values), plot={left:54,right:880,top:25,bottom:244};
    const zero=plot.bottom-(0-min)/(max-min||1)*(plot.bottom-plot.top), step=(plot.right-plot.left)/rows.length;
    svg.replaceChildren();
    for(let i=0;i<5;i++){const ratio=i/4,y=plot.top+ratio*(plot.bottom-plot.top);svg.append(el('line',{x1:plot.left,y1:y,x2:plot.right,y2:y,class:'history-chart-grid'}));svg.append(el('text',{x:plot.left-8,y:y+4,'text-anchor':'end',class:'history-chart-axis'},number.format(max-ratio*(max-min))));}
    rows.forEach((row,i)=>{const value=values[i],x=plot.left+i*step+step*.2,w=step*.6,y=plot.bottom-(value-min)/(max-min||1)*(plot.bottom-plot.top), top=Math.min(y,zero),height=Math.max(2,Math.abs(zero-y));const bar=el('rect',{x,y:top,width:w,height,rx:2,class:value<0?'history-chart-bar is-negative':'history-chart-bar'});bar.append(el('title',{},'J'+row.jornada+' · '+row.rival+': '+number.format(value)+' '+labels[metric]));svg.append(bar);svg.append(el('text',{x:x+w/2,y:Math.max(plot.top+13,top-5),'text-anchor':'middle',class:'history-chart-value'},number.format(value)));svg.append(el('text',{x:x+w/2,y:plot.bottom+25,'text-anchor':'middle',class:'history-chart-axis'},'J'+row.jornada));});
    const last=rows.at(-1), maxValue=Math.max(...values), leader=rows[values.indexOf(maxValue)];
    summary.textContent='Corte '+last.fecha+'. ' +(metric==='puntos_acumulados'?'Último acumulado: '+number.format(last.puntos_acumulados)+' puntos. ': 'Mayor valor: J'+leader.jornada+' ('+number.format(maxValue)+' '+labels[metric]+'). ')+rows.length+' partidos con marcador.';
  }
  select.addEventListener('change',render);render();
})();
