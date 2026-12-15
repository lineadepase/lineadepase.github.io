# Revisión del estado científico del proyecto

## Amenaza espacial exploratoria

La cuadrícula de 48 zonas se ajusta con fechas tempranas de LaLiga 2017/18. Se evalúa en 128 partidos posteriores y 380 de Serie A. El Brier es muy próximo al de una referencia por zona y los intervalos de diferencia incluyen cero. La aproximación de posesiones y la escasez de goles limitan la interpretación. Los perfiles de pases son descriptivos.

## Comparación contextual de perfiles

El comparador de LaLiga 2017/18 ordena perfiles por distancia estandarizada dentro de una demarcación general. Incluye precisión contextual, volumen, progresión y zonas de origen. Sus pesos son exploratorios. La lista de observación permite preparar notas para revisar vídeo.

El Brier por pase mejoró al añadir equipo y tipo de pase. Incorporar el rival produjo una mejora pequeña. La estabilidad temporal dentro de varias demarcaciones fue inferior con el ajuste contextual. Se necesita otra temporada para evaluar la utilidad prospectiva.

## Explorador de perfiles históricos

La página de perfiles resume pases de LaLiga 2017/18 para 344 futbolistas elegibles. La referencia de cada pase se obtiene con otros partidos. La diferencia ajustada describe una asociación con el acierto registrado y utiliza una regularización exploratoria por demarcación. No estima talento, valor de mercado o rendimiento futuro. El método y las limitaciones se documentan en `metodo-perfiles.md`.

**Revisado:** 15 de diciembre de 2026

## Qué existe realmente

El Aula educativa y el estudio empírico son dos productos distintos:

- La demostración del Aula genera perfiles y valores ficticios para enseñar ajuste y examen de un modelo. No permite inferir comportamientos del fútbol real.
- El estudio de eventos abiertos evalúa una regresión logística sobre la etiqueta de precisión de pase. Sus entradas son el inicio del pase y transformaciones espaciales sencillas.
- El modelo de pases no incorpora datos 360, presión, compañeros o rivales y no predice el valor táctico de una acción. El estudio xG con 360 se documenta por separado.
- Hay un examen cronológico dentro de LaLiga 2017/18, una evaluación fijada LaLiga→Premier en esa temporada, un piloto DFL de siete partidos y una comprobación exploratoria con Afriskaut. Las fuentes y sus limitaciones no son intercambiables.

La afirmación más defendible hoy es estrecha: en las muestras y protocolos descritos, se ha observado cómo una señal espacial sencilla estima una etiqueta de acierto de pase. No está demostrado que mejore decisiones de clubes, que identifique talento ni que generalice a otros años.

## Transferencia entre cinco ligas

La evaluación fijada en `protocolo-transferencia-cinco-ligas.md` se ejecutó con 1.826 partidos de 2017/18. En cada vuelta se apartó una liga completa. El modelo tuvo menor Brier que la referencia por zona en las cinco ligas. El promedio con igual peso por liga fue 0,1361 frente a 0,1401. La [página de resultados](../cinco-ligas.html) y el [resumen](resultados-transferencia-cinco-ligas.json) muestran los límites y los intervalos.

La muestra comparte temporada y proveedor. La transferencia temporal y a otros proveedores sigue pendiente. La evaluación pertenece al mismo proyecto y carece de réplica independiente.

## Lo que conviene mejorar después

### Prioridad 1: protocolo y validación

1. Conservar los resultados de las cinco vueltas ejecutadas y preparar una evaluación temporal nueva.
2. Repetir el análisis con temporadas futuras cuando se disponga de un conjunto con licencia clara; una temporada distinta ofrece una prueba temporal que la colección 2017/18 no puede proporcionar.
3. Antes de crear un modelo más complejo, fijar un examen temporal que no se use para elegir variables ni hiperparámetros.
4. Añadir referencias más fuertes y sencillas: tasas por zona, geometría de inicio y, si el objetivo lo permite, una regresión regularizada. Comparar por Brier/log loss y calibración, no solo por AUC.
5. Informar rendimiento y calibración por competición, temporada, zona y tipo de pase con tamaños de muestra; evitar conclusiones de subgrupos pequeños.

### Prioridad 2: definición futbolística

