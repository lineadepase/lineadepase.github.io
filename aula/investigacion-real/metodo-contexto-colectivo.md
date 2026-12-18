# Contexto colectivo del pase

Se utilizan los eventos abiertos de Wyscout publicados por Pappalardo y colaboradores para 2017/18. El código comprueba las huellas de los archivos originales. Los datos brutos permanecen fuera del repositorio. La referencia y la licencia figuran en el [artículo original](https://doi.org/10.1038/s41597-019-0247-7).

## Marcador y sede

Se reconstruye el marcador antes de cada evento en los dos periodos reglamentarios. Se cuentan goles en tiros y faltas directas, así como goles en propia puerta. Se ignoran los eventos de parada que duplican el gol. Se excluyen los encuentros cuyo marcador reconstruido no coincide con el resultado registrado. Los eventos simultáneos se ordenan por identificador, lo que puede introducir pequeñas diferencias en el orden real.

Se agrupan pases con resultado y coordenadas válidas por marcador del equipo y condición de local o visitante. El avance es el cambio de la coordenada longitudinal en la dirección de ataque. Las unidades corresponden a un campo normalizado de 100 por 100. Las diferencias entre grupos son descriptivas y pueden reflejar equipos, rivales y momentos distintos.

## Retornos y tiros

Después de un pase fallido se busca una acción rival de pase o tiro y un nuevo pase o tiro del equipo inicial dentro de 20 segundos desde el pase fallido. Se interrumpe la búsqueda ante faltas, interrupciones, fueras de juego, tiros libres o cambios de periodo. Se cuenta si aparece un tiro antes de otra acción rival de pase o tiro dentro de esa ventana. Esta aproximación no identifica todas las recuperaciones ni toda la posesión. No estima goles esperados ni el efecto causal de recuperar el balón.

## Estabilidad

Se calcula el avance medio de cada equipo por partido con al menos 30 pases válidos. Se dividen cronológicamente sus partidos elegibles en dos mitades y se comparan los promedios de cada mitad. Se requieren al menos diez partidos por mitad. La correlación de Spearman compara el orden entre equipos y el cambio absoluto medio expresa la diferencia en unidades de campo. Se estudia una sola dimensión del pase y una sola temporada. Los rivales y la composición de los equipos pueden cambiar.

## Reproducción

Con los archivos originales en la carpeta `datos` y las dependencias del proyecto instaladas, ejecutar `python estudiar_contexto_colectivo.py` desde esta carpeta. El programa genera únicamente el resumen agregado utilizado en la web.
