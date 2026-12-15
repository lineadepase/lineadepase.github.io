"""Prepara una página con métricas agregadas del informe local de xG."""

from __future__ import annotations

import json
import shutil
from pathlib import Path


CARPETA = Path(__file__).resolve().parent
WEB = CARPETA.parents[1]
NOMBRES = {"base": "Distancia y ángulo", "eventos": "Eventos ampliados",
           "360": "Eventos y 360", "boosting": "Gradient boosting"}


def numero(valor: float, decimales: int = 4) -> str:
    """Presenta cifras con coma decimal para la lectura en español."""
    return f"{valor:.{decimales}f}".replace(".", ",")


def main() -> None:
    """Genera HTML agregado para revisión editorial antes de publicarlo."""
    informe = json.loads((CARPETA / "resultados-locales/resumen-xg.json").read_text(encoding="utf-8"))
    e = informe["evaluacion"]
    metricas = e["metricas_examen"]
    referencia = e["referencia_statsbomb"]["statsbomb"]
    filas = "\n".join(
        f'<tr><th scope="row">{nombre}</th><td>{numero(metricas[clave]["brier"])}</td>'
        f'<td>{numero(metricas[clave]["log_loss"])}</td><td>{numero(metricas[clave]["auc"])}</td></tr>'
        for clave, nombre in NOMBRES.items()
    )
    filas += (f'<tr><th scope="row">StatsBomb (referencia)</th><td>{numero(referencia["brier"])}</td>'
              f'<td>{numero(referencia["log_loss"])}</td><td>{numero(referencia["auc"])}</td></tr>')
    diferencia = e["diferencia_brier_360_eventos"]
    inferior, superior = diferencia["intervalo_95"]
    # Los gráficos proceden del mismo informe agregado que la tabla.
    for nombre in ("calibracion.png", "brier.png"):
        shutil.copyfile(CARPETA / "resultados-locales" / nombre, WEB / f"xg-360-{nombre}")
    # La página solo incorpora resultados globales y evita exponer registros de tiros.
    pagina = f'''<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="Estudio exploratorio de goles esperados con eventos y posiciones visibles de StatsBomb 360.">
<meta name="author" content="Ángel G. Marqueta Alonso"><meta name="referrer" content="no-referrer">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'">
<title>¿Qué aporta el 360 al xG? · Línea de Pase</title><link rel="canonical" href="https://lineadepase.com/aula/estudio-xg-360.html">
<meta property="og:title" content="¿Qué aporta la posición de los defensores al xG? · Línea de Pase">
<meta property="og:description" content="Comparación exploratoria de modelos de goles esperados en Euro 2024 con datos StatsBomb.">
<meta property="og:type" content="article"><meta property="og:url" content="https://lineadepase.com/aula/estudio-xg-360.html">
<meta property="og:image" content="https://lineadepase.com/aula/share-card.png?v=10.76.0"><meta property="og:image:alt" content="Aula de datos de Línea de Pase">
<meta name="twitter:image" content="https://lineadepase.com/aula/share-card.png?v=10.76.0"><meta name="twitter:image:alt" content="Aula de datos de Línea de Pase"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="aula.css">
<link rel="stylesheet" href="/assets/linea2.css"><link rel="stylesheet" href="/assets/linea2-scrolltop.css">
<link rel="stylesheet" href="linea2-aula.css"><link rel="stylesheet" href="estudio-pases.css"></head>
<body id="top" class="aula-page"><a class="skip" href="#contenido">Saltar al contenido</a>
<header><a class="brand" href="/"><img class="brand-original" src="/assets/marca/logo-intro.webp" width="804" height="258" alt="Línea de Pase · Inicio"></a><span class="edition">Del campo al dato.</span><a href="/pasaporte/">Mi recorrido ↗</a></header>
<nav class="nav site-nav" aria-label="Navegación principal"><a href="/">Inicio</a><a href="/datalab/">DataLab</a><a href="/zaragoza/">Real Zaragoza</a><a href="/sobre-mi/">Sobre mí</a><details class="nav-group" name="site-navigation"><summary>Descubrir</summary><div class="nav-submenu"><a href="/museo/">Museo<span>Historia y archivo del fútbol</span></a><a href="/play/">Juegos<span>Retos y trivial interactivo</span></a><a href="/media/">Media<span>Vídeos, artículos y explicaciones</span></a></div></details><details class="nav-group is-active" name="site-navigation"><summary>Recursos</summary><div class="nav-submenu"><a href="/pro/">Pro<span>Método y proyectos de análisis</span></a><a href="/studio/">Studio<span>Crear láminas y publicaciones</span></a><a href="/aula/">Aula de datos<span>Machine learning para aficionados</span></a></div></details></nav>
<aside class="beta-banner" role="note"><span class="beta-badge">ESTUDIO EXPLORATORIO</span><p>Una competición de prueba ofrece una primera comprobación. Los resultados requieren más validaciones.</p></aside>
<main id="contenido" class="study-page"><section class="hero study-hero"><p class="eyebrow">LÍNEA DE PASE · INVESTIGACIÓN XG</p>
<h1>¿Qué aporta la posición de los defensores al xG?</h1><p class="lead">El xG estima la probabilidad de que un remate termine en gol. Este estudio compara modelos que conocen las características del tiro con otros que también reciben posiciones visibles del 360.</p>
<p class="study-byline">Ángel G. Marqueta Alonso · Datos: StatsBomb</p>
<div class="study-actions"><a class="button" href="#resultado">Ver resultados</a><a class="button secondary" href="#metodo">Entender el método</a><a class="button secondary" href="/aula/">Volver al Aula</a></div></section>
<section class="study-section" id="resultado"><p class="eyebrow">RESULTADOS EN EURO 2024</p><h2>El 360 no mostró una mejora clara en esta prueba</h2>
<p>Se evaluaron {e['examen']['remates']} remates con 360 en {e['examen']['partidos']} partidos. Hubo {e['examen']['goles']} goles. El modelo con eventos ampliados y el modelo con 360 obtuvieron errores muy próximos.</p>
<div class="study-table-scroll" role="region" aria-label="Métricas de los modelos" tabindex="0"><table><caption>Comparación sobre los mismos remates</caption><thead><tr><th scope="col">Modelo</th><th scope="col">Brier</th><th scope="col">Log loss</th><th scope="col">AUC</th></tr></thead><tbody>{filas}</tbody></table></div>
<p>En Brier y log loss, una cifra menor indica menor error. En AUC, una cifra mayor indica mejor ordenación de los remates por probabilidad.</p>
<figure class="study-chart"><img src="xg-360-brier.png" alt="Comparación del error Brier de los cuatro modelos en Euro 2024" width="1120" height="640"><figcaption><img src="logo-statsbomb.png" alt="Logotipo de StatsBomb" width="95"> Datos: StatsBomb. El error de los modelos ampliados fue muy parecido.</figcaption></figure>
<aside class="study-callout"><strong>La diferencia es incierta</strong><p>El Brier del modelo 360 menos el del modelo de eventos fue {numero(diferencia['diferencia'], 6)}. El intervalo del 95 % por remuestreo de partidos fue de {numero(inferior, 6)} a {numero(superior, 6)}. El intervalo incluye cero y esta prueba no permite afirmar una mejora del 360.</p></aside>
<p>Sin penaltis, el Brier fue {numero(e['sin_penaltis_examen']['modelos']['eventos']['brier'])} para eventos y {numero(e['sin_penaltis_examen']['modelos']['360']['brier'])} para 360. Es una comprobación de sensibilidad sobre la misma competición.</p></section>
<section class="study-section" id="metodo"><p class="eyebrow">CÓMO SE HIZO</p><h2>Partidos separados para aprender y comprobar</h2>
<div class="study-split"><article><span class="study-step">AJUSTE</span><strong>{e['ajuste']['partidos']} partidos con remates 360</strong><p>{e['ajuste']['remates']} remates y {e['ajuste']['goles']} goles de ligas y torneos.</p></article><span class="study-arrow" aria-hidden="true">→</span><article><span class="study-step exam">PRUEBA RESERVADA</span><strong>UEFA Euro 2024</strong><p>Se mantuvo fuera de la elección del modelo.</p></article></div>
<p>Se compararon regresiones logísticas y un modelo de gradient boosting. La validación agrupada por partido durante el ajuste eligió el modelo con 360 por su Brier. StatsBomb xG se usó solo como referencia externa y obtuvo el menor Brier en Euro 2024.</p>
<p>Los remates de tandas quedaron fuera. Para comparar los modelos se usaron los mismos remates con fotograma 360. La prueba sin penaltis conserva los modelos ya entrenados. El índice de datos quedó fijado a una revisión del repositorio para reproducir el análisis.</p>
<p>El 360 cubre la zona visible de la imagen. Un jugador fuera de cámara puede faltar. La posición del portero y los rivales visibles aportan contexto parcial.</p></section>
<section class="study-section"><h2>¿Se corresponden las probabilidades con los goles?</h2>
<p>La curva compara la probabilidad media de cada grupo de remates con su frecuencia de gol. La diagonal representa una coincidencia perfecta. Solo se muestran grupos con al menos 20 remates.</p>
<figure class="study-chart"><img src="xg-360-calibracion.png" alt="Curvas de calibración de los modelos en Euro 2024" width="1120" height="800"><figcaption>Datos: StatsBomb. Los grupos con pocos remates tienen mayor incertidumbre.</figcaption></figure>
<p>En la regresión con 360, la distancia del portero al remate y el ángulo de portería figuran entre los coeficientes numéricos de mayor magnitud. La escala y las categorías influyen en los coeficientes. Estas asociaciones no demuestran efectos causales.</p></section>
<section class="study-section"><h2>Qué queda por investigar</h2><p>Conviene repetir la comparación en otras competiciones y temporadas, revisar la calibración y estudiar qué variables aportan información estable. Una prueba independiente con partidos futuros permitirá valorar mejor la utilidad para un club.</p>
<p>El estudio se limita al uso no comercial de los datos abiertos. Cualquier uso comercial requiere comprobar los permisos aplicables.</p>
<p><img src="logo-statsbomb.png" alt="Logotipo de StatsBomb" width="95"> <strong>Datos: StatsBomb</strong> · <a href="https://github.com/statsbomb/open-data" rel="noreferrer">Repositorio oficial</a> · <a href="https://hudl.bynder.com/web/3995540F-A52E-4EB3-855B7726FCBC2983" rel="noreferrer">Media Pack</a></p>
<p><a href="investigacion-real/statsbomb_xg/protocolo-xg-360.md">Leer el protocolo y sus límites</a></p></section></main>
<footer><p><a href="/aula/">Aula de datos</a> · <a href="fuentes-datos.html">Fuentes de datos</a> · <a href="correcciones.html">Cambios y correcciones</a></p><p>Línea de Pase · Recurso educativo en beta.</p><a href="#top">Volver arriba</a></footer>
<a class="ldp-back-to-top" data-back-to-top href="#top" aria-label="Volver arriba" hidden><span class="arrow" aria-hidden="true">↑</span><span>Arriba</span></a><script src="/assets/linea2-scrolltop.js" defer></script><script src="/assets/linea2-navigation.js" defer></script></body></html>'''
    (WEB / "estudio-xg-360.html").write_text(pagina, encoding="utf-8")


if __name__ == "__main__":
    main()
