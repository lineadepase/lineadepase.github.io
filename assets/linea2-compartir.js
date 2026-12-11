(function () {
  'use strict';

  const canonical = document.querySelector('link[rel="canonical"]')?.href || location.href;
  const description = document.querySelector('meta[name="description"]')?.content || '';
  const enc = (value) => encodeURIComponent(value);
  const shareIcon = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M18 16a3 3 0 0 0-2.6 1.5l-6.8-4a3 3 0 0 0 0-3l6.8-4A3 3 0 1 0 14.5 5l-6.8 4a3 3 0 1 0 0 6l6.8 4A3 3 0 1 0 18 16Z"/></svg>';

  window.LDP2Share = Object.freeze({
    attach(container, title, score, total) {
      if (!container || container.querySelector('[data-game-share-result]')) return;
      const points = Number(score);
      const outOf = Number(total);
      if (!Number.isInteger(points) || !Number.isInteger(outOf) || outOf < 1 || points < 0 || points > outOf) return;
      const anchor = container.closest('#museo-quiz') ? '#trivial-historico' : '#reto-semanal';
      const url = new URL(canonical);
      url.hash = anchor;
      const message = `${String(title)}: ${points} de ${outOf} aciertos. ¿Te animas?`;
      const block = document.createElement('div');
      block.className = 'game-result-share';
      block.dataset.gameShareResult = '';
      const note = document.createElement('p');
      note.className = 'game-result-share-note';
      note.textContent = 'Comparte solo el resultado. No se incluyen las respuestas ni datos personales.';
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'ldp-share-link ldp-share-native';
      button.setAttribute('aria-label', 'Compartir resultado');
      button.title = 'Compartir resultado';
      button.innerHTML = shareIcon;
      const status = document.createElement('span');
      status.className = 'ldp-share-status';
      status.setAttribute('role', 'status');
      status.setAttribute('aria-live', 'polite');
      button.addEventListener('click', async () => {
        if (typeof navigator.share === 'function') {
          try {
            await navigator.share({ title: String(title), text: message, url: url.href });
            status.textContent = 'Resultado compartido.';
          } catch (error) {
            if (error.name !== 'AbortError') status.textContent = 'No se pudo abrir el menú de compartir.';
          }
          return;
        }
        try {
          await navigator.clipboard.writeText(`${message} ${url.href}`);
          status.textContent = 'Resultado y enlace copiados. Ya puedes pegarlos en tu red.';
        } catch {
          status.textContent = `${message} Enlace: ${url.href}`;
        }
      });
      block.append(note, button, status);
      container.append(block);
    },
  });

  document.querySelectorAll('[data-ldp-share]').forEach((group) => {
    const field = group.dataset.shareField
      ? document.querySelector(group.dataset.shareField)
      : null;
    const status = group.querySelector('[data-share-status]');
    const pageTitle = group.dataset.shareTitle || document.title.replace(/\s*[|·]\s*Línea de [Pp]ase.*$/, '');
    const currentUrl = () => field?.value?.trim() || group.dataset.shareUrl || canonical;

    function refreshLinks() {
      const url = currentUrl();
      const safeUrl = /^https:\/\//i.test(url) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?\//i.test(url);
      if (!url || !safeUrl) return;
      const text = `${pageTitle} · Línea de pase`;
      const links = {
        whatsapp: `https://wa.me/?text=${enc(`${text} ${url}`)}`,
        telegram: `https://t.me/share/url?url=${enc(url)}&text=${enc(text)}`,
        x: `https://x.com/intent/tweet?text=${enc(text)}&url=${enc(url)}`,
        linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${enc(url)}`,
        facebook: `https://www.facebook.com/sharer/sharer.php?u=${enc(url)}`,
        instagram: 'https://www.instagram.com/',
      };
      group.querySelectorAll('[data-share-network]').forEach((link) => {
        link.href = links[link.dataset.shareNetwork] || '#';
      });
    }

    const announce = (message) => {
      if (status) status.textContent = message;
    };

    async function copyLink() {
      const url = currentUrl();
      if (!url) {
        announce('No se encontró el enlace de esta página.');
        return false;
      }
      try {
        await navigator.clipboard.writeText(url);
        announce('Enlace copiado.');
        return true;
      } catch {
        const fieldCopy = document.createElement('textarea');
        fieldCopy.value = url;
        fieldCopy.setAttribute('readonly', '');
        fieldCopy.style.position = 'fixed';
        fieldCopy.style.opacity = '0';
        document.body.append(fieldCopy);
        fieldCopy.select();
        const copied = document.execCommand('copy');
        fieldCopy.remove();
        announce(copied ? 'Enlace copiado.' : 'Copia el enlace desde la barra del navegador.');
        return copied;
      }
    }

    const copyButton = group.querySelector('[data-share-copy]');
    if (copyButton) {
      copyButton.hidden = false;
      copyButton.addEventListener('click', copyLink);
    }

    const instagramLink = group.querySelector('[data-share-network="instagram"]');
    if (instagramLink) {
      instagramLink.addEventListener('click', async () => {
        // Instagram does not provide a public web share endpoint. Copy first,
        // then let the normal link open Instagram so the visitor can paste it.
        const copied = await copyLink();
        announce(copied
          ? 'Enlace copiado. Pégalo en Instagram donde quieras compartirlo.'
          : 'Copia el enlace de esta página y pégalo en Instagram.');
      });
    }

    const nativeButton = group.querySelector('[data-share-native]');
    if (nativeButton && typeof navigator.share === 'function') {
      nativeButton.hidden = false;
      nativeButton.addEventListener('click', async () => {
        try {
          await navigator.share({ title: pageTitle, text: description, url: currentUrl() });
          announce('Enlace compartido.');
        } catch (error) {
          if (error.name !== 'AbortError') announce('No se pudo abrir el menú de compartir.');
        }
      });
    }

    if (field) field.addEventListener('input', refreshLinks);
    group.addEventListener('click', refreshLinks, true);
    refreshLinks();
  });
})();
