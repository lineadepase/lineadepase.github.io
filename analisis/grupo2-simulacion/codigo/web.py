"""
Página de la simulación dentro de la sección del Real Zaragoza:
proyectos/real-zaragoza/simulacion.html (cuelga de la pestaña «Grupo 2»).

Uso, desde la raíz del repositorio y después de ejecutar.py:
    python analisis/grupo2-simulacion/codigo/web.py
"""
import json
import re
import shutil
import sys
from pathlib import Path

import pandas as pd

ESTUDIO = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ESTUDIO.parent / "comun"))
from pagina import RAIZ_WEB, escribir_pagina_zaragoza, numero  # noqa: E402

CODIGO_GITHUB = "https://github.com/lineadepase/lineadepase.github.io/tree/main/analisis/grupo2-simulacion"
EQUIPO = "Real Zaragoza"


def pct(valor):
    if 0 < valor < 0.005:
        return "<1 %"
    return f"{valor * 100:.0f} %"


def copiar_recursos():
    destino = RAIZ_WEB / "proyectos" / "real-zaragoza" / "graficos" / "simulacion"
    destino.mkdir(parents=True, exist_ok=True)
    for nombre in ("05_puesto_zaragoza_web", "04_veinte_equipos_web", "03_evolucion_zaragoza_instagram"):
        shutil.copy(ESTUDIO / "graficos" / f"{nombre}.png", destino / f"{nombre}.png")
    shutil.copy(ESTUDIO / "graficos" / "05_puesto_zaragoza_facebook.png", destino / "compartir.png")
    for nombre in ("probabilidades.csv", "peso_partidos.csv"):
        shutil.copy(ESTUDIO / "datos" / "salida" / nombre, destino / nombre)


def tabla_html(tabla):
    filas = []
    for i, r in enumerate(tabla.itertuples(), start=1):
        clase = ' class="destacada"' if r.equipo == EQUIPO else ""
        filas.append(f'<tr{clase}><td class="num">{i}</td><th scope="row">{r.equipo}</th>'
                     f'<td class="num">{numero(r.puntos_medios, 1)}</td><td class="num">{pct(r.ascenso_directo)}</td>'
                     f'<td class="num">{pct(r.playoff)}</td><td class="num">{pct(r.descenso)}</td></tr>')
    return ('<div class="tabla-editorial" role="region" aria-label="Probabilidades de los 20 equipos, tabla desplazable" tabindex="0">'
            '<table><caption>Probabilidades al final de la temporada</caption><thead><tr>'
            '<th scope="col" class="num">#</th><th scope="col">Equipo</th><th scope="col" class="num">Puntos medios</th>'
            '<th scope="col" class="num">Ascenso directo</th><th scope="col" class="num">Playoff</th>'
            '<th scope="col" class="num">Descenso</th></tr></thead><tbody>' + "".join(filas) + "</tbody></table></div>")


ORDINALES = ("primero", "segundo", "tercero", "cuarto", "quinto", "sexto", "séptimo", "octavo", "noveno", "décimo")
MESES = ("enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre",
         "noviembre", "diciembre")
ENTRADA = RAIZ_WEB / "analisis" / "real-zaragoza" / "datos" / "entrada"

VIDEO = """  <section class="seccion lectura video-explicacion" id="video" aria-labelledby="t-video">
    <p class="etiqueta">En vídeo · 12 min</p>
    <h2 id="t-video">¿Puede subir el Zaragoza? Lo simulo 10.000 veces</h2>
    <p>Qué es una simulación Monte Carlo, cómo se juega cada partido con un modelo de goles esperados, cómo se valida y qué no puede saber.</p>
    <iframe src="https://www.youtube-nocookie.com/embed/mjMBWaRkBc8?rel=0" title="¿Puede subir el Zaragoza? Lo simulo 10.000 veces" width="1920" height="1080" loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
    <p class="nota">También en YouTube: <a href="https://www.youtube.com/watch?v=mjMBWaRkBc8" rel="noopener" target="_blank">ver el vídeo en el canal de Línea de pase</a>. Capítulos: 00:00 Presentación · 00:25 La pregunta · 01:10 Qué es una simulación Monte Carlo · 03:03 Cómo se simula un partido · 05:26 Pocas jornadas, mucha prudencia · 07:12 El reglamento · 07:42 Resultados · 10:43 Lo que no sabe el modelo · 11:18 Cierre. Imágenes recreadas con IA.</p>
  </section>"""

