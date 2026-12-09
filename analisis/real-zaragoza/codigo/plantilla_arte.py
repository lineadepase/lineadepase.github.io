"""
Elementos artísticos de la plantilla de resultados, dibujados por código y
reproducibles: césped con desenfoque progresivo y balón. No usan IA, servicios
externos ni imágenes de terceros. No llevan texto, escudos ni marcadores.
"""

import io
from functools import lru_cache

import numpy as np
from PIL import Image, ImageDraw, ImageFilter


def png_bytes(imagen):
    salida = io.BytesIO()
    imagen.save(salida, "PNG")
    return salida.getvalue()


def _mascara_vertical(ancho, alto, puntos):
    """Máscara en escala de grises interpolada en vertical a partir de (altura 0-1, valor 0-1)."""
    y = np.linspace(0, 1, alto)
    v = np.interp(y, [p[0] for p in puntos], [p[1] for p in puntos])
    return Image.fromarray((np.repeat(v[:, None], ancho, axis=1) * 255).astype(np.uint8), "L")


def _briznas(lienzo, rng, cantidad, y0, y1, largo, grosor, colores):
    d = ImageDraw.Draw(lienzo)
    ancho, alto = lienzo.size
    xs = rng.uniform(-20, ancho + 20, cantidad)
    ys = np.sort(rng.uniform(y0 * alto, y1 * alto, cantidad))
    tonos = rng.integers(0, len(colores), cantidad)
    giros = rng.normal(0, 0.34, cantidad)
    factores = rng.uniform(0.6, 1.35, cantidad)
    for x, y, tono, giro, f in zip(xs, ys, tonos, giros, factores):
        p = 0.45 + 0.75 * (y / alto)                      # perspectiva: más grandes cuanto más cerca
        l = largo * f * p
        g = max(1, round(grosor * p))
        mx, my = x + np.sin(giro) * l * 0.55, y - np.cos(giro) * l * 0.55
        fx, fy = x + np.sin(giro * 1.8) * l, y - np.cos(giro) * l
        d.line([(x, y), (mx, my)], fill=colores[tono], width=g)
        d.line([(mx, my), (fx, fy)], fill=colores[tono], width=max(1, g - 1))


