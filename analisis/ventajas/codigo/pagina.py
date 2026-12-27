"""Escribe proyectos/dos-cero/index.html con las cifras de datos/salida/.

El formato de las tablas y el montaje de la página son los del análisis de los córners.
"""
from __future__ import annotations

import csv
import json
import re
import sys
from html import escape
from pathlib import Path

ANALISIS = Path(__file__).resolve().parents[1]
RAIZ = ANALISIS.parents[1]
SALIDA = ANALISIS / "datos" / "salida"
sys.path.insert(0, str(RAIZ / "analisis" / "corners" / "codigo"))
from web import LETRAS, escribir, n, tabla  # noqa: E402

TITULO = "¿Es el 2-0 el resultado más peligroso?"
FECHA = "2026-12-27"
DESTINO = RAIZ / "proyectos" / "dos-cero" / "index.html"
REPO = "https://github.com/lineadepase/lineadepase.github.io/tree/main/analisis/ventajas"
NOMBRES = {"Mainz 05": "Maguncia", "Nice": "Niza", "Olympique Marseille": "Marsella", "Monaco": "Mónaco", "Köln": "Colonia",
           "Freiburg": "Friburgo", "Hannover 96": "Hannover", "Bayern München": "Bayern", "Olympique Lyonnais": "Lyon",
           "Deportivo Alavés": "Alavés", "Manchester City": "M. City", "Manchester United": "M. United"}


def leer(nombre: str) -> list[dict]:
    with (SALIDA / f"{nombre}.csv").open(encoding="utf-8-sig", newline="") as f:
        return list(csv.DictReader(f))


def fecha(iso: str) -> str:
    return "/".join(reversed(iso.split("-")))


def cuantos(numero, singular: str) -> str:
    return f"{numero} {singular}" + ("" if int(numero) == 1 else "s")


def sin_partir(html: str) -> str:
    """Evita que un marcador como 2-0 quede partido entre dos líneas. No toca los atributos."""
    return re.sub(r"(?<![\d-])(\d[-–]\d)(?![\d-])(?=[^<>]*<)", r'<span style="white-space:nowrap">\1</span>', html)


