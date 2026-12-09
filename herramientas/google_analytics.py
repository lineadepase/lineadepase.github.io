"""Integra el consentimiento básico de Analytics en las páginas públicas."""
import re

ETIQUETA = '<!-- Consentimiento de analítica -->\n<link rel="stylesheet" href="/assets/consentimiento.css?v=20261205contrast1">\n<script src="/assets/consentimiento.js?v=20261029keyboard2" defer></script>\n<!-- /Consentimiento de analítica -->'
PIE = '<!-- Preferencias de cookies -->\n<div class="cookies-enlaces"><a href="/privacidad/">Privacidad y cookies</a> · <a href="/condiciones-de-uso/">Condiciones de uso</a> · <a href="/aviso-legal/">Aviso legal</a> <button type="button" data-preferencias-cookies hidden>Preferencias de cookies</button></div>\n<!-- /Preferencias de cookies -->'


def incorporar_enlaces_legales(html):
    """Restore the legal links even on pages with a hand-authored cookie row."""
    pattern = re.compile(r'(<div class="cookies-enlaces">)(.*?)(</div>)', re.I | re.S)

    def actualizar(match):
        body = match.group(2)
        faltan = []
        if not re.search(r'href=["\'][^"\']*privacidad/?["\']', body, re.I):
            faltan.append('<a href="/privacidad/">Privacidad y cookies</a>')
        if not re.search(r'href=["\'][^"\']*condiciones-de-uso/?["\']', body, re.I):
            faltan.append('<a href="/condiciones-de-uso/">Condiciones de uso</a>')
        if not re.search(r'href=["\'][^"\']*aviso-legal/?["\']', body, re.I):
            faltan.append('<a href="/aviso-legal/">Aviso legal</a>')
        if not faltan and re.search(r'<button\b[^>]*data-preferencias-cookies', body, re.I):
            return match.group(0)
        enlaces = ' · '.join(faltan)
        if not re.search(r'<button\b[^>]*data-preferencias-cookies', body, re.I):
            boton_preferencias = '<button type="button" data-preferencias-cookies hidden>Preferencias de cookies</button>'
            body = body.rstrip() + (' ' if body.strip() else '') + boton_preferencias
        boton = re.search(r'<button\b', body, re.I)
        if faltan and boton:
            antes = body[:boton.start()].rstrip()
            separador = ' · ' if antes and not antes.endswith('·') else ' '
            body = antes + separador + enlaces + ' ' + body[boton.start():]
        elif faltan:
            body += (' · ' if body.strip() else '') + enlaces
        return match.group(1) + body + match.group(3)

    return pattern.sub(actualizar, html, count=1)


def incorporar_etiqueta(html):
    """Sustituye la carga directa y mantiene una única integración y pie."""
    salto = "\r\n" if "\r\n" in html else "\n"
    html = re.sub(r'<!-- Google tag \(gtag\.js\) -->\s*<script\b[^>]*></script>\s*<script>.*?</script>\r?\n?', '', html, flags=re.S)
    html = re.sub(r'<!-- Consentimiento de analítica -->.*?<!-- /Consentimiento de analítica -->\r?\n?', '', html, flags=re.S)
    html = re.sub(r'<!-- Preferencias de cookies -->.*?<!-- /Preferencias de cookies -->\r?\n?', '', html, flags=re.S)
    html = re.sub(r'<head>\s*', '<head>', html, count=1, flags=re.I)
    html = html.replace('<head>', '<head>' + salto + ETIQUETA.replace('\n', salto), 1)
    # Keep authored legal rows while ensuring every route has the same control.
    if re.search(r'<div class="cookies-enlaces">', html, flags=re.I):
        return incorporar_enlaces_legales(html)
    pie = PIE.replace('\n', salto)
    if re.search(r'</footer\s*>', html, flags=re.I):
        return re.sub(r'</footer\s*>', lambda match: pie + salto + match.group(0), html, count=1, flags=re.I)
    # Minimal temporary routes may not have a footer; still expose privacy and
    # cookie controls before the document closes.
    return re.sub(r'</body\s*>', lambda match: pie + salto + match.group(0), html, count=1, flags=re.I)
