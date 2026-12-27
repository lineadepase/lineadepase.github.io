# Ruta de mejora del Aula — Línea de Pase

## Paquete 10.79.0 · Valor espacial de pases

Se añade una cuadrícula de amenaza con perfiles históricos, intervalos y evaluación temporal y entre ligas. La diferencia de Brier frente a la referencia por zona es pequeña y los intervalos incluyen cero. La investigación continúa en fase exploratoria.

### Próximas prioridades

1. Validar secuencias de posesión y categorías de tiro con una muestra revisada en vídeo.
2. Evaluar otras temporadas con licencia verificada y criterios fijados antes de mirar resultados.
3. Medir estabilidad por puesto específico, equipo y volumen de acciones.
4. Incorporar presión y opciones disponibles cuando exista una fuente autorizada.
5. Contrastar las listas de observación con evaluadores independientes.

## Paquete 10.78.0 · Comparación contextual

Se incorporan el comparador de perfiles similares, tres enfoques de distancia y una lista de observación con notas imprimibles. La evaluación contrasta origen, equipo, tipo de pase y rival. El modelo con equipo y tipo reduce el error por pase, aunque la estabilidad individual varía por demarcación. Se documenta la sensibilidad a la regularización.

### Próximas prioridades

1. Validar en una temporada posterior con licencia y protocolo fijado de antemano.
2. Incorporar roles específicos por partido cuando la fuente los documente.
3. Medir valor de las acciones con una definición validada y evaluar su estabilidad.
4. Contrastar las listas con observaciones de vídeo independientes.
5. Examinar cobertura de destinos, presión y contexto táctico antes de recomendar jugadores.

## Paquete 10.77.0 · Explorador histórico de perfiles

LaLiga 2017/18 dispone de 344 perfiles con al menos 900 minutos nominales y 100 pases válidos. El explorador permite buscar, comparar por demarcación general y consultar un intervalo orientativo. El cálculo usa predicciones de pases obtenidas sin entrenar con el partido evaluado. El método reproducible y sus límites figuran en `investigacion-real/metodo-perfiles.md`.

### Próximos paquetes de investigación

1. Incorporar una temporada posterior con licencia comprobada y reservarla antes de seleccionar modelos. Evaluar estabilidad y capacidad de anticipar resultados.
2. Separar puestos específicos y ajustar por contexto de equipo, rival, tipo de pase y estado del partido cuando existan datos adecuados.
3. Medir progresión y valor de las acciones con definiciones revisadas. Verificar sensibilidad al umbral y cobertura de destinos.
4. Diseñar una lista de observación con vídeo y evaluación independiente. Registrar aciertos, errores y desacuerdos antes de presentar utilidad para captación.
5. Examinar cobertura, sesgos de selección e incertidumbre de los perfiles con pocas acciones. Revisar derechos de las fuentes antes de cada ampliación.

**Paquete 10.76.0 preparado** · 15 de diciembre de 2026

El estudio xG y 360 y las cinco evaluaciones de pases cuentan con resultados agregados. La beta se mantiene.

## Próximas prioridades

1. Reservar una temporada posterior con licencia verificada para evaluar la transferencia temporal de pases.
2. Fijar una nueva competición de examen para estudiar el xG y las variables 360. Euro 2024 ya se ha consultado.
3. Revisar la definición futbolística de las etiquetas y la cobertura de las posiciones con un especialista independiente.
4. Revisar calibración por competición y estabilidad de las variables antes de ampliar el modelo.
5. Completar la evaluación con lectores y documentar sus observaciones anónimas.
6. Confirmar con StatsBomb cualquier uso comercial de sus datos o análisis derivados.

## Paquete 10.75.0: aclarar la publicación de análisis y los derechos de datos

La guía de fuentes ahora explica la diferencia entre compartir conclusiones, redistribuir datos y explotar comercialmente un análisis derivado. Resume los apartados pertinentes del acuerdo público de StatsBomb y enlaza directamente el acuerdo y su README. También aclara que retirar las descargas no basta para resolver por sí solo las condiciones de uso y mantiene visible que StatsBomb no se ha utilizado en los estudios actuales.

**Límite:** es una explicación informativa de las condiciones publicadas, no una resolución jurídica. StatsBomb aún no ha respondido; una web con ingresos, anuncios, patrocinios o promoción comercial requiere una respuesta que cubra ese contexto antes de usar sus datos o derivados.

**Pendiente humano:** confirmar con StatsBomb por escrito el uso concreto previsto o pedir una revisión jurídica antes de incorporar datos derivados. Siguen pendientes el piloto con aficionados y la revisión metodológica y futbolística independiente.

## Paquete 10.74.0: fichas visuales para explicar las pruebas

Se creó una página imprimible con cuatro fichas breves: LaLiga temporal, transferencia a Premier League, piloto DFL y evaluación Afriskaut. Cada una explica la pregunta, qué partidos se usaron para ajustar y examinar, el Brier del modelo y su referencia, la lectura del resultado y el límite principal. El esquema inicial muestra la separación temporal y entre fuentes; mantiene claro que reservar partidos durante el ajuste no equivale por sí solo a una confirmación independiente.

La ficha está enlazada desde la portada, la transparencia y el plan de investigación, y se incluye en el sitemap. El flujo estadístico del DataLab ya no se activa solo por un cambio en el sitemap: la revisión general del sitio sigue verificando sus enlaces. Se puede imprimir o guardar como PDF; en impresión, cada estudio ocupa una hoja propia. Los datos se mantienen agregados, StatsBomb sigue sin usarse y la beta continúa señalada.

**Pendiente humano:** revisar si alguien sin formación en estadística entiende la diferencia entre ajuste, examen temporal y prueba entre fuentes. La página prepara la explicación, pero no sustituye el piloto con lectores ni la revisión técnica y de derechos.

## Siguientes propuestas

1. Realizar la prueba formativa con 3–5 aficionados usando el protocolo existente; registrar dudas sin datos identificativos y corregir las frases que se interpreten mal.
2. Invitar revisores independientes para fútbol, estadística y derechos, y publicar solo el alcance, la evidencia y las decisiones que autoricen divulgar.
3. Antes de un nuevo análisis, fijar un protocolo sin consultar los resultados: pregunta, definición del pase, muestra, separación por fecha o competición, referencia y criterio de evaluación.
4. Buscar una temporada adicional cuyos derechos cubran de forma clara el análisis y la publicación. El uso de StatsBomb Open Data se limita a análisis no comerciales con atribución y logotipo.
## Paquete 10.73.0: comparar cifras y explicar los términos

