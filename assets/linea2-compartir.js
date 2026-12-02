(function () {
  'use strict';
  function attach(panel, game, score, total) {
    if (!panel || panel.querySelector('[data-share-score]')) return;
    const note = document.createElement('p');
    note.className = 'share-note';
    note.textContent = 'Comparte solo el resultado. No se envían tu nombre, tus respuestas ni datos personales.';
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'quiet-button';
    button.dataset.shareScore = '';
    button.textContent = 'Compartir resultado';
    const status = document.createElement('p');
    status.className = 'share-status';
    status.setAttribute('role', 'status');
    const text = game + ': ' + score + ' de ' + total + ' aciertos · Línea de Pase';
    button.addEventListener('click', async function () {
      try {
        if (navigator.share) {
          await navigator.share({ title: 'Mi resultado · Línea de Pase', text: text });
          status.textContent = 'Resultado compartido.';
        } else if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(text);
          status.textContent = 'Resultado copiado. Ya puedes pegarlo donde quieras.';
        } else {
          const field = document.createElement('textarea');
          field.readOnly = true;
          field.value = text;
          field.setAttribute('aria-label', 'Texto para compartir');
          field.rows = 2;
          status.replaceChildren(document.createTextNode('Copia este texto para compartirlo: '), field);
          field.focus();
          field.select();
        }
      } catch (error) {
        if (error && error.name === 'AbortError') return;
        status.textContent = 'No se pudo abrir la opción de compartir. Puedes volver a intentarlo.';
      }
    });
    panel.append(note, button, status);
  }
  window.LDP2Share = { attach: attach };
})();
