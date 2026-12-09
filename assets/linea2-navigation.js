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

  document.addEventListener('click', (event) => {
    const summary = event.target.closest('details.nav-group > summary');
    if (!summary) return;
    const menu = summary.parentElement;
    window.requestAnimationFrame(() => {
      if (menu.open) closeOtherMenus(menu);
    });
  });

  document.addEventListener('toggle', (event) => {
    if (isAreaMenu(event.target) && event.target.open) {
      closeOtherMenus(event.target);
    }
  }, true);
})();
