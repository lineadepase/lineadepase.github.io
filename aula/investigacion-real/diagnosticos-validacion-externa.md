# Diagnósticos complementarios de la prueba entre ligas

**Versión:** 1.0
**Fecha:** 11 de diciembre de 2026
**Estado:** análisis descriptivo añadido después de cerrar la prueba principal.

## Por qué se añade

El protocolo de validación externa fijó el Brier como medida principal y definió otras métricas secundarias. No especificó la tabla de calibración ni el recuento partido a partido. Estos cálculos se hicieron después de conocer el resultado principal. Se publican como exploración descriptiva: no se usan para elegir variables, cambiar el modelo, reajustar sus probabilidades ni presentar una nueva conclusión confirmatoria.

La huella y el contenido del protocolo original se mantienen sin cambios. El código calcula estos resúmenes con las mismas probabilidades de la evaluación y deja registrada su condición posterior.

## Calibración en lenguaje sencillo

Si el modelo asigna a un grupo de pases una probabilidad media del 80 %, la calibración pregunta si alrededor de ocho de cada diez pases de ese grupo se completaron. La diagonal del gráfico representa esa igualdad. Un punto por encima indica que se completaron más pases de los estimados; uno por debajo, menos.

En la Premier League evaluada, la probabilidad media del modelo fue **82,85 %** y la frecuencia observada **82,54 %**: una diferencia de **+0,31 puntos porcentuales**. La referencia de tasas españolas por zona quedó en **82,77 %**, a **+0,22 puntos** del resultado observado. Por tanto, en la media global la referencia quedó ligeramente más cerca, aunque el modelo tuviera menor Brier total. Son aspectos distintos de la evaluación y conviene mostrar ambos.

La tabla agrupa los pases por la probabilidad que asignó el modelo. El tamaño de los grupos es desigual: 254.176 de los 328.657 pases están en el tramo 80–90 %. Las diferencias entre los porcentajes estimados y observados son descriptivas; no deben interpretarse como garantía para el siguiente pase ni para otra temporada.

## Variación entre partidos

Se calculó un Brier para cada uno de los 380 partidos, dando el mismo peso a cada partido, y se comparó con la referencia española por zona:

- El Brier del modelo fue menor en **368 partidos**; el de la referencia fue menor en **12**; no hubo empates.
- La diferencia mediana (modelo menos referencia) fue **−0,0042**.
- El 80 % central de las diferencias observadas quedó entre **−0,0070 y −0,0016** (percentiles 10 y 90).

Este recuento describe los 380 partidos de una sola temporada. Los encuentros pertenecen a la misma competición, proveedor y periodo; no equivalen a 380 temporadas independientes ni prueban transferencia a otros contextos.

## Límites

Estos diagnósticos no sustituyen el examen en otra temporada o fuente, no explican por qué cambian los errores y no prueban utilidad para un club. No se deben usar para reajustar las probabilidades después de haber consultado esta muestra y luego presentarla como una validación independiente. Cualquier ajuste necesita un nuevo conjunto de desarrollo y otra prueba intacta.

La reproducción está en `validar_competicion.py`; sus resultados agregados, incluidos los valores completos sin redondear, están en `resultados-validacion-externa.json`.
