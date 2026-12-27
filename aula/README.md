# Línea de pase — aula de machine learning

## Paquete 10.79.0 · Amenaza espacial

El estudio estima el valor de zonas del campo mediante secuencias cortas de pases y tiros. Se evalúa en fechas posteriores de LaLiga y en Serie A de 2017/18. La comparación con una referencia por zona no muestra una mejora clara de Brier.

El [método](investigacion-real/metodo-amenaza.md) documenta la aproximación de posesiones, los límites y la reproducción. El [explorador](amenaza.html) muestra la cuadrícula y perfiles históricos con intervalos orientativos.

## Paquete 10.78.0 · Comparación de perfiles

El explorador permite comparar perfiles históricos por demarcación con tres enfoques y preparar una lista de observación con notas imprimibles. La evaluación contrasta modelos por origen, equipo, tipo de pase y rival. El comparador usa equipo y tipo para describir perfiles. La mejora por pase y la estabilidad individual se analizan por separado.

El [método](investigacion-real/metodo-perfiles.md) documenta los cálculos y sus límites. Los resultados corresponden a LaLiga 2017/18 y no acreditan capacidad para recomendar fichajes actuales.

## Paquete 10.77.0 · Perfiles históricos de pase

El explorador compara 344 perfiles elegibles de LaLiga 2017/18 por demarcación general. Permite buscar futbolistas y consultar minutos, precisión, progresión e incertidumbre. Una comprobación temporal exploratoria compara la estabilidad del orden antes y después del corte. Los resultados sirven para orientar la revisión de vídeo y requieren validación en temporadas posteriores.

El [método reproducible](investigacion-real/metodo-perfiles.md) explica los cálculos, las limitaciones y la atribución. Los archivos originales permanecen fuera del sitio.

Entrega técnica 10.77.0, del 15 de diciembre de 2026. Beta educativa. Titular declarado: Ángel Marqueta Alonso. Contacto: contacto@lineadepase.com.

## Novedades de 10.76.0
- La guía de fuentes explica que el acuerdo de StatsBomb distingue entre compartir análisis públicamente, redistribuir los datos y explotar comercialmente datos o resultados derivados.
- Se especifica que no se ofrecerán eventos StatsBomb brutos en CSV, JSON ni paquetes de descarga; una conversión de formato no cambia que sigan siendo datos originales.
- El uso público no comercial se plantea dentro del acuerdo: atribución y logotipo visibles, publicación solo de resultados agregados y sin registros descargables. El estudio xG presenta solo resultados agregados de StatsBomb.
- Si la web o el análisis incorporan publicidad, patrocinios u otra monetización, se requiere confirmar por escrito que ese contexto está permitido.
- Un control del flujo de trabajo rechaza la validación del Aula si detecta ficheros CSV/JSON y paquetes de origen identificables de StatsBomb.
- El inventario oficial de StatsBomb cuenta 80 pares competición-temporada y 426 partidos con archivos 360, y propone una evaluación justa del modelo con y sin 360 sobre los mismos remates.
- El estudio xG y 360 procesó 293 partidos y publicó una página local de resultados agregados. Euro 2024 no mostró una mejora clara al añadir 360.
- La carga de variables xG usa `statsbombpy` sin credenciales: distancia, ángulo, características del remate y resúmenes geométricos 360. El ensayo técnico de un partido empareja correctamente tiros y frames sin exportar filas.
- La evaluación Wyscout de cinco ligas se completó. El modelo obtuvo menor Brier que la referencia por zona en las cinco pruebas de 2017/18. La página local explica sus límites.


## Novedades de 10.74.0
- Se preparan cuatro fichas imprimibles con la muestra, la separación entre ajuste y examen, las métricas y el límite principal de cada estudio.
- Un esquema sencillo hace visible por qué las pruebas temporal y entre fuentes responden preguntas diferentes.
- La página queda enlazada desde la portada, transparencia e investigación, e incluida en el sitemap.
## Novedades de 10.73.0
- La transparencia presenta una tabla comparativa con muestras, Brier, referencias, diferencias y límites principales. La tabla advierte que los cuatro conjuntos no son directamente clasificables entre sí.
- El glosario explica Brier, bootstrap por partido, intervalos de incertidumbre y prueba externa, y se enlaza desde la comparación.
- Una hoja descargable en blanco permite documentar revisiones externas y su seguimiento. No se incluyen respuestas ni resultados ficticios.
- La revisión automática contrasta las cifras de páginas y PDF con los resultados JSON.

## Novedades de 10.70.0
- La sección pública de revisiones se genera a partir del JSON aprobado y el control automático compara ambos contenidos para detectar páginas desfasadas.
- Las entradas se muestran en una tabla accesible con código, fecha, áreas, alcance, decisión, evidencia, cambios y estado. El generador escapa el texto para que contenido HTML introducido en un resumen no se ejecute.
- Se incorporan pruebas para el registro vacío, una revisión de ejemplo, valores inválidos y contenido HTML, sin añadir esos datos de prueba al registro real.
- Tras cambiar el registro, el flujo reproducible es: validar/generar la sección, actualizar el PDF de transparencia, ejecutar las auditorías y regenerar el manifiesto.

## Novedades de 10.69.0
- Se añade un registro público estructurado para informar revisiones independientes y decisiones acordadas. La entrega parte vacío y declara que no hay revisiones aprobadas para publicación; no afirma que no existan comentarios privados.
- Un control automatizado comprueba formato, versión, campos mínimos, identificadores duplicados y ausencia de campos específicos de identidad. También deja claro que una persona debe revisar cualquier texto libre para detectar datos identificativos o confidenciales.
- La página de transparencia ofrece la descarga del registro, y su PDF se regenera y contrasta con esa misma información.

## Novedades de 10.68.0
- La herramienta de revisiones agrupa los criterios marcados «Requiere ajuste» y permite registrar prioridad, decisión, motivo, evidencia y estado sin asociarlos con la identidad de una persona revisora.
- Las decisiones y los textos que se escriben solo viven en la sesión actual. La matriz CSV los incluye; revisa el contenido manual antes de compartirla porque puede identificar a alguien.
- Se puede redactar una síntesis y una conclusión con límites, y descargar un borrador Markdown que presenta los recuentos por separado y advierte que no son representativos ni confirman hallazgos.
- Los comentarios originales, nombres y entidades importados no pasan al borrador. El borrador requiere lectura, verificación y aprobación humana antes de difundirse.

## Novedades de 10.67.0
- Se añade una herramienta local para importar hasta 15 respuestas JSON de revisión externa, comprobar su formato y descartar duplicados exactos.
- El resumen descarga recuentos por área y criterio, cobertura de las revisiones y recomendaciones generales. Excluye identificadores, entidades, conflictos, nombres de archivo y comentarios.
- La plantilla CSV recoge los criterios marcados «Requiere ajuste» con códigos locales R01, R02 y siguientes. No propone por sí misma prioridades ni cambios: deja esa valoración a una persona.
- Los comentarios se pueden leer en la página, pero solo mientras siga abierta la sesión y nunca se copian al resumen o a la plantilla descargada.
- Se prueban la importación, el rechazo de formatos desconocidos, la deduplicación, las exportaciones, el reinicio, la accesibilidad y la vista estrecha. La emulación móvil comprueba la interfaz; no habilita descargas.

