# Protocolo previo: prueba del modelo con eventos oficiales DFL

**Versión:** 1.1

**Fecha de fijación:** 11 de diciembre de 2026

**Estado:** reglas analíticas fijadas antes de calcular predicciones o métricas. La versión 1.0 no especificaba los nombres concretos de los campos XML; esta aclaración de formato se cerró tras una inspección estructural y descriptiva inicial, antes de ajustar o puntuar el modelo. Por ello, el resultado se presentará como piloto exploratorio con protocolo congelado antes de la evaluación, no como preregistro ciego.
**Pregunta:** ¿El modelo espacial ajustado con pases Wyscout de LaLiga 2017/18 conserva capacidad para estimar la finalización de pases en una muestra posterior de eventos oficiales DFL?

## Alcance y cautela

Esta prueba cambia a la vez de temporada, proveedor y competición, y solo contiene siete partidos de la Bundesliga alemana 2022/23 (dos de primera división y cinco de segunda). Es un **piloto de transferencia entre fuentes**, no una validación representativa de una temporada ni una prueba suficiente para recomendar decisiones de clubes. El número de pases válidos, la equivalencia de las etiquetas y la cobertura real solo se informarán después de ejecutar el procesamiento fijado aquí.

## Fuente y muestra cerradas

- Artículo de datos: Bassek, Rein, Weber y Memmert (2025), *An integrated dataset of spatiotemporal and event data in elite soccer*, Scientific Data 12, 195, DOI `10.1038/s41597-025-04505-y`.
- Registro de datos: Figshare `10.6084/m9.figshare.28196177.v1`, publicado con autorización de la Deutsche Fußball Liga (DFL) y licencia CC BY 4.0 según el artículo y los metadatos del registro.
- Se incluirán exclusivamente los siete XML de eventos fijados por sus identificadores de partido: `J03WMX`, `J03WN1`, `J03WOH`, `J03WOY`, `J03WPY`, `J03WQQ` y `J03WR9`. No se descargarán ni usarán archivos de posiciones, vídeo ni otras tablas.
- Los archivos de información de partido podrán leerse únicamente para confirmar división, temporada, dimensiones y orientación del campo; sus marcadores no se incorporarán al modelo.
- Antes de leer el contenido de eventos, el programa verificará vía API que el registro corresponde al DOI y declara CC BY 4.0, descargará solo los siete XML enumerados y guardará para cada uno el tamaño y SHA-256. El resultado conservará las huellas y atribución.
- Atribución pública prevista: «Datos oficiales de la DFL, publicados por Bassek et al. (2025), CC BY 4.0» con enlace al DOI del artículo y al registro Figshare.

## Entrenamiento, etiqueta y variables

- El modelo se conserva sin cambios: regresión logística, estandarización y las cinco variables fijadas en el protocolo anterior: `x`, `y`, `x²/100`, `y²/100`, `x·y/100`; entrenamiento exclusivo con LaLiga 2017/18.
- La fuente DFL se convierte a coordenadas porcentuales de 0 a 100 y se orienta para que el equipo que pasa avance hacia `x=100`. Las dimensiones específicas de cada partido se usarán para normalizar la ubicación. Si no puede determinarse inequívocamente la orientación o el punto inicial del pase, no se computará ese registro y se documentará.
- Resultado objetivo: pase completado (`1`) o no completado (`0`) según la definición explícita de la fuente DFL. Se incluirán únicamente eventos clasificados inequívocamente como intentos de pase y con coordenada inicial válida. No se inferirá el éxito a partir de eventos posteriores ni se utilizarán coordenadas finales, jugador, equipo, marcador, fase, presión o tracking.
- En el XML de eventos, un intento de pase es un evento `<Play>` que contiene el subelemento `<Pass>`. La etiqueta se toma de `Play@Evaluation`: `successfullyCompleted` o `successful` se codifican como `1`; `unsuccessful` se codifica como `0`. Cualquier otro valor se excluye y se contabiliza. No se incluyen `<Cross>` ni otras acciones de `<Play>` sin el subelemento `<Pass>`.
- La ubicación de inicio se toma de los atributos `Event@X-Position` y `Event@Y-Position` (no de la posición final ni del valor alternativo `X-Source-Position/Y-Source-Position`). Las dimensiones `PitchX/PitchY` se leen del XML de información del partido.
- Se detecta qué equipos ocupan cada lado en los eventos `<KickOff>` de inicio de cada mitad. En ese segmento, el equipo indicado como `TeamLeft` se orienta hacia el eje x creciente; para `TeamRight` se refleja x respecto a la longitud del campo. Se refleja también y para el segundo equipo para mantener una orientación lateral coherente. Si faltan los dos marcadores de mitad o la identidad del equipo que pasa no coincide con esa asignación, ese pase se excluye.
- La equivalencia entre `accurate / not accurate` de Wyscout y el resultado DFL se describirá como aproximada entre proveedores, no como identidad semántica. Si los XML no ofrecen una etiqueta binaria inequívoca comparable, la prueba se detendrá sin sustituir el objetivo a posteriori.

## Comparadores y medidas

- Comparador principal: tasa de éxito de LaLiga calculada por las tres zonas de inicio del protocolo anterior (`x < 33,333`, `33,333 ≤ x < 66,667`, `x ≥ 66,667`), aplicada sin cambios a los casos DFL.
- Comparador secundario: tasa global de éxito de LaLiga, constante para todos los casos DFL.
- Medida principal: Brier agregado en los pases DFL válidos; menor es mejor. Se publicará la diferencia absoluta y relativa frente al comparador principal.
- Medidas secundarias: log loss y AUC si la muestra contiene ambas clases; Brier, número de casos y tasa observada por zona y división. Si falta una clase en un subgrupo, la medida que no pueda calcularse figurará como no disponible.
- Para describir variabilidad se informará Brier por partido. No se interpretará un intervalo basado en siete partidos como evidencia generalizable.
- Sin reajuste, selección de umbral, recalibración, cambio de variables o selección de casos después de observar resultados DFL. Las exclusiones solo siguen las reglas de campos y etiquetas anteriores.

## Regla de publicación

Se publicarán tanto los resultados favorables como los desfavorables, la huella de este protocolo, el número de registros excluidos y el motivo de cada exclusión. Si la equivalencia de campos/etiquetas o la licencia no supera las comprobaciones, se publicará únicamente el motivo de parada y no se presentarán métricas como validación.

Esta prueba no evalúa jugadores, clubes, táctica ni utilidad de scouting; tampoco demuestra que el rendimiento se mantenga en otras temporadas. No utiliza datos de StatsBomb.