def cuerpo() -> tuple[str, str]:
    r = json.loads((SALIDA / "resumen.json").read_text(encoding="utf-8"))
    m = {f["marcador"]: f for f in leer("marcadores")}
    foto = json.loads((ANALISIS / "recursos" / "foto.json").read_text(encoding="utf-8"))
    minutos, ligas, remontadas = leer("minutos"), leer("ligas"), leer("remontadas")
    ligas.sort(key=lambda f: -float(f["pct_gana"]))
    dos, sig, tras, mitad = m["2-0"], r["siguiente_gol_tras_2_0"], r["tras_2_1_del_rival"], r["descanso_2_0"]
    sin_ganar = {k: int(f["empata"]) + int(f["pierde"]) for k, f in m.items()}

    maximo = 100 * sin_ganar["1-0"] / int(m["1-0"]["equipos"]) * 1.02
    barras = "".join(
        f'<div><p class="barra-nombre"><strong>{k}</strong><span>{n(f["equipos"])} equipos · {cuantos(f["empata"], "empate")} · {cuantos(f["pierde"], "derrota")}</span></p>'
        f'<div class="barra-fila"><div class="barra-pista"><div class="barra-valor{" principal" if k == "2-0" else ""}" style="width:{100 * sin_ganar[k] / int(f["equipos"]) / maximo * 100:.1f}%"></div></div><b>{n(100 * sin_ganar[k] / int(f["equipos"]), 1)} %</b></div></div>'
        for k, f in m.items())
    tramo = {}
    for f in minutos:
        tramo.setdefault(f["tramo"], {})[f["marcador"]] = f
    primero = tramo["Antes del 30"]

    descripcion = (f"Análisis de {dos['equipos']} partidos con un 2-0 en las cinco grandes ligas de 2017/18: cuántos se escaparon, "
                   "qué pasa si llega el 2-1 y qué ventaja es más frágil.")
    html = f"""<main class="envoltorio" id="contenido" tabindex="-1"><p class="migas"><a href="../">Proyectos</a> / Investigación</p>
  <div class="apertura-con-foto"><section class="cab-proyecto">
    <p class="etiqueta">Investigación · El marcador</p>
    <h1>{TITULO}</h1>
    <p class="entradilla">No. En las cinco grandes ligas de 2017/18, un equipo se puso 2-0 en {dos["equipos"]} partidos. Ganó {dos["gana"]}, empató {dos["empata"]} y perdió {dos["pierde"]}.</p>
    <dl class="ficha-tecnica">
      <div><dt>Pregunta</dt><dd>¿Con qué ventaja se escapan más partidos?</dd></div>
      <div><dt>Datos</dt><dd>{n(r["partidos"])} partidos · Wyscout, publicados por Pappalardo y Massucco</dd></div>
      <div><dt>Herramientas</dt><dd>Python (pandas, NumPy) · <a href="{REPO}" rel="noopener" target="_blank">código y resultados</a></dd></div>
      <div><dt>Ligas</dt><dd>LaLiga, Premier League, Serie A, Bundesliga y Ligue 1, temporada 2017/18</dd></div>
    </dl>
  </section><figure class="figura foto"><img src="../../{foto["archivo"]}" alt="{escape(foto["descripcion"])}" loading="lazy"><figcaption>{foto["pie"]}. Foto: {foto["autor"]} · <a href="{foto["licencia_url"]}">{foto["licencia"]}</a> · <a href="{foto["pagina"]}">Wikimedia Commons</a> ({foto["cambios"]}).</figcaption></figure></div>

  <nav class="accesos-seccion" aria-label="Explorar el análisis del 2-0"><a href="#hallazgos">Conclusiones</a><a href="#ventajas">Comparación</a><a href="#minuto">Según el minuto</a><a href="#remontadas">Las {dos["pierde"]} remontadas</a><a href="#metodo">Método</a><a href="#fuentes">Fuentes y descargas</a></nav>
  <section class="seccion" id="hallazgos">
    <p class="etiqueta">Lo que dicen los datos</p>
    <h2>La frase no aguanta la temporada</h2>
    <ul class="hallazgos">
      <li><span class="cifra">{n(dos["pct_gana"])} %</span><span>de los equipos que se pusieron 2-0 acabaron ganando.</span></li>
      <li><span class="cifra">{n(m["1-0"]["pct_gana"])} %</span><span>ganó después de ponerse 1-0. Con 2-1 fue el {n(m["2-1"]["pct_gana"])} %.</span></li>
      <li><span class="cifra">{mitad["pierde"]}</span><span>equipo de los {mitad["equipos"]} que se fueron al descanso 2-0 acabó perdiendo: el Manchester City ante el United, en abril de 2018.</span></li>
    </ul>
  </section>

  <section class="seccion" id="ventajas">
    <p class="etiqueta">Ventaja a ventaja</p>
    <h2>El 1-0 da mucho más miedo</h2>
    <p class="lectura">Casi uno de cada tres equipos que se adelantaron 1-0 no ganó. Con 2-0 fue uno de cada {n(int(dos["equipos"]) / sin_ganar["2-0"])}, y con 3-0 la victoria solo se escapó {LETRAS[sin_ganar["3-0"]]} veces en {m["3-0"]["equipos"]} partidos.</p>
    <figure class="figura"><h3>Equipos que no ganaron después de ponerse con cada ventaja</h3><div class="barras">{barras}</div>
      <figcaption>Intervalos del 95 % del porcentaje de victorias: {"; ".join(f'{k}, de {n(f["ic95_gana_bajo"], 1)} a {n(f["ic95_gana_alto"], 1)} %' for k, f in m.items())}. Elaboración propia con datos de Wyscout.</figcaption></figure>
    <div class="lectura"><h3>¿Y si el rival marca el 2-1?</h3><p>Ocurrió en {sig["rival"]} de los {dos["equipos"]} partidos. Aun así, el equipo que iba por delante ganó el {n(tras["pct_gana"])} %. Lo más habitual fue lo contrario: en {sig["propio"]} partidos el siguiente gol fue el 3-0 y en {sig["nadie"]} ya no hubo más.</p>
    <p>Muchas veces llega al 2-0 el mejor de los dos equipos. El marcador no explica por sí solo toda la diferencia.</p></div>
  </section>

  <section class="seccion" id="minuto">
    <p class="etiqueta">Cuándo llega el gol</p>
    <h2>También aguanta cuando queda mucho partido</h2>
    <p class="lectura">El 2-0 suele llegar más tarde que el 1-0 y deja menos tiempo para remontar. Por eso conviene comparar goles del mismo tramo. Antes de la media hora, ganó el {n(primero["2-0"]["pct_gana"])} % con 2-0 y el {n(primero["1-0"]["pct_gana"])} % con 1-0.</p>
    {tabla("Equipos que ganan según el minuto en que alcanzan la ventaja", ["Minuto", "Con 1-0", "Con 2-0", "Equipos 1-0", "Equipos 2-0"],
           [[t, n(f["1-0"]["pct_gana"]) + " %", n(f["2-0"]["pct_gana"]) + " %", f["1-0"]["equipos"], f["2-0"]["equipos"]] for t, f in tramo.items()])}
  </section>

  <section class="seccion" id="remontadas">
    <p class="etiqueta">Las que se recuerdan</p>
    <h2>Los {dos["pierde"]} partidos que se dieron la vuelta</h2>
    <p class="lectura">Son pocos, pero cuesta olvidarlos, y quizá por eso la frase se repite tanto.</p>
    {tabla("Partidos perdidos después de ir ganando 2-0, 2017/18", ["Partido", "Iba 2-0", "Minuto", "Fecha"],
           [[f'{NOMBRES.get(f["local"], f["local"])} {f["marcador"].replace("-", "–")} {NOMBRES.get(f["visitante"], f["visitante"])}',
             NOMBRES.get(f["iba_ganando_2_0"], f["iba_ganando_2_0"]), f["minuto_del_2_0"], fecha(f["fecha"])] for f in remontadas])}
    <h3>Por liga</h3>
    <p class="lectura">Hay pocas diferencias, y con tan pocos casos no sirven para ordenar las ligas.</p>
    {tabla("Qué pasó después del 2-0 en cada liga", ["Liga", "Ganó", "Partidos", "Empates", "Derrotas"],
           [[f["liga"], n(f["pct_gana"], 1) + " %", f["equipos"], f["empata"], f["pierde"]] for f in ligas])}
  </section>

  <section class="seccion lectura" id="metodo">
    <p class="etiqueta">Cómo se ha hecho</p>
    <h2>Qué cuenta como ventaja</h2>
    <p>Se mira la primera vez que un equipo alcanza cada marcador, juegue en casa o fuera, y se compara con el resultado final. El primer número es siempre el del equipo que va ganando. Un mismo partido puede contar en el 1-0, en el 2-0 y en el 2-1.</p>
    <p>Los goles salen de los eventos y se comprueban con el marcador oficial. De los {n(r["partidos"])} partidos queda fuera uno, el Chelsea–Manchester City de septiembre de 2017, porque su único gol no aparece en los datos.</p>
    <p class="aviso">Límites: es una sola temporada y de hace años. No se tiene en cuenta la calidad de los equipos, las expulsiones ni si la ventaja se consigue en casa.</p>
    <div class="enlaces"><a class="boton" href="../corners/">Con los mismos datos: córners y goles</a></div>
  </section>
  <section class="seccion lectura" id="fuentes" aria-labelledby="t-fuentes">
    <p class="etiqueta">Datos abiertos</p><h2 id="t-fuentes">Fuentes y materiales</h2>
    <ul class="fuentes"><li>Pappalardo, L. y Massucco, E. (2019). <a href="https://doi.org/10.6084/m9.figshare.c.4415000.v5">Soccer match event dataset</a>. Figshare. Datos recogidos por Wyscout, licencia <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.</li><li>Pappalardo, L. et al. (2019). <a href="https://doi.org/10.1038/s41597-019-0247-7">A public data set of spatio-temporal match events in soccer competitions</a>. <em>Scientific Data</em>, 6, 236.</li></ul>
    <p>El repositorio contiene el código y los resultados agregados. Los eventos originales se descargan desde Figshare.</p>
    <div class="enlaces"><a class="boton lleno" href="../../analisis/ventajas/datos/salida/marcadores.csv" download>Resultado por ventaja (CSV)</a><a class="boton" href="../../analisis/ventajas/datos/salida/minutos.csv" download>Según el minuto (CSV)</a><a class="boton" href="../../analisis/ventajas/datos/salida/remontadas.csv" download>Las remontadas (CSV)</a><a class="boton" href="{REPO}" target="_blank" rel="noopener">Código y metodología</a></div>
  </section>
"""
    # Espacio fijo ante el porcentaje para que no quede suelto al saltar de línea.
    return sin_partir(html.replace(" %", "\u00a0%")), descripcion


if __name__ == "__main__":
    escribir(*cuerpo(), titulo=TITULO, destino=DESTINO, fecha=FECHA)
    print(DESTINO.relative_to(RAIZ))