## Novedades de 10.66.0
- Se incorpora un formulario para revisión externa con bloques separados de método y estadística, interpretación futbolística y fuentes y derechos.
- Cada apartado puede dejarse sin evaluar. La persona puede incluir comentarios y una recomendación general sin completar campos de identidad.
- La respuesta se descarga como JSON en el dispositivo. El formulario no guarda datos ni hace envíos; incluye un aviso para revisar el archivo y tener presente que el correo revela la dirección remitente.
- La página de transparencia enlaza el formulario y aclara que la revisión solo se considera hecha cuando una persona la realiza y queda documentada.
- Se prueban la descarga local, el reinicio, la vista móvil, la ausencia de solicitudes externas y la accesibilidad automática.

## Novedades de 10.65.0
- Se añade una auditoría reproducible que compara pases, partidos, Brier y AUC visibles en las cuatro páginas de resultados y sus PDF con los JSON agregados. También comprueba que la lectura principal de cada página corresponda a si el modelo quedó por encima o por debajo de la referencia Brier.
- La comprobación se ejecuta en integración continua después de regenerar los PDF; informa exactamente qué publicación y qué cifra no coinciden.
- La revisión abarca LaLiga, Premier League, el piloto DFL y Afriskaut. Solo lee las páginas, los informes y resultados agregados; no necesita datos brutos.
- Esta comprobación reduce el riesgo de publicar cifras desactualizadas, pero no valida el diseño del estudio ni sustituye una revisión estadística, futbolística o de derechos.
- Para ejecutarla desde la carpeta raíz del repositorio: `python aula/pruebas/auditar-resultados-publicados.py`.

## Novedades de 10.64.0
- Se añade un informe PDF descargable de transparencia en formato A4 apaisado, generado desde la página pública para mantener una sola fuente editorial.
- El PDF incluye etiquetas, idioma, marcadores de navegación y metadatos editoriales. La revisión automática compara sus quince cifras de muestra y métricas con los cuatro JSON de resultados antes de aceptar el archivo.
- La integración continua verifica el PDF versionado, lo regenera desde la web y vuelve a auditar la estructura de los 15 documentos disponibles.
- Se comprueba también que la página publique y sirva el PDF como descarga correcta.
## Novedades de 10.63.0
- Se publica una página de transparencia que resume las fuentes, las muestras y las cifras principales con sus límites, y muestra sin ambigüedad qué revisiones humanas siguen pendientes.
- La página diferencia las comprobaciones automatizadas de una revisión independiente y señala que StatsBomb no se ha utilizado porque la autorización aún no ha llegado.
- Se enlaza la página desde la guía y desde la página de fuentes; también se añade al sitemap y a la auditoría automática de accesibilidad.
- Las pruebas comprueban cifras, enlaces, estado de permisos y adaptación móvil. La nueva página superó 12 comprobaciones de navegador, incluidas 4 auditorías WCAG 2.2 AA; las 37 pruebas Node del Aula también pasan. El registro detallado sigue marcando como pendientes las revisiones externas; no se inventan firmas ni validaciones.
## Novedades de 10.62.0
- La integración continua ejecuta también las pruebas de contraste de gráficas y navegación con teclado en sus perfiles de navegador.
- Se regeneran desde sus fuentes Markdown el manual de uso y la hoja rápida de lectura de cifras. Ambos PDF incorporan estructura etiquetada, idioma español y marcadores.
- Una auditoría común comprueba los 14 PDF públicos: etiquetas, idioma, título y autor, navegación por secciones y texto suficiente en cada página. El control es estructural; no sustituye una revisión con lector de pantalla.
- Se añade un registro explícito de métodos, fuentes, licencias declaradas y comprobaciones pendientes. Distingue los análisis exploratorios de las revisiones independientes, todavía no realizadas, y mantiene constancia de que StatsBomb no se ha utilizado.
- Revisión visual: el manual ocupa siete páginas y la hoja rápida una página A4; ambas se renderizaron y comprobaron.
## Novedades de 10.61.0
- Se audita el contraste de etiquetas y la descripción accesible de cuatro gráficas de resultados: LaLiga, Afriskaut, DFL y la comparación entre competiciones.
- Se comprueba el uso con teclado en cuatro páginas representativas, incluyendo enlace para saltar al contenido, destino válido, activación con Enter y foco visible en Chromium, Firefox, WebKit y vista móvil emulada (16 comprobaciones).
- Se corrige el PDF del piloto DFL: el enlace de «Volver arriba», que solo sirve en pantalla, provocaba una séptima página casi vacía. La versión regenerada queda en seis páginas y se revisó visualmente.
- La tablet Android estaba conectada, pero la política del entorno bloqueó la orden de depuración USB necesaria para abrir la página local; la revisión física queda pendiente. La vista móvil emulada sí se comprobó.

## Novedades de 10.60.0
- Se corrige el contraste de los títulos y controles sobre cabeceras verdes; el anillo de foco usa un color visible en esas superficies. Los tonos se guardan en variables comunes y las hojas de estilo reciben una nueva versión de caché.
- Se incorporan pruebas de contraste para títulos, controles y foco. Pasan en Chromium, Firefox, WebKit y vista móvil. La auditoría automática de accesibilidad pasó en 24 páginas y cuatro perfiles de navegador (96 comprobaciones).
- Se comprueban también la adaptación a una anchura de tableta y la salida impresa: en papel el título vuelve a tinta oscura sobre fondo blanco.
- La revisión visual automatizada en escritorio y móvil no mostró recortes ni pérdida de legibilidad en las cabeceras revisadas.
## Novedades de 10.59.0
- Se añade una evaluación exploratoria en eventos abiertos de Afriskaut: el modelo obtuvo Brier 0,1809 frente a 0,1767 de la referencia por zona y 0,1751 de la referencia global. En esta muestra no mejora las reglas sencillas.
- La primera puntuación se invalida porque la dirección `left` se había interpretado al revés. El código de orientación se contrasta con goles: coincidencia en 275 de 276 eventos utilizables (99,6 %). El resultado revisado no es ciego y se presenta como exploratorio.
- Se explica la muestra: 85 de 136 partidos, 26.815 pases, etiquetas ambiguas excluidas y datos brutos no publicados. Se añade una página pública, un informe PDF, protocolo correctivo, código reproducible y pruebas.
- La licencia declarada por el repositorio es Apache 2.0; antes de publicar, queda pendiente una revisión humana de privacidad y derechos de terceros. StatsBomb no se ha utilizado.
- Verificación de este paquete: 17/17 pruebas Node de publicación, 24 pruebas Python, 4/4 perfiles de navegador y 4/4 auditorías WCAG 2.2 AA para la página Afriskaut; el PDF accesible y la tarjeta social se generaron y validaron. No se repitió la suite completa del sitio.

## Paquete anterior 10.58.0 · diagnóstico de calibración DFL

