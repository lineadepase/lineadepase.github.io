# Revisión de fuentes y decisiones editoriales

Fecha de comprobación: 5 de diciembre de 2026. Página: index.html. Las fuentes enlazadas se consultaron mediante búsqueda web y apertura de los textos disponibles. Redacción original en español; no se han copiado artículos, ilustraciones ni bases de datos.

| Afirmación o explicación | Fuente primaria | Alcance de lo comprobado |
|---|---|---|
| Ajuste de una relación para estimar una cantidad | https://developers.google.com/machine-learning/crash-course/linear-regression | Fundamento de la regresión; el ejemplo futbolístico es creación propia y no está validado con datos reales. |
| Separación de entrenamiento, validación y prueba | https://developers.google.com/machine-learning/crash-course/overfitting/dividing-datasets | Reservar ejemplos y advertir sobre reutilizar el examen para elegir modelos. |
| TacticAI con expertos del Liverpool | https://deepmind.google/blog/tacticai-ai-assistant-for-football-tactics/ | Publicación del 19/03/2024: receptores, tiros y alternativas de posición en córneres. Preferencia por sugerencias no es mejora en goles ni victorias. |
| Investigación original TacticAI | https://www.nature.com/articles/s41467-024-45965-x | Identificación, DOI y resumen indexado verificados. Apertura integral del artículo en Nature falló; no se atribuyen cifras adicionales de tablas o anexos no revisados. |
| Orientación corporal desde vídeo | https://barcainnovationhub.fcbarcelona.com/blog/are-the-players-well-positioned-in-relation-to-the-ball/ | Publicación del 09/05/2018: estimación de postura mediante ML y contraste con seguimiento portátil. No se afirma despliegue actual universal ni efectos sobre títulos. |
| xG como probabilidad estimada de un tiro | https://www.fifatrainingcentre.com/media/native/tournaments/womens-world-cup/2023/FIFA%20Enhanced%20Football%20Intelligence%20%28EFI%29%20Explainations_EN%20v1.1.pdf | Definición localizada en material oficial de FIFA; no se reproducen figuras ni datos. |

Los apartados de posibles usos y aportaciones son una explicación general, no una lista de capacidades del software de Línea de Pase ni de productos concretos. Los departamentos descritos son funciones posibles, no un organigrama afirmado de un club.

El ejercicio de la guía usa regresión ordinaria univariable, con ocho ejemplos fijos de entrenamiento y dos exámenes alternativos de cuatro ejemplos inventados cada uno. Están diseñados para enseñar acierto, cambio de contexto y fuga. No se ofrece intervalo de confianza ni inferencia deportiva. El laboratorio usa otro modelo lineal ajustado sobre perfiles sintéticos generados en el propio archivo; sus resultados se presentan por separado y tampoco son evidencia deportiva.

Pendiente: revisión editorial por una persona experta en análisis de fútbol y lectura de prueba por aficionados; no se presentan como realizadas. Ver LISTA_PUBLICACION.md.

## Prácticas añadidas en la entrega 8.0.0

La práctica de probabilidades no entrena xG: usa una probabilidad fijada por el lector, tiros independientes y un generador pseudorrandómico con semilla visible. Esperanza np y probabilidad de cero goles (1-p)^n se calculan bajo esas hipótesis, no como pronóstico de un partido.

La comparación de perfiles usa cifras ficticias y tasas por 90 minutos; no crea una puntuación de calidad. La práctica de sobreajuste ajusta una recta y una interpolación con los seis mismos ejemplos, y compara cinco casos reservados diseñados para ilustrar el fallo de generalización. No afirma que todo modelo complejo sea peor. Las tablas exponen los datos y resultados.

El cuaderno identifica qué son demostraciones y qué investigación sigue pendiente. El guion descargable es original y no implica que se haya producido audio o vídeo. No se han añadido datos ni imágenes de terceros.

## Recorrido breve, calibración e historia (entrega 9.0.0)

La ruta resume contenidos ya documentados. Cinco minutos es una orientación no medida con lectores. La calibración se explica con cinco grupos de veinte tiros ficticios y resultados fijos (2, 6, 10, 14 y 18 goles). Cambian probabilidades predefinidas, no los casos. Ambos ejemplos clasifican correctamente 74 de 100 al umbral 0,5; el promedio ponderado de diferencias absolutas entre frecuencias y probabilidades es 0 o 0,112 según el ejemplo. Los grupos se han diseñado para ilustrar el concepto, no para demostrar validación empírica. No se aplica un calibrador aprendido ni se usa scikit-learn en producción.

Fuente primaria: https://scikit-learn.org/stable/modules/calibration.html, consultada el 5 de diciembre de 2026. La historia de scouting y sus respuestas son ficción original; no son un algoritmo de contratación ni una recomendación real.

Se revisó la respuesta pública de lineadepase.com y se preparó integración para /aula/, que devolvía 404. La inferencia GitHub Pages detrás de Cloudflare procede de encabezados; no sustituye confirmar repositorio y configuración. Las instrucciones de encabezados se contrastaron con documentación oficial de Cloudflare.
