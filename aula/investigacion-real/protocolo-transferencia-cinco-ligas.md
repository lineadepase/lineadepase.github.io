# Protocolo: transferencia del modelo de pase entre cinco ligas

**Versión:** 1.0
**Fecha:** 13 de diciembre de 2026
**Estado:** protocolo fijado; pendiente de ejecutar y revisar

## Pregunta

¿Mantiene una regresión logística sencilla basada únicamente en el punto de inicio del pase su capacidad para estimar la etiqueta de acierto cuando se aplica a una liga que no participó en el ajuste?

La investigación existente se mantiene como estudio de LaLiga y como prueba LaLiga→Premier. Este protocolo amplía la pregunta mediante cinco evaluaciones de transferencia. No sustituye, modifica ni reinterpreta los resultados anteriores.

## Fuente y muestra

Se usarán exclusivamente los JSON de eventos y partidos del conjunto de Pappalardo y Massucco (2019), recopilados por Wyscout y publicados en Figshare. El artículo documenta cinco primeras divisiones en 2017/18: LaLiga (380 partidos), Premier League (380), Serie A (380), Bundesliga (306) y Ligue 1 (380). La muestra prevista suma 1.826 partidos. Los recuentos se volverán a comprobar contra los metadatos de partido antes de analizar eventos.

Se consultarán los DOI oficiales ya definidos en `analizar_pases.py`; DataCite deberá declarar CC BY 4.0 para cada archivo utilizado, y se validarán los tamaños y SHA-256 fijados del ZIP antes de extraerlo. Los archivos brutos seguirán en `datos/`, excluidos de Git. No se utilizarán StatsBomb, la API de pago ni datos de repositorios de terceros.

El núcleo se limita a las cinco ligas porque tienen temporada completa de clubes. El Mundial 2018 y la Eurocopa 2016 quedan fuera: son torneos cortos de selecciones, con calendario y composición distintos, y no deben mezclarse como si fueran ligas equivalentes.

## Resultado y variables

- **Resultado:** etiqueta Wyscout 1801 (`accurate`) frente a 1802 (`not accurate`), de acuerdo con el diccionario oficial del conjunto.
- **Entradas:** coordenadas iniciales `x` e `y`, sus cuadrados y la interacción `x·y`, como en el modelo ya estudiado.
- **Exclusiones:** destino del pase, identidades de jugadores/equipos, etiquetas que no definan con claridad el acierto, y cualquier campo observado después del inicio que pueda revelar el desenlace.
- **Unidad de análisis:** pase. La dependencia entre pases del mismo partido se tendrá presente en los intervalos y en la interpretación.

No se añaden variables ni se comparan familias de modelos en este protocolo. Elegirlas después de ver las cinco pruebas convertiría esas pruebas en datos de desarrollo. Una ampliación de variables requiere un protocolo nuevo y una muestra de examen nueva.

## Evaluación: cinco pruebas de liga no vista

Se ejecutará un ciclo por liga: una liga completa queda apartada como examen y las otras cuatro forman el ajuste. Por tanto, las pruebas serán España, Inglaterra, Italia, Alemania y Francia, cada una evaluada una sola vez por un modelo que no ha visto sus pases. La estandarización y el ajuste se calculan solo con las cuatro ligas de entrenamiento. Las cinco pruebas no se utilizarán para escoger variables, umbrales, hiperparámetros ni la conclusión más favorable.

Se mantendrá el modelo base actual: regresión logística con regularización y transformaciones espaciales de segundo grado. Se comparará con dos referencias calculadas exclusivamente en las ligas de entrenamiento:

1. La tasa global de acierto.
2. La tasa de acierto por una de tres franjas longitudinales del campo (`x < 33,333`, `33,333 ≤ x < 66,667`, `x ≥ 66,667`).

## Métricas e incertidumbre

- Métrica principal: Brier; menor indica probabilidades más próximas a los resultados observados.
- Métricas secundarias: log loss y AUC.
- Calibración: tabla de diez intervalos de probabilidad fijados entre 0 y 1, con recuento, probabilidad media y proporción observada.
- Desglose: métricas agregadas por liga y franja del campo; sin nombres ni clasificaciones de futbolistas.
- Incertidumbre: bootstrap pareado por partido dentro de cada liga de examen, 5.000 remuestras y semilla `20261213`. Los pases de un partido se remuestrean juntos.
- Resultado conjunto: se mostrarán por separado las cinco ligas y un resumen que dé el mismo peso a cada liga. No se presentará únicamente el promedio ponderado por pases, que podría ocultar diferencias entre competiciones.

Una mejora se describirá como transferencia observada en estas cinco competiciones de 2017/18. No se interpretará como una garantía de rendimiento en temporadas futuras, proveedores distintos, clubes concretos ni tareas de scouting.

## Transparencia y decisiones

El estudio previo de LaLiga y la prueba LaLiga→Premier ya se han consultado durante el desarrollo. Esta extensión también la realiza el mismo equipo del proyecto y no constituye una réplica independiente. Aunque cada liga se deja fuera del ajuste de su propia vuelta, el protocolo general y la familia del modelo se conocen de antemano.

Se publicarán las cinco evaluaciones, incluidas las que empeoren frente a las referencias. No se quitará una liga del resumen por dar un resultado desfavorable. Cualquier corrección de datos o código se documentará y obligará a regenerar los cinco resultados, conservando el informe anterior y la razón del cambio.

## Salidas previstas

1. JSON agregado reproducible, sin eventos, nombres ni filas individuales.
2. Tabla de recuentos por liga, etiquetas excluidas y fechas cubiertas.
3. Tabla comparativa de Brier, log loss y AUC para modelo y referencias.
4. Gráfico de calibración y gráfico de diferencias de Brier con intervalos por partido.
5. Informe en lenguaje claro que separe datos observados, interpretación y límites.
6. Registro de versión de Python y paquetes, SHA-256 de los ZIP fuente y código empleado.

No se publicarán los ZIP o JSON brutos. La atribución del conjunto y la licencia CC BY 4.0 se mostrarán junto a cada resultado; esto no concede derechos sobre escudos, marcas, fotografías ni otros materiales externos.

## Criterio de parada

Si una licencia no declara CC BY 4.0, una huella no coincide, faltan partidos, las etiquetas no cuadran con el diccionario o una liga no tiene ambas clases en ajuste/prueba, el análisis se detendrá. Se informará del problema y no se reemplazará la liga por otra elegida después de ver resultados.