La transparencia sustituye las fichas repetidas por una tabla de lectura rápida con el tamaño de cada muestra, Brier del modelo y su referencia, diferencia, intervalo cuando se calculó y el límite principal. El texto advierte que los cuatro conjuntos no forman una clasificación directa: cambian la fuente, la temporada y el diseño.

El glosario incorpora definiciones de Brier, bootstrap por partido, intervalo de incertidumbre y prueba externa. Los resultados enlazan directamente con esas explicaciones. También se ofrece una hoja descargable para anotar el alcance de una revisión, la evidencia y el seguimiento; empieza en blanco y permite omitir identidad.

La ficha de transparencia, el PDF y el estado de publicación se sincronizan con 10.73.0. El registro público sigue vacío: la plantilla no es una revisión ni afirma que se haya hecho una.

**Pendiente humano:** revisar si la nueva tabla se entiende sin formación estadística; solicitar la revisión futbolística, estadística y de derechos; y mantener las conclusiones exploratorias mientras no se documenten esas revisiones. StatsBomb continúa sin autorización y sus datos siguen fuera del análisis.

## Siguientes paquetes propuestos

1. **Revisión independiente:** invitar a especialistas, recibir respuestas voluntarias y documentar alcance, evidencias, cambios y posibles conflictos sin publicar datos identificativos.
2. **Lectura con aficionados:** observar a 3–5 personas sin experiencia en big data, registrar dónde dudan y qué términos interpretan distinto. Describirlo como prueba exploratoria, no como encuesta representativa.
3. **Protocolo de evaluación futura:** antes de incorporar otra muestra, fijar por escrito pregunta, etiquetas, partición por partido/temporada, métricas, referencias, exclusiones y criterio de éxito. Solo usar datos cuyos permisos cubran el análisis y la publicación previstos.
4. **Seguimiento de calidad:** cuando existan datos autorizados y observaciones de revisores, añadir un resumen versionado de cambios, sin convertir métricas históricas en una afirmación de utilidad para clubes.

Los dos primeros paquetes necesitan personas externas y no se pueden completar de forma automática. El tercero depende de encontrar y autorizar una muestra adecuada.

## Paquete 10.72.0: comparar resultados con el mismo marco

La página de transparencia presenta ahora cuatro fichas con el mismo orden: diseño de la prueba, tamaño de muestra, Brier e interpretación de su alcance. Una nota explica con palabras sencillas el término *bootstrap* y cómo leer una diferencia positiva o negativa. Se distingue qué evaluaciones incluyen un intervalo, cuál solo permite una lectura descriptiva por contar con siete partidos y dónde el modelo obtuvo más error que las referencias.

Una prueba contrasta las muestras y las cifras de estas fichas con los resultados JSON. Así se detectan errores al cambiar un dato agregado o al editar la síntesis. El PDF de transparencia se regenera desde la página actualizada.

El filtro de privacidad del registro reconoce también teléfonos escritos con algunos prefijos internacionales `+` y `00`. Sigue siendo preventivo: no identifica todos los datos personales, no interpreta el contexto y puede señalar cifras que se parezcan a un teléfono.

**Pendiente humano:** revisar las descripciones antes de publicar cualquier revisión real y confirmar que las fichas explican bien las diferencias entre los cuatro diseños.

## Paquete 10.71.0: reducir el riesgo de publicar datos de contacto

El registro público de revisiones ahora detecta correos, direcciones web y posibles teléfonos escritos en los campos de descripción. Si encuentra uno, bloquea la generación y señala el campo que debe revisarse. Las pruebas cubren los tres casos y confirman que el registro público sigue vacío.

La comprobación es preventiva: puede pasar por alto otros identificadores, como nombres propios o detalles contextuales, y puede señalar texto legítimo que se parezca a un teléfono. Antes de publicar una revisión sigue siendo necesaria la revisión humana de privacidad y la aprobación de la persona responsable.

La versión anterior se verificó en producción mediante el auditor remoto: páginas y recursos públicos coincidieron con sus huellas, y los archivos internos de prueba no fueron accesibles.

## Paquete 10.70.0: sincronizar el registro, la web y el PDF

La tabla de transparencia ya no se mantiene a mano: se genera desde `registro-revisiones-publicas.json`. El auditor compara la sección generada con los datos del registro y falla si alguien cambia uno sin actualizar el otro. La tabla incluye campos normalizados y escapa texto antes de insertarlo en HTML.

Las pruebas usan registros ficticios solo en memoria: verifican el estado vacío, un ejemplo con todas las áreas, fechas y decisiones, el rechazo de identidades y estados incoherentes, y el escape de etiquetas HTML. No se añaden revisiones ficticias al JSON público.

**Límite:** el generador verifica formato y sincronía, no puede probar que una revisión ocurrió ni detectar todos los datos personales que alguien escriba dentro de una descripción libre. La revisión de privacidad y la aprobación siguen siendo humanas.

**Flujo técnico al actualizar datos reales:** editar el JSON; ejecutar `node aula/pruebas/generar-registro-revisiones.cjs`; regenerar `transparencia.pdf`; ejecutar `node aula/pruebas/auditar-registro-revisiones.cjs`; pasar las pruebas y reconstruir `MANIFIESTO.json`.

## Paquete 10.69.0: preparar la publicación responsable de revisiones reales

Se incorporó un registro público de revisiones y decisiones en JSON, enlazado desde la página de transparencia. El registro comienza vacío y comunica con precisión que no hay revisiones independientes aprobadas para publicación; no presupone si existen comentarios privados que aún no se hayan documentado.

La auditoría comprueba versión, formato, estado, fechas, áreas, campos mínimos e identificadores duplicados; rechaza campos explícitos de identidad. La página y el PDF explican qué datos se documentarán y mantienen fuera nombres y comentarios originales.

**Límite:** los controles automáticos no pueden detectar todos los datos identificativos dentro de texto libre ni verificar que una revisión realmente ocurriera. La persona responsable debe confirmar el alcance, revisar privacidad y aprobar la entrada antes de publicarla.

**Siguientes tareas humanas:** cuando haya una revisión real, registrar fecha y alcance, documentar evidencia y decisiones, revisar el texto por privacidad y verificarlo con la persona revisora antes de incluirlo. Mantener el estado vacío hasta entonces.

## Paquete 10.68.0: pasar de las observaciones a decisiones documentadas

Se amplió la herramienta local de consolidación para agrupar por criterio las revisiones que requieren ajuste. Para cada observación, quien responde puede registrar prioridad, decisión, motivo, evidencia necesaria y estado de seguimiento. También puede redactar una síntesis y una conclusión con límites, y descargar un informe Markdown que separa recuentos e interpretación manual.

