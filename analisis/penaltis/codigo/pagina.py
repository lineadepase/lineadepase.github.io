"""Escribe proyectos/penaltis/index.html con las cifras de datos/salida/.

El formato de las tablas y el montaje de la página son los del análisis de los córners.
"""
from __future__ import annotations

import csv
import json
import sys
from pathlib import Path

ANALISIS = Path(__file__).resolve().parents[1]
RAIZ = ANALISIS.parents[1]
SALIDA = ANALISIS / "datos" / "salida"
sys.path.insert(0, str(RAIZ / "analisis" / "corners" / "codigo"))
from web import escribir, n, tabla  # noqa: E402

TITULO = "¿Conviene tirar los penaltis arriba?"
FECHA = "2026-12-27"
DESTINO = RAIZ / "proyectos" / "penaltis" / "index.html"
REPO = "https://github.com/lineadepase/lineadepase.github.io/tree/main/analisis/penaltis"
NOMBRES = {"arriba": "Arriba", "media": "A media altura", "abajo": "Abajo"}
LADOS = {"centro": "al centro", "lado": "a un lado"}


def leer(nombre: str) -> list[dict]:
    with (SALIDA / f"{nombre}.csv").open(encoding="utf-8-sig", newline="") as f:
        return [{k: v if k in ("altura", "lado", "liga") else float(v) for k, v in fila.items()} for fila in csv.DictReader(f)]


def cuantos(numero: float, singular: str) -> str:
    return f"{n(numero)} {singular}" + ("" if numero == 1 else "s")


def barra(f: dict) -> str:
    """Reparto de una altura. Los tramos estrechos van sin cifra, que ya está en la línea de arriba."""
    fallos = f["palo"] + f["fuera"]
    tramos = "".join(
        f'<span class="{clase}" style="width:{100 * v / f["penaltis"]:.1f}%{"" if v / f["penaltis"] > .08 else ";padding:0"}">'
        + (f'{n(100 * v / f["penaltis"])} %' if v / f["penaltis"] > .08 else "") + "</span>"
        for clase, v in (("r-pierde", f["goles"]), ("r-empata", f["parados"]), ("r-gana", fallos)))
    return (f'<div><p class="barra-nombre"><strong>{NOMBRES[f["altura"]]}</strong><span>{n(f["penaltis"])} penaltis · {n(f["goles"])} goles · '
            f'{cuantos(f["parados"], "parado")} · {n(fallos)} fuera o al palo</span></p><div class="reparto">{tramos}</div></div>')


