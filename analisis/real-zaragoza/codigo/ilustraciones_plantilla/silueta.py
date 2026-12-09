"""Silueta (PNG con transparencia) de un edificio fotografiado contra el cielo."""
import sys, numpy as np
from PIL import Image, ImageFilter
src, out, x0, y0, x1, y1 = sys.argv[1], sys.argv[2], *map(int, sys.argv[3:7])
modo = sys.argv[7] if len(sys.argv) > 7 else "azul"
im = np.asarray(Image.open(src).convert("RGB")).astype(int)[y0:y1, x0:x1]
r, g, b = im[..., 0], im[..., 1], im[..., 2]
if modo == "azul":
    cielo = (b > r + 35) & (b > 110)
else:  # cielo claro/gris
    cielo = (r + g + b > 3 * int(modo)) & (abs(r - b) < 40)
m = Image.fromarray(((~cielo) * 255).astype("uint8"))
m = m.filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.MinFilter(3))
a = np.asarray(m)
# solo lo conectado con la base (quita ruido suelto en el cielo)
from collections import deque
h, w = a.shape; vis = np.zeros_like(a, bool); q = deque()
for x in range(w):
    if a[h-1, x]: q.append((h-1, x)); vis[h-1, x] = True
while q:
    y, x = q.popleft()
    for dy, dx in ((1,0),(-1,0),(0,1),(0,-1)):
        ny, nx = y+dy, x+dx
        if 0 <= ny < h and 0 <= nx < w and a[ny, nx] and not vis[ny, nx]:
            vis[ny, nx] = True; q.append((ny, nx))
rgba = np.zeros((h, w, 4), "uint8"); rgba[..., :3] = 13, 27, 63; rgba[..., 3] = vis * 255
img = Image.fromarray(rgba); bb = img.getbbox(); img.crop(bb).save(out)
print(out, img.crop(bb).size)