La herramienta no elige qué observación aceptar ni convierte una respuesta en un hallazgo. Los comentarios originales no se copian al informe. La matriz CSV y el informe sí incluyen los textos que la persona escriba en sus campos; la interfaz lo advierte y recomienda evitar identificadores antes de compartirlos. Todo permanece en memoria hasta cerrar o recargar la página.

**Límite:** el borrador es solo una estructura de trabajo. No acredita que se haya hecho una revisión externa ni que la síntesis sea correcta. El número de respuestas, su alcance y los posibles conflictos deben describirse tal como ocurrieron.

**Siguientes tareas humanas:** importar únicamente revisiones recibidas de verdad; leer comentarios y contrastar las observaciones; acordar decisiones con su evidencia; revisar el borrador y quitar datos identificativos; y obtener aprobación independiente antes de publicar conclusiones.

## Paquete 10.67.0: consolidar revisiones sin subir los archivos

Se añadió una herramienta de navegador para importar hasta 15 respuestas JSON del formulario de revisión. Comprueba el formato, limita el tamaño y rechaza duplicados exactos. Resume cuántas personas evaluaron cada área y cómo se distribuyen las respuestas por criterio; también crea un CSV para seguir los puntos que se marcaron «Requiere ajuste».

Los archivos y comentarios se procesan solo en memoria de esta sesión. El resumen y el CSV omiten nombres, entidades, relaciones declaradas, comentarios textuales y nombres de archivo. Los comentarios pueden consultarse en pantalla para lectura humana. La herramienta no recomienda prioridades ni aplica cambios automáticamente.

**Límite:** los recuentos describen únicamente los archivos seleccionados y no representan a una población. Un estado marcado por un revisor no es por sí solo un hallazgo confirmado; una persona debe leer los comentarios y decidir cómo responder.

**Siguientes tareas humanas:** invitar a especialistas, revisar los comentarios, priorizar las propuestas con evidencia, decidir qué corregir y completar la hoja de seguimiento. Después, actualizar el registro público solo con revisiones efectivamente realizadas.

## Paquete 10.66.0: facilitar la revisión de especialistas

La página de transparencia ofrece ahora un formulario para que especialistas externos devuelvan sus comentarios por separado: método y estadística, interpretación futbolística, y fuentes y derechos. Se puede evaluar solo el área propia, indicar conflictos de interés y dejar sin evaluar el resto. El formulario descarga una copia JSON en el dispositivo, sin enviar ni guardar las respuestas en el sitio.

Las pruebas confirman que el archivo contiene las respuestas elegidas, identifica los apartados no evaluados, se puede borrar antes de descargar y funciona en vista móvil. La página pasa la auditoría automática de accesibilidad y no realiza solicitudes a otros dominios.

**Límite:** el formulario organiza el trabajo pendiente; no convierte comentarios propios o automáticos en una revisión independiente. El estado seguirá pendiente hasta registrar una revisión real, su fecha, su alcance y los cambios solicitados. La devolución por correo es voluntaria y muestra la dirección remitente.

**Siguientes tareas humanas:** invitar a especialistas independientes y a lectores aficionados; valorar los comentarios; aplicar los cambios acordados; y actualizar el registro solo con revisiones efectivamente realizadas.

## Paquete 10.65.0: impedir que páginas e informes queden desfasados

Se incorporó una auditoría que toma las muestras y métricas de los JSON agregados y comprueba que las cuatro páginas de resultados y sus PDF muestran los mismos valores. El control incluye pases, partidos, métricas Brier publicadas y AUC; además coteja que el texto principal de cada página refleje si el modelo superó o no la referencia. Si detecta una diferencia, señala el documento y el valor que falta. Se ejecuta en CI una vez regenerados los informes.

**Límite:** esta comparación detecta discrepancias de publicación, no demuestra que los cálculos, las definiciones o las decisiones metodológicas sean correctos.

**Siguientes tareas humanas:** solicitar revisión independiente de las etiquetas y del diseño estadístico; revisar con una persona especialista qué utilidad tendría cada resultado para una pregunta de club concreta; y confirmar las condiciones de uso y atribución antes de una difusión amplia. No marcar ninguna como cerrada hasta registrar quién revisó qué, cuándo y con qué observaciones.

## Paquete 10.64.0: descargar y verificar el expediente de transparencia

La página de transparencia ofrece ahora un PDF apaisado con datos, resultados, permisos declarados y revisiones pendientes. Se genera desde la página y se compara con los JSON fuente: quince muestras y métricas deben coincidir antes de aceptar el archivo. La integración continua verifica el documento versionado, lo regenera y audita la estructura de los 15 PDF del Aula.

**Siguiente trabajo humano:** siguen pendientes la revisión futbolística, estadística y de derechos, además de la prueba con aficionados. El informe no marca ninguna como completada y no sustituye esas revisiones.
## Paquete 10.63.0: publicar el estado de método, fuentes y revisión

Se añadió una página pública que reúne las fuentes empleadas, el tamaño de las muestras y las cifras principales de los cuatro análisis. Cada resultado aparece junto a su límite: el examen de LaLiga se consultó durante el desarrollo, la prueba inglesa comparte temporada y proveedor, el piloto DFL cubre siete partidos y Afriskaut no superó las referencias sencillas. La página indica expresamente que StatsBomb no se ha utilizado y que su autorización sigue pendiente.

La página se enlaza desde la guía y desde la página de fuentes, entra en el sitemap y en la auditoría automática de accesibilidad. Incluye la descarga del registro detallado, donde se mantienen pendientes las revisiones externas. No se asignan firmas ni se presenta una licencia declarada como autorización para usos distintos.

**Siguiente trabajo humano:** obtener las revisiones futbolística, estadística y de derechos; hacer una prueba de lectura con aficionados; registrar quién revisó qué y qué cambios pidió. Hasta entonces, los estudios siguen siendo exploratorios y el Aula conserva el aviso beta.

## Paquete 10.59.0: comprobar la transferencia y corregir una orientación

Se añadió una evaluación del modelo ajustado con LaLiga 2017/18 sobre los eventos publicados por Afriskaut. En 85 partidos interpretables y 26.815 pases, el modelo obtuvo Brier 0,1809. Las referencias sencillas por zona y global obtuvieron 0,1767 y 0,1751. **El modelo no las superó en esta muestra.** Es una conclusión concreta y útil: un modelo debe compararse con reglas simples y una cifra peor también se comunica.

La primera puntuación se descartó al detectar que el campo `left` se había leído al revés. El código oficial de utilidades interpreta `left` como ataque de izquierda a derecha. La lectura corregida coincide con la portería final de 275 de 276 goles utilizables (99,6 %). Como el error se descubrió tras la primera puntuación, la revisión no es ciega ni confirmatoria; esto queda explicado en el informe y protocolo.