def cuerpo() -> tuple[str, str]:
    r = json.loads((SALIDA / "resumen.json").read_text(encoding="utf-8"))
    alturas, zonas, ligas = {f["altura"]: f for f in leer("alturas")}, leer("zonas"), leer("ligas")
    alto, medio, bajo = alturas["arriba"], alturas["media"], alturas["abajo"]
    escuadra = next(f for f in zonas if (f["altura"], f["lado"]) == ("arriba", "lado"))
    esquina = next(f for f in zonas if (f["altura"], f["lado"]) == ("abajo", "lado"))
    zonas.sort(key=lambda f: -f["pct_gol"])
    ligas.sort(key=lambda f: -f["pct_gol"])
    a_puerta = alto["goles"] + alto["parados"]
    columnas = ["Gol", "Penaltis", "Goles", "Parados", "Al palo", "Fuera"]
    fila = lambda f: [n(f["pct_gol"], 1) + " %"] + [n(f[k]) for k in ("penaltis", "goles", "parados", "palo", "fuera")]  # noqa: E731

    descripcion = (f"Análisis de {r['penaltis']} penaltis de las cinco grandes ligas en 2017/18: adónde fueron, "
                   "cuántos pararon los porteros y por qué por abajo se marcó más.")
    html = f"""<main class="envoltorio" id="contenido" tabindex="-1"><p class="migas"><a href="../">Proyectos</a> / Investigación</p>
  <div class="apertura-con-foto"><section class="cab-proyecto">
    <p class="etiqueta">Investigación · Los penaltis</p>
    <h1>{TITULO}</h1>
    <p class="entradilla">Arriba casi no los paran, pero se fallan más. En las cinco grandes ligas de 2017/18, por arriba acabó en gol el {n(alto["pct_gol"])} % y por abajo, el {n(bajo["pct_gol"])} %.</p>
    <dl class="ficha-tecnica">
      <div><dt>Pregunta</dt><dd>¿A qué altura entran más penaltis?</dd></div>
      <div><dt>Datos</dt><dd>{r["penaltis"]} penaltis · Wyscout, publicados por Pappalardo y Massucco</dd></div>
      <div><dt>Herramientas</dt><dd>Python (pandas, NumPy) · <a href="{REPO}" rel="noopener" target="_blank">código y resultados</a></dd></div>
      <div><dt>Ligas</dt><dd>LaLiga, Premier League, Serie A, Bundesliga y Ligue 1, temporada 2017/18</dd></div>
    </dl>
  </section><figure class="figura foto"><img src="porteria.png" alt="Ilustración de una portería vista de frente, con un balón que sale del punto de penalti hacia la escuadra derecha" loading="lazy"><figcaption>Arriba y a un lado: {n(escuadra["penaltis"])} penaltis, {n(escuadra["goles"])} goles y ninguna parada. Ilustración: Línea de pase.</figcaption></figure></div>

  <nav class="accesos-seccion" aria-label="Explorar el análisis de los penaltis"><a href="#hallazgos">Conclusiones</a><a href="#altura">Según la altura</a><a href="#zonas">Zona a zona</a><a href="#ligas">Por liga</a><a href="#metodo">Método</a><a href="#fuentes">Fuentes y descargas</a></nav>
  <section class="seccion" id="hallazgos">
    <p class="etiqueta">Lo que dicen los datos</p>
    <h2>El portero no llega, pero la portería se acaba</h2>
    <ul class="hallazgos">
      <li><span class="cifra">{n(alto["parados"])} de {n(alto["penaltis"])}</span><span>penaltis altos lo paró el portero: Alisson, con la Roma, a Federico Viviani, del SPAL. Viviani marcó en el rechace.</span></li>
      <li><span class="cifra">{n(100 * (alto["palo"] + alto["fuera"]) / alto["penaltis"])} %</span><span>de los que fueron arriba acabaron fuera o en el palo. Por abajo, solo el {n(100 * (bajo["palo"] + bajo["fuera"]) / bajo["penaltis"])} %.</span></li>
      <li><span class="cifra">{n(esquina["pct_gol"])} %</span><span>de los tirados abajo y a un lado fueron gol. Es la zona que mejor funcionó y a la que fueron más balones.</span></li>
    </ul>
  </section>

  <section class="seccion" id="altura">
    <p class="etiqueta">La decisión del lanzador</p>
    <h2>Arriba, medio o abajo</h2>
    <p class="lectura">De los {n(a_puerta)} penaltis altos que fueron a puerta entraron {n(alto["goles"])}. El problema son los otros {n(alto["palo"] + alto["fuera"])}. A media altura casi todos van entre los palos, pero el portero paró {n(medio["parados"])} de {n(medio["penaltis"])}.</p>
    <figure class="figura"><h3>Cómo acaban los penaltis según la altura</h3><ul class="leyenda-reparto"><li><i class="r-pierde"></i>Gol</li><li><i class="r-empata"></i>Lo para el portero</li><li><i class="r-gana"></i>Fuera o al palo</li></ul><div class="barras">{"".join(barra(f) for f in alturas.values())}</div>
      <figcaption>Intervalos del 95 % del porcentaje de goles: {"; ".join(f'{NOMBRES[k].lower()}, de {n(f["ic95_bajo"], 1)} a {n(f["ic95_alto"], 1)} %' for k, f in alturas.items())}. Elaboración propia con datos de Wyscout.</figcaption></figure>
    <div class="lectura"><p>La ventaja de tirar abajo es de {n(r["abajo_menos_arriba"])} puntos, pero hay que tomarla con cuidado. Con solo {n(alto["penaltis"])} penaltis altos, todavía puede deberse al azar.</p></div>
  </section>

  <section class="seccion" id="zonas">
    <p class="etiqueta">Seis destinos</p>
    <h2>Abajo y a un lado, lo que más entra</h2>
    <p class="lectura">Casi la mitad de los penaltis fue a esa zona. En las demás hay entre {n(min(f["penaltis"] for f in zonas))} y {n(sorted(f["penaltis"] for f in zonas)[-2])} lanzamientos, así que el orden entre ellas dice poco.</p>
    {tabla("Penaltis según la zona a la que fueron", ["Zona"] + columnas, [[f'{NOMBRES[f["altura"]]}, {LADOS[f["lado"]]}'] + fila(f) for f in zonas])}
  </section>

  <section class="seccion" id="ligas">
    <p class="etiqueta">Por competición</p>
    <h2>Pocas diferencias entre ligas</h2>
    <p class="lectura">Entre todas se marcó el {n(r["pct_gol"], 1)} % de los penaltis. Las diferencias son pequeñas para el número de lanzamientos que hay en cada una.</p>
    {tabla("Penaltis por liga, 2017/18", ["Liga"] + columnas, [[f["liga"]] + fila(f) for f in ligas])}
  </section>

  <section class="seccion lectura" id="metodo">
    <p class="etiqueta">Cómo se ha hecho</p>
    <h2>Qué cuenta como gol</h2>
    <p>Solo el lanzamiento directo. Si el portero para y el lanzador marca en el rechace, el penalti figura como parado. No hay tandas, porque son partidos de liga.</p>
    <p>La altura y el lado salen de la zona que Wyscout asigna a cada lanzamiento. Un balón que se marcha por un costado cuenta siempre como tirado a un lado.</p>
    <p>Como comprobación, en la Premier League salen los mismos penaltis y goles que en el registro oficial de la competición. En LaLiga coincide el número de penaltis, pero otro recuento publicado suma un gol más; la diferencia no se ha podido aclarar.</p>
    <p class="aviso">Límites: es una sola temporada y de hace años. Los datos dicen adónde fue el balón, no adónde quería tirar el jugador, y no recogen hacia dónde se lanzó el portero.</p>
    <div class="enlaces"><a class="boton" href="../dos-cero/">Con los mismos datos: el 2-0</a><a class="boton" href="../corners/">Córners y goles</a></div>
  </section>
  <section class="seccion lectura" id="fuentes" aria-labelledby="t-fuentes">
    <p class="etiqueta">Datos abiertos</p><h2 id="t-fuentes">Fuentes y materiales</h2>
    <ul class="fuentes"><li>Pappalardo, L. y Massucco, E. (2019). <a href="https://doi.org/10.6084/m9.figshare.c.4415000.v5">Soccer match event dataset</a>. Figshare. Datos recogidos por Wyscout, licencia <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.</li><li>Pappalardo, L. et al. (2019). <a href="https://doi.org/10.1038/s41597-019-0247-7">A public data set of spatio-temporal match events in soccer competitions</a>. <em>Scientific Data</em>, 6, 236.</li><li>Premier League (2018). <a href="https://www.premierleague.com/en/news/846226">Record of Premier League penalties</a>.</li><li>López, J. A. (2018). <a href="https://www.cuadernosdefutbol.com/2018/06/los-penaltis-de-la-temporada-2017-18-en-primera-division/">Los penaltis de la temporada 2017-18 en Primera División</a>. <em>Cuadernos de Fútbol</em>, 99.</li></ul>
    <p>El repositorio contiene el código y los resultados agregados. Los eventos originales se descargan desde Figshare.</p>
    <div class="enlaces"><a class="boton lleno" href="../../analisis/penaltis/datos/salida/alturas.csv" download>Según la altura (CSV)</a><a class="boton" href="../../analisis/penaltis/datos/salida/zonas.csv" download>Zona a zona (CSV)</a><a class="boton" href="../../analisis/penaltis/datos/salida/ligas.csv" download>Por liga (CSV)</a><a class="boton" href="{REPO}" target="_blank" rel="noopener">Código y metodología</a></div>
  </section>
"""
    # Espacio fijo ante el porcentaje para que no quede suelto al saltar de línea.
    return html.replace(" %", "\u00a0%"), descripcion


if __name__ == "__main__":
    escribir(*cuerpo(), titulo=TITULO, destino=DESTINO, fecha=FECHA)
    print(DESTINO.relative_to(RAIZ))