- El piloto DFL muestra la probabilidad media estimada frente a la proporción de pases completados: 83,0 % y 80,3 %, respectivamente. Se explica la diferencia de 2,7 puntos y se desglosa por intervalos fijos.
- Se advierte que los intervalos son descriptivos, que uno contiene solo un pase y que 5.241 pases proceden de siete partidos; no son miles de partidos independientes.
- El análisis reproducible calcula los mismos valores y comprueba entradas vacías, probabilidades fuera de rango y los límites de los intervalos.
- Pendiente humano: revisión metodológica y futbolística independiente; hacen falta datos autorizados de más partidos para inferir sobre otras temporadas.

- El piloto DFL incorpora una comprobación complementaria del peso de cada encuentro: compara la media de Brier dando el mismo peso a los siete partidos y vuelve a calcular el resumen dejando fuera uno cada vez.
- La media por partido fue 0,1586 para el modelo y 0,1601 para la referencia por zona. Al excluir un encuentro cada vez, el Brier total del modelo siguió siendo menor en los siete recálculos.
- El informe identifica estas cifras como exploratorias y posteriores al resultado principal. No estaban en el protocolo fijado, no son un intervalo de confianza y no reemplazan una evaluación en una temporada completa.
- Se actualizó el informe, el PDF, las vistas sociales, la versión y las pruebas automáticas.
- Se incorporó al repositorio de trabajo el logotipo compartido del sitio para que el servidor local de revisión muestre la cabecera correctamente; el servidor entrega su formato WebP con el tipo de contenido correspondiente.
- Comprobación local: 36 pruebas Node y 18 pruebas Python pasaron. La suite completa de navegador aprobó 332 pruebas; 8 comprobaciones PDF quedaron omitidas fuera de Chromium. La comprobación de la página DFL volvió a pasar en cuatro proyectos.

## Novedades de 10.56.0

- Se incorpora un piloto de transferencia entre fuentes: el modelo ajustado con 318.722 pases de LaLiga 2017/18 se evaluó sin reajuste en 5.241 pases de siete partidos oficiales DFL de 2022/23.
- En esta muestra, el Brier del modelo fue 0,1563 y el de la referencia por zona 0,1578: una reducción aproximada del 0,99 %. El modelo tuvo menor Brier en cinco de los siete encuentros; su AUC fue 0,588, señal limitada.
- La fuente está publicada en Figshare con licencia CC BY 4.0 y el artículo declara que la DFL autorizó su publicación. El procesamiento verifica el DOI y licencia, descarga solo eventos y metadatos de los partidos fijados y deja el tracking y el vídeo sin descargar.
- Se publica protocolo con huella SHA-256, código reproducible, resultados agregados, página didáctica y PDF. La aclaración de los campos XML se hizo tras una inspección estructural inicial y antes de puntuar el modelo; el resultado se presenta como piloto exploratorio, no como prueba ciega preregistrada.
- El cambio de temporada, proveedor y competición ocurre a la vez. Siete partidos no representan una temporada y no permiten afirmar que la mejora se mantenga ni separar cuál de esos cambios afecta el resultado.
- Se añadió el acceso desde la portada y el plan de investigación, se actualizó el mapa del sitio y el registro editorial.
- El informe PDF se regeneró desde la página y pasó la revisión de contenido, etiquetas, marcadores y metadatos. El análisis conserva los XML fuera del repositorio.

## Novedades de 10.55.0

- El informe entre ligas incorpora un diagnóstico de calibración: compara la probabilidad media estimada con la frecuencia observada, ilustra los grupos en un gráfico y ofrece la tabla con su tamaño y sus porcentajes.
- También resume el Brier en cada partido: fue menor para el modelo en 368 de 380 encuentros. Se explicita que los partidos pertenecen a la misma temporada y no son 380 pruebas independientes.
- Ambos diagnósticos se calcularon después del resultado principal. Se identifican como descriptivos, no modifican el protocolo fijado ni reajustan el modelo. Una nota aparte documenta las cifras y las limitaciones.
- Se corrigió la huella SHA-256 mostrada en la página y se añadió una comprobación que la compara con el protocolo y el JSON publicado.
- Verificación final de esta entrega: 34/34 pruebas Node, 14 pruebas unitarias Python, 324 pruebas Playwright aprobadas y 8 comprobaciones PDF omitidas fuera de Chromium (332 ejecuciones). La nueva página también pasa en escritorio y móvil con Chromium, Firefox y WebKit. El PDF se regeneró y conserva marcadores, etiquetas, metadatos editoriales y las cifras principales.

## Novedades de 10.54.0

- Se amplía la prueba a otra competición: el modelo ajustado con 318.722 pases de LaLiga 2017/18 se evaluó, sin reajuste, en 328.657 pases de Premier League de la misma temporada y fuente.
- El protocolo se fijó antes del cálculo de los resultados ingleses y su SHA-256 se comprueba al ejecutar el análisis. Se publican el protocolo, el código y los resultados agregados.
- Frente a la referencia principal —tasas españolas por zona— el Brier pasó de 0,1422 a 0,1381 (reducción relativa del 2,9 %). Frente a la tasa global española, pasó de 0,1441 a 0,1381. La AUC fue 0,623.
- El PDF accesible y la página incluyen ambas referencias y explican que es una prueba entre ligas de la misma temporada y proveedor, no una validación independiente ni una herramienta de scouting.
- Fuente: Pappalardo y Massucco (2019), con atribución a Wyscout; eventos, partidos y diccionario de etiquetas consultados con licencia CC BY 4.0. No se usaron datos de StatsBomb.
- Pendiente humano: revisión metodológica y futbolística independiente; el próximo examen requiere otra temporada o fuente y un protocolo fijado antes de consultar sus resultados.
- Verificación de esta entrega: 34/34 pruebas Node; 324 pruebas Playwright aprobadas y 8 comprobaciones PDF omitidas fuera de Chromium (332 en total); 12 pruebas unitarias Python. Se regeneró y validó el PDF accesible y se reprodujeron los resultados con archivos locales cuyas licencias y SHA-256 se comprobaron.

## Novedades de 10.53.0

- Se incorpora un análisis exploratorio real con 318.722 eventos de pase de LaLiga 2017/18, publicados con atribución por Pappalardo y Massucco a partir de datos recopilados por Wyscout.
- El código comprueba por DOI la licencia CC BY 4.0, valida las descargas mediante SHA-256, conserva los archivos brutos solo localmente y separa los partidos por fecha.
- El examen temporal se compara con una tasa de éxito constante. El informe comunica Brier, AUC, diferencias por zona y límites; no publica clasificaciones individuales.
- El informe declara que los resultados del examen se consultaron durante el desarrollo; el corte no debe interpretarse como una validación confirmatoria independiente.
- La demostración principal sigue siendo sintética. El estudio abierto es un análisis separado, exploratorio y de una única temporada; no valida el modelo para scouting.
- Se incorpora una prueba del análisis con datos controlados a la integración continua; la descarga de la fuente no forma parte de CI.
- Validación final: 33/33 pruebas Node; 316/316 recorridos Playwright aprobados y 8 comprobaciones PDF omitidas fuera de Chromium (324 ejecuciones en total). La primera pasada encontró una aserción que esperaba una redacción anterior; se actualizó y la repetición integral pasó. Cinco pruebas unitarias Python, reproducción de cifras, licencias y PDF verificados.

## Novedades de 10.52.0