El paquete incluye página accesible, PDF descargable, código reproducible, protocolo correctivo, auditoría de orientación, pruebas y atribución. No se suben los datos brutos ni se publican datos personales. La licencia declarada por el repositorio es Apache 2.0; sigue pendiente una revisión humana de privacidad y derechos de terceros. StatsBomb no se ha utilizado.

**Siguiente trabajo:** solicitar revisión externa de la interpretación del proveedor y del tratamiento de los campos personales; después, preparar una evaluación temporal con más partidos y protocolo fijado antes de examinar las predicciones. No se debe presentar este resultado como una conclusión sobre el rendimiento general de los modelos ni sobre utilidad para clubes.
## Paquete 10.58.0: comprobar si las probabilidades se parecen a lo ocurrido

El piloto DFL ahora muestra una lectura de calibración: el modelo asignó en promedio un 83,0 % de probabilidad de completar el pase y se completó el 80,3 % de los pases incluidos. La diferencia observada fue de −2,7 puntos porcentuales. La página desglosa además los resultados en cinco intervalos fijos; el tramo 20–40 % solo contiene un pase y queda advertido como insuficiente para sacar conclusiones. Se indica expresamente que este diagnóstico y los intervalos se añadieron después de la evaluación principal y no formaban parte del protocolo.

La calibración responde a una pregunta distinta del Brier. Un Brier menor indica que, en conjunto, las probabilidades quedaron algo más cerca de los resultados; no garantiza que el porcentaje medio previsto coincida con la frecuencia observada. Los 5.241 pases pertenecen a siete encuentros, así que los recuentos por pase no equivalen a miles de partidos independientes. Esta lectura es descriptiva y no permite inferir el comportamiento en una temporada.

**Siguiente trabajo:** obtener una muestra más amplia con permiso documentado, separar los cambios de temporada, competición y proveedor, y fijar las métricas antes de examinarla. Para evaluar utilidad en un club también habrá que definir una decisión concreta y compararla con el proceso habitual. StatsBomb sigue sin autorización y no se utiliza.

## Paquete 10.57.0: comprobar el peso de cada partido

Se añadió una lectura complementaria del piloto DFL para comprobar si el pequeño descenso del Brier depende de que algunos encuentros aporten más pases que otros. La media por partido, con el mismo peso para cada uno, fue 0,1586 para el modelo y 0,1601 para la referencia por zona. También se recalculó la diferencia total siete veces, omitiendo un encuentro distinto en cada cálculo; el resultado siguió favoreciendo ligeramente al modelo en los siete casos.

Este diagnóstico se calculó después de evaluar el modelo y no estaba en el protocolo. Se limita a reponderar siete partidos; no es un intervalo de confianza ni evidencia independiente. El hallazgo sigue siendo pequeño y exploratorio.

**Siguiente trabajo:** no se puede resolver con más cálculos sobre los mismos siete partidos. Hace falta conseguir una temporada completa de eventos con permiso expreso para analizar y publicar resultados. Antes de abrir esos archivos, fijar un protocolo temporal con referencias, métricas y criterio de éxito; después solicitar revisión independiente del diseño y de la interpretación futbolística. StatsBomb sigue sin autorización y no se utiliza.

## Paquete 10.56.0: llevar el modelo a otra temporada y proveedor

Se incorporó un piloto oficial DFL de siete partidos alemanes de 2022/23. El modelo entrenado con 318.722 pases de LaLiga 2017/18 se evaluó sin reajuste en 5.241 pases. El Brier fue 0,1563 frente a 0,1578 de la referencia por zona, una reducción de cerca del 0,99 %; el modelo quedó por debajo en cinco de los siete partidos y su AUC fue 0,588. La diferencia es pequeña.

La muestra no permite separar el efecto de cambiar de temporada, liga y proveedor. Los datos se publicaron con licencia CC BY 4.0 y el artículo declara que la DFL autorizó su publicación. Se conservan fuera del sitio los XML y se muestran sus huellas. La aclaración de campos se fijó después de revisar la estructura del XML y antes de puntuar el modelo; por eso el trabajo se describe como piloto exploratorio, no como preregistro ciego.

**Límite:** siete partidos no representan una temporada y no son evidencia suficiente de rendimiento estable o utilidad para clubes. La siguiente mejora que requiere acción humana es obtener acceso documentado a una temporada completa de eventos con permiso de análisis y publicación; entonces se puede fijar una evaluación temporal realmente independiente. Un conjunto reciente de procedencia o permisos sin aclarar no se incorpora al estudio.

## Paquete 10.55.0: comprobar calibración y variación entre partidos

El informe ahora enseña qué significa calibrar una probabilidad, compara las medias previstas con los porcentajes observados y desglosa los resultados en 380 partidos. El modelo tuvo menor Brier en 368 partidos y la referencia por zona en 12. La media prevista del modelo fue 82,85 % frente a un 82,54 % observado; en esa medida agregada, la referencia quedó ligeramente más cerca (82,77 %). El informe explica ambas observaciones para no confundir menor Brier con mejor calibración global.

Estos diagnósticos se calcularon después del resultado principal. Quedan marcados como descriptivos y no modifican el protocolo fijado ni el modelo. Se corrigió además la huella SHA-256 mostrada en la página y se añadió una comprobación para evitar diferencias entre protocolo, JSON y texto publicado.

**Límite:** sigue siendo una sola temporada, competición fuente y proveedor. Los 380 partidos describen variación dentro de esa temporada, no 380 temporadas independientes. El piloto DFL de 10.56.0 añade una fuente posterior pequeña; el siguiente paso es conseguir una temporada completa con derechos documentados y fijar un protocolo antes de abrir sus resultados.

## Paquete 10.54.0: comprobar la transferencia a otra competición

Se añadió una evaluación entre LaLiga y Premier League 2017/18 con protocolo fijado antes de calcular la muestra inglesa. El modelo obtuvo Brier 0,1381, frente a 0,1422 de la referencia por zona y 0,1441 de la referencia global; su AUC fue 0,623. La mejora relativa frente a la referencia principal es 2,9 %. Es una señal modesta de transferencia dentro de una misma fuente y temporada, no evidencia suficiente para decisiones de scouting. Se publican la página, el PDF, el protocolo, los datos agregados y el código.

La verificación local final obtuvo 34/34 pruebas Node, 324 pruebas Playwright aprobadas y ocho omisiones esperadas de generación PDF fuera de Chromium, además de 12 pruebas Python y la validación del PDF descargable. La reproducción contrastó de nuevo licencias y huellas SHA-256.

**Trabajo que sigue:** una persona analista independiente debe revisar el diseño y la interpretación futbolística. Después, antes de abrir otra temporada o fuente, hay que fijar nuevamente pregunta, variables, referencias, métricas y criterio de éxito. La fuente y sus permisos también deben verificarse; StatsBomb sigue sin autorización y no se usa en este paquete.

