(function () {
  'use strict';
  const node = document.getElementById('datalab-historico-datos');
  if (!node) return;
  const rows = JSON.parse(node.textContent);
  const select = document.getElementById('datalab-historico-metrica');
  const svg = document.getElementById('datalab-historico-grafico');
  const summary = document.getElementById('datalab-historico-resumen');
  const labels = {points_per_game:'puntos por partido',gf:'goles a favor',gc:'goles en contra',difference:'diferencia de goles'};
  const NS = 'http://www.w3.org/2000/svg';
  const num = new Intl.NumberFormat('es-ES',{maximumFractionDigits:2});
  function element(tag, attrs, value) {
    const el = document.createElementNS(NS, tag);
    for (const [key, val] of Object.entries(attrs || {})) el.setAttribute(key, String(val));
    if (value !== undefined) el.textContent = value;
    return el;
  }
  function render() {
    const metric = select.value;
    const values = rows.map(row => metric === 'points_per_game' ? row.points / row.pj : metric === 'difference' ? row.gf - row.gc : row[metric]);
    const min = metric === 'difference' ? Math.min(0,...values) : 0;
    const max = Math.max(1,...values);
    const plot = {left:56,right:880,top:25,bottom:244};
    const zeroY = plot.bottom - (0-min)/(max-min||1)*(plot.bottom-plot.top);
    const step = (plot.right-plot.left)/rows.length;
    svg.replaceChildren();
    for (let i=0;i<5;i++) {
      const ratio=i/4, y=plot.top+ratio*(plot.bottom-plot.top);
      const value=max-ratio*(max-min);
      svg.append(element('line',{x1:plot.left,y1:y,x2:plot.right,y2:y,class:'history-chart-grid'}));
      svg.append(element('text',{x:plot.left-9,y:y+4,'text-anchor':'end',class:'history-chart-axis'},num.format(value)));
    }
    rows.forEach((row,i)=>{
      const value=values[i], x=plot.left+i*step+step*.23, width=step*.54;
      const y=plot.bottom-(value-min)/(max-min||1)*(plot.bottom-plot.top);
      const rectY=Math.min(y,zeroY), height=Math.max(2,Math.abs(zeroY-y));
      const bar=element('rect',{x,y:rectY,width,height,rx:2,class:'history-chart-bar'});
      bar.append(element('title',{},row.temporada+': '+num.format(value)+' '+labels[metric]));
      svg.append(bar);
      svg.append(element('text',{x:x+width/2,y:Math.max(plot.top+13,rectY-5),'text-anchor':'middle',class:'history-chart-value'},num.format(value)));
      svg.append(element('text',{x:x+width/2,y:plot.bottom+25,'text-anchor':'middle',class:'history-chart-axis'},row.temporada.slice(2,4)+'/'+row.temporada.slice(5,7)));
    });
    const bestIndex=values.indexOf(Math.max(...values));
    summary.textContent='Mostrando '+labels[metric]+'. Valor más alto: '+rows[bestIndex].temporada+' ('+num.format(values[bestIndex])+'). Los datos exactos están en la tabla.';
  }
  select.addEventListener('change',render);
  render();
})();