- El examen ahora desglosa cuántos perfiles sintéticos favorecen al modelo o a la referencia, el error medio con signo y los errores por rol ficticio.
- El informe muestra que el promedio global puede ocultar diferencias entre grupos y explica el origen conocido de estas diferencias dentro del generador.
- La ficha técnica incorpora el diagnóstico por rol para poder reutilizarlo y verificarlo. No se convierte en una recomendación ni en un resultado sobre fútbol real.
- Se conserva la advertencia: el modelo solo se prueba con datos sintéticos, en una partición no temporal y con el patrón incorporado artificialmente.
- Verificación final del paquete: 32/32 pruebas Node y 308 pruebas Playwright aprobadas; 8 exportaciones PDF se omiten fuera de Chromium.

## Novedades de 10.51.0

- La página de conclusiones ahora funciona como un informe de resultados: describe la pregunta didáctica, los 240 perfiles ficticios, la división 180/60, las variables y la referencia.
- Presenta MAE y RMSE para el modelo y la referencia en los mismos 60 perfiles, explica las unidades y diferencia el hallazgo de la demostración de cualquier conclusión sobre fútbol real.
- El PDF descargable se regenera desde la página con etiquetas, marcadores, metadatos editoriales y controles de contenido. Se amplía la validación de CI para comprobarlo.
- Las cifras se enlazan con el JSON técnico y el código que permite revisar el proceso; se conserva visible que la relación entre variables fue incorporada al generador sintético.
- Verificación de la suite completa: 32/32 pruebas Node aprobadas y 308 pruebas Playwright aprobadas; otras 8 se omitieron porque la generación PDF se ejecuta en Chromium.

## Novedades de 10.50.0

- Se incorporó una autoevaluación de seis preguntas para repasar entrenamiento, examen, MAE, datos sintéticos, referencia sencilla y decisión humana. Cada respuesta incluye una explicación.
- La persona puede corregir y reiniciar el ejercicio; las respuestas no se guardan ni se transmiten. La actividad se enlaza desde la portada y el recorrido paso a paso, y se incluye en privacidad, sitemap, accesibilidad y manifiesto.
- Verificación: 32/32 pruebas Node y 308 pruebas Playwright aprobadas; otras 8 comprobaciones de exportación PDF se omitieron fuera de Chromium. La autoevaluación y la auditoría de accesibilidad pasaron en los cuatro proyectos.

## Novedades de 10.49.0

- Se añadió una ficha táctica que guía paso a paso la formulación, las definiciones, los registros, el examen independiente, una referencia sencilla y los límites.
- La ficha se puede completar con teclado y no tiene envío; se ofrece también en PDF A4 de una página, con campos de respuesta, marcadores, etiquetas accesibles y enlaces.
- La guía docente incorpora un glosario breve junto al constructor y enlaces a la ficha web y su PDF. El Aula principal ofrece acceso directo a la actividad.
- Se actualizaron las imágenes de vista previa y sus versiones en las páginas incluidas en el manifiesto. La revisión de publicación ahora exige imágenes OG y Twitter alojadas en el Aula y alineadas con la versión.
- La guía docente se regeneró para conservar los enlaces a la ficha nueva. Verificación final: 31/31 pruebas Node; 288/296 recorridos Playwright, con ocho exportaciones PDF omitidas en motores distintos de Chromium. Las 24 comprobaciones nuevas de accesibilidad y actividad pasan en los cuatro proyectos.

## Novedades de 10.48.0

- La guía docente ofrece una explicación inicial y otra para profundizar, elegibles por experiencia y preguntas del grupo en lugar de asignarlas por edad fija.
- Se añadió un constructor local de preguntas tácticas que combina fase, contexto y resultado observable, y propone qué habría que definir, registrar y reservar para examinar una hipótesis.
- La actividad no consulta ni guarda información, no analiza partidos y no ejecuta un modelo; deja visible que son decisiones previas a un estudio.
- La guía PDF docente se amplió para incluir ambos recursos y ahora ocupa tres páginas A4 equilibradas, con contacto, marcadores, etiquetas accesibles e hipervínculos comprobados.
- Verificación automática: 30/30 pruebas Node y 264/272 recorridos Playwright; ocho verificaciones de generación PDF se omiten en Firefox y WebKit porque esas exportaciones se ejecutan en Chromium. La guía docente pasa sus cinco recorridos en los cuatro proyectos de navegador.

## Novedades de 10.47.0

- La guía paso a paso separa visualmente los 240 perfiles ficticios en 180 para el entrenamiento y 60 reservados para el examen. El movimiento es decorativo y se desactiva con la preferencia del dispositivo.
- Se incorporó una comparación tabular de dos perfiles inventados de posiciones distintas. El texto explica por qué las cifras no permiten ordenarlos ni representan a sus posiciones.
- Se añadió una guía docente de 45 minutos con objetivos, secuencia, preguntas de discusión, respuestas orientativas y notas para facilitar el taller.
- La guía docente se ofrece en web y como PDF A4 de dos páginas, con marcadores, etiquetas accesibles, idioma, metadatos y enlaces validados.
- La integración continua verifica ambos PDF y vuelve a generarlos desde sus páginas. La guía docente tiene pruebas de contenido, descarga y accesibilidad.
- Verificación automática: 30/30 pruebas Node y 256/264 recorridos Playwright. Ocho exportaciones PDF se omiten fuera de Chromium. El PDF largo tiene nueve páginas A4; la ficha docente ocupa dos.

## Novedades de 10.46.0

- El caso ficticio ahora incluye un control interactivo para variar la precisión de pase y ver cómo cambia la salida de la fórmula, con el resto de entradas fijo.
- La actividad aclara que mover una entrada no crea un dato observado, no prueba causalidad y no mide habilidad futbolística. No guarda ni envía respuestas.
- Se añade una ficha A4 de una página para talleres: resume entradas, cálculo, comparación con el valor reservado y una pregunta para debatir.
- El PDF lleva etiquetas accesibles, idioma, marcadores, datos editoriales y enlaces públicos comprobados. La integración continua lo regenera y lo valida.
- Se enlaza la descarga desde la guía y desde la sección del caso; las pruebas cubren el rango, los resultados y el PDF.
- Verificación automática: 30/30 pruebas Node y 232/240 recorridos Playwright. Ocho exportaciones PDF se omiten en Firefox y WebKit; se validan en Chromium. La accesibilidad automatizada no sustituye una auditoría con tecnologías de asistencia.

## Novedades de 10.45.0

- Un caso ficticio concreto recorre la transformación completa: cuatro entradas, aportes de la fórmula, estimación de 71,31 y diferencia absoluta de 3,31 frente al valor reservado de 68.
- Se explica que el perfil pertenece a los 60 casos de examen y que su valor real solo se consulta después de calcular; no participó en el ajuste del modelo.
- La ficha JSON descargable incluye las entradas, los aportes, la estimación y el error con precisión completa; las pruebas comparan esos valores con el modelo.
- El PDF incorpora la misma secuencia visual y enlaza la ficha de cifras exactas.
- Verificación automática: 30/30 pruebas Node y 220/228 recorridos Playwright. Ocho exportaciones PDF se omiten fuera de Chromium. El PDF final tiene siete páginas A4 y conserva su estructura etiquetada, el ejemplo de cálculo, el glosario y dos enlaces públicos.
## Novedades de 10.44.0