## Paquete 10.53.0: probar la herramienta con eventos abiertos y una evaluación temporal

- Se incorpora un flujo reproducible para los archivos de eventos, partidos y etiquetas de Pappalardo y Massucco (2019), con licencia CC BY 4.0 verificada por DOI en DataCite antes de descargar.
- Se analizaron 318.722 pases de LaLiga 2017/18. El corte por día reservó los 81 partidos más recientes; los eventos de un mismo partido no se reparten entre grupos.
- Una regresión logística usa solo la ubicación inicial; se excluye el destino posterior para reducir riesgo de fuga de información. Se compara con la tasa de acierto del ajuste.
- El informe presenta Brier, log loss, AUC, resultado por zona y un intervalo bootstrap pareado por partido. Los datos brutos no se versionan; el script verifica tamaño, licencia y SHA-256.
- Se incorpora un PDF etiquetado, enlazado desde la guía y con prueba automatizada del título, los resultados y la advertencia metodológica.
- El informe deja claro que se consultaron los resultados del examen durante el desarrollo: la evaluación temporal no es una confirmación independiente.
- Las cifras se regeneraron desde los archivos originales con las dependencias fijadas y licencia comprobada. La pasada integral final obtuvo 33/33 pruebas Node, 316/316 recorridos Playwright aprobados y ocho omisiones PDF previstas fuera de Chromium (324 ejecuciones), además de cinco pruebas Python y la verificación del PDF. La primera pasada detectó una aserción ligada a la redacción anterior; tras actualizarla, la suite completa pasó.

**Límite:** es un análisis exploratorio de una competición y una temporada. No es una validación independiente ni una herramienta de scouting. El paso siguiente es probar una especificación fijada en temporadas posteriores y someter la lectura a revisión metodológica y futbolística.

## Próximo paquete propuesto: validación independiente en otra temporada

1. Definir y registrar la pregunta, las variables, la referencia, las métricas y el criterio de mejora antes de calcular resultados en una nueva temporada.
2. Elegir otra temporada o competición con derechos comprobados; mantenerla intacta hasta cerrar el protocolo y registrar su huella.
3. Comparar con referencias futbolísticas útiles, revisar calibración, incertidumbre por partido y diferencias entre zonas; no decidir por AUC o una única cifra.
4. Pedir a una persona analista independiente que revise las decisiones de codificación, el corte temporal y la interpretación futbolística.
5. Si se plantea utilidad práctica, definir una decisión concreta y medir si el modelo la mejora frente al proceso habitual, incluyendo coste y errores.

La parte estadística puede automatizarse después de fijar el protocolo y obtener datos con permiso. Seleccionar una fuente adecuada, la revisión de fútbol y la decisión editorial requieren intervención humana.

## Paquete 10.52.0: extraer diagnósticos sin ocultar diferencias entre grupos

- El modelo compara cada caso reservado con la referencia y cuenta en cuántos queda más cerca cada método.
- El informe desglosa el MAE, los aciertos relativos y el error medio con signo por rol ficticio. Así se observa que el promedio puede esconder subgrupos con patrones distintos.
- La diferencia por rol se relaciona explícitamente con el generador artificial: no constituye un hallazgo futbolístico, pero muestra cómo detectar variables que faltan y formular una nueva hipótesis.
- La ficha JSON conserva los diagnósticos calculados y las pruebas comprueban que proceden de los casos reservados.
- Validación: 32/32 pruebas Node y 308 pruebas Playwright aprobadas; otras 8 comprobaciones PDF se omiten en Firefox y WebKit. El PDF de cinco páginas se revisó visualmente y pasó la comprobación de estructura y contenido.

**Próximo trabajo:** pasar de la demostración sintética a una herramienta de investigación con datos autorizados, evaluación temporal o por equipo, calibración e intervalos de incertidumbre. No se puede afirmar eficacia futbolística hasta realizar ese trabajo con un protocolo y datos apropiados.

## Paquete 10.51.0: cerrar el experimento con un informe trazable

- La página y el PDF desarrollan el diseño, el objetivo, las cuatro entradas y la división de los 240 perfiles ficticios (180 para ajuste y 60 para examen).
- Se añade el RMSE junto al MAE y se explica qué resumen ofrece cada cifra y por qué solo describe el examen sintético. Se declara que el generador ya incorporaba la relación que el modelo aprende.
- Se puede revisar el JSON, los datos y el código, y repetir el comando para regenerar la ficha técnica. El PDF lleva etiquetas, marcadores y metadatos comprobados.
- La suite obtuvo 32/32 pruebas Node aprobadas y 308 pruebas Playwright aprobadas; otras 8 se omitieron porque la generación PDF se ejecuta en Chromium.

**Próximo trabajo:** piloto didáctico con lectores, revisión metodológica independiente y comprobación de la versión desplegada. Este informe cierra la demostración didáctica; no una investigación empírica de fútbol. Para esa harían falta datos autorizados y una evaluación pertinente.

## Paquete 10.50.0: comprobar lo aprendido sin convertirlo en examen

- Se añadió un repaso de seis preguntas sobre qué aprende el modelo, para qué se separan los casos, cómo leer el MAE, qué permiten decir los datos sintéticos, por qué se usa una referencia y quién decide en un club.
- Cada respuesta presenta una explicación, acertada o no. Las preguntas incompletas también se señalan; se puede reiniciar y volver a intentarlo.
- No asigna una calificación ni guarda o envía respuestas. Se enlaza desde la guía, el recorrido paso a paso y el sitemap.
- Incluye pruebas de interacción, privacidad, adaptación móvil y accesibilidad automatizada en los cuatro proyectos de navegador.
- La suite de entrega obtuvo 32/32 pruebas Node aprobadas y 308 recorridos Playwright aprobados; otras 8 comprobaciones de exportación PDF se omitieron fuera de Chromium.

**Siguientes propuestas:** realizar el piloto con lectores y usar solo observaciones reales para revisar las preguntas; pedir revisión metodológica independiente; y comprobar el despliegue cuando se publique. No se inventan resultados del piloto y StatsBomb sigue sin autorizar sus datos.

## Paquete 10.49.0: convertir la idea en una ficha utilizable y compartirla mejor

