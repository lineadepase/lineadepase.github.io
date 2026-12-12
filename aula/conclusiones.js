// Abre la impresión nativa para imprimir o guardar una copia local en PDF.
// La página no envía datos cuando se usa esta función.
(function () {
  const boton = document.querySelector("[data-print-conclusions]");
  if (!boton) return;

  boton.hidden = false;
  boton.addEventListener("click", function () {
    window.print();
  });
})();
