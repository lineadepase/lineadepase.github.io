(() => {
  'use strict';
  document.querySelectorAll('[data-imprimir-pagina]').forEach((button) => {
    button.addEventListener('click', () => window.print());
  });
})();