- Se añadió una ficha web de cinco pasos para formular la pregunta, definir términos, anotar datos, reservar un examen, elegir una referencia y escribir límites.
- Se puede responder desde el teclado o imprimirla; no tiene botón de envío ni transmite información. El PDF cabe en una página A4 e incluye contacto y enlace de retorno al constructor.
- La guía docente ahora ofrece un glosario contextual y accesos al recurso web y al documento. La página principal también enlaza la ficha.
- Se revisaron las tarjetas de vista previa en todas las páginas incluidas en el manifiesto y se corrigió la comprobación de publicación para detectar URL sociales antiguas o externas.
- Se regeneró y validó el PDF docente con las nuevas rutas. El PDF táctico tiene una página A4, campos accesibles y enlaces corregidos; ambos documentos se revisaron visualmente.
- La suite final obtuvo 31/31 pruebas Node y 288/296 recorridos Playwright aprobados. Ocho exportaciones PDF se omiten fuera de Chromium. La prueba de accesibilidad y los cuatro recorridos de actividad pasan en los cuatro proyectos.

**Siguientes propuestas:** realizar el piloto de comprensión y usar sus observaciones reales para ajustar la ficha; pedir revisión metodológica y futbolística independiente; y preparar un ejemplo con datos abiertos solo tras verificar licencias y permisos. Las tareas que requieran participantes, criterio especializado o autorización siguen siendo humanas.

## Paquete 10.48.0: explicar a distintos públicos y plantear una pregunta investigable

- La guía docente ofrece dos recorridos, una primera aproximación con lenguaje cotidiano y otro para profundizar, sin asignar niveles por edad fija.
- Se añadió un constructor que combina fase, contexto y resultado para redactar una pregunta táctica. La página desarrolla qué definiciones, registros, reserva de partidos y referencias harían falta para responderla.
- La interacción solo opera en el navegador; no lee datos de partidos, no entrena un modelo y no almacena las selecciones.
- El PDF docente se amplió con estas secciones. Se regeneró en tres páginas A4 y se comprobó visualmente para evitar una página final casi vacía.
- **Pendiente humano:** revisar la adecuación didáctica con docentes y lectores aficionados. La guía no se ha contrastado aún con participantes.

**Siguientes mejoras propuestas:** una versión de la actividad lista para imprimir; un glosario breve junto al constructor; y, cuando haya permisos compatibles, un estudio separado con datos reales y revisión metodológica externa.

## Paquete 10.47.0: recursos para explicar y facilitar el aprendizaje

- La guía muestra un esquema animado del reparto sintético 240 → 180 perfiles para ajustar la fórmula y 60 perfiles para examinarla. El texto está disponible sin animación y el movimiento respeta la preferencia del dispositivo.
- Una tabla compara el perfil ficticio 005 (defensa) con el 185 (delantero). Señala coincidencias y diferencias y explica por qué dos casos fabricados no permiten juzgar posiciones ni futbolistas.
- La guía docente propone una sesión de 45 minutos, objetivos, una actividad breve por etapa, respuestas sugeridas y recomendaciones para no confundir asociación con causalidad.
- Se generó un PDF docente de dos páginas A4 con enlaces al recurso interactivo, metadatos, marcadores, idioma y etiquetas accesibles. Se revisó visualmente para evitar una página final vacía.
- La integración continua verifica y vuelve a generar los PDF docente y del recorrido. Las pruebas cubren móvil, Chromium, Firefox, WebKit y accesibilidad automatizada.

**Siguientes mejoras propuestas:** preparar una versión docente adaptable a distintas edades; añadir una actividad breve para construir una pregunta de análisis desde una situación táctica; revisar el material con docentes y aficionados; y estudiar una demostración real solo cuando haya datos abiertos con licencia compatible y atribución clara.

## Paquete 10.46.0: explorar una entrada y llevar el caso a un taller

- Se añadió un control que modifica la precisión de pase del perfil ficticio y actualiza la estimación de la fórmula. El resto de datos permanece fijo para aislar esa variación.
- La explicación enseña el cambio numérico, pero advierte que no es una observación real, una prueba de causalidad o una medida de habilidad.
- Se generó una ficha imprimible A4 de una página con entradas, fórmula, valor reservado, diferencia individual, MAE y una pregunta para conversar.
- La comprobación del PDF valida una página, tamaño A4, metadatos, idioma, marcadores, etiquetas accesibles y enlaces al sitio y al correo.
- La integración continua verifica el PDF guardado y lo vuelve a generar desde el HTML.

**Verificación automática:** 30/30 pruebas Node y 256/264 recorridos Playwright aprobados. Ocho exportaciones PDF se omiten fuera de Chromium. La accesibilidad automatizada no sustituye una revisión manual con lectores de pantalla. La versión queda preparada en el repositorio de trabajo; no se ha desplegado. StatsBomb aún no ha autorizado sus datos y el ejemplo continúa siendo sintético.

### Siguientes mejoras propuestas

1. Añadir una comparación visual entre perfiles y advertir cuándo se comparan roles distintos.
2. Incluir una breve animación accesible que muestre entrenamiento y examen sin confundirlos con datos reales.
3. Preparar una versión de la ficha para docentes con objetivos, duración y respuestas orientativas.
4. Cuando existan permisos claros, desarrollar un ejemplo real reproducible con datos abiertos y atribución.
5. Revisar la actividad con lectores y registrar sus observaciones sin identificarles.

## Paquete 10.45.0: un caso explicado de principio a fin

- Se añadió un perfil inventado del conjunto de examen y se muestran sus cuatro entradas: precisión de pase (87 %), pases progresivos (8), conducciones (2) y pases de creación (1), siempre por cada 90 minutos cuando corresponde.
- El diagrama muestra los aportes aproximados de la fórmula: parte de 64,74 y combina +5,83, +3,09, −1,53 y −0,82 para producir la estimación 71,31.
- Después se revela el valor ficticio reservado (68) y se calcula su error absoluto (3,31). La explicación distingue ese error individual del MAE 3,80, que promedia los 60 casos.
- La página y el PDF aclaran que el perfil no representa al grupo ni a un jugador real. La ficha JSON descargable conserva los valores exactos y sus pruebas los contrastan con los datos del modelo.
- Se preserva la separación metodológica: primero se estima con las entradas; el valor reservado se usa después para calcular el error.

**Verificación automática:** 30/30 pruebas Node y 220/228 recorridos Playwright. Ocho exportaciones PDF se omiten fuera de Chromium. El documento final tiene siete páginas A4 y conserva sus etiquetas, el glosario y dos enlaces públicos.
## Paquete 10.44.0: guía ampliada y glosario para lectores

- Se añadieron definiciones claras de 16 términos y ejemplos vinculados a los 240 perfiles ficticios, a los 180 perfiles de ajuste, al examen de 60 casos, al MAE y a la referencia sencilla.
- En la web, el glosario queda plegado para mantener el recorrido ligero. En el PDF y en la impresión se abre y presenta sus términos en dos columnas.
- El actualizador del manifiesto calcula fecha, perfiles, marca de datos sintéticos y huella directamente desde los archivos preparados para Git; una prueba coteja los valores antes de publicar.

