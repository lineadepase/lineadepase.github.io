# Perfiles históricos de pase

## Alcance

Exploración de LaLiga 2017/18 a partir del conjunto de eventos de Wyscout publicado por Pappalardo y colaboradores. Se comparan asociaciones observadas en una temporada. No se estiman potencial, valor de mercado, disponibilidad ni rendimiento futuro.

## Reproducir

Desde esta carpeta, con un entorno virtual y las dependencias de `requirements.txt` instaladas, ejecutar `python analizar_perfiles.py --descargar`. El comando comprueba las licencias en DataCite y las huellas SHA-256 fijadas antes de procesar los archivos. La primera descarga requiere conexión. Los originales quedan en `datos/`, excluida de Git y de la publicación. Para repetir sin descargar archivos, ejecutar `python analizar_perfiles.py`. La comprobación de licencias sigue requiriendo conexión.

La salida es `../perfiles-pase-datos.js`, con resúmenes por jugador. El código no exporta eventos individuales. Las fuentes y sus versiones se identifican en el programa.

## Cálculo

Se seleccionan los 380 partidos jugados de la temporada. Los minutos se estiman a partir de titulares, sustituciones y expulsiones. Cada partido aporta como máximo 90 minutos por jugador, sin descuento añadido. Se excluyen equipos y partidos con cambios incoherentes. Las demarcaciones proceden del catálogo general de Wyscout y pueden diferir del puesto real en el campo.

Se conservan pases con una única etiqueta de acierto o fallo y un origen válido. Una regresión logística utiliza las coordenadas iniciales, sus cuadrados y su interacción. Cinco particiones mantienen todos los pases de cada partido juntos. Las probabilidades de cada partido proceden de un ajuste que no lo incluye. Las particiones no separan jugadores ni fechas.

La diferencia bruta es cien veces la suma de aciertos observados menos la suma de probabilidades esperadas, dividida por el número de pases. La diferencia ajustada combina ese valor con la media ponderada por pases de la demarcación, con un peso equivalente a 200 pases. Es una elección exploratoria que debe someterse a análisis de sensibilidad.

Se exigen al menos 900 minutos nominales y 100 pases válidos. El intervalo se obtiene remuestreando 1.000 veces los partidos del jugador. Es orientativo, mantiene fija la referencia de su demarcación y no incorpora la incertidumbre del ajuste del modelo ni el efecto de seleccionar los primeros puestos.

Un pase progresivo es un pase acertado que avanza al menos 10 unidades en el eje longitudinal normalizado de 0 a 100. Se divide por los minutos nominales y se multiplica por 90. Los pases sin destino válido no cuentan como progresivos. La definición favorece determinados orígenes y no mide líneas superadas.

## Comprobación temporal exploratoria

Se reserva el 30 % final de las fechas distintas de partido. El modelo para ese periodo se ajusta solo con fechas anteriores. Las predicciones del primer periodo se obtienen mediante cinco grupos de partidos. Se comparan las posiciones relativas mediante la correlación de Spearman, sobre jugadores con 450 minutos y 50 pases válidos en cada periodo. La selección exige participación posterior y se mezclan demarcaciones.

El corte resultó ser el 28 de febrero de 2018. En 250 jugadores, la correlación fue 0,787 para la diferencia ajustada y 0,696 para el acierto bruto. El análisis se diseñó después de explorar la temporada. Hace falta repetirlo con datos futuros y comparar dentro de puestos específicos.

Por demarcación, las correlaciones de diferencia ajustada y acierto bruto fueron 0,777 y 0,716 en defensas, 0,773 y 0,710 en centrocampistas, 0,692 y 0,627 en delanteros y 0,764 y 0,764 en porteros. Los grupos pequeños requieren especial cautela.

## Interpretación y siguientes pruebas

## Comparador y contexto

Se añade un modelo logístico con el equipo y el tipo de pase registrados. Las categorías desconocidas se ignoran durante la predicción. Se ajustan escalas y categorías dentro de cada partición de partidos. El Brier fuera de partido pasó de 0,13561 a 0,11223, el log loss de 0,43923 a 0,36905 y el AUC de 0,62652 a 0,78832. La diferencia media por partido fue -0,02383, con intervalo orientativo de -0,02458 a -0,02313 mediante 3.000 remuestras de partidos.

La comprobación temporal contextual dio 0,708 de correlación de rangos ajustada en 250 jugadores. Dentro de demarcaciones fue 0,432 en defensas, 0,586 en centrocampistas, 0,386 en delanteros y 0,759 en porteros. El modelo de origen obtuvo respectivamente 0,777, 0,773, 0,692 y 0,764. La selección exige participación posterior. El contexto puede incorporar información posterior a la acción y absorber diferencias propias del jugador. La mejora predictiva por pase no garantiza perfiles individuales más estables.

El comparador utiliza distancia euclídea estandarizada dentro de la demarcación. Da el mismo peso al acierto contextual ajustado, los progresivos por 90, los pases por 90 y la distribución de origen en tres zonas. Las tres zonas comparten el peso de su bloque. Las escalas usan la dispersión de todos los perfiles elegibles. La distancia es descriptiva y depende de estas decisiones.

Se probó además incluir el rival como categoría. El Brier fue 0,11214 frente a 0,11223 con equipo y tipo. La diferencia media por partido fue -0,00009, con intervalo de -0,00017 a -0,00002. La correlación temporal ajustada fue 0,719. Se mantiene el modelo de equipo y tipo en el comparador por sencillez y por la escasa mejora adicional observada.

La sensibilidad compara los diez primeros perfiles de cada demarcación al usar pesos de regularización equivalentes a 0, 200 y 500 pases. Los resultados se guardan en `sensibilidad_prior`. Estos pesos y los del comparador son decisiones exploratorias.

El modelo solo considera el origen. El destino elegido, la presión, la táctica, los compañeros y el nivel del rival pueden explicar diferencias. Comparar por demarcación general es un primer filtro. Para evaluar captación se necesitan posiciones específicas, temporadas posteriores, revisión de vídeo y un protocolo prospectivo con criterios fijados antes de mirar los resultados.

## Atribución

Datos recopilados por Wyscout. Pappalardo y colaboradores, [artículo original](https://doi.org/10.1038/s41597-019-0247-7). [Colección de datos](https://doi.org/10.6084/m9.figshare.c.4415000.v5), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Se han filtrado, agregado y transformado los datos. No se implica respaldo de los proveedores.
