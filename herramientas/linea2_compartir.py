"""Herramientas de publicación social, sin SDKs ni rastreadores externos."""
from html import escape
from urllib.parse import quote

BASE = 'https://lineadepase.com'

ICONS = {
    'whatsapp': '<path d="M12 2.2a9.7 9.7 0 0 0-8.3 14.7L2.4 21l4.3-1.1A9.8 9.8 0 1 0 12 2.2Zm0 17.8a8 8 0 0 1-4.1-1.1l-.3-.2-2.5.7.7-2.4-.2-.3A8 8 0 1 1 12 20Zm4.4-6c-.2-.1-1.2-.6-1.4-.7s-.3-.1-.5.1-.5.7-.7.8-.2.2-.4.1a6.4 6.4 0 0 1-1.7-1 6.8 6.8 0 0 1-1.2-1.5c-.1-.2 0-.3.1-.4l.3-.4.2-.3v-.4c0-.1-.5-1.2-.7-1.7-.2-.4-.4-.4-.5-.4h-.4c-.2 0-.4.1-.6.3a2.5 2.5 0 0 0-.8 1.8 4.3 4.3 0 0 0 .9 2.3 10 10 0 0 0 3.8 3.3c.5.2.9.4 1.2.5.5.1.9.1 1.2.1.4-.1 1.2-.5 1.4-1s.2-1 .2-1.1-.2-.2-.4-.3Z"/>',
    'telegram': '<path d="M22.4 3.2 19 20.5c-.2 1.2-.9 1.5-1.9.9l-5.3-3.9-2.6 2.5c-.3.3-.5.5-1 .5l.4-5.4 9.8-8.8c.4-.4-.1-.6-.6-.2L5.7 14 0.5 12.4c-1.1-.4-1.1-1.1.2-1.6L21 2.9c.9-.3 1.7.2 1.4.3Z"/>',
    'x': '<path d="M18.9 1.2h3.7l-8.1 9.3 9.5 12.3h-7.4l-5.8-7.6-6.7 7.6H.4l8.6-9.9L0 1.2h7.6l5.2 7 6.1-7Zm-1.3 19.4h2L6.5 3.3H4.4l13.2 17.3Z"/>',
    'linkedin': '<path d="M20.4 20.5h-3.6v-5.6c0-1.3 0-3-1.8-3s-2.1 1.4-2.1 2.9v5.7H9.3V9h3.5v1.6h.1c.5-.9 1.6-1.9 3.4-1.9 3.7 0 4.4 2.4 4.4 5.5v6.3ZM5.2 7.4a2.1 2.1 0 1 1 0-4.2 2.1 2.1 0 0 1 0 4.2ZM7 20.5H3.4V9H7v11.5ZM22.2 0H1.8C.8 0 0 .8 0 1.8v20.4c0 1 .8 1.8 1.8 1.8h20.4c1 0 1.8-.8 1.8-1.8V1.8c0-1-.8-1.8-1.8-1.8Z"/>',
    'facebook': '<path d="M24 12a12 12 0 1 0-13.9 11.9v-8.4H7.1V12h3V9.3c0-3 1.8-4.7 4.5-4.7 1.3 0 2.6.2 2.6.2v2.9h-1.5c-1.5 0-2 .9-2 1.9V12H17l-.5 3.5h-2.8v8.4A12 12 0 0 0 24 12Z"/>',
    # Solid camera mark: even-odd cutouts keep the same visual weight as the
    # filled glyphs used by the other networks, including on small screens.
    'instagram': '<path fill-rule="evenodd" d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Zm0 3a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2H7Z"/><path fill-rule="evenodd" d="M12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 3a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z"/><circle cx="17.5" cy="6.7" r="1.25"/>',
    'copy': '<path d="M16 1H5a2 2 0 0 0-2 2v13h2V3h11V1Zm3 4H9a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2Zm0 16H9V7h10v14Z"/>',
    'share': '<path d="M18 16a3 3 0 0 0-2.6 1.5l-6.8-4a3 3 0 0 0 0-3l6.8-4A3 3 0 1 0 14.5 5l-6.8 4a3 3 0 1 0 0 6l6.8 4A3 3 0 1 0 18 16Z"/>',
}

PLATFORMS = (
    ('whatsapp', 'WhatsApp'), ('telegram', 'Telegram'), ('x', 'X'),
    ('linkedin', 'LinkedIn'), ('facebook', 'Facebook'), ('instagram', 'Instagram'),
)


def icon(name):
    return f'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">{ICONS[name]}</svg>'


def share_markup(route='/', title='Línea de Pase', field=None):
    """Build icon-only share controls with static URLs as a no-JS fallback."""
    url = BASE + route
    title = title.strip() or 'Línea de Pase'
    text = f'{title} · Línea de Pase'
    links = []
    targets = {
        'whatsapp': 'https://wa.me/?text=' + quote(text + ' ' + url, safe=''),
        'telegram': 'https://t.me/share/url?url=' + quote(url, safe='') + '&text=' + quote(text, safe=''),
        'x': 'https://x.com/intent/tweet?text=' + quote(text, safe='') + '&url=' + quote(url, safe=''),
        'linkedin': 'https://www.linkedin.com/sharing/share-offsite/?url=' + quote(url, safe=''),
        'facebook': 'https://www.facebook.com/sharer/sharer.php?u=' + quote(url, safe=''),
        # Instagram has no public URL-share intent for external websites.
        # The client copies the URL and opens this destination for pasting.
        'instagram': 'https://www.instagram.com/',
    }
    for key, label in PLATFORMS:
        href = targets[key] if not field else '#'
        links.append(
            f'<a class="ldp-share-link ldp-share-{key}" href="{escape(href, quote=True)}" '
            f'data-share-network="{key}" data-label="{label}" aria-label="Compartir en {label}" '
            f'title="Compartir en {label}" target="_blank" rel="noopener noreferrer">{icon(key)}</a>')
    field_attr = f' data-share-field="{escape(field, quote=True)}"' if field else ''
    title_attr = f' data-share-title="{escape(title, quote=True)}"'
    url_attr = f' data-share-url="{escape(url, quote=True)}"'
    # A surrounding DataLab panel controls visibility. A second hidden
    # attribute here would keep the social controls invisible after the panel
    # itself is revealed.
    hidden = ''
    links.append(f'<button class="ldp-share-link ldp-share-native" type="button" data-share-native data-label="Compartir desde el dispositivo" aria-label="Compartir desde el dispositivo" title="Compartir desde el dispositivo" hidden>{icon("share")}</button>')
    links.append(f'<button class="ldp-share-link ldp-share-copy" type="button" data-share-copy data-label="Copiar enlace" aria-label="Copiar enlace" title="Copiar enlace" hidden>{icon("copy")}</button>')
    links.append('<span class="ldp-share-status" data-share-status role="status" aria-live="polite"></span>')
    return f'<div class="ldp-share" data-ldp-share{field_attr}{title_attr}{url_attr}{hidden} role="group" aria-label="Compartir este contenido">{"".join(links)}</div>'
