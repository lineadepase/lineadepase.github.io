# Reconocimiento al jugador del partido y del mes

## Diagnóstico de la edición de noviembre de 2026

La tabla publicada ordena una puntuación descriptiva de goles, asistencias, minutos y tarjetas. Es reproducible, pero no es una medida completa del rendimiento:

- Tres puntos por gol y dos por asistencia dan ventaja directa a atacantes y jugadores que participan en acciones de gol.
- El extra de 0,5 por cada 90 minutos se convierte en el mismo 0,5 para todo jugador al expresarse por 90; no distingue rendimiento.
- El cociente por 90 puede inflar una muestra corta. El mínimo de 180 minutos reduce ese efecto, pero también deja fuera a Pau Sans, que marcó dos goles en 138 minutos.
- La portería a cero bonifica solo al portero; no recoge el trabajo de los defensas.
- No se incluyeron creación, progresión, presión, duelos, recuperaciones, bloqueos ni calidad de las ocasiones.

Por eso Jaume Jardí se mantiene como líder del índice publicado en noviembre, pero la edición queda identificada como histórica y limitada. No se recalcula un MVP retrospectivo sin datos comparables.

## Protocolo para la siguiente versión

El mismo marco debe servir para jugador del partido y del mes. El partido utiliza las acciones de ese encuentro; el mes agrega las actuaciones de liga y publica cada jornada de cobertura. Copa y liga se analizan por separado.

1. **Cuatro dimensiones:** ataque (goles sin penalti, xG y participación en ocasiones), creación/progresión (ocasiones creadas, pases progresivos y conducciones), defensa/presión (duelos, entradas, intercepciones, bloqueos, despejes y presión eficaz) y portería (paradas respecto a la calidad del disparo, control del área y distribución).
2. **Comparación por rol:** normalizar métricas por 90 minutos y por oportunidades, y comparar jugadores con funciones similares. Para acciones defensivas se tendrá en cuenta cuánto defendió realmente cada jugador; contar despejes o entradas sin contexto premiaría a quien más defendió, no necesariamente a quien mejor defendió.
3. **Muestras pequeñas:** aplicar un umbral de participación publicado antes del corte, corregir la incertidumbre de pocos minutos y mostrar una prueba de sensibilidad con umbrales alternativos. No elegir el umbral después de ver quién gana.
4. **Transparencia:** mostrar fuente, corte, campos disponibles, candidatos elegibles y puntuación por dimensión. No convertir datos ausentes en cero.
5. **Pesos y validación:** no fijar pesos como si fueran científicos por intuición. Probar varias jornadas, comparar con una valoración editorial independiente y comprobar si cambios razonables de pesos alteran el ganador. Publicar pesos y límites antes de activar la clasificación.
6. **Regla de cobertura:** no otorgar un ganador global cuando falten dimensiones esenciales para los candidatos. En ese caso publicar una clasificación parcial —por ejemplo, contribución ofensiva observable— y dejar claro que un defensa o portero no puede ser evaluado con la misma evidencia.

Con este protocolo un defensa puede ganar: su valor se evalúa por acciones defensivas y progresión, comparadas con jugadores de su rol. El sistema solo se activará cuando exista cobertura individual homogénea para los candidatos. Las fichas actuales no cubren esa necesidad; la página oficial del derbi, por ejemplo, publica estadísticas colectivas y muestra varias categorías de eventos sin información individual utilizable ([Real Zaragoza–SD Huesca, J11](https://www.realzaragoza.com/partidos/temporada-2026-2027-primera-federacion-11-real-zaragoza-vs-sd-huesca-3977)).

## Lectura del equipo al corte J14

El área Zaragoza añade un resumen derivado de `datos/zaragoza.json`: puntos por partido, diferencia de goles y partición casa/fuera. Es un análisis descriptivo de resultados y se separa de la evaluación del proceso de juego. Las métricas de partido siguen limitadas a las fichas completas validadas; los datos pendientes no entran en promedios.