# Esta gráfica se hizo para el vídeo y no la regenera ejecutar.py: si la página
# avanza, el pie dice a qué jornada corresponde.
JORNADA_GRAFICA_VALIDACION = 17


def figura_validacion(jornada):
    corte = "" if jornada == JORNADA_GRAFICA_VALIDACION else f" Datos hasta la jornada {JORNADA_GRAFICA_VALIDACION}."
    return f"""  <figure class="figura"><img loading="lazy" src="graficos/simulacion/06_validacion_cruzada.png" width="1920" height="1080" alt="Validación cruzada: el ajuste elegido, que acerca las fuerzas a la media con penalización 4, obtiene la mejor log-verosimilitud media por partido, por encima del mejor modelo ajustado solo con goles y de la referencia con todos los equipos iguales."><figcaption>Cada punto deja fuera una jornada, ajusta el modelo con las demás y mide la probabilidad que daba a los marcadores reales. Más arriba, mejor. La mejora frente a «todos los equipos iguales» es real, pero modesta: el fútbol tiene mucho azar.{corte}</figcaption></figure>"""


def el(equipo, de=False):
    """Nombre con artículo: el Alcorcón, la SD Huesca; con «de», del Alcorcón, de la SD Huesca."""
    if equipo.startswith(("SD ", "UD ")):
        return f"de la {equipo}" if de else f"la {equipo}"
    return f"del {equipo}" if de else f"el {equipo}"


def _palabras(equipo):
    return set(equipo.split()) - {"CF", "FC", "CD", "SD", "UD", "UE", "AD", "CE", "CDA"}


def proximo_partido(proximos, partidos, jornada):
    """Siguiente partido de liga con las probabilidades del modelo, o None si no está apuntado."""
    liga = proximos[(proximos.competicion == "Primera Federación") & (proximos.jornada == jornada + 1)]
    if len(liga) != 1:
        return None
    p = liga.iloc[0]
    en_casa = p.sede == "Casa"
    propios = partidos[(partidos.local if en_casa else partidos.visitante) == EQUIPO]
    rivales = propios.visitante if en_casa else propios.local
    # Las fuentes no escriben igual los nombres («Algeciras CF» y «Algeciras»).
    encontrado = propios[[_palabras(r) == _palabras(p.rival) for r in rivales]]
    if len(encontrado) != 1:
        return None
    r = encontrado.iloc[0]
    fecha = pd.Timestamp(p.fecha)
    datos = {"rival": r.visitante if en_casa else r.local, "en_casa": en_casa,
             "fecha": f"{fecha.day} de {MESES[fecha.month - 1]}", "empate": r.empate}
    if en_casa:
        return datos | {"goles": r.goles_local_esperados, "goles_rival": r.goles_visitante_esperados,
                        "gana": r.victoria_local, "pierde": r.victoria_visitante}
    return datos | {"goles": r.goles_visitante_esperados, "goles_rival": r.goles_local_esperados,
                    "gana": r.victoria_visitante, "pierde": r.victoria_local}


