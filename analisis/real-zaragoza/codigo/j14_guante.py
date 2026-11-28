"""
Portada de la J14 (Alcorcón 1-1 Real Zaragoza), dibujada entera por código:
un estadio de noche con gradas amarillas, la portería y el punto de penalti iluminado, y en primer
plano un gran guante de portero blanco y azul que detiene un balón (el penalti que paró Westerveld
en un partido decidido por dos penaltis). Sin jugadores, sin texto y sin escudos.

Se hace aquí, como la J12, porque el servicio de Pollinations no tenía saldo (HTTP 402) y la demo
gratuita de Hugging Face había agotado su cuota anónima. La escena se escribe en SVG y se exporta
con el Chromium de Playwright.

Uso (desde la raíz del repositorio):
    python analisis/real-zaragoza/codigo/j14_guante.py vertical   salida.jpg
    python analisis/real-zaragoza/codigo/j14_guante.py panoramica salida.jpg
"""
import io
import os
import math
import random
import sys

from PIL import Image

AZUL = "#213e96"
AMARILLO = "#f2c230"

CONF = {
    # cx: centro horizontal de la escena; hz: línea del horizonte (pie de la grada y de la portería);
    # gy: centro del guante; s: escala del guante; spot: altura del punto de penalti
    "vertical": dict(W=1080, H=1350, cx=560, hz=720, gy=770, s=1.0, spot=1150, porteria=560, torres=((0.09, 400, 0.8), (0.91, 400, 0.8))),
    "panoramica": dict(W=1672, H=941, cx=1240, hz=560, gy=470, s=0.86, spot=840, porteria=520, torres=((0.9, 130, 1.0),)),
}


def estrellas(W, alto, n, semilla=14):
    rnd = random.Random(semilla)
    out = []
    for _ in range(n):
        x, y = rnd.uniform(0, W), rnd.uniform(0, alto) ** 1.15 / alto ** 0.15
        r = rnd.choice([0.6, 0.8, 1.0, 1.3])
        o = rnd.uniform(0.25, 0.8)
        out.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r}" fill="#dfe8ff" opacity="{o:.2f}"/>')
    return "".join(out)


def grada(W, hz, alto):
    """Grada amarilla: filas de asientos sobre una estructura oscura, bajo una cubierta."""
    top = hz - alto
    filas = []
    n = 11
    for i in range(n):
        y = top + 26 + i * (alto - 40) / n
        h = (alto - 40) / n * 0.55
        luz = 0.55 + 0.45 * i / n
        paso = 15 + i * 0.6
        x = -10
        k = 0
        asientos = []
        while x < W + 10:
            asientos.append(f'<rect x="{x:.1f}" y="{y:.1f}" width="{paso * 0.72:.1f}" height="{h:.1f}" rx="2"/>')
            x += paso
            k += 1
        filas.append(f'<g fill="{AMARILLO}" opacity="{luz:.2f}">{"".join(asientos)}</g>')
    return f"""
<rect x="0" y="{top - 30}" width="{W}" height="{alto + 30}" fill="url(#estructura)"/>
<rect x="0" y="{top - 34}" width="{W}" height="12" fill="#1b2433"/>
{''.join(filas)}
<rect x="0" y="{top}" width="{W}" height="{alto}" fill="url(#sombraGrada)"/>
<rect x="0" y="{hz - 10}" width="{W}" height="10" fill="#0d1726"/>"""


def torre(x, y, s, lado):
    """Torre de focos con su halo."""
    filas = "".join(
        f'<circle cx="{x + (j - 1.5) * 16 * s:.1f}" cy="{y + i * 15 * s:.1f}" r="{5.5 * s:.1f}" fill="#fff7d6"/>'
        for i in range(3) for j in range(4))
    return f"""
<circle cx="{x}" cy="{y + 15 * s}" r="{260 * s}" fill="url(#halo)"/>
<rect x="{x - 2.5 * s}" y="{y + 40 * s}" width="{5 * s}" height="{420 * s}" fill="#0b1322"/>
<rect x="{x - 36 * s}" y="{y - 12 * s}" width="{72 * s}" height="{54 * s}" rx="{4 * s}" fill="#141d2d"/>
{filas}"""


