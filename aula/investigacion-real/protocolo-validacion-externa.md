# Protocolo previo: prueba del modelo en otra competición

**Versión:** 1.0
**Fecha de fijación:** 11 de diciembre de 2026
**Pregunta:** ¿La regresión logística entrenada en LaLiga 2017/18 asigna probabilidades de completar pases de la Premier League 2017/18 mejor que referencias basadas solo en la tasa observada en LaLiga?

## Motivo y alcance

El análisis de LaLiga publicado en el Aula ya se había consultado durante el desarrollo. Esta prueba utiliza otra competición que no se ha usado para ajustar ni elegir el modelo: la Premier League de la misma temporada. El protocolo se fija antes de calcular sus resultados.

La prueba examina transferencia entre competiciones con la misma fuente de eventos y temporada. **No** es una prueba en una temporada futura, con otro proveedor o una validación independiente de toda decisión metodológica. Los autores pueden conocer las convenciones del conjunto de datos y la forma general del modelo.

## Fuente y selección

- Fuente: eventos, partidos y diccionario de etiquetas de Pappalardo y Massucco (2019), con eventos atribuidos a Wyscout.
- Registros: eventos DOI `10.6084/m9.figshare.7770599.v1`, partidos DOI `10.6084/m9.figshare.7770422.v1` y etiquetas DOI `10.6084/m9.figshare.11743818.v1`.
- La ejecución debe comprobar que los tres registros de DataCite declaran CC BY 4.0 y contrastar el tamaño y SHA-256 de los archivos fuente antes de leerlos.
- Entrenamiento: los 380 partidos jugados de LaLiga 2017/18 (competición 795, temporada 181144).
- Prueba externa: los partidos jugados de Premier League 2017/18 (competición 364, temporada 181150). La comprobación de metadatos de partidos encontró 380 partidos jugados antes de mirar sus eventos o etiquetas.
- Se incluyen los pases con una etiqueta inequívoca: 1801 (`accurate`) o 1802 (`not accurate`). Las etiquetas ausentes o contradictorias se excluyen y se cuentan.

## Modelo y referencias fijadas

- Entradas: coordenadas iniciales `x`, `y`, `x²/100`, `y²/100` y `x·y/100`. No se usan destino, jugador, equipo, marcador ni otras señales del evento.
- Estandarización: `StandardScaler`, ajustado exclusivamente con los pases españoles.
- Modelo: regresión logística de scikit-learn con `alpha=1.0`, `max_iter=500` y semilla `20261211`.
- Referencia primaria: tres tasas de acierto de LaLiga, una por zona de inicio: defensiva (`x < 33.333`), media (`33.333 ≤ x < 66.667`) y ataque (`x ≥ 66.667`). La tasa se calcula en España y se aplica sin modificación a cada pase inglés de la misma zona.
- Referencia secundaria: una tasa constante de acierto de LaLiga aplicada a todos los pases ingleses.
- No se cambia el modelo, las zonas, las referencias ni la métrica tras conocer los resultados de Inglaterra. Si la fuente no cumple las condiciones anteriores, la ejecución debe detenerse y documentarse sin sustituir el conjunto a posteriori.

## Evaluación

- **Métrica principal:** diferencia de Brier por pase entre el modelo y la referencia primaria; menor es mejor. Se informa también la reducción relativa respecto a esa referencia.
- **Métricas secundarias:** log loss y AUC; por zona se publican número de pases, tasa de acierto y Brier del modelo y de ambas referencias.
- **Incertidumbre descriptiva:** bootstrap pareado por partido inglés, 5.000 remuestras con semilla fija `20261211`, para la diferencia media de Brier frente a la referencia primaria. No se interpreta como prueba confirmatoria ni cubre cambios de fuente, especificación o temporada.
- Se informa el recuento de partidos, eventos descartados y tasas base de entrenamiento y prueba. No se publican nombres, rankings ni estimaciones individuales de futbolistas.

## Interpretación que se permite

El resultado describe el transporte de una señal espacial sencilla de LaLiga a la Premier League dentro de la temporada 2017/18 y el conjunto Wyscout. Una mejora no demuestra causalidad, utilidad para un club ni valor de scouting. Un empeoramiento también es un resultado válido y se publicará sin cambiar el protocolo.

Para generalizar a otra temporada, proveedor o decisión deportiva se requiere un nuevo protocolo y una evaluación externa adicional. Esta prueba no usa datos de StatsBomb.