def explicacion(tabla, clasificacion, fuerzas, proximo):
    """Qué significa la probabilidad de ser primero, quién es el rival y cómo es el próximo partido."""
    p = tabla.set_index("equipo").ascenso_directo
    if not 0.005 <= p[EQUIPO] < 0.995:
        return ""                                # casi seguro o casi imposible: no hay nada que explicar
    veces = round(p[EQUIPO] * 100) * 100
    partes = [f"""    <h2>Qué significa un {pct(p[EQUIPO])}</h2>
    <p>No significa que el Zaragoza vaya a ganar el {pct(p[EQUIPO])} de los partidos que le quedan. Significa que, de las 10.000 temporadas simuladas, termina primero en unas {numero(veces, 0)}, y en las otras {numero(10_000 - veces, 0)}, no. Es la misma idea que tirar un dado 6.000 veces para ver que el seis sale cerca de 1.000 veces, con una diferencia: en la liga, ganar, empatar y perder no tienen la misma probabilidad.</p>"""]

    rival = p.drop(EQUIPO).idxmax()
    puestos = clasificacion.set_index("equipo")
    perseguidor = puestos.drop(EQUIPO).posicion.idxmin()

    def lugar(equipo):
        posicion = int(puestos.posicion[equipo])
        return ORDINALES[posicion - 1] if posicion <= len(ORDINALES) else f"{posicion}.º"

    menos_ocasiones = fuerzas.set_index("equipo").goles_en_contra_esperados.idxmin() == rival
    defensa = ": es el equipo del grupo que menos ocasiones concede" if menos_ocasiones else ""
    if rival == perseguidor:
        texto = (f"Su rival más serio por el primer puesto es {el(rival)}, {lugar(rival)} con {puestos.puntos[rival]} puntos, "
                 f"que termina primero en el {pct(p[rival])} de las simulaciones{defensa}.")
    else:
        nombre = el(rival)
        texto = (f"Su rival más serio por el primer puesto no es el {lugar(perseguidor)} de la tabla. "
                 f"{nombre[0].upper()}{nombre[1:]}, {lugar(rival)} con {puestos.puntos[rival]} puntos, termina primero en el "
                 f"{pct(p[rival])} de las simulaciones{defensa}. ")
        nombre = el(perseguidor)
        texto += (f"{nombre[0].upper()}{nombre[1:]}, {lugar(perseguidor)} con {puestos.puntos[perseguidor]}, solo lo consigue en el "
                  f"{pct(p[perseguidor])}, porque el modelo valora sus ocasiones de forma menos favorable que sus puntos.")
    partes.append(f"    <p>{texto}</p>")

    if proximo:
        campo = f"en casa contra {el(proximo['rival'])}" if proximo["en_casa"] else f"en el campo {el(proximo['rival'], de=True)}"
        por_ciento = lambda v: f"{numero(v * 100, 1)} %"
        partes.append(f"    <p>El próximo partido, {campo} el {proximo['fecha']}, ilustra la incertidumbre de cada jornada: el modelo espera "
                      f"{numero(proximo['goles'], 2)} goles del Zaragoza y {numero(proximo['goles_rival'], 2)} {el(proximo['rival'], de=True)}. "
                      f"Con esas medias, el Zaragoza gana en el {por_ciento(proximo['gana'])} de los casos, empata en el "
                      f"{por_ciento(proximo['empate'])} y pierde en el {por_ciento(proximo['pierde'])}.</p>")
    return "\n".join(partes) + "\n"


def actualizar_contenido(html, titulo, descripcion, cuerpo):
    """
    Cambia el título, la descripción y el contenido del estudio, y conserva lo demás.
    La cabecera, el menú, los enlaces relacionados y los botones de compartir los
    añaden otras herramientas del sitio. Devuelve None si no reconoce la página.
    """
    inicio, fin = '  <section class="cab-proyecto">', "<!-- exploracion -->"
    if html.count(inicio) != 1 or html.count(fin) != 1 or html.index(inicio) > html.index(fin):
        return None
    resto = html[html.index(fin):]
    marca = re.search(r"\(J\d+\)", titulo)
    if marca:                                    # los botones de compartir llevan la jornada en el mensaje
        resto = re.sub(r"\(J\d+\)", marca.group(0), resto)
        resto = re.sub(r"%28J\d+%29", f"%28{marca.group(0)[1:-1]}%29", resto)
    html = html[:html.index(inicio)] + cuerpo + "\n" + resto
    html = re.sub(r"<title>.*?</title>", lambda _: f"<title>{titulo} · Línea de pase</title>", html, count=1)
    return re.sub(r'<meta name="description" content="[^"]*">',
                  lambda _: f'<meta name="description" content="{descripcion}">', html, count=1)


