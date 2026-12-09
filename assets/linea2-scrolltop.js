(function () {
  'use strict';
  const link = document.querySelector('[data-back-to-top]');
  if (!link) return;
  const update = () => {
    link.hidden = window.scrollY < Math.max(320, window.innerHeight * 0.65);
  };
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update, { passive: true });
  update();
})();
