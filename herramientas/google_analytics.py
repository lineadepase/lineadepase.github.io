"""Integra el consentimiento básico de Analytics en las páginas públicas."""
import re

ETIQUETA = '<!-- Consentimiento de analítica -->\n<link rel="stylesheet" href="/assets/consentimiento.css?v=20261029mobile1">\n<script src="/assets/consentimiento.js?v=20261029keyboard2" defer></script>\n<!-- /Consentimiento de analítica -->'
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
        if not faltan:
            return match.group(0)
        enlaces = ' · '.join(faltan)
        boton = re.search(r'<button\b', body, re.I)
        if boton:
            antes = body[:boton.start()].rstrip()
            separador = ' · ' if antes and not antes.endswith('·') else ' '
            body = antes + separador + enlaces + ' ' + body[boton.start():]
        else:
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
    # Pages with a hand-authored preferences control already have the required
    # footer row. Avoid adding a second copy beside it.
    if re.search(r'<div class="cookies-enlaces">', html, flags=re.I):
        return incorporar_enlaces_legales(html)
    return html.replace('</footer>', PIE.replace('\n', salto) + salto + '</footer>', 1)
