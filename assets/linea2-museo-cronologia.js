(function () {
  'use strict';
  const nav = document.getElementById('historia-recorridos');
  const timeline = document.getElementById('historia-cronologia');
  if (!nav || !timeline) return;
  const articles = [...timeline.querySelectorAll('article[data-decade]')];
  const decade = document.getElementById('historia-decada');
  const status = document.getElementById('history-filter-status');
  const routes = {
    origenes: { label: 'Orígenes y estadio', decades: ['1930s', '1950s'] },
    magnificos: { label: 'Magníficos y Zaraguayos', decades: ['1960s', '1970s'] },
    copas: { label: 'Copas y noches europeas', decades: ['1980s', '1990s', '2000s'] },
    todo: { label: 'Toda la cronología', decades: null }
  };
  function show(decades, label) {
    let count = 0;
    articles.forEach(article => {
      const visible = !decades || decades.includes(article.dataset.decade);
      article.hidden = !visible;
      if (visible) count++;
    });
    status.textContent = `${label} · ${count} ${count === 1 ? 'hito visible' : 'hitos visibles'}.`;
  }
  nav.hidden = false;
  decade.addEventListener('change', () => {
    const value = decade.value;
    show(value === 'todas' ? null : [value], value === 'todas' ? 'Toda la cronología' : `Década de ${value.slice(0, 4)}`);
  });
  nav.querySelectorAll('[data-history-route]').forEach(button => {
    button.addEventListener('click', () => {
      const route = routes[button.dataset.historyRoute] || routes.todo;
      decade.value = 'todas';
      show(route.decades, route.label);
    });
  });
  show(null, 'Toda la cronología');
})();