- El PDF amplía la explicación con un glosario de 16 términos: conjunto de datos, variables, objetivo, entrenamiento, modelo, examen, error, MAE, sobreajuste y generalización, entre otros.
- Cada definición se relaciona con las cifras ficticias del ejercicio. El glosario queda plegado en pantalla y se muestra completo al imprimir o descargar.
- El manifiesto deriva la fecha, la cantidad de perfiles, la naturaleza sintética y la huella del modelo desde los contenidos preparados para Git.
## Novedades de 10.43.0

- El generador de la guía PDF reemplaza los enlaces del servidor local por sus destinos públicos y rechaza direcciones locales o ajenas al Aula.
- La verificación comprueba cinco páginas A4 con contenido, idioma español, datos editoriales, estructura etiquetada con encabezados y listas, marcadores de navegación y cinco enlaces válidos.
- La integración continua revisa la copia PDF versionada y vuelve a generar otra desde la página HTML para comprobar el proceso completo.
- La copia pública conserva cinco enlaces de navegación y contacto en `lineadepase.com`; no depende del puerto local usado al crearla.
- Verificación automática: 29/29 pruebas Node y 212/220 recorridos Playwright. Ocho omisiones corresponden a exportaciones PDF reservadas a Chromium.

## Novedades de 10.42.0

- La guía principal enlaza directamente tanto el recorrido del modelo como su PDF descargable, desde la sección que explica cómo se usa en un club.
- Una comprobación de navegador verifica la presencia de ambos accesos y que el PDF devuelto sea un archivo válido.
- Se actualizó la versión de la ficha metodológica para que coincida con la web.
- Verificación del paquete: 29/29 pruebas Node y 212/220 recorridos Playwright aprobados. Ocho verificaciones de impresión PDF se omiten en Firefox y WebKit porque la exportación se valida en Chromium. Los 26 recorridos específicos ejecutables pasan en escritorio, móvil, Firefox y WebKit.

## Novedades de 10.41.0

- La guía de seis pasos incorpora una descarga PDF directa y un control para imprimir o guardar desde el navegador.
- La impresión ahora conserva la portada, el aviso beta, todas las explicaciones, el ejercicio y la respuesta razonada; oculta navegación y controles innecesarios.
- El PDF está etiquetado, incluye marcadores y metadatos editoriales, y se comprueba que las métricas y los límites sintéticos estén presentes.
- Verificación del paquete: 29/29 pruebas Node y 208/216 recorridos Playwright aprobados. Ocho verificaciones de impresión PDF se omiten en Firefox y WebKit porque la exportación se valida en Chromium. La nueva guía pasa sus 22 recorridos ejecutables, incluidos móvil, descarga y modo de impresión.

## Novedades de 10.40.0

- Nueva guía breve que sigue el modelo del Aula en seis etapas: pregunta, origen de los datos y permisos, variables, entrenamiento, examen y decisión humana.
- Presenta las cifras existentes del ejemplo sintético: 240 perfiles, 180 para el ajuste y 60 reservados, con MAE 3,80 frente a 5,62 de una referencia sencilla. Explica las unidades y lo que esas cifras no demuestran.
- Incluye una pregunta interactiva sobre el MAE, corrección accesible, respuesta razonada sin JavaScript y enlace desde la guía principal.
- No incorpora datos de terceros ni resultados de fútbol real.
- Verificación del paquete: 29 de 29 pruebas Node y 186 de 192 recorridos Playwright aprobados. Seis verificaciones de impresión PDF se omiten en Firefox y WebKit porque la exportación se comprueba en Chromium. Las 16 pruebas específicas de esta guía pasan en cuatro proyectos; también pasa la auditoría automatizada de accesibilidad en escritorio y móvil.

## Novedades de 10.39.0

- Nueva actividad para comparar cuánto fluctúa el error medio absoluto al resumir 5, 15 o 60 casos del examen sintético. Repite 200 remuestras con reemplazo y muestra media, mediana y percentiles 10 y 90.
- No vuelve a entrenar el modelo ni incorpora observaciones nuevas. La explicación aclara que la banda P10–P90 no es un intervalo de confianza y que el ejercicio no estima resultados de fútbol real.
- La tabla mantiene una versión legible sin JavaScript; los controles permiten elegir tamaño, repetir la simulación y consultar el gráfico.
- Verificación del paquete: 28 de 28 pruebas Node y 166 de 172 recorridos Playwright aprobados. Seis pruebas de impresión a PDF se omiten en Firefox y WebKit porque la exportación se comprueba en Chromium.

## Novedades de 10.38.0

- Nuevo ejercicio interactivo para comparar una prueba parecida al entrenamiento con dos cambios de contexto: entradas fuera del rango conocido y una relación distinta entre la entrada y el resultado.
- La recta permanece fija para mostrar cuándo los supuestos aprendidos dejan de representar los casos nuevos. Se presentan las cinco observaciones, cada predicción y sus errores.
- La guía distingue el cambio de rango del cambio de relación, explica la medida de error en palabras sencillas y limita expresamente la conclusión a datos inventados.
- El ejercicio conserva una explicación útil sin JavaScript y se adapta a móvil, teclado y tecnologías de asistencia.
- Verificación del paquete: 26 de 26 pruebas Node y 150 de 156 recorridos Playwright aprobados. Seis pruebas de PDF se omiten en Firefox y WebKit porque la exportación se comprueba en Chromium.

## Novedades de 10.37.0

- La ficha técnica pública del modelo se ofrece también como JSON descargable, con los datos, variables, división de entrenamiento y examen, métricas completas, huella y límites de uso.
- El archivo se genera desde el modelo y la versión de la web; una prueba comprueba que se puede regenerar sin cambios y que sus cifras coinciden con la demostración.
- La ficha distingue los resultados inventados de cualquier evaluación de fútbol real y puede servir para revisar o reutilizar la información sin copiar cifras manualmente.
- Verificación del paquete: 24 pruebas Node aprobadas. Playwright suma 138 recorridos aprobados y 6 omitidos de 144: se repitió la suite de 140 y los cuatro recorridos nuevos de la ficha JSON pasaron en Chromium de escritorio, móvil, Firefox y WebKit. Las omisiones corresponden a impresión PDF fuera de Chromium.



## Novedades de 10.36.0

- El validador usa un esquema versionado como fuente única de nombres de columnas, tipos, rangos y límites de archivo.
- El esquema está disponible en JSON para consulta y descarga; documenta qué valida la plantilla y qué queda fuera de su alcance.
- La generación del JSON es reproducible y las pruebas comparan el documento publicado con la configuración que carga el navegador.
- Para regenerarlo desde la fuente: `node aula/pruebas/generar-esquema-csv.cjs`.
- Verificación del paquete: 23 pruebas Node y 134 recorridos Playwright aprobados; seis pruebas de impresión PDF se omiten en Firefox y WebKit.

## Novedades de 10.35.0

