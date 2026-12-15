"""Prepara una página de lectura con los resultados agregados de cinco ligas."""

from __future__ import annotations

import json
from pathlib import Path


CARPETA = Path(__file__).resolve().parent
WEB = CARPETA.parent


def numero(valor: float, decimales: int = 4) -> str:
    """Formatea las medidas para lectores en español."""
    return f"{valor:.{decimales}f}".replace(".", ",")


def main() -> None:
    """Genera una tabla a partir del informe reproducible, sin registros individuales."""
    informe = json.loads((CARPETA / "resultados-transferencia-cinco-ligas.json").read_text(encoding="utf-8"))
    filas = []
    for muestra, evaluacion in zip(informe["muestra"], informe["evaluaciones"]):
        modelo, zona = evaluacion["metricas"]["modelo"], evaluacion["metricas"]["zona"]
        intervalo = evaluacion["diferencia_modelo_zona"]["intervalo_95"]
        filas.append(f'<tr><th scope="row">{muestra["liga"]}</th><td>{muestra["partidos"]}</td>'
                     f'<td>{muestra["pases"]:,}'.replace(",", ".") + f'</td><td>{numero(modelo["brier"])}</td>'
                     f'<td>{numero(zona["brier"])}</td><td>{numero(modelo["auc"])}</td>'
                     f'<td>{numero(intervalo[0], 5)} a {numero(intervalo[1], 5)}</td></tr>')
    tabla = "\n".join(filas)
    media = informe["media_igual_por_liga"]
    pagina = f'''<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="Evaluación exploratoria de un modelo de pases en cinco ligas de 2017/18.">
<meta name="author" content="Ángel G. Marqueta Alonso"><meta name="referrer" content="no-referrer">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'">
<title>Un modelo de pases en cinco ligas · Línea de Pase</title><link rel="canonical" href="https://lineadepase.com/aula/cinco-ligas.html">
<meta property="og:title" content="Un modelo de pases en cinco ligas · Línea de Pase"><meta property="og:type" content="article">
<meta property="og:url" content="https://lineadepase.com/aula/cinco-ligas.html"><meta property="og:description" content="Resultados exploratorios de transferencia entre cinco ligas de 2017/18.">
<meta property="og:image" content="https://lineadepase.com/aula/share-card.png?v=10.76.0"><meta property="og:image:alt" content="Aula de datos de Línea de Pase">
<meta name="twitter:image" content="https://lineadepase.com/aula/share-card.png?v=10.76.0"><meta name="twitter:image:alt" content="Aula de datos de Línea de Pase"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="aula.css">
<link rel="stylesheet" href="/assets/linea2.css"><link rel="stylesheet" href="/assets/linea2-scrolltop.css">
<link rel="stylesheet" href="linea2-aula.css"><link rel="stylesheet" href="estudio-pases.css"></head>
<body id="top" class="aula-page"><a class="skip" href="#contenido">Saltar al contenido</a>
<header><a class="brand" href="/"><img class="brand-original" src="/assets/marca/logo-intro.webp" width="804" height="258" alt="Línea de Pase · Inicio"></a><span class="edition">Del campo al dato.</span><a href="/pasaporte/">Mi recorrido ↗</a></header>
<nav class="nav site-nav" aria-label="Navegación principal"><a href="/">Inicio</a><a href="/datalab/">DataLab</a><a href="/zaragoza/">Real Zaragoza</a><a href="/sobre-mi/">Sobre mí</a><a href="/aula/">Aula de datos</a></nav>
<aside class="beta-banner" role="note"><span class="beta-badge">ESTUDIO EXPLORATORIO</span><p>Una sola temporada y un proveedor limitan el alcance de la comparación.</p></aside>
<main id="contenido" class="study-page"><section class="hero study-hero"><p class="eyebrow">LÍNEA DE PASE · INVESTIGACIÓN DE PASES</p>
<h1>¿Se mantiene la señal del pase al cambiar de liga?</h1><p class="lead">El modelo estima la probabilidad de completar un pase a partir de su posición inicial. Cada liga se evaluó con un modelo entrenado en las otras cuatro.</p>
<p class="study-byline">Ángel G. Marqueta Alonso · Datos de Pappalardo y Massucco, recopilados por Wyscout</p>
<div class="study-actions"><a class="button" href="#resultado">Ver resultados</a><a class="button secondary" href="#metodo">Entender el método</a><a class="button secondary" href="/aula/">Volver al Aula</a></div></section>
<section class="study-section" id="resultado"><h2>El error fue menor en las cinco ligas</h2>
<p>Al dar el mismo peso a cada liga, el Brier medio fue {numero(media['modelo']['brier'])} para el modelo y {numero(media['zona']['brier'])} para la referencia por zona. Un Brier menor indica menor error de probabilidad.</p>
<div class="study-table-scroll" role="region" aria-label="Resultados por liga" tabindex="0"><table><caption>Resultados de cada liga de examen, temporada 2017/18</caption>
<thead><tr><th scope="col">Liga</th><th scope="col">Partidos</th><th scope="col">Pases</th><th scope="col">Brier modelo</th><th scope="col">Brier zona</th><th scope="col">AUC modelo</th><th scope="col">Intervalo de diferencia por partido</th></tr></thead><tbody>{tabla}</tbody></table></div>
<p>El intervalo del 95 % compara modelo menos referencia. Los valores negativos favorecen al modelo. Cada partido pesa igual en el intervalo. Las métricas de la tabla resumen los pases de cada liga.</p></section>
<section class="study-section"><h2>Cómo leer las medidas</h2><p>El Brier compara las probabilidades con el resultado registrado. El AUC indica cómo ordena el modelo los pases por probabilidad de acierto. Un valor de 0,5 corresponde a una ordenación al azar.</p>
<p>Al dar igual peso a cada liga, el log loss fue {numero(media['modelo']['logLoss'])} para el modelo y {numero(media['zona']['logLoss'])} para la referencia por zona. El AUC medio del modelo fue {numero(media['modelo']['auc'])}.</p></section>
<section class="study-section" id="metodo"><h2>Cómo se hizo</h2><p>Se usaron las coordenadas iniciales del pase, sus cuadrados y su interacción. La etiqueta de acierto procede del diccionario de Wyscout. La referencia por zona usa la tasa de acierto de tres franjas del campo en las ligas de entrenamiento.</p>
<p>La separación se hizo por liga. El modelo y las tasas de referencia se calcularon de nuevo con las otras cuatro ligas en cada vuelta. Los intervalos remuestrean partidos completos 5.000 veces.</p>
<p>El modelo permite estudiar la asociación entre ubicación y acierto registrado. La presión, la intención y la utilidad táctica del pase requieren otras variables y una evaluación específica.</p></section>
<section class="study-section"><h2>Fuentes y límites</h2><p>La muestra reúne 1.826 partidos de 2017/18. Las cinco ligas comparten proveedor y temporada. La evaluación futura debe incorporar otras temporadas y revisar las definiciones de las etiquetas.</p>
<p>Fuente de datos de eventos recopilados por Wyscout. Pappalardo y Massucco, <a href="https://doi.org/10.1038/s41597-019-0247-7" rel="noreferrer">A public data set of spatio-temporal match events in soccer competitions</a>, bajo <a href="https://creativecommons.org/licenses/by/4.0/" rel="noreferrer">CC BY 4.0</a>.</p>
<p><a href="investigacion-real/protocolo-transferencia-cinco-ligas.md">Consultar el protocolo</a> · <a href="investigacion-real/resultados-transferencia-cinco-ligas.json">Consultar métricas agregadas</a></p></section></main>
<footer><p><a href="/aula/">Aula de datos</a> · <a href="correcciones.html">Cambios y correcciones</a></p><p>Línea de Pase · Recurso educativo en beta.</p><a href="#top">Volver arriba</a></footer>
<a class="ldp-back-to-top" data-back-to-top href="#top" aria-label="Volver arriba" hidden><span class="arrow" aria-hidden="true">↑</span><span>Arriba</span></a><script src="/assets/linea2-scrolltop.js" defer></script><script src="/assets/linea2-navigation.js" defer></script></body></html>'''
    (WEB / "cinco-ligas.html").write_text(pagina, encoding="utf-8")


if __name__ == "__main__":
    main()