@lru_cache(maxsize=4)
def cesped(ancho, alto, semilla=2026):
    """Césped con una línea de cal cerca del borde inferior, desenfocado hacia el fondo."""
    rng = np.random.default_rng(semilla)
    # Base: verde con franjas de siega y manchas suaves
    yy, xx = np.mgrid[0:alto, 0:ancho]
    t = (yy / alto)[..., None]
    base = np.array([16, 48, 18]) * (1 - t) + np.array([38, 88, 26]) * t
    franja = (np.floor((xx + (yy - alto / 2) * (xx - ancho / 2) / ancho * 0.9) / (ancho / 7.0)) % 2)[..., None]
    base = base * (1 + franja * 0.07)
    ruido = np.asarray(Image.fromarray((rng.random((alto // 12, ancho // 12)) * 255).astype(np.uint8))
                       .resize((ancho, alto), Image.BICUBIC), dtype=float)[..., None] / 255 - 0.5
    img = Image.fromarray(np.clip(base * (1 + ruido * 0.22), 0, 255).astype(np.uint8), "RGB")

    oscuros = [(22, 62, 18), (31, 80, 21), (42, 98, 25), (17, 52, 15)]
    claros = [(66, 128, 32), (88, 150, 40), (112, 170, 52), (48, 106, 28), (36, 88, 24)]
    densidad = ancho * alto / (1920 * 1080)
    _briznas(img, rng, int(26000 * densidad), -0.02, 1.04, 22, 2.6, oscuros)
    _briznas(img, rng, int(30000 * densidad), 0.0, 1.05, 30, 2.4, claros)

    # Línea de cal: briznas blancas sobre una banda ligeramente inclinada
    capa = Image.new("RGBA", (ancho, alto), (0, 0, 0, 0))
    d = ImageDraw.Draw(capa)
    centro, grosor_linea = 0.915 * alto, 0.040 * alto
    for _ in range(int(9000 * ancho / 1920)):
        x = rng.uniform(-10, ancho + 10)
        y = centro + (x / ancho - 0.5) * 0.018 * alto + rng.normal(0, grosor_linea * 0.27)
        l = rng.uniform(8, 24)
        giro = rng.normal(0, 0.45)
        tono = int(rng.uniform(205, 250))
        d.line([(x, y), (x + np.sin(giro) * l, y - np.cos(giro) * l)],
               fill=(tono, tono, tono - 6, int(rng.uniform(150, 245))), width=int(rng.integers(2, 5)))
    img = Image.alpha_composite(img.convert("RGBA"), capa).convert("RGB")
    _briznas(img, rng, int(2200 * densidad), 0.86, 1.06, 34, 2.4, claros)

    # Profundidad de campo: fondo muy desenfocado, primer plano casi nítido
    medio = Image.composite(img.filter(ImageFilter.GaussianBlur(3.2)), img,
                            _mascara_vertical(ancho, alto, [(0, 1), (0.55, 0.85), (0.80, 0.12), (0.93, 0), (1, 0.4)]))
    img = Image.composite(img.filter(ImageFilter.GaussianBlur(11)), medio,
                          _mascara_vertical(ancho, alto, [(0, 1), (0.30, 0.8), (0.62, 0.15), (0.75, 0), (1, 0)]))

    # Iluminación: foco suave en el centro y viñeta en los bordes
    a = np.asarray(img, dtype=float)
    r = np.sqrt(((xx - ancho * 0.5) / (ancho * 0.62)) ** 2 + ((yy - alto * 0.50) / (alto * 0.70)) ** 2)
    luz = np.clip(1.22 - 0.68 * r ** 1.6, 0.38, 1.22)[..., None]
    return png_bytes(Image.fromarray(np.clip(a * luz, 0, 255).astype(np.uint8), "RGB"))


def _normalizar(v):
    v = np.asarray(v, dtype=float)
    return v / np.linalg.norm(v, axis=-1, keepdims=True)


@lru_cache(maxsize=2)
def balon(lado=520, semilla=7):
    """Balón con el estilo del oficial de la RFEF 2026-27 (blanco con detalles circulares rojos, granates y dorados), sin marca; sombreado como una esfera y fondo transparente."""
    f = (1 + 5 ** 0.5) / 2
    pent, hexa = [], []
    for a in (-1, 1):
        for b in (-1, 1):
            pent += [(0, a, b * f), (a, b * f, 0), (b * f, 0, a)]
            hexa += [(a / f, 0, b * f), (b * f, a / f, 0), (0, b * f, a / f)]
            for c in (-1, 1):
                hexa.append((a, b, c))
    centros = _normalizar(pent + hexa)
    distancias = np.array([2.327439] * 12 + [2.267283] * 20)        # distancia del centro a cada tipo de cara

    # Giro: un hexágono al frente, con una ligera inclinación para que no parezca plano
    frente = centros[12 + [i for i, h in enumerate(hexa) if h == (1, 1, 1)][0]]
    z = np.array([0.0, 0.0, 1.0])
    eje = np.cross(frente, z)
    s, c = np.linalg.norm(eje), float(frente @ z)
    k = np.array([[0, -eje[2], eje[1]], [eje[2], 0, -eje[0]], [-eje[1], eje[0], 0]]) / s
    giro = np.eye(3) + s * k + (1 - c) * (k @ k)

    def rot(eje_, ang):
        co, si = np.cos(ang), np.sin(ang)
        if eje_ == "x":
            return np.array([[1, 0, 0], [0, co, -si], [0, si, co]])
        if eje_ == "y":
            return np.array([[co, 0, si], [0, 1, 0], [-si, 0, co]])
        return np.array([[co, -si, 0], [si, co, 0], [0, 0, 1]])

    giro = rot("x", np.radians(-9)) @ rot("y", np.radians(7)) @ rot("z", np.radians(16)) @ giro
    centros = centros @ giro.T

    n = lado * 2
    y, x = np.mgrid[0:n, 0:n]
    x = (x + 0.5) / n * 2 - 1
    y = 1 - (y + 0.5) / n * 2
    r2 = x * x + y * y
    dentro = r2 <= 1
    p = np.dstack([x, y, np.sqrt(np.clip(1 - r2, 0, 1))])
    puntuacion = np.stack([(p @ ci) / di for ci, di in zip(centros, distancias)], axis=-1)
    orden = np.argsort(puntuacion, axis=-1)
    primero, segundo = orden[..., -1], orden[..., -2]
    p1 = np.take_along_axis(puntuacion, primero[..., None], -1)[..., 0]
    p2 = np.take_along_axis(puntuacion, segundo[..., None], -1)[..., 0]
    margen = p1 - p2                                                 # distancia a la costura

    # Estilo del balón oficial de las competiciones de la RFEF 2026-27 («Horizonte»): blanco, termosellado
    # (costuras apenas marcadas) y detalles circulares en rojo, granate y dorado. Sin marca ni textos.
    es_pent = primero < 12
    color = np.broadcast_to(np.array([244, 245, 247.0]), p.shape).copy()
    costura = np.clip((0.0022 - margen) / 0.0016, 0, 1)[..., None] * 0.35
    color = color * (1 - costura) + np.array([170, 176, 188.0]) * costura
    rojo, granate, oro = np.array([200, 16, 46.0]), np.array([122, 20, 40.0]), np.array([212, 161, 42.0])
    for k, ci in enumerate(centros[:12]):                       # un motivo circular en cada antiguo pentágono
        ang = np.arccos(np.clip(p @ ci, -1, 1))
        az = np.arctan2(p @ np.cross(ci, centros[(k + 1) % 12]), p @ centros[(k + 1) % 12])
        abierto = (np.sin(az * 1.0 + k) > -0.35)                # arcos abiertos, no anillos completos
        for r0, r1, c in ((0.205, 0.235, rojo), (0.255, 0.272, granate), (0.288, 0.298, oro)):
            banda = ((ang > r0) & (ang < r1) & abierto)[..., None]
            color = np.where(banda, c, color)
        punto = (ang < 0.045)[..., None]
        color = np.where(punto, oro, color)

    # Relieve: cada panel se abomba y se hunde junto a la costura
    hundido = np.clip(margen / 0.020, 0, 1)
    hundido = hundido * hundido * (3 - 2 * hundido)
    luz = _normalizar([-0.42, 0.62, 0.66])
    normal = _normalizar(p + (p - centros[primero]) * ((1 - hundido) * 0.22)[..., None])   # termosellado: relieve suave
    difusa = np.clip(normal @ luz, 0, 1)
    sombra = (0.50 + 0.60 * difusa) * (0.94 + 0.06 * hundido) * (0.62 + 0.38 * p[..., 2] ** 0.45)
    medio = _normalizar(luz + z)
    brillo = np.clip(normal @ medio, 0, 1) ** 42 * np.where(es_pent, 46, 24)
    rng = np.random.default_rng(semilla)
    grano = np.asarray(Image.fromarray((rng.random((lado, lado)) * 255).astype(np.uint8))
                       .resize((n, n), Image.BILINEAR), dtype=float) / 255 - 0.5
    rgb = color * sombra[..., None] + brillo[..., None] + grano[..., None] * 9
    # Reflejo verde del césped en la parte baja
    reflejo = (np.clip(-y - 0.35, 0, 1) * 0.30)[..., None]
    rgb = rgb * (1 - reflejo) + np.array([58, 110, 48.0]) * reflejo
    rgba = np.dstack([np.clip(rgb, 0, 255), dentro * 255]).astype(np.uint8)
    return png_bytes(Image.fromarray(rgba, "RGBA").resize((lado, lado), Image.LANCZOS))