1. Revisar con un analista independiente si la etiqueta `accurate` significa realmente pase completado para cada tipo de acción y cómo trata rechaces, balones disputados o pases que terminan en interrupción.
2. Separar precisión de pase de utilidad: un pase lateral completado y un pase que rompe líneas no tienen el mismo propósito. Para estudiar progresión habría que definir otro resultado antes de modelar.
3. Añadir una ficha legible que explique cómo se orienta el campo y qué significa cada coordenada. Los valores espaciales no equivalen a presión defensiva.
4. Mantener el lenguaje de “probabilidad de etiqueta registrada” hasta demostrar que la etiqueta representa el concepto futbolístico que se desea comunicar.

### Prioridad 3: modelos y explicabilidad

1. Una vez fijado un nuevo conjunto de examen, comparar logística espacial con un modelo no lineal de árbol/boosting usando el mismo protocolo y particiones por partido.
2. Ajustar hiperparámetros solo dentro del entrenamiento mediante validación agrupada por partido; nunca sobre la liga/temporada final reservada.
3. Evaluar estabilidad de calibración y sensibilidad a la definición de zonas y al proveedor.
4. Explicar coeficientes o efectos como asociaciones predictivas, sin lenguaje causal ni rankings individuales.
5. Exportar el entorno y las versiones de dependencias con una versión de Python soportada y un comando único de reproducción.

### Prioridad 4: utilidad de investigación y publicación

1. Incorporar revisión metodológica y revisión futbolística firmadas, con conflictos de interés y fecha.
2. Publicar código, protocolo, cambios y resultados agregados; no incluir archivos brutos ni datos personales innecesarios.
3. Versionar informes con manifiesto de fuentes, licencias, sumas de comprobación, semilla, versión de código y correcciones.
4. Hacer accesibles las tablas y gráficos, con cifras agregadas que correspondan exactamente al informe.
5. Mantener una sección separada de resultados didácticos ficticios para evitar que se confundan con evidencia empírica.

## Derechos de uso

La línea de trabajo actual usa el conjunto de Pappalardo y Massucco, cuya publicación indica licencia CC BY 4.0 y atribuye la recogida de eventos a Wyscout. Antes de cada uso debe verificarse el registro concreto de licencia y conservarse la atribución correcta. La licencia de los datos no cubre automáticamente marcas, imágenes, escudos o derechos de privacidad.

StatsBomb no se ha usado en los resultados de pases anteriores. El usuario acepta atribuir la fuente y el logotipo y no redistribuir archivos brutos. El acuerdo público de StatsBomb contempla publicar investigación y análisis con atribución; también prohíbe proporcionar los datos a terceros y limita la explotación comercial de datos y análisis derivados. La política del proyecto será mostrar solo resultados agregados, no ofrecer los eventos originales como CSV/JSON y bloquear la publicación accidental de archivos de origen. Que un archivo no tenga botón de descarga no basta si el archivo bruto sigue alojado en la web.

La evaluación de cinco ligas utilizó Wyscout, como establece su protocolo. La línea paralela con StatsBomb tiene su propio protocolo, atribución visible «Datos: StatsBomb», logotipo y una página de salidas agregadas. Si la web o el estudio pasan a tener monetización o un uso comercial, hace falta confirmar por escrito que ese contexto está cubierto.

El estudio separado de xG con StatsBomb ya se ejecutó. El [inventario](inventario-statsbomb-open-data.md) confirmó 80 pares competición y temporada y 426 partidos con 360 en doce pares. El [protocolo xG](statsbomb_xg/protocolo-xg-360.md) reservó Euro 2024. En 1.281 remates de examen, el Brier fue 0,0666 con eventos y 0,0667 con 360. El intervalo de la diferencia incluye cero. La [página del estudio](../estudio-xg-360.html) presenta resultados agregados y sus límites. Euro 2024 ya está expuesta y no sirve como examen nuevo para seleccionar futuros cambios.\n
## Estado de publicación

El material sirve para una publicación web de divulgación que se presente expresamente como exploratoria, cite la fuente, explique el método y mantenga visibles sus límites. Aún no alcanza el nivel de un artículo científico confirmatorio ni de una herramienta operativa para clubes. Antes de afirmar utilidad general hacen falta validación temporal posterior, revisión independiente y una definición futbolística del resultado más rica que “pase preciso/impreciso”.

No conviene borrar la etiqueta de beta todavía: la validación temporal sigue pendiente y no consta revisión independiente ni prueba con lectores.
