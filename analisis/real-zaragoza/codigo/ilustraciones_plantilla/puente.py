"""Puente de Piedra (Zaragoza) dibujado a partir de las medidas de la foto
«Puente de Piedra Zaragoza 05.jpg» (Ajzh2074, CC BY-SA 4.0). Coordenadas del recorte de la foto."""
from PIL import Image, ImageDraw
K = 3                                   # supermuestreo
X0, X1, Y_AGUA = 110, 1215, 195
tablero = [(X0, 98), (300, 93), (700, 80), (1215, 78)]   # borde superior del pretil
arcos = [(165, 245, 138, 178), (305, 450, 118, 188), (520, 655, 112, 188), (715, 860, 108, 172), (945, 1140, 108, 172)]
farolas = [300, 405, 600, 750, 835, 920, 1020, 1130]
W, H = (X1 - X0 + 20) * K, 215 * K
im = Image.new("L", (W, H), 0); d = ImageDraw.Draw(im)
f = lambda x, y: ((x - X0 + 10) * K, y * K)
def y_tablero(x):
    for (xa, ya), (xb, yb) in zip(tablero, tablero[1:]):
        if xa <= x <= xb: return ya + (yb - ya) * (x - xa) / (xb - xa)
    return tablero[-1][1]
poly = [f(x, y_tablero(x)) for x in range(X0, X1 + 1, 5)] + [f(X1, Y_AGUA), f(X0, Y_AGUA)]
d.polygon(poly, fill=255)
for xa, xb, cima, arranque in arcos:      # vano: semicírculo rebajado + hueco hasta el agua
    cx, rx, ry = (xa + xb) / 2, (xb - xa) / 2, arranque - cima
    d.ellipse([f(cx - rx, cima), f(cx + rx, arranque + ry)], fill=0)
    d.rectangle([f(xa, arranque), f(xb, Y_AGUA)], fill=0)
for x in farolas:                          # farolas sobre el pretil
    yt = y_tablero(x)
    d.rectangle([f(x - 1.5, yt - 24), f(x + 1.5, yt)], fill=255)
    d.rectangle([f(x - 3.5, yt - 31), f(x + 3.5, yt - 24)], fill=255)
for xa, xb, *_ in arcos:                   # tajamares en las pilas
    pass
out = Image.new("RGBA", im.size, (13, 27, 63, 0)); out.putalpha(im)
out = out.resize((W // K * 2, H // K * 2), Image.LANCZOS)
out.crop(out.getbbox()).save("sil/puente-de-piedra.png")
bg = Image.new("RGBA", out.size, "white"); bg.alpha_composite(out); bg.convert("RGB").save("sil/prev_puente.jpg")