**Verificación automática:** 30/30 pruebas Node y 216/224 recorridos Playwright. Ocho exportaciones PDF se omiten fuera de Chromium. El PDF final tenía seis páginas A4.
## Paquete 10.43.0: enlaces válidos y revisión automática del PDF

- El documento se generaba desde un servidor local y convertía los enlaces relativos del pie en direcciones `127.0.0.1`. El lector no podía abrirlas fuera del equipo de generación.
- El generador ahora transforma únicamente las rutas locales del Aula en direcciones `https://lineadepase.com/aula/` y rechaza enlaces locales inesperados o destinos fuera de la lista permitida.
- Añadí comprobaciones de metadatos editoriales, idioma, páginas A4 no vacías, cinco enlaces, marcadores y estructura PDF con etiquetas de encabezado, lista y enlace.
- La integración continua verifica el PDF publicado en el repositorio y ejecuta de nuevo el generador desde el HTML.

**Verificación automática:** 29/29 pruebas Node y 212/220 recorridos Playwright. Ocho omisiones corresponden a exportaciones PDF que se prueban en Chromium. El PDF versionado y el regenerado superan la validación estructural y de enlaces.

## Paquete 10.42.0: acceso directo al PDF desde la guía principal

- En la sección que explica cómo se utiliza el machine learning en un club, añadí dos opciones hermanas: seguir el ejemplo en la web o descargarlo como PDF.
- La descarga lleva un nombre de archivo claro y se valida tanto el enlace como la cabecera del PDF en el servidor local.
- La versión de la ficha metodológica se sincroniza con la versión declarada del Aula.
- Queda pendiente comprobar la descarga pública después de integrar y desplegar la carpeta del Aula.

**Verificación automática:** 29/29 pruebas Node y 212/220 recorridos Playwright. Ocho omisiones corresponden a exportaciones PDF que se comprueban en Chromium; los 26 recorridos específicos ejecutables pasan en cuatro proyectos de navegador.

## Paquete 10.41.0: guía PDF y modo de impresión

- La guía de seis pasos incorpora una descarga PDF directa y un botón para imprimir desde el navegador.
- El modo de impresión recupera la portada que ocultaba la hoja general del sitio, abre los pasos durante la impresión y restaura después el estado de cada desplegable.
- El PDF incluye el aviso beta, una respuesta explicada, metadatos editoriales, estructura etiquetada y marcadores. Un generador valida varias secciones y los resultados sintéticos antes de copiarlo a la carpeta pública.
- Queda pendiente que la persona titular revise la legibilidad del PDF impreso en su dispositivo y confirme que el documento puede integrarse con la versión final del Aula.

**Verificación automática:** 29/29 pruebas Node y 208/216 recorridos Playwright. Ocho omisiones corresponden a exportaciones PDF que se comprueban en Chromium; la nueva guía pasa sus 22 recorridos ejecutables en los cuatro proyectos de navegador.

## Paquete 10.40.0: del dato a la decisión

- Nueva guía breve que recorre seis etapas del modelo sintético del Aula: pregunta, procedencia y permisos, variables, ajuste, examen y uso responsable.
- Explica las 240 filas inventadas, su separación en 180 perfiles de ajuste y 60 de examen, y las cuatro señales de entrada.
- Aclara el MAE de 3,80 pases por 90 frente a 5,62 de una referencia sencilla, sin convertirlo en porcentaje ni en garantía para casos futuros.
- Añade una comprobación interactiva, respuesta razonada para quien navega sin JavaScript y enlace desde la guía principal. La URL también figura en el sitemap.
- StatsBomb no forma parte del ejemplo; su autorización sigue pendiente.

**Verificación automática:** 29/29 pruebas Node y 186/192 recorridos Playwright. Las seis omitidas corresponden a exportación PDF fuera de Chromium. Las 16 pruebas específicas de esta guía pasan en cuatro proyectos y la auditoría automática de accesibilidad pasa en escritorio y móvil.

## Propuestas para los siguientes paquetes

1. **Revisión formativa con aficionados.** Comprobar si personas sin experiencia en análisis pueden explicar qué significan los 3,80 pases por 90 y por qué el examen se separa del ajuste. Hacer cambios a partir de las dudas observadas; no presentar cinco participantes como una muestra representativa.
2. **Revisión externa de método y contenido.** Pedir a una persona con experiencia en estadística aplicada y a otra en análisis futbolístico que revisen el ejemplo, la comparación con la referencia y el lenguaje didáctico.
3. **Investigación con fútbol real solo tras obtener permisos.** Registrar las licencias y su alcance, definir una pregunta, separar una evaluación temporal y solicitar revisión técnica independiente. StatsBomb queda fuera hasta recibir autorización escrita.

## Paquete 10.39.0: variación del tamaño de la muestra

- La actividad reutiliza los 60 errores absolutos del examen sintético y forma remuestras de 5, 15 y 60 casos.
- Cada tamaño se simula 200 veces con reemplazo; la página presenta media, mediana, percentiles 10 y 90 y una banda visual. El modelo no se vuelve a entrenar.
- Se distingue el rango P10–P90 de un intervalo de confianza y se limita la lectura a las mismas observaciones inventadas.
- La experiencia incluye controles, tabla de respaldo sin JavaScript, anuncio accesible y comprobaciones en escritorio y móvil.

**Verificación automática:** 28/28 pruebas Node y 166/172 recorridos Playwright. Las seis pruebas omitidas corresponden a exportación PDF fuera de Chromium. Las 16 pruebas específicas del ejercicio pasan en cuatro proyectos.

## Paquete 10.37.0: ficha técnica legible por máquina

- Se añadió `ficha-modelo.json`, generada directamente desde el modelo y la versión declarada del sitio.
- Incluye procedencia y tamaño de los datos, objetivo, variables, método, división, referencia, métricas con precisión completa, cobertura observada, huella SHA-256 y límites explícitos.
- La ficha explicada enlaza el archivo y la página de conclusiones permite descargarlo. Una prueba verifica sus valores y que la generación es determinista.
- No se añadieron datos reales ni se modificó el entrenamiento, el examen ni las conclusiones de la simulación.

**Verificación automática:** 24 pruebas Node aprobadas. Playwright suma 138 recorridos aprobados y 6 omitidos de 144: suite completa de 140 más cuatro recorridos de descarga JSON, uno por proyecto. Las seis omisiones son de impresión PDF fuera de Chromium.

## Qué aporta esta entrega

