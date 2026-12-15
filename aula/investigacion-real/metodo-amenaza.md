# Amenaza espacial de pases

## Alcance

Estudio exploratorio con los eventos abiertos de Wyscout publicados por Pappalardo y colaboradores. Se ajusta con fechas de LaLiga anteriores al 28 de febrero de 2018. Se evalúa en las fechas posteriores de LaLiga y en Serie A 2017/18. El corte y las decisiones de diseño se examinaron durante el desarrollo. Serie A comparte temporada y proveedor.

## Método

El campo se divide en 8 por 6 celdas. Se consideran pases y tiros de la categoría Shot en las dos partes reglamentarias. Los tiros de otras categorías quedan fuera. Se enlaza un pase acertado con el siguiente pase o tiro del mismo equipo dentro de 15 segundos. Una acción rival o una interrupción corta la cadena. Otros eventos pueden quedar entre acciones. El procedimiento aproxima posesiones y puede enlazar o cortar secuencias de manera incorrecta.

La recompensa es un gol registrado en un tiro. Se estiman frecuencias por celda y transiciones entre celdas. Cinco iteraciones de la ecuación de recompensa y transición producen el valor espacial. La referencia estima directamente la frecuencia de gol en las mismas secuencias por celda, con 20 observaciones equivalentes de la media global.

Se evalúa el resultado binario de gol dentro de la secuencia con Brier, log loss y AUC. La diferencia de Brier da el mismo peso a cada partido y usa 3.000 remuestras de partidos para un intervalo orientativo. Los resultados se calculan sobre acciones relacionadas entre sí y las frecuencias de gol son bajas.

En un pase acertado se resta el valor de origen al de destino. En un pase fallado se resta el valor de origen. Se excluyen del cálculo los pases acertados sin destino válido. Los perfiles del periodo posterior requieren 450 minutos nominales y 50 pases evaluables. Se suman los cambios y se expresan por 90 minutos. Los intervalos remuestrean partidos del jugador 1.000 veces y mantienen fijo el modelo espacial.

Los valores dependen del estilo, el volumen y la ubicación. No miden por sí solos calidad, presión, dificultad ni utilidad futura. Las acciones del periodo de examen se usan para describir a los jugadores. Una validación prospectiva de la selección de futbolistas sigue pendiente.

## Reproducir

Desde esta carpeta, instalar las dependencias de `requirements.txt`. Los archivos locales se obtienen con `python analizar_perfiles.py --descargar`. Después ejecutar `python analizar_amenaza.py`. El programa verifica licencias y huellas SHA-256 antes de procesar. Genera `../amenaza-datos.js` con valores agregados. Los eventos originales permanecen en la carpeta local excluida de Git y de la web.

## Fuente

Datos recopilados por Wyscout. Pappalardo y colaboradores, [artículo original](https://doi.org/10.1038/s41597-019-0247-7). [Colección](https://doi.org/10.6084/m9.figshare.c.4415000.v5), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Se han filtrado, agregado y transformado los datos.

La idea de valoración espacial se relaciona con [Introducing Expected Threat, de Karun Singh](https://karun.in/blog/expected-threat.html). La definición de secuencias de este estudio es propia del procedimiento descrito.
