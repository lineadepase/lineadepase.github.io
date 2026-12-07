"""Página web del estudio (proyectos/puntos-ascenso/index.html) y textos para las redes.

Todas las cifras salen de datos/salida y documentacion; nada se escribe a mano.
Uso, después de analisis.py y graficos.py:
    python analisis/puntos-ascenso/codigo/web.py
"""
import json
from pathlib import Path
import shutil
import sys

import pandas as pd

ESTUDIO = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ESTUDIO.parent / "comun"))
sys.path.insert(0, str(Path(__file__).resolve().parent))
from pagina import RAIZ_WEB, escribir_pagina, numero  # noqa: E402
import graficos  # noqa: E402

CARPETA_WEB = RAIZ_WEB / "proyectos" / "puntos-ascenso"
CODIGO_GITHUB = "https://github.com/lineadepase/lineadepase.github.io/tree/main/analisis/puntos-ascenso"
URL = "https://lineadepase.com/proyectos/puntos-ascenso/"
LICENCIA = "https://creativecommons.org/licenses/by-sa/4.0/deed.es"
MESES = "enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre".split()


def utm(red):
    return f"{URL}?utm_source={red}&utm_medium=social&utm_campaign=puntos-ascenso"


def n0(x):
    return numero(x, 0)


def n1(x):
    return numero(x, 1)


def n2(x):
    return numero(x, 2)


def fecha_larga(iso):
    a, m, d = iso.split("-")
    return f"{int(d)} de {MESES[int(m) - 1]} de {a}"


def datos():
    umb, res, lid, z, _ = graficos.cargar()
    asc = pd.read_csv(ESTUDIO / "datos" / "salida" / "ascendidos.csv")
    man = json.loads((ESTUDIO / "documentacion" / "manifiesto_descargas.json").read_text(encoding="utf-8"))
    cal = json.loads((ESTUDIO / "documentacion" / "calidad_datos.json").read_text(encoding="utf-8"))
    return umb, res, lid, z, asc, man, cal, max(m["fecha_consulta"] for m in man)


def tabla_html(umb):
    filas = "".join(
        f'<tr><th scope="row" style="white-space:normal">{r.temporada} · G{r.grupo}</th><td style="white-space:normal">{r.campeon}</td>'
        f'<td>{n0(r.puntos_1)}</td><td>{n0(r.puntos_5)}</td></tr>' for r in umb.itertuples())
    return ('<div class="tabla-editorial" role="region" aria-label="Campeón y quinto de cada grupo" tabindex="0">'
            '<table><caption>Puntos del campeón y del 5.º en cada grupo</caption>'
            '<thead><tr><th scope="col" style="white-space:normal">Grupo</th><th scope="col" style="white-space:normal">Campeón</th>'
            '<th scope="col" style="white-space:normal">1.º</th><th scope="col" style="white-space:normal">5.º</th></tr></thead><tbody>' + filas + "</tbody></table></div>")


