# Ajuste por rival y valor al retorno

Se utilizan los eventos abiertos de Wyscout de 2017/18. Datos recopilados por Wyscout y publicados por Pappalardo y colaboradores bajo [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). [Artículo original](https://doi.org/10.1038/s41597-019-0247-7). Los datos se han filtrado y agregado.

## Comparación por rival

Cada observación representa un equipo en un partido con al menos 30 pases válidos. El resultado es el avance longitudinal medio en unidades de campo normalizado. Se ajustan dos regresiones con penalización de 10 y categorías de equipo y localía. Una añade la identidad del rival. Las categorías desconocidas se ignoran.

Cada liga reserva las últimas fechas distintas a partir del percentil 70. Los dos equipos de un partido permanecen en la misma partición. Se informa la raíz del error cuadrático medio y la diferencia de error cuadrático con igual peso por partido. El intervalo se obtiene con 3.000 remuestras de partidos. Las jornadas y los equipos compartidos limitan la independencia. El diseño se decidió durante la exploración.

## Valor al retorno

Se identifica un retorno tras un pase fallido, una acción rival de pase o tiro y una nueva acción de pase o tiro del equipo inicial dentro de 20 segundos desde la pérdida. Las interrupciones y el cambio de periodo cortan la búsqueda. Se consulta la celda de origen de esa nueva acción en la cuadrícula de amenaza espacial ya publicada. La media describe lugares observados, no un efecto causal ni la probabilidad de ganar el balón. El modelo espacial se ajustó en fechas tempranas de LaLiga y comparte proveedor y temporada con estos datos. La comparación es descriptiva y carece de validación independiente entre temporadas.

## Reproducir

Con los archivos locales verificados de Wyscout y las dependencias del proyecto, ejecutar `python evaluar_ajuste_rival.py`. Se genera un resumen agregado para la web. Los perfiles históricos de jugadores, sus criterios de minutos y sus límites se explican en [el método de perfiles](metodo-perfiles.md).

## Revisión pendiente

Una revisión independiente debe comprobar la definición de retorno, la interpretación de la cuadrícula, la selección de partidos y la incertidumbre. Para validar el uso en captación se necesitan datos posteriores, revisión de vídeo y criterios establecidos antes de analizar los resultados.
