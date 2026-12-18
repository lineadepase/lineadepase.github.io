# Patrones colectivos y recuperaciones

Los datos abiertos de Wyscout abarcan una temporada de cinco ligas. Se cuentan pares de pases consecutivos del mismo equipo, con un primer pase acertado y sin eventos intermedios. Las ventanas de 5, 10, 15 y 20 segundos son acumulativas.

La comparación de modelos ajusta y calibra cada ventana en fechas separadas. El examen de LaLiga usa los mismos pares de hasta cinco segundos para todas las ventanas. Este diseño compara el rendimiento en ese subconjunto y no determina la mejor ventana para todos los pases.

Se resumen equipos por partido con al menos 30 pases evaluables. Tres grupos de KMeans usan avance, distancia, anchura y acierto medios. La escala y los grupos se ajustan con toda LaLiga y se aplican a las demás ligas. Los grupos se ordenan por avance medio del ajuste. Son descripciones de partidos, sin prueba de estabilidad longitudinal.

Una recuperación observable requiere un pase fallido, una acción rival de pase o tiro y una nueva acción de pase o tiro del equipo inicial dentro de 20 segundos. Se descartan cadenas interrumpidas por faltas, fueras de juego, tiros libres o interrupciones. La ausencia de eventos limita la identificación de posesión. Cada nueva pérdida del equipo reinicia su ventana. El recuento no mide el coste de perder el balón.

## Reproducción

Preparar los archivos con `python analizar_perfiles.py --descargar`. Ejecutar `python estudiar_estilos.py` y `python validar_ventanas.py`. Los programas verifican las huellas y licencias de las fuentes.

Datos recopilados por Wyscout. Pappalardo y colaboradores, [artículo](https://www.nature.com/articles/s41597-019-0247-7). [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Se han filtrado y transformado los datos. No hay otra temporada en esta muestra. La validación entre ligas comparte proveedor y temporada.
