# Comparativa de contenidos: web pública y Línea de pase 2.0

Auditoría de solo lectura generada con `python herramientas/comparar_publicada_candidata.py --candidata RUTA --informe RUTA`.
El recuento de palabras y su cobertura sirve para localizar posibles pérdidas; no prueba por sí solo que el significado o la vigencia editorial sean equivalentes.

- Sitio consultado: https://lineadepase.com
- Rutas del sitemap público examinadas: **62**
- Rutas no disponibles en la candidata: **0**
- Páginas públicas que no pudieron descargarse: **0**
- Palabras visibles dentro de `main`: pública **50,853**, candidata **53,539** en rutas coincidentes.

## Rutas con menor cobertura textual: requieren cotejo manual

| Ruta | Cobertura de palabras públicas | Pública | 2.0 |
|---|---:|---:|---:|
| `/` | 34% | 766 | 525 |

## Todas las rutas

| Ruta | Estado | Palabras pública/2.0 | Cobertura | Enlaces en main pública/2.0 | Imágenes pública/2.0 |
|---|---|---:|---:|---:|---:|
| `/` | OK | 766/525 | 34% | 54/41 | 11/3 |
| `/archivo-visual/` | OK | 1600/1629 | 100% | 41/41 | 2/2 |
| `/archivo/` | OK | 1239/1374 | 96% | 34/35 | 0/0 |
| `/balance-de-preguntas/` | OK | 364/802 | 99% | 4/9 | 0/0 |
| `/comparador/` | OK | 314/378 | 88% | 4/6 | 1/1 |
| `/conceptos/` | OK | 577/605 | 100% | 19/19 | 0/0 |
| `/datos-en-revision/` | OK | 244/271 | 99% | 3/3 | 0/0 |
| `/esquemas-del-juego/` | OK | 279/304 | 99% | 2/8 | 0/0 |
| `/galeria-visual/` | OK | 316/342 | 97% | 32/32 | 8/8 |
| `/herramientas/` | OK | 162/198 | 91% | 8/10 | 0/0 |
| `/mapa-de-lo-que-cambio/` | OK | 199/228 | 98% | 4/10 | 0/0 |
| `/mapa-grupo/` | OK | 378/409 | 98% | 4/10 | 0/0 |
| `/marcador-a-ciegas/` | OK | 441/486 | 100% | 6/6 | 0/0 |
| `/novedades/` | OK | 633/878 | 100% | 17/22 | 0/0 |
| `/partidos-espejo/` | OK | 267/305 | 99% | 2/8 | 0/0 |
| `/pizarron-de-una-jugada/` | OK | 216/242 | 99% | 3/9 | 0/0 |
| `/preguntas-del-partido/` | OK | 353/834 | 99% | 6/16 | 0/0 |
| `/privacidad/` | OK | 453/1046 | 99% | 3/10 | 0/0 |
| `/proyectos/` | OK | 856/880 | 99% | 21/27 | 8/8 |
| `/proyectos/espana-eurocopa-redes/` | OK | 785/810 | 100% | 14/20 | 6/6 |
| `/proyectos/futbol-femenino/` | OK | 654/679 | 100% | 16/22 | 2/2 |
| `/proyectos/liga-f-perfiles/` | OK | 919/944 | 100% | 13/19 | 5/5 |
| `/proyectos/liga-f-xt/` | OK | 992/1017 | 100% | 16/22 | 5/5 |
| `/proyectos/real-zaragoza/` | OK | 685/753 | 96% | 37/44 | 0/0 |
| `/proyectos/real-zaragoza/evolucion.html` | OK | 444/470 | 99% | 18/24 | 0/0 |
| `/proyectos/real-zaragoza/goles-en-video.html` | OK | 1946/1986 | 100% | 22/28 | 13/13 |
| `/proyectos/real-zaragoza/grupo-2.html` | OK | 2158/2195 | 100% | 26/32 | 6/6 |
| `/proyectos/real-zaragoza/informe-completo.html` | OK | 8832/7825 | 87% | 65/68 | 5/5 |
| `/proyectos/real-zaragoza/jornada-1.html` | OK | 514/544 | 95% | 36/40 | 1/1 |
| `/proyectos/real-zaragoza/jornada-10.html` | OK | 861/852 | 89% | 35/39 | 2/2 |
| `/proyectos/real-zaragoza/jornada-11.html` | OK | 961/957 | 91% | 40/44 | 2/2 |
| `/proyectos/real-zaragoza/jornada-12.html` | OK | 749/779 | 100% | 36/42 | 2/2 |
| `/proyectos/real-zaragoza/jornada-13.html` | OK | 872/836 | 88% | 40/43 | 2/2 |
| `/proyectos/real-zaragoza/jornada-14.html` | OK | 1046/977 | 91% | 40/46 | 2/2 |
| `/proyectos/real-zaragoza/jornada-2.html` | OK | 461/491 | 94% | 37/41 | 1/1 |
| `/proyectos/real-zaragoza/jornada-3.html` | OK | 730/761 | 97% | 37/41 | 1/1 |
| `/proyectos/real-zaragoza/jornada-4.html` | OK | 476/506 | 95% | 37/41 | 1/1 |
| `/proyectos/real-zaragoza/jornada-5.html` | OK | 525/555 | 96% | 37/41 | 1/1 |
| `/proyectos/real-zaragoza/jornada-6.html` | OK | 651/681 | 97% | 37/41 | 1/1 |
| `/proyectos/real-zaragoza/jornada-7.html` | OK | 737/770 | 97% | 37/41 | 1/1 |
| `/proyectos/real-zaragoza/jornada-8.html` | OK | 1448/1484 | 99% | 39/43 | 1/1 |
| `/proyectos/real-zaragoza/jornada-9.html` | OK | 1137/1117 | 93% | 45/50 | 3/3 |
| `/proyectos/real-zaragoza/jornadas.html` | OK | 406/404 | 87% | 47/51 | 0/0 |
| `/proyectos/real-zaragoza/jugador-del-mes.html` | OK | 326/709 | 90% | 10/24 | 2/2 |
| `/proyectos/real-zaragoza/plantilla.html` | OK | 330/355 | 99% | 18/24 | 1/1 |
| `/proyectos/real-zaragoza/previa-copa-burgos-20261203.html` | OK | 997/1038 | 99% | 19/25 | 1/2 |
| `/proyectos/real-zaragoza/previa-copa-tudelano-20261027.html` | OK | 793/811 | 96% | 19/25 | 1/1 |
| `/proyectos/real-zaragoza/previa-jornada-10.html` | OK | 798/836 | 99% | 22/28 | 2/2 |
| `/proyectos/real-zaragoza/previa-jornada-11.html` | OK | 839/873 | 99% | 22/28 | 2/2 |
| `/proyectos/real-zaragoza/previa-jornada-12.html` | OK | 867/900 | 99% | 22/28 | 2/2 |
| `/proyectos/real-zaragoza/previa-jornada-13.html` | OK | 854/890 | 99% | 22/28 | 2/2 |
| `/proyectos/real-zaragoza/previa-jornada-14.html` | OK | 904/935 | 89% | 22/30 | 2/2 |
| `/proyectos/real-zaragoza/previa-jornada-15.html` | OK | 730/916 | 87% | 19/27 | 2/4 |
| `/proyectos/real-zaragoza/resumen-jornada-13.html` | OK | 388/454 | 99% | 9/23 | 2/2 |
| `/proyectos/real-zaragoza/simulacion.html` | OK | 1015/1089 | 100% | 16/31 | 4/4 |
| `/proyectos/real-zaragoza/ultimo-partido.html` | OK | 940/970 | 94% | 25/31 | 2/2 |
| `/proyectos/xg/` | OK | 562/587 | 99% | 10/16 | 0/0 |
| `/reloj-del-marcador/` | OK | 132/158 | 98% | 1/7 | 0/0 |
| `/seleccion/` | OK | 659/686 | 100% | 14/14 | 0/0 |
| `/sobre-mi/` | OK | 310/337 | 99% | 14/14 | 6/6 |
| `/tras-la-jornada/` | OK | 83/111 | 98% | 2/2 | 0/0 |
| `/videos/` | OK | 680/755 | 91% | 5/8 | 0/0 |