- El validador avisa cuando hay columnas adicionales que no examina y exige que las coordenadas finales incluyan ambas dimensiones.
- Corrige la lectura de CSV que añadían texto fuera de una celda entrecomillada cerrada.
- En archivos con muchas incidencias, informa los totales exactos y limita las descripciones retenidas para no cargar el navegador. El informe aclara cuando ha omitido detalles.
- Se añadieron pruebas sobre esos casos y se regeneró la guía PDF con la explicación de los límites del resumen.
- Verificación del paquete: 22 pruebas Node y 130 recorridos Playwright aprobados; seis pruebas PDF se omiten en los motores que no ofrecen la generación de Chromium.

## Novedades de 10.34.0

- El validador permite imprimir o guardar como PDF un informe de formato con recuentos y avisos, sin incluir las filas del archivo.
- Se añadió una guía breve en HTML y PDF con instrucciones para interpretar errores y avisos y para revisar derechos y calidad de los datos.
- El PDF se genera desde la página accesible y se comprueba que conserva metadatos, etiquetas, marcadores y texto esencial.
- La exportación del informe se probó en Chromium; el resto del recorrido sigue cubierto en Chromium, Firefox, WebKit y vista móvil.

## Novedades de 10.33.0

- Se añadió un validador de CSV que comprueba columnas, coordenadas, filas y duplicados directamente en el navegador.
- Incluye una muestra sintética para probar el recorrido sin descargar datos de proveedores.
- El archivo seleccionado no se transmite ni queda guardado por el Aula; se descarta al cerrar o recargar la página.
- La página explica que validar el formato no entrena un modelo, no confirma derechos de uso ni verifica la calidad futbolística de los eventos.
- No se añaden datos reales. StatsBomb sigue sin haber autorizado su uso.

## Novedades de 10.32.0

- Se añadió una guía en línea con repositorios de datos de fútbol y un resumen separado de lo que sus páginas declaran sobre acceso, atribución y licencia.
- Se aclara que la licencia MIT del repositorio de SkillCorner cubre el software, no acredita por sí sola derechos sobre sus datos; Metrica pide atribución, pero su README no concreta una licencia completa de los datos.
- Se explica el límite no comercial de 11footy y la solicitud de atribución de StatsBomb para publicar análisis. La autorización solicitada a StatsBomb sigue pendiente.
- No se descargan ni redistribuyen archivos de los proveedores. La demostración continúa usando únicamente perfiles sintéticos.

## Novedades de 10.31.0

- Nueva guía en línea para planificar una investigación: pregunta, permisos, datos disponibles, comparación, métricas y utilidad en una tarea de club.
- La plantilla descargable de investigación se amplió para recoger permisos, fecha de corte, prevención de fuga de información, división de datos, incertidumbre, revisión humana y condiciones para detener el uso.
- La portada y las conclusiones enlazan la nueva ruta; incluye los iconos de compartir ya usados en el Aula y aparece en el sitemap.
- No se añaden datos reales ni se alteran los resultados sintéticos. StatsBomb sigue sin autorizar el uso de sus datos.


## Novedades de 10.30.0

- Se ordenó la ruta de mejoras en paquetes con responsables y criterios para dar cada tarea por cerrada.
- Se actualizaron la ficha del modelo y la lista de publicación para distinguir el Aula beta de esta versión, que aún no se ha desplegado; no se verificó qué versión sirve ahora el dominio.
- Se añadió una explicación directa de qué representa el MAE de 3,80 y qué no significa.
- StatsBomb sigue sin autorizar el uso de sus datos. La demostración continúa limitada a perfiles sintéticos.

Entrega técnica 10.29.0, del 9 de diciembre de 2026. Titular declarado: Ángel Marqueta Alonso. Contacto: contacto@lineadepase.com.

## Novedades de 10.29.0

- Se preparó un protocolo breve para revisar si las explicaciones se entienden con cinco aficionados adultos sin experiencia habitual en análisis de datos.
- El guion usa tareas y preguntas neutrales, una hoja de observación sin identificadores y señales de confusión que conviene corregir.
- El protocolo aclara que no es una muestra representativa ni una prueba del rendimiento del modelo. El piloto aún no se ha realizado.
- La lista de publicación distingue las comprobaciones automáticas, las revisiones humanas, los permisos pendientes y el estado del despliegue.
- StatsBomb todavía no ha autorizado el uso de sus datos; el Aula continúa limitada a la demostración sintética.
- Ver: `protocolo-piloto.md` y `LISTA_PUBLICACION.md`.

Entrega técnica 10.28.0, del 9 de diciembre de 2026. Titular declarado: Ángel Marqueta Alonso. Contacto: contacto@lineadepase.com.

## Novedades de 10.28.0

- Revisión de coherencia editorial en los nombres del proyecto, los créditos y los términos técnicos. No se cambiaron los resultados del modelo ni el alcance de la demostración.
- Comentarios CSS que estaban en inglés se tradujeron al español. Se añadieron notas breves al generador del carrusel para documentar el formato, la composición y la salida de los archivos.
- Los créditos mantienen a Línea de Pase como proyecto y a Ángel Marqueta Alonso como titular editorial.

Entrega técnica 10.27.0, del 9 de diciembre de 2026. Titular declarado: Ángel Marqueta Alonso. Contacto: contacto@lineadepase.com.

## Novedades de 10.27.0

- La página de conclusiones incorpora iconos de compartir en Facebook, X, LinkedIn, WhatsApp, Instagram y Telegram con el enlace canónico del artículo.
- Los iconos conservan etiquetas accesibles y abren los servicios en otra pestaña. En Instagram se copia el enlace y se abre su página; no hay un envío automático. La página no contacta con esas plataformas hasta que la persona elige compartir.
- Se comprueba que cada enlace comparte la URL correcta y que no hay solicitudes externas al abrir el artículo.
- Verificación de publicación, accesibilidad y recorrido de compartir en escritorio, móvil emulado, Firefox y WebKit.

Entrega técnica 10.26.0, del 9 de diciembre de 2026. Titular declarado: Ángel Marqueta Alonso. Contacto: contacto@lineadepase.com.

## Novedades de 10.26.0

- Seis láminas verticales PNG 1080 × 1350 listas para publicar como carrusel; se incluyen fuentes SVG editables, ZIP y archivo de instrucciones con textos alternativos.
- Imagen social específica 1200 × 630 para las vistas previas de la página de conclusiones.
- La página permite descargar el paquete del carrusel. El kit editorial incorpora enlaces y descripciones alternativas por lámina.
- Las imágenes se generan de forma reproducible con `node aula/pruebas/navegador/generar-carrusel-redes.cjs`; requiere Chromium disponible mediante Playwright. El ZIP se regenera con `Compress-Archive` desde los seis PNG y `aula/redes/LEEME-carrusel.txt`.
- La revisión visual corrigió el solapamiento de titulares y tarjetas y mantuvo la advertencia de que los perfiles son inventados.
- Verificación: formatos, dimensiones PNG, descripciones SVG, ZIP descargable y vista previa en escritorio, móvil emulado, Firefox y WebKit.

Entrega técnica 10.25.0, del 9 de diciembre de 2026. Titular declarado: Ángel Marqueta Alonso. Contacto: contacto@lineadepase.com.

## Novedades de 10.25.0

