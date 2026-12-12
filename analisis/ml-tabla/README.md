# Investigación 1 · Los puntos engañan

Proyecto de machine learning para estimar la fortaleza competitiva del Grupo 2 de Primera Federación. La primera entrega incorpora un Elo dinámico en 2026/27 y una regresión logística histórica que sirve como referencia sencilla para la señal de la clasificación.

## Resultado y alcance

- Elo: 150 partidos disputados en el Grupo 2 hasta J15 de 2026/27. El rating se actualiza tras cada partido y tiene en cuenta el rating del rival y la localía.
- Evaluación Elo: pronóstico previo a cada partido de J9–J15 (70 partidos), frente a una referencia basada en frecuencias anteriores de local/empate/visitante.
- Influencia por jornada: recalcula las métricas agrupadas de J9–J15 retirando una jornada entera cada vez. Las probabilidades no se ajustan; las siete filas comparten seis jornadas y solo diagnostican si una semana domina el agregado.
- Ventana temprana: evaluación adicional de J6–J15 (100 partidos) después de reservar cinco jornadas completas para inicializar los ratings; separa J6–J8 y J9–J15, y muestra métricas por jornada. Es un diagnóstico de arranque de temporada; las ventanas se solapan y siguen perteneciendo a una sola temporada.
- Sensibilidad: 27 combinaciones de K (10/20/30), ventaja local (0/65/100) y empate (20/25/30 %) se comparan sobre los mismos 70 partidos. Describe cuánto dependen las métricas de los supuestos; no escoge el resultado que mejor se ajusta.
- Calibración: compara, por resultado 1X2 y bandas de probabilidad del 20 %, lo que el Elo pronosticó con la frecuencia observada en esos mismos 70 partidos. Las bandas pequeñas se muestran con sus tamaños y no se usan para ajustar el modelo.
- Seguimiento prospectivo: conserva el primer pronóstico fechado antes del Real Madrid Castilla–Real Zaragoza (J16, 12/12/2026). Al incorporar una jornada completa nueva y volver a generar los resultados, el script conserva las probabilidades originales y calcula su Brier y log-loss frente al marcador verificado.
- Trazabilidad de marcadores: el Elo exige un enlace HTTPS por partido y publica en JSON cada cruce con su URL y el dominio agrupados por jornada. J1–J14 enlaza a fichas individuales de Flashscore; el campo fuente de J15 registra una página común de Futbolme, y AS figura por separado como contraste editorial documentado. La comprobación no valida automáticamente el contenido ni la disponibilidad de las páginas externas.
- El Real Zaragoza aparece primero en las 27 combinaciones probadas; el rating numérico cambia entre 1541,3 y 1610,5. Esta estabilidad solo vale en la rejilla y muestra examinadas.
- Referencia histórica de clasificación: 5 temporadas completas (2021/22–2025/26), 10 grupos-temporada y 200 equipos por corte.
- En cada corte histórico se reserva una temporada completa y se ajusta con las otras cuatro.
- La referencia histórica usa únicamente posición de tabla para estimar acabar en top-5; no equivale a ascender ni a ganar el grupo.
- El Real Zaragoza terminó J15 de 2026/27 en el primer puesto y ocupa el primero del Elo inicial mostrado. Esa posición Elo es descriptiva, no una probabilidad oficial ni una predicción de ascenso.

## Reproducir

```powershell
python analisis/ml-tabla/codigo/elo.py
python analisis/ml-tabla/codigo/modelo.py
```

Solo requiere Python 3.10 o posterior. El módulo Elo comprueba 20 equipos, diez marcadores por jornada, resultados no duplicados y una URL HTTPS por encuentro; escribe los ratings, el ranking, la procedencia por jornada, las métricas principal y ampliada, las 27 combinaciones, las bandas de calibración y el seguimiento prospectivo en JSON, y regenera las figuras `sensibilidad-elo.svg`, `brier-por-jornada.svg` y `calibracion-elo.svg`. El segundo módulo valida las filas y los grupos históricos; escribe `datos/salida/resultados.json` y regenera la figura SVG de la web.

