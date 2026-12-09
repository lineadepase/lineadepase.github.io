# Comparativa de contenidos: web pública y Línea de Pase 2.0

Auditoría de solo lectura generada con `python herramientas/comparar_publicada_candidata.py --candidata RUTA --informe RUTA`.
El recuento de palabras y su cobertura sirve para localizar posibles pérdidas; no prueba por sí solo que el significado o la vigencia editorial sean equivalentes.

- Sitio consultado: https://lineadepase.com
- Rutas del sitemap público examinadas: **63**
- Rutas no disponibles en la candidata: **1**
- Páginas públicas que no pudieron descargarse: **0**
- Palabras visibles dentro de `main`: pública **52,892**, candidata **53,732** en rutas coincidentes.

## Rutas con menor cobertura textual: requieren cotejo manual

| Ruta | Cobertura de palabras públicas | Pública | 2.0 |
|---|---:|---:|---:|
| `/` | 32% | 798 | 525 |
| `/comparador/` | 85% | 323 | 381 |
| `/proyectos/real-zaragoza/informe-completo.html` | 74% | 10433 | 7828 |
| `/proyectos/real-zaragoza/jornadas.html` | 83% | 424 | 407 |
| `/proyectos/real-zaragoza/previa-jornada-15.html` | 71% | 921 | 921 |
| `/proyectos/real-zaragoza/ultimo-partido.html` | 66% | 901 | 973 |

## Todas las rutas