def seccion_escenarios(escenarios, primeros, partidos):
    """Quién gana el grupo cuando no lo gana el Zaragoza y cuánto pesa cada partido pendiente."""
    partes = []
    simuladas = numero(escenarios["simulaciones"], 0)
    if escenarios["temporadas_sin_ser_primero"] >= 1000:     # con menos, los porcentajes bailan demasiado
        filas = "".join(f'<tr><th scope="row">{r.equipo}</th><td class="num">{pct(r.gana_el_grupo)}</td></tr>'
                        for r in primeros.head(5).itertuples())
        partes.append(f"""    <h2>Quién gana el grupo cuando no lo gana el Zaragoza</h2>
    <p>De las temporadas simuladas en las que el Zaragoza no acaba primero, {el(primeros.iloc[0].equipo)} gana el grupo en el <strong>{pct(primeros.iloc[0].gana_el_grupo)}</strong> y {el(primeros.iloc[1].equipo)} en el {pct(primeros.iloc[1].gana_el_grupo)}. En esas mismas temporadas, el Zaragoza juega el playoff en el {pct(escenarios["playoff_si_no_es_primero"])} de los casos y suma unos {escenarios["mediana_puntos_si_no_es_primero"]:.0f} puntos; cuando termina primero, unos {escenarios["mediana_puntos_si_es_primero"]:.0f}.</p>
    <div class="tabla-editorial" role="region" aria-label="Equipos que ganan el grupo cuando no lo gana el Zaragoza, tabla desplazable" tabindex="0"><table><caption>Primer clasificado cuando no lo es el Zaragoza</caption><thead><tr><th scope="col">Equipo</th><th scope="col" class="num">Gana el grupo</th></tr></thead><tbody>{filas}</tbody></table></div>""")
    nombre = lambda r: f"{r.visitante} (casa)" if r.local == EQUIPO else f"{r.local} (fuera)"
    completos = partidos.dropna()
    if len(completos):
        m = completos.iloc[0]
        en_casa = m.local == EQUIPO
        rival = m.visitante if en_casa else m.local
        filas = "".join(f'<tr><th scope="row">{nombre(r)}</th><td class="num">{pct(r.primero_si_gana)}</td>'
                        f'<td class="num">{pct(r.primero_si_empata)}</td><td class="num">{pct(r.primero_si_pierde)}</td></tr>'
                        for r in completos.itertuples())
        partes.append(f"""    <h2>Cuánto pesa cada partido</h2>
    <p>El partido que más separa unas temporadas de otras es el que juega {"en casa" if en_casa else "fuera"} contra {el(rival)}: el Zaragoza acaba primero en el <strong>{pct(m.primero_si_gana)}</strong> de las temporadas en las que lo gana, en el {pct(m.primero_si_empata)} si empata y en el <strong>{pct(m.primero_si_pierde)}</strong> si lo pierde.</p>
    <p>No toda esa distancia se debe a los tres puntos: las temporadas en las que gana un partido suelen ser también aquellas en las que el modelo supone un Zaragoza más fuerte. Entre partidos con cifras parecidas, el orden puede deberse al azar de la simulación.</p>
    <div class="tabla-editorial" role="region" aria-label="Probabilidad de que el Zaragoza acabe primero según el resultado de cada partido, tabla desplazable" tabindex="0"><table><caption>Probabilidad de que el Zaragoza acabe primero según el resultado de cada partido pendiente</caption><thead><tr><th scope="col">Rival</th><th scope="col" class="num">Si gana</th><th scope="col" class="num">Si empata</th><th scope="col" class="num">Si pierde</th></tr></thead><tbody>{filas}</tbody></table></div>""")
    if not partes:
        return ""
    return ('  <section class="seccion lectura" id="escenarios">\n    <p class="etiqueta">Escenarios</p>\n' + "\n".join(partes) +
            f"""
    <p class="nota">Calculado con {simuladas} temporadas simuladas, para que los porcentajes sean estables al separarlas por resultado. Por eso pueden variar unas décimas respecto a la simulación principal. <a href="graficos/simulacion/peso_partidos.csv" download>Descargar el peso de cada partido (CSV)</a>.</p>
  </section>""")


