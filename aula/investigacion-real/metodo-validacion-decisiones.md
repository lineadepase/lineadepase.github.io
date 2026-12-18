# Validación del laboratorio de decisiones

## Diseño

Se conserva la regresión logística publicada. Se examinan los pases observados de LaLiga desde el 28 de febrero de 2018 y de Serie A 2017/18. El análisis es retrospectivo. Serie A comparte proveedor y temporada. Las decisiones de diseño se han revisado con estos resultados, por lo que una prueba prospectiva independiente sigue pendiente.

Se agrupan las distancias en intervalos de 0 a 15, 15 a 30, 30 a 50, 50 a 75 y 75 a 142 unidades normalizadas. Los límites inferiores están incluidos. La distancia combina dos ejes de 0 a 100 y no equivale a metros.

## Lectura

El porcentaje previsto es la media de las probabilidades del modelo. El observado es la fracción de pases completados. El intervalo del 95 % de la diferencia observado menos previsto se calcula con 2.000 remuestras de partidos completos. Describe variación entre partidos bajo este procedimiento. No expresa incertidumbre de una decisión individual.

La tabla histórica agrupa por 12 zonas de origen y 12 de destino. Solo publica grupos con al menos 50 pases. Los equipos requieren al menos 1.000 pases y diez partidos. Las diferencias entre equipos pueden reflejar selección de pases, estilo y contexto. La comparación no permite atribuir causas.

## Reproducción

Preparar los archivos locales con `python analizar_perfiles.py --descargar`. Generar primero `python analizar_amenaza.py` y `python analizar_decisiones.py`. Ejecutar después `python validar_decisiones.py`. Se verifican las huellas y licencias de los archivos fuente. El resultado contiene agregados y permanece separado de los eventos originales.

Datos recopilados por Wyscout. Pappalardo y colaboradores, [artículo](https://www.nature.com/articles/s41597-019-0247-7). [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Se han filtrado y transformado los datos.