- Página pública de conclusiones que explica resultados, alcance y límites del experimento con perfiles sintéticos.
- PDF de conclusiones A4 generado desde la página web con Chromium; el proceso añade metadatos editoriales y comprueba etiquetas, marcadores y contenido esencial.
- Enlaces a la página y al PDF desde la conclusión de la guía y desde la ayuda del laboratorio.
- Kit de textos para Instagram/Facebook, LinkedIn, X y WhatsApp/Telegram, además de un guion de carrusel; son borradores, no publicaciones enviadas.
- La página distingue explícitamente la demostración educativa de una investigación sobre futbolistas o clubes reales. StatsBomb no ha autorizado el uso de sus datos.
- Para regenerar el PDF: `node aula/pruebas/navegador/generar-conclusiones-pdf.cjs`; requiere dependencias de navegador instaladas y Chromium disponible mediante Playwright.
- La comprobación automatizada no reemplaza la revisión humana de lectura, accesibilidad y cifras antes de desplegar.

Entrega técnica 10.24.0, del 9 de diciembre de 2026. Titular declarado: Ángel Marqueta Alonso. Contacto: contacto@lineadepase.com.

## Novedades de 10.24.0

- El PDF de evaluación se imprime desde el mismo HTML del formulario para reducir diferencias entre las preguntas en línea y el documento.
- PDF A4 de tres páginas, etiquetado para tecnologías de asistencia, con marcadores, metadatos editoriales, líneas para escribir y pasos de entrega visibles.
- El PDF y el Word editable se regeneran con `python aula/pruebas/generar-evaluacion-usuarios.py`; se requieren Node, Chromium y `pypdf`.
- La generación verifica etiquetas, marcadores, metadatos y texto esencial antes de sustituir el PDF descargable.
- La revisión automática y visual no sustituye una comprobación con lector de pantalla en dispositivos reales.

## Novedades de 10.23.0

- Formulario de evaluación integrado en la web para responder en pantalla, además del PDF imprimible y el Word editable.
- Las respuestas se mantienen solo en memoria mientras se completa la página y se descargan como un archivo de texto únicamente al pulsar el botón.
- No se usa almacenamiento del navegador, cuenta, analítica, conexión externa ni envío automático. El archivo queda en manos de quien participa.
- La página advierte que el correo remitente será visible al destinatario, deja el contacto como opcional y explica cómo compartir sin identificarse.
- El recorrido funciona sin JavaScript mediante los documentos PDF y Word; el botón de descarga solo aparece si el script puede usarlo.
- Pruebas automáticas de descarga local, ausencia de envíos, reinicio al recargar, accesibilidad y visualización en escritorio/móvil emulado en cuatro motores.
- Ver: `evaluacion.html`, `evaluacion.js`, `evaluacion-web.css` y `privacidad.html`.

## Novedades de 10.22.0

- Formulario de evaluación simplificado y centrado en explicar con palabras propias qué se entendió y dónde surgen dudas.
- PDF imprimible de dos páginas y archivo Word editable, ambos generados desde `evaluacion_usuarios.md`.
- Participación voluntaria sin pedir nombre ni perfil personal; se informa de que el correo remitente queda visible si se envía desde una cuenta personal.
- Invitación y enlaces de descarga disponibles en la guía y en la ayuda del laboratorio. No se envían respuestas desde la web.
- Para regenerar los documentos: `python aula/pruebas/generar-evaluacion-usuarios.py`. Requiere `reportlab`; el Word se construye con la biblioteca estándar de Python.
- Pruebas que comprueban enlaces, archivos, tipos de contenido y aviso de privacidad.

## Novedades de 10.21.0

- PDF A4 listo para descarga directa desde la página y desde la portada del Aula.
- El documento se genera desde la página web con PDF etiquetado y marcadores de navegación en Chromium.
- Metadatos de autoría editorial, título y tema; incluye fuentes enlazadas y un QR vectorial para volver a la guía interactiva.
- Se incorpora una comprobación automatizada del enlace y del tipo de archivo PDF publicado.
- El generador verifica antes de copiar el PDF que conserva etiquetas, marcadores, metadatos y los apartados principales.
- Para regenerarlo: instala las dependencias con `npm ci --prefix aula/pruebas/navegador`, genera el QR con `python aula/pruebas/generar-qr-guia.py` y ejecuta `node aula/pruebas/navegador/generar-guia-pdf.cjs`. Se necesitan Chromium, `reportlab` y `pypdf`.

## Novedades de 10.20.0

- Guía rápida autónoma, adaptada a pantalla, impresión y guardado como PDF desde el navegador.
- Explica el recorrido desde una pregunta hasta la revisión humana, los usos en clubes y los límites de los resultados sintéticos.
- Fuentes enlazadas para que los vínculos se mantengan activos en la versión digital y en el PDF.
- Portada, saltos de página, márgenes y numeración de página en navegadores que admiten las áreas de margen CSS.
- Acceso a la nueva guía desde la página principal y desde el glosario.
- La guía nueva entra en la auditoría WCAG automatizada en los cuatro proyectos de navegador.
- Se prueban la búsqueda con tildes omitidas, el estado sin resultados, el borrado, la lectura sin JavaScript y la generación de PDF en Chromium.

## Novedades de 10.19.0

- Búsqueda del glosario por nombre o explicación, sin distinguir mayúsculas ni tildes.
- Recuento de resultados anunciado a lectores de pantalla y acción para borrar la búsqueda.
- El glosario completo sigue disponible si JavaScript no carga y al imprimir la página.
- La impresión de toda el Aula fuerza fondo blanco y texto oscuro de alto contraste para leer o guardar en PDF.
- El aviso de beta también se conserva en las copias impresas.
- La integración continua ahora incluye los scripts JavaScript independientes del Aula.

## Novedades de 10.18.0

- Comprobación automática de enlaces, recursos y anclas internos de las páginas del aula.
- Las pruebas de navegador cubren Chromium de escritorio, móvil emulado, Firefox y WebKit.
- La auditoría axe-core con criterios WCAG 2.2 AA se ejecuta en las ocho páginas principales en los cuatro proyectos de navegador.
- El flujo de integración continua instala y prueba los tres motores de navegador.
- El validador omite recursos externos al aula y recursos compartidos ausentes únicamente cuando se trabaja en un checkout parcial; la CI completa comprueba el repositorio entero.

## Novedades de 10.17.0

- Auditoría automatizada de accesibilidad con axe-core y Playwright en las ocho páginas principales, en escritorio y móvil emulado, siguiendo criterios WCAG 2.2 AA.
- La revisión detectó y corrigió un enlace del manual cuyo color de texto heredado no contrastaba con el fondo.
- Las pruebas de navegador pasan a 22 recorridos: ocho páginas por dos tamaños, además de los escenarios de uso del laboratorio.
- La revisión automática no sustituye pruebas con personas que usan lector de pantalla, ampliación o dispositivos reales.

## Novedades de 10.16.1