def actualizar_metadatos(destino, titulo, descripcion, contexto):
    """Evita heredar el canonical y la tarjeta social de la página del grupo."""
    url = "https://lineadepase.com/proyectos/real-zaragoza/simulacion.html"
    imagen = url.replace("simulacion.html", "graficos/simulacion/compartir.png")
    html = destino.read_text(encoding="utf-8")
    html = re.sub(r'<link rel="canonical" href="[^"]*">',
                  f'<link rel="canonical" href="{url}">', html)
    valores = {
        'property="og:title"': ("og:title", f"{titulo} · Línea de pase"),
        'property="og:description"': ("og:description", descripcion),
        'property="og:url"': ("og:url", url),
        'property="og:image"': ("og:image", imagen),
        'property="og:image:alt"': ("og:image:alt", f"{titulo} · Línea de pase"),
        'name="twitter:title"': ("twitter:title", f"{titulo} · Línea de pase"),
        'name="twitter:description"': ("twitter:description", descripcion),
        'name="twitter:image"': ("twitter:image", imagen),
        'name="twitter:image:alt"': ("twitter:image:alt", f"{titulo} · Línea de pase"),
    }
    for selector, (atributo, valor) in valores.items():
        html = re.sub(rf'<meta {re.escape(selector)} content="[^"]*">',
                      f'<meta {selector} content="{valor}">', html)
    meta_imagen = '<meta name="imagen-editorial" content="proyectos/real-zaragoza/graficos/simulacion/compartir.png">'
    if 'name="imagen-editorial"' in html:
        html = re.sub(r'<meta name="imagen-editorial" content="[^"]*">', meta_imagen, html)
    else:
        html = html.replace("</head>", f"{meta_imagen}\n</head>")
    html = re.sub(r'<meta name="grafico-contexto" content="[^"]*">',
                  f'<meta name="grafico-contexto" content="{contexto}">', html)
    schema = {"@context": "https://schema.org", "@graph": [
        {"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Inicio", "item": "https://lineadepase.com/"},
            {"@type": "ListItem", "position": 2, "name": "Proyectos", "item": "https://lineadepase.com/proyectos/"},
            {"@type": "ListItem", "position": 3, "name": "Real Zaragoza", "item": "https://lineadepase.com/proyectos/real-zaragoza/"},
            {"@type": "ListItem", "position": 4, "name": titulo, "item": url},
        ]},
        {"@type": "Article", "@id": url + "#analisis", "headline": titulo,
         "description": descripcion, "image": [imagen], "inLanguage": "es",
         "mainEntityOfPage": url,
         "author": {"@type": "Person", "name": "Ángel Marqueta Alonso",
                    "url": "https://lineadepase.com/sobre-mi/"}},
    ]}
    json_ld = '<script type="application/ld+json">' + json.dumps(schema, ensure_ascii=False) + '</script>'
    html = re.sub(r'<script type="application/ld\+json">.*?</script>', json_ld, html, count=1, flags=re.S)
    destino.write_text(html, encoding="utf-8")


