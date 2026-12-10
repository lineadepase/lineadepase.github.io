(function () {
  'use strict';

  function isAreaMenu(node) {
    return node instanceof Element && node.matches('details.nav-group');
  }

  function closeOtherMenus(openMenu) {
    const nav = openMenu.closest('nav[aria-label="Navegación principal"]');
    if (!nav) return;
    nav.querySelectorAll('details.nav-group[open]').forEach((menu) => {
      if (menu !== openMenu) menu.open = false;
    });
  }

  function chartCaption(chart) {
    if (chart.id === 'zaragoza-forma-grafico') {
      return 'Compara puntos por jornada, puntos acumulados o diferencia de goles. El corte está indicado arriba; el gráfico describe resultados y no explica por sí solo sus causas.';
    }
    if (chart.id === 'datalab-historico-grafico') {
      return 'Resultados por temporada. Consulta la tabla cercana para ver los valores exactos y el corte de los datos.';
    }
    if (chart.id === 'lessonChart') {
      return 'Comparación didáctica con ocho ejemplos sintéticos. La tabla ofrece todos los valores de entrada.';
    }
    if (chart.classList.contains('campo-mini')) {
      return 'Posición aproximada de los remates reconstruida a partir de resúmenes; no son coordenadas oficiales ni un mapa completo de acciones.';
    }
    if (chart.classList.contains('campo-lecturas-svg')) {
      return 'Esquema de lectura de la jugada; las líneas describen rutas posibles, no eventos medidos.';
    }
    if (chart.classList.contains('pizarron-secuencia')) {
      return 'Representación de la secuencia seleccionada en el pizarrón; muestra las acciones elegidas para este ejercicio.';
    }
    if (chart.classList.contains('linea-goles')) {
      return 'Orden temporal de los goles del partido, con sus minutos y el marcador.';
    }
    const label = chart.getAttribute('aria-label');
    if (label) return label;
    const ids = (chart.getAttribute('aria-labelledby') || '').split(/\s+/).filter(Boolean);
    const text = ids.map((id) => document.getElementById(id)?.textContent.trim()).filter(Boolean).join(' ');
    return text || chart.querySelector('title,desc')?.textContent.trim() || '';
  }

  function addChartCaptions() {
    document.querySelectorAll('svg[role="img"],canvas[role="img"]').forEach((chart) => {
      const owner = chart.closest('figure');
      let figure = owner;
      let caption = figure?.querySelector('figcaption');
      if (!caption) {
        const description = chartCaption(chart);
        if (!description) return;
        if (!figure) {
          figure = document.createElement('figure');
          figure.className = 'ldp-chart-figure';
          chart.parentNode.insertBefore(figure, chart);
          figure.append(chart);
        }
        caption = document.createElement('figcaption');
        caption.className = 'ldp-chart-caption';
        caption.textContent = description;
        figure.append(caption);
      }

      if (!caption.id) {
        let index = 1;
        while (document.getElementById(`ldp-chart-caption-${index}`)) index += 1;
        caption.id = `ldp-chart-caption-${index}`;
      }
      const describedBy = new Set((chart.getAttribute('aria-describedby') || '')
        .split(/\s+/).filter(Boolean));
      describedBy.add(caption.id);
      chart.setAttribute('aria-describedby', [...describedBy].join(' '));

      const labelledBy = (chart.getAttribute('aria-labelledby') || '').split(/\s+/)
        .filter(Boolean).map((id) => document.getElementById(id)?.textContent.trim())
        .filter(Boolean).join(' ');
      const hasName = Boolean((chart.getAttribute('aria-label') || '').trim() || labelledBy
        || chart.querySelector('title,desc')?.textContent.trim());
      if (!hasName && caption.textContent.trim()) {
        chart.setAttribute('aria-label', caption.textContent.trim());
      }
    });
  }

  addChartCaptions();
  if (document.documentElement) {
    const chartObserver = new MutationObserver((records) => {
      if (records.some((record) => [...record.addedNodes].some((node) => node.nodeType === 1))) {
        addChartCaptions();
      }
    });
    chartObserver.observe(document.documentElement, { childList: true, subtree: true });
  }

  document.addEventListener('click', (event) => {
    const summary = event.target.closest('details.nav-group > summary');
    if (!summary) return;
    const menu = summary.parentElement;
    // Close siblings before the browser applies the summary's default toggle.
    // Deferring to requestAnimationFrame can race with the next click on desktop.
    if (!menu.open) closeOtherMenus(menu);
  }, true);

  document.addEventListener('toggle', (event) => {
    if (isAreaMenu(event.target) && event.target.open) {
      closeOtherMenus(event.target);
    }
  }, true);
})();
