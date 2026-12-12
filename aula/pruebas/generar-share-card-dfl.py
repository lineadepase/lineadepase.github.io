"""Genera la imagen social del piloto DFL con la paleta del Aula."""

from pathlib import Path

import argparse

from PIL import Image, ImageDraw, ImageFont


CARPETA = Path(__file__).resolve().parents[1]
DESTINO = CARPETA / "share-card-dfl.png"
FUENTES_POSIBLES = (
    Path("C:/Windows/Fonts/arial.ttf"),
    Path("C:/Windows/Fonts/arialbd.ttf"),
    Path("/usr/share/fonts/truetype/msttcorefonts/Arial.ttf"),
    Path("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"),
    Path("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"),
)


def fuente(nombre: str, tamano: int) -> ImageFont.FreeTypeFont:
    """Carga una fuente sans disponible en el entorno de creación."""
    negrita = "bd" in nombre
    candidatas = [
        ruta
        for ruta in FUENTES_POSIBLES
        if ("Bold" in ruta.name or "bd" in ruta.name) == negrita
    ]
    for archivo in candidatas:
        if archivo.is_file():
            return ImageFont.truetype(str(archivo), tamano)
    return ImageFont.load_default(size=tamano)


def main(verificar: bool = False) -> None:
    """Dibuja una tarjeta horizontal legible en tamaño reducido."""
    imagen = Image.new("RGB", (1200, 630), "#f4f7f4")
    dibujo = ImageDraw.Draw(imagen)
    dibujo.rounded_rectangle((34, 34, 1166, 596), radius=30, fill="#ffffff", outline="#d6dfd8", width=2)
    dibujo.rounded_rectangle((34, 34, 1166, 202), radius=30, fill="#143d31")
    # Corrige el borde inferior redondeado de la franja para conservar una banda recta.
    dibujo.rectangle((34, 150, 1166, 202), fill="#143d31")

    dibujo.text((78, 70), "LÍNEA DE PASE  ·  AULA DE DATOS", font=fuente("arialbd.ttf", 23), fill="#cfe7d9")
    dibujo.text((78, 113), "¿Se mantiene la señal en otra fuente?", font=fuente("arialbd.ttf", 37), fill="#ffffff")

    dibujo.text((78, 246), "PILOTO EXPLORATORIO  ·  SIETE PARTIDOS DFL", font=fuente("arialbd.ttf", 22), fill="#8d3b11")
    dibujo.text((78, 291), "5.241 pases · temporada 2022/23", font=fuente("arial.ttf", 27), fill="#263a31")
    dibujo.text((78, 344), "El modelo mejora poco frente a una regla sencilla", font=fuente("arial.ttf", 24), fill="#43584e")

    dibujo.rounded_rectangle((78, 405, 544, 526), radius=18, fill="#eef5f0", outline="#c9d9cf", width=2)
    dibujo.text((108, 426), "MODELO", font=fuente("arialbd.ttf", 20), fill="#17664f")
    dibujo.text((108, 459), "Brier  0,1563", font=fuente("arialbd.ttf", 31), fill="#175642")
    dibujo.rounded_rectangle((568, 405, 1034, 526), radius=18, fill="#fff8f2", outline="#ead6c7", width=2)
    dibujo.text((598, 426), "REFERENCIA POR ZONA", font=fuente("arialbd.ttf", 20), fill="#a74813")
    dibujo.text((598, 459), "Brier  0,1578", font=fuente("arialbd.ttf", 31), fill="#8d3b11")

    dibujo.text((78, 548), "Una muestra pequeña no permite generalizar a una temporada completa.", font=fuente("arial.ttf", 19), fill="#43584e")
    if verificar:
        if not DESTINO.is_file():
            raise SystemExit(f"No existe la tarjeta social: {DESTINO}")
        with Image.open(DESTINO) as existente:
            existente.load()
            if existente.size != imagen.size or existente.mode != "RGB":
                raise SystemExit("La tarjeta publicada debe medir 1200×630 y estar en RGB.")
            if existente.getpixel((100, 100)) != (20, 61, 49):
                raise SystemExit("La tarjeta publicada no contiene la cabecera de la plantilla DFL.")
            if len(existente.getcolors(maxcolors=1200 * 630)) < 8:
                raise SystemExit("La tarjeta publicada parece estar vacía o incompleta.")
        print(f"Tarjeta social verificada: {DESTINO}")
        return

    imagen.save(DESTINO, format="PNG", optimize=True)
    print(f"Tarjeta social generada: {DESTINO}")


if __name__ == "__main__":
    analizador = argparse.ArgumentParser(description=__doc__)
    analizador.add_argument("--verificar", action="store_true", help="compara el archivo publicado con la imagen generada")
    main(verificar=analizador.parse_args().verificar)
