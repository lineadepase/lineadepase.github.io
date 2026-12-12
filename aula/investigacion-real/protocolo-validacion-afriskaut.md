# Protocolo de evaluación exploratoria con eventos de Afriskaut

**Versión:** 1.1, corrección de orientación y auditoría de coherencia
**Fecha:** 12 de diciembre de 2026
**Estado:** protocolo exploratorio revisado antes de volver a puntuar la muestra. No es un preregistro ciego: la primera ejecución produjo métricas y llevó a detectar una interpretación invertida del campo `*_team_starting_direction`. Sus resultados anteriores quedan invalidados y no deben citarse.

## Pregunta y alcance

¿La regresión logística ajustada con Wyscout de LaLiga 2017/18 estima la finalización de pases mejor que la tasa de acierto española por zona cuando se aplica, sin reajustar, a los partidos interpretables de Afriskaut Dynasty Scouting League 2024?

La prueba cambia a la vez proveedor, competición y contexto deportivo. No separa cuál de esos cambios explica el resultado. Es una evaluación exploratoria de transferencia, no evidencia de utilidad profesional ni de rendimiento en clubes de élite.

## Fuente, permisos y tratamiento

- Repositorio: `Afriskaut/dynasty-scouting-league-2024-open-data`.
- Revisión inmutable: commit `c972c8cd0b4489b3917516036193f8ed4f4f8f01`.
- El README y el fichero LICENSE declaran Apache License 2.0. El código vuelve a comprobar las huellas SHA-256 de los archivos fijados.
- La licencia declarada no sustituye la revisión de privacidad ni resuelve derechos de imagen, vídeo o marcas. No se descargan ni publican vídeos.
- Los JSON incluyen campos de participantes. El análisis ignora nombres e identificadores personales y de partido; publica solo recuentos agregados. Los archivos brutos permanecen en una carpeta local excluida del repositorio.

## Orientación: regla corregida y control independiente

- La función `parse_direction` del archivo `afriskaut_utils.py` del proveedor traduce `left` a ataque de izquierda a derecha (`ltr`) y `right` a derecha a izquierda (`rtl`). Por tanto, estos valores indican el sentido de ataque según esa convención, no la mitad del campo que el equipo ocupa.
- En el descanso se invierte el sentido. Para representar el campo desde el equipo atacante, los equipos que atacan a la izquierda rotan ambas coordenadas: `x = 497 − x`, `y = 328 − y`; quienes atacan a la derecha mantienen las coordenadas. Después se normaliza a 0–100.
- Antes de calcular métricas del modelo, el script contrasta esa interpretación con eventos `GOAL`: el extremo del evento debe caer en la mitad de campo hacia la que ataca el equipo. Se exige un mínimo de 100 goles interpretables y al menos un 90 % de coincidencia. Este es un control de consistencia basado en registros del mismo proveedor, no una verificación independiente del proveedor ni una prueba del modelo.
- Se incluyen partidos únicamente cuando las direcciones iniciales de ambos equipos existen y son opuestas. No se imputa orientación a los restantes.

## Selección y preparación

- Inventario: los 136 identificadores de `summary.csv`, contrastados con `Datasets.zip`.
- Se comprueba que las copias duplicadas de eventos y metadatos coinciden byte a byte; se usa una copia.
- Se consideran pases los eventos `event_name=PASS`, en mitades 1 o 2, con inicio dentro del campo (497 × 328) y `event_outcome` exactamente `SUCCESSFUL` o `UNSUCCESSFUL`.
- `KEY_PASS`, `ASSIST` y otras etiquetas no se traducen a acierto o fallo; se cuentan y excluyen.
- Se cuentan las exclusiones por orientación, etiqueta ambigua, equipo, mitad y coordenadas. No se reemplaza una muestra excluida.

## Modelo y comparación

- Entrenamiento: LaLiga 2017/18 de Wyscout. No se reajusta el modelo con partidos Afriskaut.
- Variables: ubicación de inicio orientada al ataque (`x`, `y`, `x²/100`, `y²/100`, `x·y/100`). No se usan destino, jugador, equipo, marcador, contexto ni etiquetas derivadas.
- Modelo: regresión logística con `StandardScaler`, ajustada con el proceso existente del estudio.
- Referencia principal: tasa de éxito de LaLiga de entrenamiento en tres zonas de inicio (`x < 33,333`, `33,333 ≤ x < 66,667`, `x ≥ 66,667`). Referencia secundaria: tasa global de LaLiga.
- Métrica principal: diferencia de Brier por pase (modelo menos referencia por zona); un valor negativo favorece al modelo.
- Métricas complementarias: log loss, AUC, tasa observada, calibración por intervalos fijos y partidos en los que cada método tuvo menor Brier.
- Incertidumbre descriptiva: bootstrap pareado por partido, remuestreando encuentros completos con reemplazo (5.000 remuestras, semilla `20261212`). El intervalo no corrige selección de fuente ni prueba rendimiento en otras competiciones.

## Interpretación

El resultado describe solo los registros interpretables de esta versión del conjunto Afriskaut. Una mejora no demuestra que el modelo sirva para valorar futbolistas, recomendar fichajes o cambiar decisiones de un club. Un cambio de proveedor puede alterar la cobertura y la definición de las etiquetas. La orientación se corrigió tras inspeccionar las primeras métricas; por ello, el resultado revisado se presenta expresamente como exploratorio y no ciego.
