"""Ibercaja Estadio (Zaragoza) dibujado con las medidas de la foto
«Ibercaja estadio 8.08.2025.jpg» (Campeones 2008, CC0). Coordenadas del recorte (y + 330)."""
from PIL import Image, ImageDraw
K = 3; W, H = 1260, 400
im = Image.new("L", (W * K, H * K), 0); d = ImageDraw.Draw(im)
f = lambda pts: [(x * K, y * K) for x, y in pts]
BASE = 395
# gradas: lateral izquierdo, fondo bajo con asientos y tribuna derecha
d.polygon(f([(38, 300), (330, 296), (400, 315), (600, 315), (640, 290), (660, 285), (1275, 285), (1275, BASE), (38, BASE)]), fill=255)
d.rectangle(f([(715, 268), (775, 285)]), fill=255)                 # caseta sobre la tribuna
for x in range(670, 1275, 22):                                      # barandilla
    d.rectangle(f([(x, 278), (x + 2, 285)]), fill=255)
d.rectangle(f([(670, 277), (1275, 279)]), fill=255)
def torre(x, cab_top, cab_bot, ancho, base, mastil=4):
    d.rectangle(f([(x - mastil / 2, cab_bot), (x + mastil / 2, base)]), fill=255)
    filas = max(3, int((cab_bot - cab_top) / 9))
    for i in range(filas):
        y = cab_top + i * (cab_bot - cab_top) / filas
        d.rectangle(f([(x - ancho / 2, y), (x + ancho / 2, y + (cab_bot - cab_top) / filas * 0.62)]), fill=255)
torre(128, 140, 190, 34, 300, 5)
torre(550, 42, 105, 80, 315, 9)
torre(662, 155, 205, 48, 290, 6)
# torre derecha, cabeza inclinada
d.polygon(f([(1203, 150), (1213, 150), (1215, 290), (1203, 290)]), fill=255)
d.polygon(f([(1178, 80), (1188, 76), (1214, 146), (1204, 150)]), fill=255)
out = Image.new("RGBA", im.size, (13, 27, 63, 0)); out.putalpha(im)
out = out.resize((W * 2, H * 2), Image.LANCZOS); out = out.crop(out.getbbox())
out.save("sil/ibercaja-estadio.png")
bg = Image.new("RGBA", out.size, "white"); bg.alpha_composite(out); bg.convert("RGB").save("sil/prev_estadio.jpg")
