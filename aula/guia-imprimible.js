// Abre el diálogo nativo de impresión; la persona elige su impresora o «Guardar como PDF».
(function () {
  "use strict";

  const printButton = document.querySelector("[data-print-page]");
  if (!printButton) return;

  printButton.hidden = false;
  printButton.addEventListener("click", () => window.print());
})();