## Criterio de interpretación

La candidata debe conservar las rutas publicadas y el contenido sustancial. Las diferencias de redacción, navegación, fechas, resultados o elementos editoriales marcados con cobertura baja necesitan cotejo humano antes de concluir que son pérdidas o mejoras. La auditoría no cambia ni publica la web.

## Cotejo humano de la portada

La portada pública contiene más texto porque repite extractos de páginas enlazadas. La portada 2.0 concentra tres entradas destacadas (previa J15, resultado de Copa y futbolista del mes) y deriva el archivo a sus artículos. Los temas que ya no se repiten en portada siguen accesibles en estas rutas:

- J14 y último partido: `/proyectos/real-zaragoza/ultimo-partido.html` y `/proyectos/real-zaragoza/jornada-14.html`.
- J13: `/proyectos/real-zaragoza/resumen-jornada-13.html` y `/proyectos/real-zaragoza/jornada-13.html`.
- Liga F y amenaza esperada: `/proyectos/liga-f-xt/`; fútbol femenino y territorio: `/proyectos/futbol-femenino/`.
- FVS: `/videos/`; trayectoria y redes del autor: `/sobre-mi/`; goles por minuto: `/proyectos/real-zaragoza/goles-en-video.html`.
- Historial de publicaciones: `/novedades/`.

Por eso `/` es la única ruta bajo el umbral automático de palabras (34 % de cobertura de términos). Esa alerta refleja una portada editorialmente más breve y no una ruta pública perdida. La comparación automática no verifica por sí sola la equivalencia semántica; las páginas destino anteriores se cotejaron manualmente.
