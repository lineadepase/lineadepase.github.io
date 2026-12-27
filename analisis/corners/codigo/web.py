"""Escribe proyectos/corners/index.html con las cifras de datos/salida/.

La cabecera, los botones de compartir y el pie se toman de la página de fútbol
femenino, para que la navegación sea la misma en todo el sitio.
"""
from __future__ import annotations

import csv
import json
import re
import sys
from html import escape
from pathlib import Path
from urllib.parse import quote

ANALISIS = Path(__file__).resolve().parents[1]
RAIZ = ANALISIS.parents[1]
SALIDA = ANALISIS / "datos" / "salida"
PLANTILLA = RAIZ / "proyectos" / "futbol-femenino" / "index.html"
DESTINO = RAIZ / "proyectos" / "corners" / "index.html"
sys.path.insert(0, str(RAIZ / "herramientas"))
from calidad_web import imagenes  # noqa: E402

TITULO = "¿Cuántos córners hacen falta para marcar un gol?"
FECHA = "2026-12-27"
LETRAS = "cero uno dos tres cuatro cinco seis siete ocho nueve diez".split()
REPO = "https://github.com/lineadepase/lineadepase.github.io/tree/main/analisis/corners"


def leer(nombre: str) -> list[dict]:
    with (SALIDA / f"{nombre}.csv").open(encoding="utf-8-sig", newline="") as f:
        return list(csv.DictReader(f))


def n(valor, decimales: int = 0) -> str:
    """Número en español: punto de miles y coma decimal."""
    return f"{float(valor):,.{decimales}f}".translate(str.maketrans(",.", ".,"))


def uno_de(corners, goles) -> str:
    return n(int(corners) / int(goles))


def tabla(titulo: str, cabeceras: list[str], filas: list[list[str]]) -> str:
    clase = ' class="num"'
    th = "".join(f'<th scope="col"{clase if i else ""}>{c}</th>' for i, c in enumerate(cabeceras))
    tr = "".join("<tr>" + "".join(f'<th scope="row">{c}</th>' if not i else f'<td class="num">{c}</td>'
                                  for i, c in enumerate(f)) + "</tr>" for f in filas)
    return (f'<div class="tabla-editorial" role="region" aria-label="{titulo}, tabla desplazable" tabindex="0">'
            f"<table><caption>{titulo}</caption><thead><tr>{th}</tr></thead><tbody>{tr}</tbody></table></div>")


ESTILO = """<style>
.barras{display:grid;gap:1.1rem;margin:1.2rem 0 .4rem}
.barra-nombre{display:flex;flex-wrap:wrap;gap:0 .6rem;align-items:baseline;margin:0 0 .3rem}
.barra-nombre span{color:var(--tinta-suave);font-size:.9rem}
.barra-fila{display:flex;align-items:center;gap:.6rem}
.barra-pista{flex:1;min-width:0}
.barra-valor{height:1.9rem;border-radius:0 4px 4px 0;background:#8fa598}
.barra-valor.principal{background:var(--senal)}
.barra-fila b{min-width:4.2rem;font-size:1.15rem}
.reparto{display:flex;gap:2px;height:2.6rem}
.reparto span{display:flex;align-items:center;padding-left:.5rem;font-weight:700;white-space:nowrap;overflow:hidden}
.r-gana{background:#ff6a2b;color:#0f2418}.r-empata{background:#d3dcd5;color:#0f2418}.r-pierde{background:#1f6b3e;color:#fff}
.leyenda-reparto{display:flex;flex-wrap:wrap;gap:.4rem 1.2rem;list-style:none;padding:0;margin:.8rem 0 0;font-weight:600}
.leyenda-reparto i{display:inline-block;width:.9rem;height:.9rem;margin-right:.4rem;vertical-align:-.1rem}
.figura h3{margin:0}
</style>
"""