- Nueva página práctica que explica cómo pasar de una pregunta futbolística a un plan de evaluación responsable.
- Plantilla de investigación ampliada, con campos concretos para derechos, fecha de corte, variables, división de datos, métricas, incertidumbre y revisión humana.
- Enlaces desde la guía y las conclusiones, botones sociales con los iconos compartidos del sitio y entrada correspondiente en el sitemap.
- La página deja claro que StatsBomb no ha autorizado sus datos y que el ejemplo actual sigue siendo sintético.
- Nueva guía de fuentes gratuitas: resume las condiciones declaradas por StatsBomb, Metrica Sports, SkillCorner y 11footy. Distingue la licencia del código de la licencia de los datos y no incorpora archivos de terceros.

- Se añadió el validador local de CSV con una muestra inventada, límites de tamaño y comprobaciones de columnas, coordenadas y duplicados. No sube el archivo ni entrena un modelo.

- El validador permite imprimir un informe de revisión sin las filas originales e incluye una guía breve en HTML y PDF con explicaciones y límites.
- El validador ahora detecta cabeceras adicionales que deja sin revisar, exige el par de coordenadas finales y rechaza texto añadido después de cerrar una celda entrecomillada. En archivos muy problemáticos mantiene los recuentos completos y limita las descripciones almacenadas para que la página responda con fluidez.
- El formato se documenta con un esquema JSON versionado que descarga la página. El núcleo y el selector de archivos obtienen sus columnas y límites del mismo objeto, y una prueba confirma que el JSON público no se separa de esas reglas.
- Para regenerar el artefacto descargable: `node aula/pruebas/generar-esquema-csv.cjs`. El manifiesto de publicación incorpora su huella SHA-256 junto al código y el documento JSON.

## Ruta priorizada

### 1. Cerrar la revisión de la beta educativa

**Trabajo automatizable**

- Ejecutar la suite de publicación y los recorridos de navegador sobre el contenido final antes de integrar la versión.
- Comprobar enlaces, documentos descargables, manifiesto, vistas previas sociales y respuestas HTTP después del despliegue.
- Revisar que la explicación de privacidad coincida con los servicios, scripts y registros activos en el dominio.

**Trabajo de la persona titular o revisora**

- Aprobar las cifras, el texto de conclusiones y las seis láminas del carrusel.
- Recorrer el sitio con teclado, ampliación de texto y, si está disponible, un lector de pantalla en un dispositivo real.
- Decidir si se publica esta actualización beta y qué canales se usarán.

**Criterio de cierre:** cambios aprobados, comprobaciones registradas y versión desplegada con enlaces y descargas accesibles. La publicación seguirá describiéndose como recurso educativo, no como modelo validado para clubes.

### 2. Comprobar la comprensión con lectores

**Trabajo de la persona moderadora:** realizar el guion de `protocolo-piloto.md` con cinco personas adultas aficionadas al fútbol, sin pedir datos identificativos ni sugerir respuestas. Registrar las dudas reales y el número de participantes.

**Trabajo editorial:** corregir las frases que hayan provocado confusión y volver a revisar esas tareas con lectores. Describir el resultado como una prueba formativa pequeña; no como encuesta representativa ni validación científica.

**Criterio de cierre:** observaciones anonimizadas, cambios trazables y limitaciones explicadas. El piloto aún no se ha realizado.

### 3. Mejorar la accesibilidad con revisión humana

- Revisar estructura de encabezados, nombres de controles, foco, contraste, ampliación al 200–400 % y lectura con tecnología de asistencia.
- Probar tablas, gráficos, cuestionarios, impresión, Word y PDF en los dispositivos que use la audiencia.
- Corregir las barreras detectadas y volver a comprobarlas. Las auditorías automáticas ayudan, pero no certifican por sí solas conformidad WCAG.

### 4. Investigar fútbol real, solo con derechos y un protocolo

Antes de analizar datos reales: definir la pregunta y la población; confirmar por escrito los derechos de análisis y publicación; fijar de antemano la separación temporal o por equipos, la referencia, las métricas, la incertidumbre y las condiciones para no usar el modelo. Limitar StatsBomb Open Data a análisis no comerciales con atribución y logotipo; pedir autorización escrita para cualquier otro uso.

**Criterio de cierre:** protocolo fechado, datos autorizados, evaluación separada de los datos de entrenamiento, resultados reproducibles y revisión técnica independiente. Una asociación no demuestra causalidad ni utilidad práctica.

### 5. Medir utilidad en una tarea concreta de club

Solo después de validar el método con datos autorizados, comparar una tarea definida —por ejemplo, priorizar clips para revisión— con el proceso habitual. Medir tiempo, consistencia y errores; no atribuir cambios en resultados deportivos al modelo sin un diseño que permita sostenerlo.

## Próximo paquete propuesto: catálogo de fuentes y evaluación con datos autorizados

**Trabajo automatizable**

- Añadir un registro versionado de fuentes con licencia, atribución, fecha de consulta y alcance confirmado para uso local, derivados y publicación.
- Ampliar el validador para permitir mapeos configurables solo después de comprobar permiso y documentar las definiciones de cada proveedor.
- Preparar un flujo reproducible de evaluación temporal, una referencia sencilla y un informe con métricas, muestra y límites, sin publicar filas originales.

**Trabajo humano imprescindible**

- Obtener autorización escrita cuando la licencia no cubra con claridad el almacenamiento, el análisis o la publicación prevista.
- Determinar si el modelo de la web implica uso comercial antes de considerar licencias no comerciales.
- Revisar las definiciones de los eventos y una muestra contra su documentación; la validación sintáctica no certifica que los datos describan el partido correctamente.

**Criterio de cierre:** permisos y definiciones registrados, evaluación separada y reproducible, revisión técnica independiente y decisión explícita sobre publicación.

## Estado y alcance

El Aula se plantea como beta educativa para el sitio; esta versión de trabajo no se ha desplegado ni se ha comprobado qué versión sirve el dominio. La demostración principal usa perfiles sintéticos. Se añade aparte un análisis exploratorio de eventos abiertos de una temporada de LaLiga: no valida el modelo para scouting, no evalúa jugadores y no respalda recomendaciones deportivas. StatsBomb no ha autorizado el uso de sus datos y no se ha utilizado.

Node obtuvo 32/32 pruebas aprobadas. Playwright obtuvo 308 aprobadas y 8 omitidas de 316; las omisiones corresponden a exportaciones PDF validadas en Chromium. La ficha táctica y su revisión automática de accesibilidad pasan en cuatro proyectos. Siguen pendientes la revisión didáctica humana, el piloto y las comprobaciones del despliegue.

Para el estado detallado antes de publicar, consulta `LISTA_PUBLICACION.md`. Para el historial de cambios, consulta `correcciones.html` y `README.md`.