| Ruta | Estado | Palabras pública/2.0 | Cobertura | Enlaces en main pública/2.0 | Imágenes pública/2.0 |
|---|---|---:|---:|---:|---:|
| `/` | OK | 798/525 | 32% | 55/41 | 11/3 |
| `/archivo-visual/` | OK | 1632/1632 | 97% | 43/41 | 2/2 |
| `/archivo/` | OK | 1396/1377 | 92% | 37/35 | 0/0 |
| `/balance-de-preguntas/` | OK | 364/810 | 99% | 4/9 | 0/0 |
| `/comparador/` | OK | 323/381 | 85% | 4/6 | 1/1 |
| `/conceptos/` | OK | 577/608 | 100% | 19/19 | 0/0 |
| `/datos-en-revision/` | OK | 244/274 | 99% | 3/3 | 0/0 |
| `/esquemas-del-juego/` | OK | 279/307 | 99% | 2/8 | 0/0 |
| `/galeria-visual/` | OK | 317/345 | 97% | 32/32 | 8/8 |
| `/herramientas/` | OK | 162/201 | 91% | 8/10 | 0/0 |
| `/mapa-de-lo-que-cambio/` | OK | 199/231 | 98% | 4/10 | 0/0 |
| `/mapa-grupo/` | OK | 387/412 | 95% | 4/10 | 0/0 |
| `/marcador-a-ciegas/` | OK | 441/489 | 100% | 6/6 | 0/0 |
| `/novedades/` | OK | 714/881 | 98% | 19/22 | 0/0 |
| `/partidos-espejo/` | OK | 267/308 | 99% | 2/8 | 0/0 |
| `/pizarron-de-una-jugada/` | OK | 216/245 | 99% | 3/9 | 0/0 |
| `/preguntas-del-partido/` | OK | 353/840 | 99% | 6/16 | 0/0 |
| `/privacidad/` | OK | 453/1049 | 99% | 3/10 | 0/0 |
| `/proyectos/` | OK | 855/883 | 100% | 21/27 | 8/8 |
| `/proyectos/espana-eurocopa-redes/` | OK | 785/813 | 100% | 14/20 | 6/6 |
| `/proyectos/futbol-femenino/` | OK | 654/682 | 100% | 16/22 | 2/2 |
| `/proyectos/liga-f-perfiles/` | OK | 919/947 | 100% | 13/19 | 5/5 |
| `/proyectos/liga-f-xt/` | OK | 992/1020 | 100% | 16/22 | 5/5 |
| `/proyectos/real-zaragoza/` | OK | 688/756 | 91% | 37/44 | 0/0 |
| `/proyectos/real-zaragoza/evolucion.html` | OK | 444/473 | 99% | 18/24 | 0/0 |
| `/proyectos/real-zaragoza/goles-en-video.html` | OK | 1946/1989 | 100% | 22/28 | 13/13 |
| `/proyectos/real-zaragoza/grupo-2.html` | OK | 2056/2198 | 98% | 26/32 | 6/6 |
| `/proyectos/real-zaragoza/informe-completo.html` | OK | 10433/7828 | 74% | 66/68 | 5/5 |
| `/proyectos/real-zaragoza/jornada-1.html` | OK | 514/547 | 95% | 36/40 | 1/1 |
| `/proyectos/real-zaragoza/jornada-10.html` | OK | 861/855 | 89% | 35/39 | 2/2 |
| `/proyectos/real-zaragoza/jornada-11.html` | OK | 961/960 | 91% | 40/44 | 2/2 |
| `/proyectos/real-zaragoza/jornada-12.html` | OK | 749/782 | 100% | 36/42 | 2/2 |
| `/proyectos/real-zaragoza/jornada-13.html` | OK | 872/839 | 88% | 40/43 | 2/2 |
| `/proyectos/real-zaragoza/jornada-14.html` | OK | 1046/980 | 91% | 40/46 | 2/2 |
| `/proyectos/real-zaragoza/jornada-15.html` | FALTA | 339/0 | — | 40/0 | 2/0 |
| `/proyectos/real-zaragoza/jornada-2.html` | OK | 461/494 | 94% | 37/41 | 1/1 |
| `/proyectos/real-zaragoza/jornada-3.html` | OK | 730/764 | 97% | 37/41 | 1/1 |
| `/proyectos/real-zaragoza/jornada-4.html` | OK | 476/509 | 95% | 37/41 | 1/1 |
| `/proyectos/real-zaragoza/jornada-5.html` | OK | 525/558 | 96% | 37/41 | 1/1 |
| `/proyectos/real-zaragoza/jornada-6.html` | OK | 651/684 | 97% | 37/41 | 1/1 |
| `/proyectos/real-zaragoza/jornada-7.html` | OK | 737/773 | 97% | 37/41 | 1/1 |
| `/proyectos/real-zaragoza/jornada-8.html` | OK | 1448/1487 | 99% | 39/43 | 1/1 |
| `/proyectos/real-zaragoza/jornada-9.html` | OK | 1137/1120 | 93% | 45/50 | 3/3 |
| `/proyectos/real-zaragoza/jornadas.html` | OK | 424/407 | 83% | 49/51 | 0/0 |
| `/proyectos/real-zaragoza/jugador-del-mes.html` | OK | 364/712 | 91% | 18/24 | 2/2 |
| `/proyectos/real-zaragoza/plantilla.html` | OK | 330/358 | 98% | 18/24 | 1/1 |
| `/proyectos/real-zaragoza/previa-copa-burgos-20261203.html` | OK | 997/1041 | 99% | 19/25 | 1/2 |
| `/proyectos/real-zaragoza/previa-copa-tudelano-20261027.html` | OK | 793/814 | 96% | 19/25 | 1/1 |
| `/proyectos/real-zaragoza/previa-jornada-10.html` | OK | 798/839 | 99% | 22/28 | 2/2 |
| `/proyectos/real-zaragoza/previa-jornada-11.html` | OK | 839/876 | 99% | 22/28 | 2/2 |
| `/proyectos/real-zaragoza/previa-jornada-12.html` | OK | 867/903 | 99% | 22/28 | 2/2 |
| `/proyectos/real-zaragoza/previa-jornada-13.html` | OK | 854/893 | 99% | 22/28 | 2/2 |
| `/proyectos/real-zaragoza/previa-jornada-14.html` | OK | 904/938 | 89% | 22/30 | 2/2 |
| `/proyectos/real-zaragoza/previa-jornada-15.html` | OK | 921/921 | 71% | 22/27 | 2/4 |
| `/proyectos/real-zaragoza/resumen-jornada-13.html` | OK | 388/457 | 99% | 9/23 | 2/2 |
| `/proyectos/real-zaragoza/simulacion.html` | OK | 1024/1092 | 95% | 16/31 | 4/4 |
| `/proyectos/real-zaragoza/ultimo-partido.html` | OK | 901/973 | 66% | 25/31 | 2/2 |
| `/proyectos/xg/` | OK | 562/590 | 99% | 10/16 | 0/0 |
| `/reloj-del-marcador/` | OK | 132/161 | 98% | 1/7 | 0/0 |
| `/seleccion/` | OK | 659/689 | 100% | 14/14 | 0/0 |
| `/sobre-mi/` | OK | 310/340 | 99% | 14/14 | 6/6 |
| `/tras-la-jornada/` | OK | 83/114 | 98% | 2/2 | 0/0 |
| `/videos/` | OK | 680/758 | 91% | 5/8 | 0/0 |

## Rutas que faltan

- https://lineadepase.com/proyectos/real-zaragoza/jornada-15.html

## Criterio de interpretación

La candidata debe conservar las rutas publicadas y el contenido sustancial. Las diferencias de redacción, navegación, fechas, resultados o elementos editoriales marcados con cobertura baja necesitan cotejo humano antes de concluir que son pérdidas o mejoras. La auditoría no cambia ni publica la web.