def main():
    umb, res, lid, z, asc, man, cal, consulta = datos()
    p1, p5, pl = res["puntos_1"], res["puntos_5"], res["ascendidos_playoff"]
    sim, gan = z["simulacion"], z["ganaria_historicamente"]
    l14 = lid[lid.jornada == z["tras_jornada"]].iloc[0]
    l19, l28 = lid[lid.jornada == 19].iloc[0], lid[lid.jornada == 28].iloc[0]
    sens = res["sensibilidad"]
    um = {u["umbral"]: u for u in z["umbrales"]}
    mediano = um["mediana de los campeones"]
    n = res["grupos"]
    # Frases que comparan: si los datos cambian y dejan de ser ciertas, se detiene.
    assert z["ritmo_proyectado_actual"] > p1["mediana"], "el ritmo actual ya no supera al campeón mediano"
    assert z["puntos_por_partido"] > mediano["puntos_por_partido_restante"], "el ritmo actual ya no supera al que pide el campeón mediano"
    assert l14.lideres_campeones < l28.lideres_campeones, "los líderes tardíos ya no aciertan más que los de la J14"
    assert p5["ordenados"][0] >= 55 and p1["minimo"] > p5["maximo"] > p5["minimo"]
    # Escribe los archivos descargables y las imágenes
    graf = CARPETA_WEB / "graficos"
    graf.mkdir(parents=True, exist_ok=True)
    for nombre in ("01_umbrales_web", "02_escalera_web", "03_lideres_web", "04_ritmo_web"):
        shutil.copy(ESTUDIO / "graficos" / f"{nombre}.png", graf / f"{nombre}.png")
    shutil.copy(ESTUDIO / "graficos" / "compartir.png", graf / "compartir.png")
    salida = ESTUDIO / "datos" / "salida"
    for archivo in ("clasificaciones_finales.csv", "umbrales_por_grupo.csv", "ascendidos.csv"):
        shutil.copy(salida / archivo, CARPETA_WEB / archivo)
    equipos_asc = ", ".join(f"{r.equipo} ({r.temporada}, {n0(r.puntos)})" for r in asc[asc.via == "playoff"].sort_values("puntos").head(2).itertuples())
    pos_pl = {int(k): v for k, v in pl["por_puesto"].items()}
    top5_14 = n0(l14.campeones_que_eran_top5)
    fuera = n0(n - l14.campeones_que_eran_top5)

    cuerpo = f"""  <section class="cab-proyecto">
    <aside class="aviso-historico" aria-label="Periodo del análisis"><strong>DATOS DE 2021/22 A 2025/26</strong><span>Los umbrales usan cinco temporadas ya terminadas. La parte del Real Zaragoza usa la clasificación y la simulación del grupo 2 tras la jornada {z['tras_jornada']} de 2026/27.</span></aside>
    <p class="etiqueta">Investigación · Primera Federación · 2021/22 a 2025/26</p>
    <h1>¿Cuántos puntos cuesta subir desde Primera Federación?</h1>
    <p class="entradilla">En cinco temporadas y {n} grupos de 20 equipos, el campeón sumó entre {n0(p1['minimo'])} y {n0(p1['maximo'])} puntos; el quinto, entre {n0(p5['minimo'])} y {n0(p5['maximo'])}. Este estudio mide cuánto cuesta subir, cuántos de los líderes a mitad de curso acaban primeros y qué pide ese listón al Real Zaragoza de 2026/27.</p>
    <dl class="ficha-tecnica">
      <div><dt>Pregunta</dt><dd>¿Cuántos puntos hacen falta para ascender desde Primera Federación y qué ritmo le pide eso al Real Zaragoza?</dd></div>
      <div><dt>Datos</dt><dd>Clasificaciones finales y posición por jornada de {n} grupos (2021/22 a 2025/26), de Wikipedia (CC BY-SA 4.0), consultada el {fecha_larga(consulta)} · Zaragoza: simulación del grupo 2 tras la J{z['tras_jornada']}</dd></div>
      <div><dt>Herramientas</dt><dd>Python (pandas, NumPy, Matplotlib) · remuestreo · <a href="{CODIGO_GITHUB}">código y datos</a></dd></div>
    </dl>
  </section>

  <nav class="accesos-seccion" aria-label="Secciones del artículo"><a href="#listones">Los listones</a><a href="#escalera">Cuántos grupos habría ganado</a><a href="#lideres">Líderes a mitad de curso</a><a href="#zaragoza">Qué pide al Zaragoza</a><a href="#metodo">Cómo se calcula</a><a href="#limites">Límites</a><a href="#fuentes">Fuentes y código</a></nav>

  <section class="seccion lectura" id="listones">
    <p class="etiqueta">Resultados</p>
    <h2>El campeón sumó entre {n0(p1['minimo'])} y {n0(p1['maximo'])} puntos</h2>
    <p>La mediana de los {n} campeones es de {n0(p1['mediana'])} puntos y su media, de {n1(p1['media'])} (intervalo del 90 % por remuestreo: de {n1(p1['ic90_media'][0])} a {n1(p1['ic90_media'][1])}). El 5.º, el último puesto que juega el playoff de ascenso, sumó entre {n0(p5['minimo'])} y {n0(p5['maximo'])}, con una mediana de {n0(p5['mediana'])}.</p>
    <p>El playoff también sube equipos: de los {n} que ascendieron por esa vía, {n0(pos_pl.get(2, 0))} acabaron segundos, {n0(pos_pl.get(3, 0))} terceros y {n0(pos_pl.get(4, 0))} en cuarta posición. Sumaron entre {n0(pl['minimo'])} y {n0(pl['maximo'])} puntos, con una mediana de {n1(pl['mediana'])}.</p>
  </section>

  <figure class="figura"><img src="graficos/01_umbrales_web.png" width="1600" height="900" alt="Puntos del campeón, del ascendido por playoff y del quinto en cada uno de los {n} grupos de Primera Federación entre 2021/22 y 2025/26: el campeón sumó entre {n0(p1['minimo'])} y {n0(p1['maximo'])} puntos."><figcaption>Puntos del campeón, de los ascendidos por playoff y del 5.º en cada grupo. Fuente: Wikipedia, consultada el {fecha_larga(consulta)}.</figcaption></figure>

  {tabla_html(umb)}

  <section class="seccion lectura" id="escalera">
    <h2>Con {n1(sim['puntos_medios'])} puntos habría ganado {gan['con_los_puntos_medios_simulados']} de {gan['grupos']} grupos</h2>
    <p>La simulación del grupo 2 da al Zaragoza una media de {n1(sim['puntos_medios'])} puntos al final (rango entre el percentil 10 y el 90: de {n0(sim['puntos_p10'])} a {n0(sim['puntos_p90'])}). Con {n1(sim['puntos_medios'])} puntos, el equipo habría sido campeón en {gan['con_los_puntos_medios_simulados']} de los {gan['grupos']} grupos; con {n0(sim['puntos_p10'])}, en {gan['con_p10']}, y con {n0(sim['puntos_p90'])}, en {gan['con_p90']}.</p>
    <p>La escalera de la gráfica es el recuento directo de cuántos campeones tuvieron como mucho esos puntos. No es una probabilidad: con {n} grupos, cada escalón es un campeón.</p>
  </section>

  <figure class="figura"><img loading="lazy" src="graficos/02_escalera_web.png" width="1600" height="900" alt="Número de grupos cuyo campeón y cuyo quinto tuvieron como máximo cada total de puntos, con la media de la simulación del Zaragoza en {n1(sim['puntos_medios'])} puntos."><figcaption>Grupos cuyo campeón o 5.º tuvo como máximo esos puntos. Banda azul: rango 10–90 % de la simulación del Zaragoza.</figcaption></figure>

  <section class="seccion lectura" id="lideres">
    <h2>Tras la jornada {z['tras_jornada']}, {n0(l14.lideres_campeones)} de {n0(l14.grupos_validos)} líderes acabaron campeones</h2>
    <p>Con la posición de cada equipo en cada jornada se puede mirar quién acabó donde estaba. Tras la J{z['tras_jornada']}, {n0(l14.lideres_campeones)} de {n0(l14.grupos_validos)} líderes ganaron su grupo; tras la J19, {n0(l19.lideres_campeones)}; tras la J28, {n0(l28.lideres_campeones)}. De los equipos que estaban entre los cinco primeros tras la J{z['tras_jornada']}, {n0(l14.top5_acaban_top5)} de {n0(l14.top5_total)} acabaron entre los cinco primeros.</p>
    <p>Tras la J{z['tras_jornada']}, {fuera} de los {n} campeones no estaban entre los cinco primeros; el que más atrás estaba ocupaba el puesto {n0(l14.campeones_posicion_maxima)}. Con la clasificación de mitad de curso solo se sabe quién parte mejor: no quién acaba arriba.</p>
  </section>

  <figure class="figura"><img loading="lazy" src="graficos/03_lideres_web.png" width="1600" height="900" alt="Líderes que acabaron campeones y equipos del top 5 que acabaron en el top 5, tras las jornadas {z['tras_jornada']}, 19 y 28."><figcaption>Líderes y equipos del top 5 en tres momentos del curso, frente a su puesto final. Posición por jornada de Wikipedia.</figcaption></figure>

  <section class="seccion lectura" id="zaragoza">
    <p class="etiqueta">El Real Zaragoza</p>
    <h2>Igualar al campeón mediano pide {n2(mediano['puntos_por_partido_restante'])} puntos por partido</h2>
    <p>Tras la jornada {z['tras_jornada']}, el Zaragoza es {z['puesto']}.º con {n0(z['puntos'])} puntos en {n0(z['pj'])} partidos ({n2(z['puntos_por_partido'])} por partido); le quedan {n0(z['partidos_restantes'])}. Para llegar a los {n0(p1['mediana'])} puntos del campeón mediano necesita {n0(mediano['faltan'])} más, es decir, {n2(mediano['puntos_por_partido_restante'])} por partido, el equivalente a {n1(mediano['victorias_equivalentes'])} victorias. Para los {n0(p1['maximo'])} del campeón más alto, {n2(um['campeón más alto']['puntos_por_partido_restante'])} por partido.</p>
    <p>Su ritmo actual, mantenido hasta el final, sería de {n1(z['ritmo_proyectado_actual'])} puntos. La simulación del grupo 2 da una probabilidad de {n1(sim['ascenso_directo'] * 100)} % de ascenso directo y de {n1(sim['ascenso_o_playoff'] * 100)} % de ascender o jugar el playoff, con {numero(sim['simulaciones'], 0)} simulaciones. Es una estimación a partir de resultados, no una promesa.</p>
  </section>

  <figure class="figura"><img loading="lazy" src="graficos/04_ritmo_web.png" width="1600" height="900" alt="Puntos por partido que le faltan al Real Zaragoza para igualar a la mediana de los campeones ({n0(p1['mediana'])} puntos), al campeón más alto, al más bajo y a los ascendidos por playoff."><figcaption>Puntos por partido que necesitaría en los {n0(z['partidos_restantes'])} partidos que quedan para igualar cada referencia. Línea azul: su ritmo actual.</figcaption></figure>

  <section class="seccion lectura" id="metodo">
    <p class="etiqueta">Método</p>
    <h2>De las clasificaciones a los listones</h2>
    <p>Para cada una de las cinco temporadas (Primera RFEF en 2021/22; Primera Federación desde 2022/23) se leen las tablas de los dos grupos: victorias, empates, derrotas, goles y ajustes de puntos. Los puntos se recalculan como 3 por victoria más 1 por empate, más el ajuste, y se comprueba que cada equipo juega 38 partidos y que el orden publicado va de más a menos puntos.</p>
    <p>Con los puntos del 1.º y del 5.º de cada grupo se calculan el rango, la mediana y la media. Como solo hay {n} grupos, los intervalos salen de {numero(res['remuestras'], 0)} remuestreos de esos {n} valores (con semilla fija): el intervalo del 90 % de la mediana del campeón va de {n0(p1['ic90_mediana'][0])} a {n0(p1['ic90_mediana'][1])} y el de la mediana del 5.º, de {n0(p5['ic90_mediana'][0])} a {n0(p5['ic90_mediana'][1])}.</p>
    <p>Los equipos que ascendieron son los que marca Wikipedia; en cada temporada son cuatro (los dos campeones y los dos ganadores del playoff). Para los líderes a mitad de curso se usa la posición de cada equipo tras cada jornada, en las jornadas {z['tras_jornada']}, 19 y 28, y solo en grupos con la clasificación completa.</p>
    <p>Como comprobación, sin la primera temporada ({sens['sin_2021_22']['grupos']} grupos) la mediana del campeón es de {n0(sens['sin_2021_22']['mediana_1'])} puntos y la del 5.º, de {n1(sens['sin_2021_22']['mediana_5'])}; solo con las tres últimas ({sens['ultimas_3']['grupos']} grupos), {n1(sens['ultimas_3']['mediana_1'])} y {n1(sens['ultimas_3']['mediana_5'])}.</p>
  </section>

  <section class="seccion lectura" id="limites">
    <p class="etiqueta">Límites</p>
    <h2>Qué no dicen estas cifras</h2>
    <p>Son {n} grupos: una muestra corta. El rango observado ({n0(p1['minimo'])}–{n0(p1['maximo'])}) no es un límite; un campeón puede sumar menos o más. Los puntos del campeón dependen también de lo que hagan los demás: en un grupo muy parejo basta con menos.</p>
    <p>Los datos son de Wikipedia y no se han contrastado con la clasificación oficial de la RFEF. El código comprueba la coherencia interna de cada tabla y deja el registro en <code>documentacion/calidad_datos.json</code>: {n0(len(cal['incidencias']))} incidencias (goles a favor y en contra que no cuadran en algunos grupos, que no afectan a los puntos) y {n0(len(cal['jornadas_con_posiciones_incoherentes']))} jornadas con posiciones incoherentes en la fuente, que se descartan en el análisis de líderes.</p>
    <p>Los grupos de cada temporada no son comparables en todo: cambian los equipos y su peso. La simulación del Zaragoza parte de sus resultados de este curso y no sabe de lesiones, fichajes ni calendario.</p>
  </section>

  <section class="seccion lectura" id="fuentes">
    <p class="etiqueta">Trabajo verificable</p>
    <h2>Datos, código y comprobaciones</h2>
    <p>Las páginas de Wikipedia se descargaron con su revisión y huella SHA-256. El análisis se reproduce con un solo script y las pruebas automáticas comprueban el cálculo de puntos, los umbrales, el remuestreo y los líderes con casos de solución conocida.</p>
    <p><a class="boton" href="{CODIGO_GITHUB}">Ver el código</a></p>
    <p><a href="clasificaciones_finales.csv" download>Clasificaciones finales de los {n} grupos (CSV)</a> · <a href="umbrales_por_grupo.csv" download>Umbrales por grupo (CSV)</a> · <a href="ascendidos.csv" download>Los 20 ascensos (CSV)</a></p>
    <p>Fuente: <a href="https://es.wikipedia.org/wiki/Primera_Federaci%C3%B3n">Wikipedia</a>, bajo licencia <a href="{LICENCIA}">CC BY-SA 4.0</a>. Los CSV de esta página son datos derivados y se comparten con la misma licencia. Simulación del grupo 2: <a href="../real-zaragoza/simulacion.html">Real Zaragoza 2026/27</a>.</p>
  </section>"""

    destino = escribir_pagina(
        "puntos-ascenso",
        "¿Cuántos puntos cuesta subir desde Primera Federación?",
        f"Cinco temporadas y {n} grupos: el campeón sumó entre {n0(p1['minimo'])} y {n0(p1['maximo'])} puntos. Cuánto cuesta ascender y qué ritmo le pide al Real Zaragoza.",
        "Investigación",
        cuerpo,
        f"Fuente: Wikipedia (CC BY-SA 4.0), consultada el {fecha_larga(consulta)}. Simulación del grupo 2 tras la J{z['tras_jornada']}.",
    )
    sys.path.insert(0, str(RAIZ_WEB / "herramientas"))
    from actualizar_exploracion import enrich  # noqa: E402
    editorial = '<meta name="imagen-editorial" content="proyectos/puntos-ascenso/graficos/compartir.png">\n'
    pagina = destino.read_text(encoding="utf-8").replace("</head>", editorial + "</head>", 1)
    destino.write_text(enrich(pagina, destino), encoding="utf-8")
    print(f"Página escrita en {destino.relative_to(RAIZ_WEB)}")
    redes(umb, res, lid, z, l14, mediano)