def porteria(cx, hz, ancho):
    alto = ancho * 0.33
    x0, x1, y0 = cx - ancho / 2, cx + ancho / 2, hz - alto
    prof = ancho * 0.05
    red = []
    paso = ancho / 34
    x = x0
    while x <= x1 + 0.1:
        red.append(f'<line x1="{x:.1f}" y1="{y0:.1f}" x2="{x + (cx - x) * 0.06:.1f}" y2="{hz - prof * 0.3:.1f}"/>')
        x += paso
    y = y0
    while y <= hz:
        red.append(f'<line x1="{x0:.1f}" y1="{y:.1f}" x2="{x1:.1f}" y2="{y:.1f}"/>')
        y += paso
    return f"""
<rect x="{x0}" y="{y0}" width="{ancho}" height="{alto}" fill="#0a1424" opacity=".55"/>
<g stroke="#e9eef8" stroke-width="1.1" opacity=".32">{''.join(red)}</g>
<g fill="#f6f8fc">
  <rect x="{x0 - 7}" y="{y0 - 7}" width="{ancho + 14}" height="9" rx="3"/>
  <rect x="{x0 - 7}" y="{y0 - 7}" width="9" height="{alto + 7}" rx="3"/>
  <rect x="{x1 - 2}" y="{y0 - 7}" width="9" height="{alto + 7}" rx="3"/>
</g>"""


def cesped(W, H, hz, cx, spot):
    franjas = []
    n = 9
    for i in range(n):
        t0 = (i / n) ** 1.6
        t1 = ((i + 1) / n) ** 1.6
        y0 = hz + (H - hz) * t0
        y1 = hz + (H - hz) * t1
        if i % 2:
            franjas.append(f'<rect x="0" y="{y0:.1f}" width="{W}" height="{y1 - y0:.1f}" fill="#ffffff" opacity=".035"/>')
    # Líneas del área en perspectiva
    ya = hz + 6
    yb = hz + (spot - hz) * 0.5
    a0, a1 = cx - 420, cx + 420
    b0, b1 = cx - 640, cx + 640
    lineas = f"""
<g stroke="#eaf2ea" stroke-width="3" fill="none" opacity=".5">
  <line x1="{cx - 2000}" y1="{ya}" x2="{cx + 2000}" y2="{ya}"/>
  <polyline points="{a0},{ya} {b0},{yb} {b1},{yb} {a1},{ya}"/>
</g>"""
    return f"""
<rect x="0" y="{hz}" width="{W}" height="{H - hz}" fill="url(#hierba)"/>
{''.join(franjas)}
{lineas}
<ellipse cx="{cx}" cy="{spot}" rx="150" ry="46" fill="url(#haloPunto)"/>
<ellipse cx="{cx}" cy="{spot}" rx="17" ry="6" fill="#ffffff"/>"""


