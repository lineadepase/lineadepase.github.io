(function () {
  'use strict';
  const dataNode = document.getElementById('datalab-muestra-json-datos');
  if (!dataNode) return;
  const data = JSON.parse(dataNode.textContent);
  const select = document.getElementById('datalab-muestra-metrica');
  const chart = document.getElementById('datalab-muestra-grafico');
  const summary = document.getElementById('datalab-muestra-media');
  const status = document.getElementById('datalab-muestra-estado');
  const formats = {
    tiros: { label: 'tiros', unit: 'tiros' },
    a_puerta: { label: 'tiros a puerta', unit: 'tiros a puerta' },
    posesion: { label: 'posesión', unit: '%' }
  };
  const number = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 1 });
  function render() {
    const metric = formats[select.value] || formats.tiros;
    const max = Math.max(...data.partidos.map(match => Number(match[select.value]) || 0), 1);
    const mean = data.partidos.reduce((sum, match) => sum + Number(match[select.value] || 0), 0) / data.partidos.length;
    summary.textContent = `${number.format(mean)} ${metric.unit} de media en ${data.partidos.length} partidos`;
    chart.replaceChildren(...data.partidos.map(match => {
      const value = Number(match[select.value]) || 0;
      const item = document.createElement('li');
      const heading = document.createElement('div');
      heading.className = 'sample-row-heading';
      const title = document.createElement('span');
      title.textContent = `J${String(match.jornada).padStart(2, '0')} · ${match.rival}`;
      const result = document.createElement('strong');
      result.textContent = `${number.format(value)} ${metric.unit}`;
      heading.append(title, result);
      const bar = document.createElement('div');
      bar.className = 'sample-bar';
      bar.setAttribute('aria-hidden', 'true');
      const fill = document.createElement('span');
      fill.style.width = `${Math.max(0, Math.min(100, value / max * 100))}%`;
      bar.append(fill);
      const note = document.createElement('p');
      note.append(document.createTextNode(`${match.marcador} · ${match.sede} · ${match.fecha} · `));
      const link = document.createElement('a');
      link.href = match.url;
      link.rel = 'external';
      link.textContent = `Fuente: ${match.fuente}`;
      note.append(link);
      item.append(heading, bar, note);
      return item;
    }));
  }
  function download(name, contents, type) {
    const url = URL.createObjectURL(new Blob([contents], { type }));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = name;
    anchor.hidden = true;
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    status.textContent = `${name} descargado en este dispositivo.`;
  }
  function csvCell(value) { return `"${String(value ?? '').replaceAll('"', '""')}"`; }
  select.addEventListener('change', render);
  document.getElementById('datalab-muestra-csv').addEventListener('click', () => {
    const fields = ['jornada', 'fecha', 'rival', 'sede', 'marcador', 'tiros', 'tiros_rival', 'a_puerta', 'a_puerta_rival', 'posesion', 'fuente', 'url'];
    const rows = [fields.map(csvCell).join(','), ...data.partidos.map(match => fields.map(field => csvCell(match[field])).join(','))];
    download('linea-de-pase-muestra-real-zaragoza.csv', '\uFEFF' + rows.join('\r\n'), 'text/csv;charset=utf-8');
  });
  document.getElementById('datalab-muestra-json').addEventListener('click', () => {
    download('linea-de-pase-muestra-real-zaragoza.json', JSON.stringify(data, null, 2) + '\n', 'application/json;charset=utf-8');
  });
  render();
})();