- Pruebas de interacción con Chromium en escritorio y en una vista móvil emulada: búsqueda, filtros, pestañas con teclado, guardado local y listas.
- Las pruebas observan que las acciones del laboratorio no hacen solicitudes a otros dominios.
- Tras integrar en `main`, se contrasta la versión y los SHA-256 del Worker de producción. Si el firewall limita la consulta de GitHub Actions al dominio principal, lo informa como aviso y valida directamente el Worker.
- El control de publicación espera a que Cloudflare sirva la nueva versión para evitar confundir un despliegue en curso con un fallo.
- Las huellas se calculan sobre los bytes preparados en Git para evitar diferencias de finales de línea entre sistemas operativos.

## Novedades de 10.15.0

- Las pruebas comprueban que cada rol futbolístico tenga la misma cantidad de perfiles en ajuste y examen.
- Se verifica la repetibilidad del conjunto sintético, la validez de las predicciones, la cobertura declarada y el cableado de los recursos públicos.
- La integración continua ejecuta estas comprobaciones al cambiar las páginas y documentos del aula, además del código del laboratorio.

## Novedades de 10.14.0

- Ficha pública del modelo: procedencia sintética, variables, división de entrenamiento y examen, comparación, resultados y límites.
- Explicación junto a los errores del laboratorio para que el público entienda qué significa la cifra y por qué no representa rendimiento con futbolistas reales.
- Se incorpora la ficha a la documentación del aula y a los enlaces de la guía.
- Se sincroniza la versión del laboratorio, la privacidad, las vistas sociales y el manifiesto de integridad.

## Novedades de 10.13.0

- El laboratorio vuelve a iniciar con 240 perfiles sintéticos generados en el propio archivo; no se restauran datos de proveedores ni estadísticas de partidos reales.
- El examen reserva 60 perfiles que no participan en el ajuste del modelo lineal. La pantalla y la guía explican qué representa el resultado y qué no se puede afirmar.
- El aula resume el resultado didáctico: MAE aproximado de 3,80 pases por 90 para el modelo y 5,62 para la referencia sencilla en esta simulación. La relación se incluyó deliberadamente en los datos ficticios.
- Se eliminaron cinco cargas repetidas de compartir y navegación en cada una de las ocho páginas del aula.

## Novedades de 10.12.0

- Resúmenes junto a los ejercicios que separan lo que muestran de lo que no permiten concluir.
- Acciones de compartir con iconos de Facebook, X, LinkedIn, WhatsApp y Telegram. Abren el servicio elegido al pulsarlo y comparten el enlace canónico; no transmiten respuestas ni notas locales.
- Imagen social declarada de forma explícita con `og:image`, `twitter:image`, texto alternativo y URL versionada en las ocho páginas.
- Metadatos de vista previa Open Graph y tarjeta de X para las páginas principales, vinculados a sus canónicas.
- Imagen de vista previa social en PNG (1200 × 630), con un campo esquemático y el título de la guía.
- Enlace flotante «Volver arriba» en las páginas principales: aparece al desplazarse, tiene foco visible y conserva una alternativa en el pie si no hay JavaScript.
- Página específica «Privacidad y datos del aula», enlazada desde el pie y el fragmento de sitemap de integración, ahora conectada con la política de privacidad y cookies del sitio principal.
- Metadatos para compartir reforzados en las ocho páginas: URL segura, PNG versionado y texto alternativo.
- Diagnóstico de producción: dominio permite rastreo en robots.txt, pero `/aula/` y el PNG devuelven 404 para Facebook, X, LinkedIn, Telegram y WhatsApp.
- Ejemplo de scouting ficticio en seis etapas, bajo demanda, para conectar el flujo técnico con una tarea concreta de un club sin añadir longitud inicial ni inventar resultados.
- Auditoría automática ampliada a ocho páginas, incluidos metadatos de imagen, archivo PNG y enlaces canónicos.
- Informe local de verificación incluido en el paquete de integración, con el alcance y las limitaciones de las comprobaciones.
- Mejora del foco visible, teclado y descripciones accesibles en los controles de compartir.
- Iconos sociales ajustados de 21 a 18 px para aligerar su presencia visual; los botones conservan una superficie táctil de 46 px.
- Recorrido guiado opcional de seis pasos para el caso de scouting, con avance, retroceso, progreso anunciado y acceso a la lista completa.
- El recorrido conserva los seis pasos sin JavaScript y al imprimir; no guarda respuestas ni envía datos.

La guía, prácticas, glosario y laboratorio conservan ejemplos sintéticos. Esta entrega no incorpora datos de StatsBomb ni predictores evaluados con fútbol real. La página de privacidad describe el procesamiento previsto del aula y deja claro que la configuración del alojamiento debe revisarse por separado.

## Alcance profesional

El aula se ofrece como beta educativa en `https://lineadepase.com/aula/`. No equivale a investigación empírica sobre fútbol, auditoría independiente, certificación de accesibilidad ni evaluación con lectores externos. El piloto con aficionados no se ha realizado; la revisión final de privacidad debe contrastarse con la configuración vigente de Cloudflare y del dominio.

El formulario de evaluación se entrega como PDF imprimible y documento Word editable. No solicita nombre ni datos de perfil, y la página no envía las respuestas automáticamente. Si alguien lo remite desde su cuenta personal, la dirección remitente será visible; la hoja explica esta limitación y permite dejar en blanco el contacto opcional.

El estudio exploratorio de xG usa StatsBomb Open Data y publica solo resultados agregados, con atribución y logotipo, dentro del uso no comercial que permite su acuerdo público. Los demás análisis no utilizan esa fuente. Cualquier uso comercial requiere confirmar antes los permisos, y la revisión externa sigue pendiente. La lista de revisión y las propuestas futuras están en `LISTA_PUBLICACION.md` y `NUEVAS_PROPUESTAS.md`.

Para actualizar el manifiesto tras cambiar archivos públicos, prepara primero esos archivos con `git add`, ejecuta `node aula/pruebas/actualizar-manifiesto.cjs` y añade el manifiesto generado. El test de integridad usa el contenido del índice de Git, que es el que quedará en el commit y en el despliegue.

## Evaluación exploratoria con datos Afriskaut

La versión 10.59.0 añade un examen externo con la revisión fijada del conjunto Dynasty Scouting League 2024. Se analizaron 85 partidos de 136 porque los restantes no tenían dos direcciones iniciales coherentes; quedaron 26.815 pases con una etiqueta explícita. El modelo, ajustado en LaLiga 2017/18 sin reajuste, obtuvo Brier 0,1809. La referencia por zona obtuvo 0,1767 y la referencia global 0,1751. En estos datos el modelo no mejora las referencias.

La primera ejecución se invalida: una dirección de ataque se había interpretado al revés. El archivo de utilidades del proveedor interpreta `left` como ataque de izquierda a derecha; además, los eventos de gol de los partidos con orientación completa respaldan esa lectura (275/276 coincidencias). El protocolo correctivo v1.1 documenta la revisión posterior y los resultados se etiquetan como exploratorios, no ciegos.

Para reproducir el análisis, instala las dependencias de `requirements.txt` y ejecuta `python aula/investigacion-real/validar_afriskaut.py --data-dir aula/investigacion-real/datos --source-dir aula/investigacion-real/datos-afriskaut`. La descarga requiere conexión, verifica las huellas SHA-256 del commit fijado y conserva los archivos brutos en `datos-afriskaut/`, excluida de Git. La salida contiene métricas agregadas y no incluye nombres ni identificadores.