def guante(cx, cy, s):
    """Guante de portero visto por la palma: cuatro dedos hacia arriba, pulgar a la izquierda,
    muñequera azul con una franja blanca."""
    def dedo(x, y, w, h, ang):
        return (f'<g transform="rotate({ang} {x + w / 2} {y + h})">'
                f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{w / 2}" fill="url(#latex)" stroke="{AZUL}" stroke-width="7"/>'
                f'<line x1="{x + w / 2}" y1="{y + 30}" x2="{x + w / 2}" y2="{y + h - 20}" stroke="#c9d2e4" stroke-width="3" opacity=".7"/>'
                f'</g>')
    dedos = (dedo(-150, -330, 76, 250, -9) + dedo(-68, -372, 80, 290, -3)
             + dedo(16, -362, 80, 282, 3) + dedo(98, -318, 74, 236, 9))
    pulgar = ('<g transform="rotate(-38 -150 40)">'
              f'<rect x="-196" y="-120" width="82" height="210" rx="41" fill="url(#latex)" stroke="{AZUL}" stroke-width="7"/>'
              '</g>')
    palma = (f'<path d="M-168,-110 Q-176,90 -128,160 L128,160 Q178,90 172,-110 Q0,-150 -168,-110 Z" '
             f'fill="url(#latex)" stroke="{AZUL}" stroke-width="7"/>'
             '<path d="M-120,-40 Q0,-70 124,-40" stroke="#cbd4e6" stroke-width="4" fill="none" opacity=".8"/>'
             '<path d="M-110,40 Q0,14 116,40" stroke="#cbd4e6" stroke-width="4" fill="none" opacity=".6"/>')
    munequera = (f'<rect x="-140" y="150" width="268" height="150" rx="26" fill="{AZUL}"/>'
                 '<rect x="-140" y="205" width="268" height="26" fill="#f4f6fb"/>'
                 '<rect x="-140" y="150" width="268" height="150" rx="26" fill="url(#volumenMuneca)"/>')
    return (f'<g transform="translate({cx} {cy}) scale({s})" filter="url(#sombraGuante)">'
            f'{munequera}{pulgar}{dedos}{palma}</g>')


def balon(cx, cy, r):
    """Balón blanco con costuras sencillas y sombreado esférico, delante de la palma."""
    pent = []
    for k in range(5):
        a = -math.pi / 2 + k * 2 * math.pi / 5
        pent.append(f"{cx + 0.32 * r * math.cos(a):.1f},{cy - 0.06 * r + 0.32 * r * math.sin(a):.1f}")
    radios = []
    for k in range(5):
        a = -math.pi / 2 + k * 2 * math.pi / 5
        x0 = cx + 0.32 * r * math.cos(a)
        y0 = cy - 0.06 * r + 0.32 * r * math.sin(a)
        x1 = cx + 0.86 * r * math.cos(a)
        y1 = cy - 0.06 * r + 0.86 * r * math.sin(a)
        radios.append(f'<line x1="{x0:.1f}" y1="{y0:.1f}" x2="{x1:.1f}" y2="{y1:.1f}"/>')
    return f"""
<circle cx="{cx}" cy="{cy}" r="{r * 2.3}" fill="url(#impacto)"/>
<ellipse cx="{cx + r * 0.22:.1f}" cy="{cy + r * 0.3:.1f}" rx="{r * 1.05:.1f}" ry="{r * 0.95:.1f}" fill="#0b1a3a" opacity=".38" filter="url(#desenfoque)"/>
<circle cx="{cx}" cy="{cy}" r="{r}" fill="url(#bola)" stroke="#16264d" stroke-width="{r * 0.05:.1f}"/>
<g stroke="#9aa6bd" stroke-width="{r * 0.035:.1f}" fill="none" opacity=".75">
  <polygon points="{' '.join(pent)}" fill="#c3cbdb" fill-opacity=".55"/>{''.join(radios)}
</g>
<circle cx="{cx}" cy="{cy}" r="{r}" fill="url(#brilloBola)"/>"""


def escena(formato):
    c = CONF[formato]
    W, H, cx, hz = c["W"], c["H"], c["cx"], c["hz"]
    s = c["s"]
    gx, gy = cx, c["gy"]
    r = 104 * s
    bx, by = gx + 4 * s, gy - 40 * s
    lineas = []
    for dx, op in ((-0.62, .55), (0, .8), (0.62, .55)):
        x0, y0 = bx + dx * r, by + r * 0.95
        x1, y1 = cx + dx * 40 * s, c["spot"] - 40
        lineas.append(f'<line x1="{x0:.1f}" y1="{y0:.1f}" x2="{x0 + (x1 - x0) * 0.55:.1f}" y2="{y0 + (y1 - y0) * 0.55:.1f}" '
                      f'stroke="url(#estelaLinea)" stroke-width="{7 * s:.1f}" stroke-linecap="round" opacity="{op}"/>')
    estela = "".join(lineas)
    return f"""<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">
<defs>
  <linearGradient id="cielo" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#030816"/><stop offset=".6" stop-color="#0a1a3c"/><stop offset="1" stop-color="#14306a"/>
  </linearGradient>
  <linearGradient id="estructura" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#0c1422"/><stop offset="1" stop-color="#162238"/>
  </linearGradient>
  <linearGradient id="sombraGrada" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#050b16" stop-opacity=".75"/><stop offset=".45" stop-color="#050b16" stop-opacity=".25"/><stop offset="1" stop-color="#050b16" stop-opacity=".05"/>
  </linearGradient>
  <linearGradient id="hierba" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#16452c"/><stop offset=".5" stop-color="#0f3521"/><stop offset="1" stop-color="#071a10"/>
  </linearGradient>
  <radialGradient id="halo"><stop offset="0" stop-color="#fff3c4" stop-opacity=".55"/><stop offset=".35" stop-color="#ffe7a0" stop-opacity=".16"/><stop offset="1" stop-color="#ffe7a0" stop-opacity="0"/></radialGradient>
  <radialGradient id="haloPunto"><stop offset="0" stop-color="#ffffff" stop-opacity=".75"/><stop offset=".4" stop-color="#e8f6ea" stop-opacity=".25"/><stop offset="1" stop-color="#e8f6ea" stop-opacity="0"/></radialGradient>
  <radialGradient id="niebla" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#cfe0ff" stop-opacity=".18"/><stop offset="1" stop-color="#cfe0ff" stop-opacity="0"/></radialGradient>
  <linearGradient id="latex" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#eef1f7"/><stop offset="1" stop-color="#c7cfdf"/>
  </linearGradient>
  <linearGradient id="volumenMuneca" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#000" stop-opacity=".35"/><stop offset=".35" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".4"/>
  </linearGradient>
  <radialGradient id="bola" cx=".38" cy=".34" r=".75"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#dfe5ef"/><stop offset="1" stop-color="#7d8aa6"/></radialGradient>
  <radialGradient id="brilloBola" cx=".33" cy=".28" r=".35"><stop offset="0" stop-color="#ffffff" stop-opacity=".7"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient>
  <radialGradient id="impacto"><stop offset="0" stop-color="#ffffff" stop-opacity=".55"/><stop offset=".3" stop-color="#fff6d8" stop-opacity=".22"/><stop offset="1" stop-color="#fff6d8" stop-opacity="0"/></radialGradient>
  <linearGradient id="estela" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ffffff" stop-opacity="0"/><stop offset="1" stop-color="#ffffff" stop-opacity=".35"/></linearGradient>
  <linearGradient id="estelaLinea" gradientUnits="objectBoundingBox" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity=".9"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></linearGradient>
  <filter id="sombraGuante" x="-50%" y="-50%" width="200%" height="200%"><feDropShadow dx="0" dy="18" stdDeviation="22" flood-color="#000" flood-opacity=".55"/></filter>
  <filter id="desenfoque"><feGaussianBlur stdDeviation="2.2"/></filter>
</defs>
<rect width="{W}" height="{H}" fill="url(#cielo)"/>
{estrellas(W, hz - 260, 220 if formato == 'vertical' else 320)}
{''.join(torre(W * fx, y, e, 1) for fx, y, e in c['torres'])}
<g filter="url(#desenfoque)">{grada(W, hz, 220)}{porteria(cx, hz, c['porteria'])}</g>
{cesped(W, H, hz, cx, c['spot'])}
<ellipse cx="{cx}" cy="{hz + 10}" rx="{W * 0.7}" ry="70" fill="url(#niebla)"/>
{estela}
{guante(gx, gy, s)}
{balon(bx, by, r)}
<rect width="{W}" height="{H}" fill="url(#vineta)" opacity="0"/>
</svg>"""


def main():
    formato, salida = sys.argv[1], sys.argv[2]
    c = CONF[formato]
    from playwright.sync_api import sync_playwright
    svg = escena(formato)
    with sync_playwright() as pw:
        nav = pw.chromium.launch(executable_path=os.environ.get("CHROME_PATH") or None)
        p = nav.new_page(viewport={"width": c["W"], "height": c["H"]})
        p.set_content(f'<html><body style="margin:0;background:#000">{svg}</body></html>')
        png = p.screenshot()
        nav.close()
    img = Image.open(io.BytesIO(png)).convert("RGB")
    img.save(salida, quality=92)
    if salida.endswith(".jpg") and formato == "panoramica":
        img.save(salida[:-4] + ".webp", quality=86)
    print(salida, img.size)


if __name__ == "__main__":
    main()
