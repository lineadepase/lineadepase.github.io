// Enseña el enlace de regreso cuando la lectura se aleja del principio.
// Respeta la navegación con teclado y no fuerza animaciones al usuario.
(() => {
  const link = document.querySelector(".back-to-top");
  if (!link) return;
  const cutoff = () => Math.max(240, window.innerHeight * 0.45);
  let frame = 0;
  const update = () => {
    frame = 0;
    const shouldShow =
      window.scrollY > cutoff() || document.activeElement === link;
    link.classList.toggle("is-hidden", !shouldShow);
  };
  const scheduleUpdate = () => {
    if (!frame) frame = window.requestAnimationFrame(update);
  };
  window.addEventListener("scroll", scheduleUpdate, { passive: true });
  window.addEventListener("resize", scheduleUpdate, { passive: true });
  link.addEventListener("focus", update);
  link.addEventListener("blur", scheduleUpdate);
  update();
})();