## Datos y atribución

`datos/historico_top5.csv` contiene posiciones en las jornadas 15, 19 y 28 y el puesto final. Se deriva de las tablas de clasificación y evolución de Wikipedia en español. Las fuentes y revisiones consultadas están enumeradas en [`documentacion/fuentes.md`](documentacion/fuentes.md). Este conjunto derivado se distribuye bajo CC BY-SA 4.0, con atribución a sus autores y enlace a las versiones citadas.

El Elo lee los ficheros de resultados del Grupo 2 que ya mantiene el análisis del Real Zaragoza en este repositorio. Los marcadores de J1–J14 enlazan a fichas individuales de Flashscore. El campo `fuente_url` de los diez resultados de J15 apunta a una página de jornada de [Futbolme](https://futbolme.com/resultados-directo/torneo/primera-federacion-grupo-2/3056/); el contraste adicional con [AS, jornada 15](https://as.com/futbol/mas_futbol/primera-rfef-grupo-2-resultados-partidos-y-clasificacion-de-la-jornada-15-f202612-n/) se registra aparte en `datos/entrada/contrastes_resultados.json`. El JSON de resultados conserva las 141 URL únicas y su jornada. El generador comprueba presencia y esquema HTTPS, pero no rastrea ni valida el contenido remoto. El modelo usa solo equipos, marcadores, fecha y sede. No utiliza datos de StatsBomb, cuotas ni imágenes de terceros.

## Método

Elo empieza con 1500 puntos por equipo, usa K=20 y añade 65 puntos de ventaja local al rating local al calcular el resultado esperado. Después del partido, los ratings se actualizan con la diferencia entre el resultado observado (victoria=1, empate=0, derrota=0) y el esperado. Son parámetros de inicio, fijados sin optimizarlos sobre la muestra de evaluación.

Para evaluar, se pronostican las jornadas 9–15 antes de conocer sus resultados. En cada jornada se reconstruye el rating usando solo jornadas anteriores. Las probabilidades 1X2 derivan de la expectativa Elo con una probabilidad de empate fija del 25 %. La comparación usa las frecuencias de local/empate/visitante observadas antes de cada corte, con suavizado de Laplace. Brier multiclase y log-loss se calculan sobre 70 partidos.

La referencia histórica ajusta una regresión logística con regularización L2 ligera (λ=0,1) para estimar terminar en los puestos 1–5 a partir de la posición en J15, J19 o J28. La validación reserva una temporada completa cada vez. AUC mide ordenación; Brier evalúa probabilidades. El modelo no agrega señal de rendimiento a la posición misma.

## Límites

La evaluación Elo contiene una sola temporada y 70 partidos de prueba; no basta para afirmar que el modelo generalice. La rejilla de sensibilidad muestra cambios de Brier entre 0,629 y 0,663; el Elo publicado obtiene 0,633 y la referencia 0,659. Como los parámetros se prueban sobre los mismos 70 encuentros, esta comparación no es una validación independiente ni una razón para elegir la combinación con menor error. El diagnóstico de calibración reutiliza esa muestra y algunos grupos son muy pequeños; no permite ajustar o validar probabilidades de forma concluyente. Elo es una estimación relativa, sensible al orden de actualización. La fuente de marcadores y las actas deben revisarse antes de presentar la evaluación como estudio cerrado.

En la referencia histórica hay diez grupos-temporada por corte; los equipos de un mismo grupo no son observaciones independientes. Las posiciones dependen de puntos, calendario y desempates. El top-5 no equivale a ascender, las probabilidades no son cuotas de apuestas y las discrepancias detectadas en otras jornadas de Wikipedia siguen pendientes de contraste oficial.
