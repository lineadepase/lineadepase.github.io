"""Genera la vista social de la evaluación Afriskaut con la paleta del Aula."""

from pathlib import Path
import argparse
from PIL import Image, ImageDraw, ImageFont

CARPETA = Path(__file__).resolve().parents[1]
DESTINO = CARPETA / "share-card-afriskaut.png"
CANDIDATAS = (Path("C:/Windows/Fonts/arial.ttf"), Path("C:/Windows/Fonts/arialbd.ttf"), Path("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"), Path("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"))


def fuente(negrita: bool, tamano: int):
    """Carga una fuente sans disponible en el equipo que genera la tarjeta."""
    candidatas = [ruta for ruta in CANDIDATAS if ("bd" in ruta.name.lower() or "bold" in ruta.name.lower()) == negrita]
    for ruta in candidatas:
        if ruta.is_file():
            return ImageFont.truetype(str(ruta), tamano)
    return ImageFont.load_default(size=tamano)


def generar(verificar: bool = False):
    """Crea una imagen horizontal de 1200 por 630 píxeles."""
    imagen = Image.new("RGB", (1200, 630), "#f4f7f4")
    dibujo = ImageDraw.Draw(imagen)
    dibujo.rounded_rectangle((34, 34, 1166, 596), radius=30, fill="#ffffff", outline="#d6dfd8", width=2)
    dibujo.rounded_rectangle((34, 34, 1166, 202), radius=30, fill="#143d31")
    dibujo.rectangle((34, 150, 1166, 202), fill="#143d31")
    dibujo.text((78, 70), "LÍNEA DE PASE  ·  AULA DE DATOS", font=fuente(True, 23), fill="#cfe7d9")
    dibujo.text((78, 113), "¿Se transfiere el modelo a otra fuente?", font=fuente(True, 34), fill="#ffffff")
    dibujo.text((78, 242), "EVALUACIÓN EXPLORATORIA  ·  85 PARTIDOS", font=fuente(True, 21), fill="#8d3b11")
    dibujo.text((78, 282), "26.815 pases · datos abiertos de Afriskaut", font=fuente(False, 25), fill="#263a31")
    dibujo.text((78, 324), "El modelo no superó las referencias sencillas", font=fuente(False, 22), fill="#43584e")
    tarjetas = ((78, 405, 410, "MODELO", "0,1809", "#fff8f2", "#a74813"), (434, 405, 766, "POR ZONA", "0,1767", "#eef5f0", "#17664f"), (790, 405, 1122, "GLOBAL", "0,1751", "#f1f3f5", "#52657a"))
    for izquierda, arriba, derecha, etiqueta, valor, fondo, color in tarjetas:
        dibujo.rounded_rectangle((izquierda, arriba, derecha, 526), radius=16, fill=fondo, outline="#d6dfd8", width=2)
        dibujo.text((izquierda + 22, arriba + 20), etiqueta, font=fuente(True, 18), fill=color)
        dibujo.text((izquierda + 22, arriba + 55), f"Brier  {valor}", font=fuente(True, 27), fill="#20372d")
    dibujo.text((78, 550), "La prueba es exploratoria y no permite generalizar a otros torneos.", font=fuente(False, 18), fill="#43584e")
    if verificar:
        if not DESTINO.is_file():
            raise SystemExit(f"No existe la tarjeta social: {DESTINO}")
        with Image.open(DESTINO) as existente:
            existente.load()
            if existente.size != imagen.size or existente.mode != "RGB" or existente.getpixel((100, 100)) != (20, 61, 49):
                raise SystemExit("La tarjeta no conserva tamaño, color o cabecera esperados.")
            if len(existente.getcolors(maxcolors=1200 * 630)) < 8:
                raise SystemExit("La tarjeta publicada parece estar vacía.")
        print(f"Tarjeta social verificada: {DESTINO}")
    else:
        imagen.save(DESTINO, format="PNG", optimize=True)
        print(f"Tarjeta social generada: {DESTINO}")


if __name__ == "__main__":
    argumentos = argparse.ArgumentParser(description=__doc__)
    argumentos.add_argument("--verificar", action="store_true", help="comprueba la tarjeta que se publicará")
    generar(verificar=argumentos.parse_args().verificar)