def cuerpo() -> tuple[str, str]:
    r = json.loads((SALIDA / "resumen.json").read_text(encoding="utf-8"))
    d = {f["destino"]: f for f in leer("destino")}
    area, corto = d["al área"], d["en corto"]
    tramos, ligas, equipos = leer("resultado"), leer("ligas"), leer("equipos")
    total, tramos = tramos[0], tramos[1:]
    ligas.sort(key=lambda f: -float(f["pct_gol"]))
    por90, foto = r["corners_por_90"], json.loads((ANALISIS / "recursos" / "foto.json").read_text(encoding="utf-8"))
    pct = 100 * r["goles_corner"] / r["corners"]
    partidos_gol = r["corners_por_gol"] / r["corners_equipo_partido"]
    resto = r["corners"] - int(area["corners"]) - int(corto["corners"])

    maximo = float(area["pct_gol_20s"]) * 1.02
    barras = "".join(
        f'<div><p class="barra-nombre"><strong>{nombre}</strong><span>{n(f["corners"])} córners · {n(f["goles"])} goles · 1 de cada {uno_de(f["corners"], f["goles"])}</span></p>'
        f'<div class="barra-fila"><div class="barra-pista"><div class="barra-valor{clase}" style="width:{float(f["pct_gol_20s"]) / maximo * 100:.1f}%"></div></div><b>{n(f["pct_gol_20s"], 1)} %</b></div></div>'
        for nombre, f, clase in (("Al área", area, " principal"), ("En corto", corto, "")))
    reparto = "".join(
        f'<div><p class="barra-nombre"><strong>{f["diferencia"]}</strong><span>{n(f["partidos"])} partidos</span></p><div class="reparto">'
        + "".join(f'<span class="r-{k}" style="width:{f[k]}%">{n(f[k])} %</span>' for k in ("gana", "empata", "pierde"))
        + "</div></div>" for f in tramos)

    descripcion = (f"Análisis de {n(r['corners'])} córners de las cinco grandes ligas en 2017/18: cuántos acaban en gol, "
                   "qué cambia al sacar en corto y qué dice del resultado.")
    html = f"""<main class="envoltorio" id="contenido" tabindex="-1"><p class="migas"><a href="../">Proyectos</a> / Investigación</p>
  <div class="apertura-con-foto"><section class="cab-proyecto">
    <p class="etiqueta">Investigación · Balón parado</p>
    <h1>{TITULO}</h1>
    <p class="entradilla">Unos treinta. En las cinco grandes ligas de 2017/18, un equipo necesitaba alrededor de {LETRAS[round(partidos_gol)]} partidos para juntar los córners que valen un gol.</p>
    <dl class="ficha-tecnica">
      <div><dt>Pregunta</dt><dd>¿Cuánto vale un córner y qué dice del partido sacar más que el rival?</dd></div>
      <div><dt>Datos</dt><dd>{n(r["corners"])} córners en {n(r["partidos"])} partidos · Wyscout, publicados por Pappalardo y Massucco</dd></div>
      <div><dt>Herramientas</dt><dd>Python (pandas, NumPy) · <a href="{REPO}" rel="noopener" target="_blank">código y resultados</a></dd></div>
      <div><dt>Ligas</dt><dd>LaLiga, Premier League, Serie A, Bundesliga y Ligue 1, temporada 2017/18</dd></div>
    </dl>
  </section><figure class="figura foto"><img src="../../{foto["archivo"]}" alt="{escape(foto["descripcion"])}" loading="lazy"><figcaption>{foto["pie"]}. Foto: {foto["autor"]} · <a href="{foto["licencia_url"]}">{foto["licencia"]}</a> · <a href="{foto["pagina"]}">Wikimedia Commons</a> ({foto["cambios"]}).</figcaption></figure></div>

  <nav class="accesos-seccion" aria-label="Explorar el análisis de los córners"><a href="#hallazgos">Conclusiones</a><a href="#destino">Al área o en corto</a><a href="#resultado">Córners y resultado</a><a href="#metodo">Método</a><a href="#fuentes">Fuentes y descargas</a></nav>
  <section class="seccion" id="hallazgos">
    <p class="etiqueta">Lo que dicen los datos</p>
    <h2>Mucho ruido y un gol de vez en cuando</h2>
    <ul class="hallazgos">
      <li><span class="cifra">1 de {n(r["corners_por_gol"])}</span><span>córners acaba en gol del equipo que saca en los {r["ventana_segundos"]} segundos siguientes: {n(r["goles_corner"])} goles en {n(r["corners"])} saques, un {n(pct, 1)} %.</span></li>
      <li><span class="cifra">{n(r["pct_goles_totales"], 1)} %</span><span>de los goles de esa temporada llegó así. Cada córner vale poco, pero se sacan unos diez por partido entre los dos equipos.</span></li>
      <li><span class="cifra">{n(total["gana"], 1)} %</span><span>de las veces ganó el equipo que había sacado más córners. Perdió el {n(total["pierde"], 1)} % y empató el {n(total["empata"], 1)} %.</span></li>
    </ul>
    <p class="lectura">El córner tampoco sale gratis: en {n(r["goles_contra_30s"])} ocasiones el gol lo marcó el rival antes de medio minuto.</p>
  </section>

  <section class="seccion" id="destino">
    <p class="etiqueta">La primera decisión</p>
    <h2>Al área o en corto</h2>
    <p class="lectura">El {n(area["pct_corners"])} % de los córners fue directo al área y el {n(corto["pct_corners"])} % se jugó en corto, a menos de 25 metros de la esquina. Los primeros acabaron en gol casi el doble de veces.</p>
    <figure class="figura"><h3>Córners que acaban en gol en 20 segundos</h3><div class="barras">{barras}</div>
      <figcaption>Intervalos del 95 %: al área, de {n(area["ic95_bajo"], 1)} a {n(area["ic95_alto"], 1)} %; en corto, de {n(corto["ic95_bajo"], 1)} a {n(corto["ic95_alto"], 1)} %. Quedan fuera {n(resto)} córners a otras zonas o sin un destino claro en los datos. Elaboración propia con datos de Wyscout.</figcaption></figure>
    <div class="lectura"><p>El saque en corto necesita más tiempo, así que la comparación se repitió con un minuto entero. La distancia se mantiene: {n(area["pct_gol_60s"], 1)} % al área y {n(corto["pct_gol_60s"], 1)} % en corto.</p>
    <p>Eso no significa que haya que colgar todos los balones. Los equipos no eligen al azar: el saque en corto puede servir para guardar la pelota con ventaja o para salir de un área bien defendida, y ninguna de esas razones aparece en los datos.</p></div>
  </section>

  <section class="seccion" id="resultado">
    <p class="etiqueta">El dato del marcador</p>
    <h2>Sacar más córners no asegura ganar</h2>
    <p class="lectura">Tampoco cuando la diferencia es grande. Con ocho córners más que el rival, o incluso más, el equipo ganó {n(tramos[-1]["gana"])} de cada 100 partidos.</p>
    <figure class="figura"><h3>Resultado del equipo que saca más córners</h3><ul class="leyenda-reparto"><li><i class="r-gana"></i>Gana</li><li><i class="r-empata"></i>Empata</li><li><i class="r-pierde"></i>Pierde</li></ul><div class="barras">{reparto}</div>
      <figcaption>Según la diferencia de córners con el rival. No se cuentan los {n(r["partidos_mismos_corners"])} partidos en los que ambos sacaron los mismos. Los porcentajes pueden no sumar 100 por el redondeo. Elaboración propia con datos de Wyscout.</figcaption></figure>
    <div class="lectura"><p>Una parte de la explicación está en el propio marcador. El equipo que va perdiendo saca {n(por90["perdiendo"], 1)} córners por cada 90 minutos; el que va ganando, {n(por90["ganando"], 1)}. Con empate son {n(por90["empatando"], 1)}. Muchos córners pueden ser señal de dominio, pero también de prisa por remontar.</p></div>
  </section>

  <section class="seccion" id="ligas">
    <p class="etiqueta">Por competición y equipo</p>
    <h2>Pocas diferencias entre ligas</h2>
    <p class="lectura">Entre la primera y la última hay menos de un gol por cada cien córners.</p>
    {tabla("Goles de córner por liga, 2017/18", ["Liga", "Un gol cada", "Acaban en gol", "Goles", "Córners"],
           [[f["liga"], uno_de(f["corners"], f["goles"]) + " córners", n(f["pct_gol"], 1) + " %", n(f["goles"]), n(f["corners"])] for f in ligas])}
    <p class="lectura">Por equipos, el {equipos[0]["equipo"]} fue el que más marcó: {equipos[0]["goles"]} goles en {equipos[0]["corners"]} córners. Son números pequeños para sacar conclusiones, porque {sum(int(f["goles"]) <= 6 for f in equipos)} de los {len(equipos)} equipos marcaron seis o menos en toda la temporada. La tabla completa está en las descargas.</p>
  </section>

  <section class="seccion lectura" id="metodo">
    <p class="etiqueta">Cómo se ha hecho</p>
    <h2>Qué cuenta como gol de córner</h2>
    <p>Un gol cuenta si lo marca el equipo que saca, incluidos los que el rival se mete en propia puerta, y llega en los {r["ventana_segundos"]} segundos posteriores al saque, dentro de la misma parte. Si hubo varios córners seguidos, el gol se asigna solo al último.</p>
    <p>La cifra depende poco del límite elegido: con 15 segundos es un {n(r["pct_gol_por_ventana"]["15"], 1)} % y con 30, un {n(r["pct_gol_por_ventana"]["30"], 1)} %. Los intervalos se calculan remuestreando partidos completos.</p>
    <p>Como comprobación, los goles localizados en los eventos se compararon con los marcadores oficiales: {n(r["goles_en_eventos"])} de {n(r["goles_totales"])}.</p>
    <p class="aviso">Límites: es una sola temporada y de hace años, por lo que no describe necesariamente el balón parado actual. Los datos no recogen la calidad de los rematadores, las marcas ni la intención de cada saque, y los minutos ganando o perdiendo son aproximados.</p>
    <div class="enlaces"><a class="boton" href="../../pizarron-de-una-jugada/">Un gol de córner, paso a paso</a></div>
  </section>
  <section class="seccion lectura" id="fuentes" aria-labelledby="t-fuentes">
    <p class="etiqueta">Datos abiertos</p><h2 id="t-fuentes">Fuentes y materiales</h2>
    <ul class="fuentes"><li>Pappalardo, L. y Massucco, E. (2019). <a href="https://doi.org/10.6084/m9.figshare.c.4415000.v5">Soccer match event dataset</a>. Figshare. Datos recogidos por Wyscout, licencia <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.</li><li>Pappalardo, L. et al. (2019). <a href="https://doi.org/10.1038/s41597-019-0247-7">A public data set of spatio-temporal match events in soccer competitions</a>. <em>Scientific Data</em>, 6, 236.</li></ul>
    <p>El repositorio contiene el código y los resultados agregados. Los eventos originales se descargan desde Figshare.</p>
    <div class="enlaces"><a class="boton lleno" href="../../analisis/corners/datos/salida/equipos.csv" download>Datos por equipo (CSV)</a><a class="boton" href="../../analisis/corners/datos/salida/destino.csv" download>Al área y en corto (CSV)</a><a class="boton" href="../../analisis/corners/datos/salida/resultado.csv" download>Córners y resultado (CSV)</a><a class="boton" href="{REPO}" target="_blank" rel="noopener">Código y metodología</a></div>
  </section>
"""
    # Espacio fijo ante el porcentaje para que no quede suelto al saltar de línea.
    return html.replace(" %", "\u00a0%"), descripcion


