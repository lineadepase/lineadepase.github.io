"""Ayuntamiento de Majadahonda dibujado con las medidas de la foto «Ayuntamiento de Majadahonda.jpg»
(Dirección General de Turismo, Comunidad de Madrid, CC BY 3.0 es). Coordenadas de la foto 1280×960."""
from PIL import Image, ImageDraw
K = 3; W, H = 1280, 730
im = Image.new("L", (W * K, H * K), 0); d = ImageDraw.Draw(im)
f = lambda pts: [(x * K, y * K) for x, y in pts]
R = lambda x0, y0, x1, y1, v=255: d.rectangle(f([(x0, y0), (x1, y1)]), fill=v)
# cuerpo, cornisa y tejado de pizarra
R(0, 335, 1280, 720)
d.polygon(f([(0, 165), (1280, 165), (1280, 335), (0, 335)]), fill=255)
for cx in (65, 205, 365, 910, 1075, 1225):                      # buhardillas
    d.polygon(f([(cx - 72, 200), (cx, 152), (cx + 72, 200)]), fill=255)
    R(cx - 62, 200, cx + 62, 300)
    R(cx - 30, 225, cx + 30, 290, 0)                             # ventana
# remate central: cuerpo escalonado, frontón curvo, veleta y pináculos
R(460, 235, 820, 300); R(480, 215, 800, 235)
d.polygon(f([(565, 215), (565, 175), (595, 160), (600, 120), (620, 98), (660, 98), (680, 120), (685, 160), (715, 175), (715, 215)]), fill=255)
d.ellipse(f([(595, 85), (685, 135)]), fill=255)
R(635, 30, 641, 90); R(620, 12, 656, 17); R(636, 0, 640, 30)  # veleta y cruz
for x in (482, 512, 767, 797):
    d.polygon(f([(x - 9, 222), (x, 175), (x + 9, 222)]), fill=255)
R(612, 140, 668, 200, 0); R(620, 148, 660, 194)                  # escudo
# fachada: balcón central y soportales
R(555, 375, 730, 490, 0); R(560, 455, 725, 462)
for x0 in (80, 250, 860, 1030):
    d.rectangle(f([(x0, 600), (x0 + 120, 720)]), fill=0); d.ellipse(f([(x0, 545), (x0 + 120, 655)]), fill=0)
R(565, 545, 720, 720, 0)
for x0 in (60, 200, 340, 900, 1040, 1180):
    R(x0, 395, x0 + 55, 470, 0)
out = Image.new("RGBA", im.size, (13, 27, 63, 0)); out.putalpha(im)
out = out.resize((W, H), Image.LANCZOS); out = out.crop(out.getbbox())
out.save("sil/ayuntamiento-majadahonda.png")
bg = Image.new("RGBA", out.size, "white"); bg.alpha_composite(out); bg.convert("RGB").save("sil/prev_ayto.jpg")
