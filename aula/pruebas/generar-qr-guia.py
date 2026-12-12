"""Genera el QR vectorial que acompaña a la guía impresa del Aula."""

from pathlib import Path

from reportlab.graphics import renderSVG
from reportlab.graphics.barcode.qr import QrCodeWidget
from reportlab.graphics.shapes import Drawing


raiz = Path(__file__).resolve().parents[1]
destino = raiz / "qr-guia.svg"
codigo = QrCodeWidget("https://lineadepase.com/aula/")
x1, y1, x2, y2 = codigo.getBounds()
ancho, alto = x2 - x1, y2 - y1
lamina = Drawing(ancho, alto)
lamina.add(codigo)
destino.write_text(renderSVG.drawToString(lamina), encoding="utf-8")
print(f"QR vectorial generado: {destino}")