def escribir(contenido: str, descripcion: str, titulo: str = TITULO, destino: Path = DESTINO, fecha: str = FECHA) -> None:
    """Monta la página con la cabecera y el pie del sitio. También la usa analisis/ventajas."""
    base = PLANTILLA.read_text(encoding="utf-8")
    viejo = re.search(r'data-share-title="([^"]+)"', base)[1]
    vieja_desc = re.search(r'<meta name="description" content="([^"]+)"', base)[1]
    antes, resto = base.split('<main class="envoltorio"', 1)
    cola = "<!-- exploracion -->" + resto.split("<!-- exploracion -->", 1)[1]
    cabeza, menu = antes.split("</head>", 1)
    for a, b in ((vieja_desc, descripcion), (viejo, titulo), (quote(viejo), quote(titulo)), ("futbol-femenino", destino.parent.name)):
        cabeza, cola = cabeza.replace(a, b), cola.replace(a, b)
    cabeza = re.sub(r'<meta name="grafico-contexto" content="[^"]*">',
                    '<meta name="grafico-contexto" content="Fuente: Wyscout, datos publicados por Pappalardo y Massucco (CC BY 4.0), temporada 2017/18. Elaboración propia.">', cabeza)
    cabeza = re.sub(r'<meta property="og:type" content="[^"]*">', '<meta property="og:type" content="article">', cabeza)
    cabeza = re.sub(r'("datePublished": ")[^"]*', r"\g<1>" + fecha, cabeza)
    cabeza = re.sub(r'("dateModified": ")[^"]*', r"\g<1>" + fecha, cabeza)
    cabeza += '<link rel="stylesheet" href="../../assets/investigacion.css?v=20261021fotos">\n' + ESTILO
    cola = re.sub(r"<p>Fuentes: .*?</p>", "<p>Fuente: Wyscout, datos publicados por Pappalardo y Massucco (2019), CC BY 4.0.</p>", cola, count=1)
    destino.parent.mkdir(exist_ok=True)
    pagina = imagenes(cabeza + "</head>" + menu + contenido + cola, destino)
    destino.write_text(pagina, encoding="utf-8")


if __name__ == "__main__":
    escribir(*cuerpo())
    print(DESTINO.relative_to(RAIZ))