def redes(umb, res, lid, z, l14, mediano):
    p1, p5 = res["puntos_1"], res["puntos_5"]
    sim, gan, n = z["simulacion"], z["ganaria_historicamente"], res["grupos"]
    pub = ESTUDIO / "publicaciones"
    ig = pub / "instagram"
    ig.mkdir(parents=True, exist_ok=True)
    orden = ["01_portada_instagram", "02_umbrales_instagram", "03_escalera_instagram", "04_lideres_instagram",
             "05_ritmo_instagram", "06_cierre_instagram"]
    nombres_ig = ["01_portada", "02_umbrales", "03_escalera", "04_lideres", "05_ritmo", "06_cierre"]
    for a, b in zip(orden, nombres_ig):
        for ext in ("png", "svg"):
            shutil.copy(ESTUDIO / "graficos" / f"{a}.{ext}", ig / f"{b}.{ext}")
    cifras = (f"El campeón de grupo sumó entre {n0(p1['minimo'])} y {n0(p1['maximo'])} puntos (mediana, {n0(p1['mediana'])}); "
              f"el 5.º, entre {n0(p5['minimo'])} y {n0(p5['maximo'])}. Tras la jornada {z['tras_jornada']}, "
              f"{n0(l14.lideres_campeones)} de {n0(l14.grupos_validos)} líderes acabaron campeones.")
    zaragoza = (f"Para igualar al campeón mediano, el Real Zaragoza necesitaría {n2(mediano['puntos_por_partido_restante'])} puntos por partido "
                f"en los {n0(z['partidos_restantes'])} que le quedan; su ritmo actual es de {n2(z['puntos_por_partido'])}.")
    (pub / "linkedin.txt").write_text(f"""¿Cuántos puntos cuesta subir desde Primera Federación?

Línea de pase ha revisado cinco temporadas de Primera RFEF y Primera Federación (2021/22 a 2025/26): {n} grupos de 20 equipos y 38 partidos.

· {cifras}
· {zaragoza}
· Con {n1(sim['puntos_medios'])} puntos, la media de la simulación del grupo 2, el equipo habría ganado {gan['con_los_puntos_medios_simulados']} de los {gan['grupos']} grupos.

Límites: son {n} grupos, una muestra corta; los datos son de Wikipedia (CC BY-SA 4.0) y aún no están contrastados con la RFEF.

Estudio, código y datos en abierto: {utm('linkedin')}

#AnaliticaDeportiva #Futbol #PrimeraFederacion #Python #CienciaDeDatos
""", encoding="utf-8")
    (pub / "facebook.txt").write_text(f"""¿Cuántos puntos cuesta subir desde Primera Federación?

Línea de pase ha mirado cinco temporadas y {n} grupos: el campeón sumó entre {n0(p1['minimo'])} y {n0(p1['maximo'])} puntos. {zaragoza}

Estudio completo: {utm('facebook')}

Datos: Wikipedia (CC BY-SA 4.0).
""", encoding="utf-8")
    (pub / "instagram.txt").write_text(f"""¿Cuántos puntos cuesta subir desde Primera Federación?

Cinco temporadas, {n} grupos y una pregunta. {cifras}

Desliza para ver los listones, cuántos grupos habría ganado cada total de puntos, qué pasa con los líderes a mitad de curso y qué pide eso al Real Zaragoza. {zaragoza}

Estudio completo, código y datos: enlace en la bio.

Datos: Wikipedia (CC BY-SA 4.0).

#PrimeraFederacion #AnaliticaDeportiva #DatosYFutbol #LineaDePase
""", encoding="utf-8")
    alt = [
        "Portada: «¿Cuántos puntos cuesta subir desde Primera Federación?». Texto blanco y cifra naranja de " + f"{n0(p1['minimo'])}–{n0(p1['maximo'])} puntos del campeón de grupo, sobre césped a franjas.",
        f"Puntos del campeón, del ascendido por playoff y del 5.º en cada uno de los {n} grupos: el campeón sumó entre {n0(p1['minimo'])} y {n0(p1['maximo'])} puntos.",
        f"Escalera con los grupos cuyo campeón o 5.º tuvo como máximo cada total de puntos; con {n1(sim['puntos_medios'])} puntos habría ganado {gan['con_los_puntos_medios_simulados']} de {gan['grupos']}.",
        f"Barras con los líderes que acabaron campeones tras las jornadas {z['tras_jornada']}, 19 y 28.",
        f"Barras con los puntos por partido que le faltan al Real Zaragoza para igualar cada referencia histórica; su ritmo actual es de {n2(z['puntos_por_partido'])}.",
        "Cierre: límites del estudio y dónde ver el estudio completo en lineadepase.com."]
    (pub / "textos_alternativos.txt").write_text("\n".join(f"{i + 1}. {t}" for i, t in enumerate(alt)) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