def main():
    salida = ESTUDIO / "datos" / "salida"
    tabla = pd.read_csv(salida / "probabilidades.csv")
    evolucion = pd.read_csv(salida / "evolucion_zaragoza.csv")
    distribucion = pd.read_csv(salida / "distribucion_puestos.csv", index_col=0)
    validacion = json.loads((ESTUDIO / "documentacion" / "validacion.json").read_text(encoding="utf-8"))
    escenarios = seccion_escenarios(validacion["escenarios"], pd.read_csv(salida / "primeros_sin_zaragoza.csv"),
                                    pd.read_csv(salida / "peso_partidos.csv"))
    jornada = validacion["tras_jornada"]
    z = tabla[tabla.equipo == EQUIPO].iloc[0]
    inicio = evolucion.iloc[0]
    favorito = z.ascenso_o_playoff >= tabla.ascenso_o_playoff.max()
    titular = "Favorito, pero lejos de estar decidido" if favorito else "Todo por decidir"
    frase = "Es el equipo con más opciones del grupo, pero" if favorito else "Aun así,"
    puesto_probable = int(distribucion.loc[EQUIPO].idxmax())
    p_puesto = distribucion.loc[EQUIPO].max()
    if validacion["penalizacion"] >= 16:
        lectura_penalizacion = "La respuesta fue acercarlas mucho: a estas alturas, los datos dicen poco de la fuerza real de cada equipo."
    else:
        lectura_penalizacion = "Con las jornadas jugadas, los datos ya permiten separar a los equipos con cierta confianza."
    peso = validacion.get("peso_goles", 1.0)
    if peso == 0:
        ajuste = "las ocasiones (xG) de cada partido"
        datos_modelo = f"xG de FlashScore de {validacion.get('partidos_con_xg', 0)} partidos y resultados de los {validacion['partidos_jugados']} jugados"
    elif peso < 1:
        ajuste = f"una mezcla de goles ({pct(peso)}) y xG ({pct(1 - peso)}) de cada partido"
        datos_modelo = f"Resultados de los {validacion['partidos_jugados']} partidos jugados y xG de FlashScore de {validacion.get('partidos_con_xg', 0)}"
    else:
        ajuste = "los resultados"
        datos_modelo = f"Resultados de los {validacion['partidos_jugados']} partidos jugados"
    formato = lambda v: f"{v:.3f}".replace(".", ",").replace("-", "−")
    ll_mejor = formato(validacion.get("validacion_cruzada_por_peso", {}).get(str(peso), 0))
    ll_goles = formato(validacion.get("log_verosimilitud_solo_goles", 0))
    # Hasta qué jornada llegan las estadísticas de FlashScore (10 partidos por jornada).
    jornada_xg = validacion.get("partidos_con_xg", 0) // 10
    origen_resultados = (f"FlashScore hasta la J{jornada_xg} (los mismos marcadores registrados antes con Sofascore, "
                         "El Periódico de Ceuta, futbolme y la web del Real Zaragoza)")
    if jornada_xg < jornada:
        origen_resultados += " y futbolme, contrastado con futboltotal, para las jornadas posteriores"
    clasificacion = pd.read_csv(ENTRADA / "clasificacion.csv")
    clasificacion = clasificacion[clasificacion.tras_jornada == jornada]
    partidos_zaragoza = pd.read_csv(salida / "partidos_zaragoza.csv")
    significado = explicacion(tabla, clasificacion, pd.read_csv(salida / "fuerzas_equipos.csv"),
                              proximo_partido(pd.read_csv(ENTRADA / "proximos.csv"), partidos_zaragoza, jornada))
    contexto = f"Resultados hasta la J{jornada}; xG de FlashScore hasta la J{jornada_xg}."
    copiar_recursos()

    cuerpo = f"""  <section class="cab-proyecto">
    <p class="etiqueta">Investigación · Simulación Monte Carlo</p>
    <h1>¿Y si el grupo 2 se jugara 10.000 veces?</h1>
    <p class="entradilla">Este estudio simula 10.000 veces el resto de la temporada de Primera Federación con un modelo de goles ajustado a {ajuste}. Tras la jornada {jornada}, el Real Zaragoza acaba entre los cinco primeros en el {pct(z.ascenso_o_playoff)} de las simulaciones.</p>
    <dl class="ficha-tecnica">
      <div><dt>Pregunta</dt><dd>¿Qué probabilidad tiene cada equipo de ascender, jugar el playoff o descender?</dd></div>
      <div><dt>Datos</dt><dd>{datos_modelo} · {validacion['partidos_pendientes']} partidos pendientes</dd></div>
      <div><dt>Herramientas</dt><dd>Python (pandas, NumPy, SciPy) · <a href="{CODIGO_GITHUB}">código y datos</a></dd></div>
    </dl>
  </section>

{VIDEO}

  <section class="seccion lectura">
    <p class="etiqueta">Resultados</p>
    <h2>{titular}</h2>
    <p>El Zaragoza termina primero en el <strong>{pct(z.ascenso_directo)}</strong> de las simulaciones y entre el segundo y el quinto en el <strong>{pct(z.playoff)}</strong>. {frase} en el {pct(1 - z.ascenso_o_playoff)} de las temporadas simuladas se queda fuera de los cinco primeros. El riesgo de descenso es del {pct(z.descenso)}.</p>
    <p>En 8 de cada 10 simulaciones acaba con entre {z.puntos_p10:.0f} y {z.puntos_p90:.0f} puntos. Quedan {38 - jornada} jornadas: la tabla de hoy cuenta, pero todavía queda casi toda la temporada.</p>
{significado}  </section>

  <figure class="figura"><img src="graficos/simulacion/05_puesto_zaragoza_web.png" width="1600" height="900" alt="Probabilidad de cada puesto final del Real Zaragoza. El más probable es el {puesto_probable}.º, con un {pct(p_puesto)}."><figcaption>Probabilidad de cada puesto final del Real Zaragoza.</figcaption></figure>

  <section class="seccion lectura">
    <h2>Cómo ha cambiado</h2>
    <p>Con los datos de la jornada {int(inicio.jornada)}, la probabilidad de acabar entre los cinco primeros era del {pct(inicio.ascenso_o_playoff)}. Los resultados desde entonces la han llevado al {pct(z.ascenso_o_playoff)}.</p>
  </section>

  <figure class="figura"><img loading="lazy" src="graficos/simulacion/03_evolucion_zaragoza_instagram.png" width="1080" height="1350" alt="Evolución jornada a jornada de la probabilidad del Real Zaragoza de ascender directamente y de acabar entre los cinco primeros." style="max-width:min(560px,100%);margin-inline:auto"></figure>

  <figure class="figura"><img loading="lazy" src="graficos/simulacion/04_veinte_equipos_web.png" width="1600" height="900" alt="Probabilidades de ascenso directo, playoff, zona media y descenso de los 20 equipos del grupo 2."><figcaption>Los 20 equipos, ordenados por los puntos medios al final de la temporada.</figcaption></figure>

  {tabla_html(tabla)}

{escenarios}

  <section class="seccion lectura">
    <p class="etiqueta">Método</p>
    <h2>Un modelo de goles y 10.000 temporadas</h2>
    <p>Cada equipo tiene una fuerza de ataque y otra de defensa, y el local juega con ventaja. Los goles de cada equipo en un partido siguen una distribución de Poisson cuya media depende de su ataque, de la defensa del rival y de quién juega en casa. Es el modelo clásico de Maher, el punto de partida de casi todos los modelos de resultados.</p>
    <p>Las fuerzas se estiman con {ajuste}. Los goles dependen mucho del acierto de unos pocos remates; el xG mide la calidad de todas las ocasiones y cambia menos de un partido a otro. Cuánto pesa cada cosa no se decide a ojo: la misma validación cruzada compara desde «solo goles» hasta «solo xG» y se queda con la opción que mejor predice los goles reales de la jornada que se deja fuera. Con {jornada} jornadas, la elegida predice mejor que el modelo ajustado solo con goles (log-verosimilitud media por partido de {ll_mejor} frente a {ll_goles}). Los partidos que todavía no tienen xG se ajustan con su resultado. Desde el 30 de noviembre de 2026 el modelo usa el xG; la evolución de la gráfica se ha recalculado con el mismo método, pero las cifras publicadas antes con el modelo de goles no son comparables.</p>
    <p>Con {jornada} jornadas cada equipo ha jugado {jornada} partidos, y una racha corta puede engañar. Por eso las fuerzas se acercan a la media del grupo salvo que los resultados lo justifiquen. Cuánto se acercan se decide con validación cruzada: el modelo se ajusta dejando fuera una jornada cada vez y se elige la opción que mejor predice la jornada que falta. {lectura_penalizacion}</p>
  </section>

{figura_validacion(jornada)}

  <section class="seccion lectura">
    <p>En cada simulación se sortean unas fuerzas dentro de su margen de incertidumbre, se juegan los {validacion['partidos_pendientes']} partidos pendientes y la tabla se ordena con el reglamento de la competición: puntos, puntos y diferencia de goles entre los empatados, diferencia general y goles a favor. Antes de simular, el programa comprueba que los resultados reproducen exactamente la clasificación publicada tras la jornada {jornada}; si no, se detiene.</p>
    <h2>Lo que la simulación no sabe</h2>
    <ul>
      <li>No sabe de lesiones, fichajes, sanciones ni cambios de entrenador.</li>
      <li>Supone que los goles de cada equipo en un partido son independientes; este tipo de modelo suele dar algo menos de empates de los que hay.</li>
      <li>El juego limpio y el partido de desempate no se pueden simular: si todo lo demás coincide, se sortea.</li>
      <li>Una probabilidad no es un pronóstico: un 20 % ocurre una de cada cinco veces.</li>
    </ul>
    <p>Se actualiza después de cada jornada.</p>
  </section>

  <section class="seccion lectura">
    <p class="etiqueta">Trabajo verificable</p>
    <h2>Datos, código y comprobaciones</h2>
    <p>Quince pruebas automáticas verifican el cálculo de la clasificación, los desempates a dos y a tres, las probabilidades de cada resultado, los escenarios y que el modelo distingue a un equipo fuerte en una liga inventada.</p>
    <p><a class="boton" href="{CODIGO_GITHUB}">Ver el código</a> · <a href="graficos/simulacion/probabilidades.csv" download>Descargar las probabilidades (CSV)</a></p>
    <p>Resultados: xG de FlashScore y marcadores de liga hasta la J{jornada}, contrastados con los resultados publicados por Futbolme, AS y la RFEF. La clasificación calculada reproduce la tabla publicada tras la J{jornada}. Reglamento: <a href="https://rfef.es/sites/default/files/2026-06/2._CNL_Primera_Federacion_FINAL.pdf">normas de competición de Primera Federación 2026/27</a> (ascenso del primero, playoff del segundo al quinto y descenso del 16.º al 20.º).</p>
    <p>Las fuerzas de los equipos se estiman con el xG de los partidos jugados y la tabla de partida usa los marcadores reales. El análisis comparativo de la página del grupo 2 tiene su propio corte.</p>
  </section>"""
    titulo = f"Simulación del grupo 2 (J{jornada})"
    descripcion = f"10.000 simulaciones del resto de la temporada del grupo 2 de Primera Federación: probabilidades de ascenso, playoff y descenso tras la jornada {jornada}."
    destino = RAIZ_WEB / "proyectos" / "real-zaragoza" / "simulacion.html"
    actual = actualizar_contenido(destino.read_text(encoding="utf-8"), titulo, descripcion, cuerpo) if destino.exists() else None
    if actual:
        destino.write_text(actual, encoding="utf-8")
    else:
        destino = escribir_pagina_zaragoza("simulacion.html", titulo, descripcion,
                                           '<a href="grupo-2.html">Primera Federación · Grupo 2</a> / Simulación', cuerpo, "")
        print("Página creada desde cero: faltan los enlaces relacionados y los botones que añaden las herramientas del sitio.")
    actualizar_metadatos(destino, titulo, descripcion, contexto)
    print(f"Página escrita en {destino.relative_to(RAIZ_WEB)}")


if __name__ == "__main__":
    main()
