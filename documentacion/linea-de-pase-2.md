# Línea de Pase 2.0 — estado y mantenimiento

El trabajo está en `desarrollo/linea-de-pase-2`. La entrada es `/datalab-prototipo/`, con `noindex,nofollow`. No se ha sustituido la portada, publicado la web ni fusionado main. El origen se ha puesto al día con la web actual: conserva 60 URLs indexables y las dos páginas nuevas de J14 y del jugador de noviembre.

## Estado actual y siguiente paquete

El paquete A de cierre (alcance, inventario y estructura) está completado. El paquete B está completado y verificado: ocho áreas separadas y nuevo inicio por recorridos. El paquete C integra los recursos existentes y el D cubre datos, SEO, accesibilidad, navegadores y candidata independiente. El paquete E de revisión, aprobación y publicación sigue pendiente. La última actualización eleva el inventario a 73 páginas y 60 URLs indexables de base; la candidata prepara 67 al añadir las siete rutas indexables de áreas. El [plan de cierre del estreno](linea2-cierre-estreno.md) y el [inventario](linea2-inventario.md) detallan rutas y criterios. Ninguna nueva ruta se ha publicado.

Última validación funcional cerrada: 412 comprobaciones (45 de lógica, 19 de generación y 348 de navegador entre Chromium, Firefox y WebKit) sobre la edición anterior, seguida por el paquete actual de actualidad J14, jugador del mes y plantillas editoriales. Los resultados nuevos se documentan al final. Los apartados cronológicos posteriores conservan resultados de etapas anteriores; no sustituyen este resumen ni el plan de cierre.

## Experiencias implementadas

| Área | Contenido y comportamiento |
| --- | --- |
| DataLab | Cinco experimentos: simulador, distribución binomial, intervalo de Wilson, comparación de escenarios y secuencia de probabilidades distintas. Modelos didácticos con supuestos explícitos. |
| Museo | Exposición histórica «El juego que cambia», cronología de cuatro hitos y comparación de formatos 1991/2023; galería complementaria de dos obras y cuaderno descargable. |
| Juegos (`/play/`) | Trivial de nueve preguntas en tres rondas, con explicación, recuento y reinicio; acceso a los juegos ya existentes. |
| Zaragoza | Corte hasta J14 (28/11/2026), explorador de 14 resultados y seis fichas estadísticas completas; la J14 incompleta se excluye de las medias. Incluye la edición de noviembre del jugador del mes, tabla del top 3, método, límites y enlaces a los partidos originales. |
| Pro | Cuatro recorridos con proyectos existentes (xT, perfiles, territorio y publicaciones de partido), ficha de ejemplo, método y cuaderno local. El índice del jugador del mes se presenta como métrica editorial parcial, no como valoración completa. |
| Studio | Comparador y mapa de temporada conectados a los generadores existentes; ejemplos contrastables de las plantillas 16:9 de previa y resultado, con función y fuente separadas. |
| Media | Vídeo de xG con subtítulos y lectura alternativa; logo e intros originales del autor, sin reproducción automática ni precarga del vídeo. |
| Pasaporte | Áreas exploradas y nota locales; descarga en texto o JSON; importación validada con confirmación explícita de sustitución; borrado con aviso si el navegador lo rechaza. |

La portada del prototipo ofrece tres recorridos: curiosidad, Zaragoza y creación.

## Datos y métodos

El explorador usa los resultados de `datos/zaragoza.json` hasta el 28/11/2026 (J14), revisados contra los archivos fuente locales. Incluye 14 marcadores; solo seis fichas son completas. Las ocho incompletas, incluida la J14, no aportan métricas ni se representan como ceros. El CSV conserva corte, cobertura y enlace al análisis de cada jornada. Las medias muestran el tamaño de muestra. Los filtros describen una selección; no demuestran causalidad ni predicen resultados. El grupo queda al corte de la J14, 29/11/2026, por el calendario de encuentros restantes.

## Novedades de la web incorporadas (2 de diciembre de 2026)

- Se incorpora a la base de desarrollo la página pública «Jugador del mes: Jaume Jardí, noviembre de 2026», fechada el 30/11, su índice de datos y la imagen web original. Zaragoza presenta el top 3, la regla de 180 minutos, el cálculo por 90′, las limitaciones y accesos a las fichas J11–J14. El índice no se confunde con un premio oficial ni una medición global de rendimiento.
- J14 se actualiza a Alcorcón 1–1 Zaragoza y la crónica deja de presentar la previa como análisis actual. El resultado se contrasta con la ficha oficial del [Real Zaragoza](https://www.realzaragoza.com/partidos/temporada-2026-2027-primera-federacion-14-ad-alcorcon-vs-real-zaragoza-4038) y la crónica de [Sport Aragón](https://www.sportaragon.com/futbol-aragon/real-zaragoza/el-real-zaragoza/20261128205829163805.html). Las cifras de xG identifican por separado a FlashScore y sus límites.
- Studio compara la nueva previa de Copa Zaragoza–Burgos con el resultado J14: una abre contexto y pregunta; la otra fija marcador, fecha y sede. La hora del cartel se contrasta con el [calendario oficial de la RFEF](https://rfef.es/es/noticias/establecidos-los-dias-horarios-y-canales-de-la-segunda-eliminatoria-de-copa) y la ficha del [club](https://www.realzaragoza.com/partidos/temporada-2026-2027-copa-del-rey-4-real-zaragoza-vs-burgos-cf-5246). Como ambos muestran 21:00 y 20:00 respectivamente, la discrepancia queda visible para revalidar antes de reutilizar la pieza.

La distribución de goles se calcula exactamente por convolución de ensayos Bernoulli independientes. La demostración de incertidumbre usa el intervalo de Wilson bilateral al 95 %, contrastado con la referencia metodológica del [NIST](https://www.itl.nist.gov/div898/handbook/prc/section2/prc241.htm). No estima el talento de futbolistas reales y advierte que los disparos reales tienen dificultad variable.

## Regeneración

Desde la raíz del repositorio:

```
python herramientas/linea2.py
node --test datalab-prototipo/pruebas/*.test.cjs
python -m unittest discover -s herramientas/pruebas -p test_linea2.py
python herramientas/auditar_enlaces.py
python herramientas/auditar_canonicos.py
python herramientas/auditar_imagenes.py
python herramientas/auditar_accesibilidad_visual.py
```

La rutina habitual `actualizar_seo.py` regenera primero la exploración existente y después este prototipo, para que Studio use las opciones actualizadas del archivo visual. La integración continua verifica pruebas, enlaces y salida generada sincronizada.

`linea2_experiencias.py` y `linea2_cuaderno.py` mantienen las experiencias; `linea2_paginas.py` compone las entradas separadas a partir de los mismos fragmentos de la vista continua. `linea2-core.js` contiene cálculos y rutas. Los módulos de JavaScript se cargan según el área. `linea2_runtime.py` genera `linea2.js`, `linea2-experiencias.js` y `linea2-cuaderno.js` desde esos módulos para la vista continua; editar los módulos, no los archivos compuestos.

## Verificación y límites

Se prueban normalización y esperanza de la distribución, límites y simetría de Wilson, filtros, muestras incompletas, selección vacía, exportaciones, recuperación de almacenamiento, importación de pasaporte, corte temporal, seguridad del JSON incorporado y regeneración sin modificar la portada pública. Las pruebas de interfaz usan un entorno simulado; no sustituyen un navegador real.

**Revisión de navegador realizada:** la última batería supera 96 pruebas de Chromium en 1440, 820, 390 y 320 px, además de las 60 pruebas de lógica y generación. Se han inspeccionado capturas de portada, áreas y nuevas experiencias; las ampliaciones registran su ejecución al final de este documento. No se ha verificado la tablet física ni se han completado Firefox y WebKit. Las capturas revisadas proceden del entorno de pruebas de GitHub y, desde el paquete C, de Chrome local ejecutado sin ventana visible. Esto no equivale a revisar una tablet física.

Las investigaciones nuevas, como «Los puntos engañan» y un xG universal entrenado, requieren datos, desarrollo y validación independientes; no se presentan como investigaciones terminadas. Las experiencias y generadores existentes mantienen su implementación y sus rutas.

## Ampliaciones anotadas

El trivial educativo está implementado: nueve preguntas en tres rondas sobre intuición, lectura del partido y método. Un trivial más amplio de historia del fútbol no está desarrollado ni se exige para cerrar el primer estreno.

## Continuidad de la visita y enlaces compartibles

Cada área permite marcarse o desmarcarse en el pasaporte, junto con acceso para anotar un descubrimiento y continuar a la siguiente sección. El pasaporte sincroniza botones, casillas y barra de progreso, y propone la primera área pendiente. No se marca automáticamente por hacer scroll.

DataLab y el explorador del Zaragoza preparan enlaces con sus controles o filtros. Al abrirlos se restauran los valores válidos; se ignoran los parámetros desconocidos o fuera de rango. Las notas y el pasaporte no forman parte de los enlaces. Si cambian los controles, el enlace preparado se oculta para evitar copiar una vista desactualizada. Los enlaces se muestran en un campo seleccionable y no se envían a ninguna red social.

Validación de esta ampliación: 31 pruebas de cálculo e interacción en entorno simulado y 10 pruebas del generador; revisión visual real todavía pendiente.

## Revisión de acceso local y adaptación

Se probó una vista previa HTTP limitada a 127.0.0.1, siguiendo la documentación de desarrollo local del navegador. La conexión no quedó accesible desde el navegador de la sesión, incluso al iniciar el servicio con permiso fuera del entorno restringido. El servicio temporal se detuvo. La revisión visual real continúa pendiente.

La revisión de estilos añadió un tamaño de título específico para pantallas estrechas, objetivos de navegación de al menos 44 px, acciones apiladas en móvil, prevención de desbordamientos en tarjetas y una hoja de impresión para consultar tablas y contenidos. Son cambios revisados en código; no se presentan como verificados visualmente.

## Del explorador a Studio

La tabla del Zaragoza permite elegir dos jornadas y abrirlas en el comparador del archivo visual. La identidad se enlaza por número de jornada, fecha y rival, usando el identificador real de temporada del archivo. Si no existe una correspondencia, no se inventa una selección. Solo pueden elegirse dos jornadas; al aplicar filtros se retiran de la pareja las jornadas que dejan de estar visibles, con aviso.

La ampliación pasa 34 pruebas de cálculo/interacción en entorno simulado y 11 del generador. Se comprueban temporadas diferentes con el mismo número de jornada, identificadores inválidos, selección de una tercera jornada y cambios de filtros.

## Revisión de navegador en integración continua

Se ha añadido una batería Playwright para Chromium con cuatro tamaños de pantalla: 1440, 820, 390 y 320 px. Comprueba ausencia de desbordamiento global, carga de imágenes, experimentos por teclado, retos, persistencia/exportación/importación del pasaporte, CSV, filtros, selección de jornadas en el archivo visual y enlaces compartibles. Genera capturas por área e informe; el trabajo no despliega la web. Las dependencias están fijadas y la prueba bloquea peticiones externas. Su ejecución y la inspección de capturas deben completarse antes de declarar resuelta la revisión visual.

## Primera ejecución real de navegador

La ejecución [46036801246](https://github.com/lineadepase/lineadepase.github.io/actions/runs/46036801246) sobre `22b9c70` superó 24 pruebas en Chromium (6 recorridos × 4 tamaños), además de las 45 pruebas previas y la regeneración sincronizada. Se inspeccionaron las capturas de portada en los cuatro tamaños y áreas en escritorio y móvil. Se detectó una cabecera comprimida a 320 px y la aparición del enlace de salto en capturas largas; se ajustaron la distribución de cabecera y la ocultación del salto sin foco. Las capturas individuales desactivan la posición sticky del menú durante la toma para evitar que la barra se dibuje sobre el área completa; la portada conserva la navegación normal. Se ha solicitado una segunda ejecución tras estos ajustes.

## Resultado verificado de la segunda ejecución

La ejecución [46037290703](https://github.com/lineadepase/lineadepase.github.io/actions/runs/46037290703), sobre `4667ada`, terminó correctamente: 45 pruebas de lógica/generación y 24 pruebas de Chromium, con regeneración sincronizada y auditoría de enlaces. Se inspeccionaron las 36 capturas resultantes (portada y ocho áreas en cuatro tamaños), con revisión ampliada de cabecera estrecha, pasaporte, DataLab y Museo. La cabecera ya no fragmenta el enlace de pasaporte y el enlace de salto permanece oculto salvo foco. No se ha desplegado ni fusionado main.

## Dirección visual editorial

A petición del usuario, se sustituye la estética de panel tecnológico oscuro y verde neón por una dirección de revista de fútbol y cuaderno de investigación: papel cálido, tinta oscura, rojo teja, titulares serif, numeración editorial, reglas y composición asimétrica. Las entradas de contenido son columnas abiertas; los experimentos funcionan como hojas de trabajo y las salas del Museo conservan la presencia de los gráficos reales. Se retiran el campo decorativo con brillo y la repetición de tarjetas redondeadas. No se incorporan fotografías de archivo ni gráficos ficticios para decorar. Las funciones y las URLs se mantienen.

## Logo e intros facilitados por el autor

Se incorpora el logotipo original extraído de la intro corta horizontal: futbolista, denominación y texto de especialidad, conservando el fondo original sin reconstrucción generativa. La cabecera usa esta marca y el lema «Del campo al dato». Media ofrece la intro corta de forma opcional y una descarga vertical. Se mantienen intactos los cuatro originales; las versiones web cortas pesan aproximadamente 375 y 388 KB, frente a unos 15 MB por original, y no se precargan ni se reproducen automáticamente. La procedencia y el proceso están registrados en `assets/marca/README.md`.

## Validación de la dirección editorial y marca original

La ejecución [46038983204](https://github.com/lineadepase/lineadepase.github.io/actions/runs/46038983204), sobre `12d1dcd`, superó las 45 pruebas de lógica/generación y las 24 de Chromium. Se revisaron las capturas de la nueva portada con el logo original en escritorio y móvil estrecho, Studio en tablet y Media en móvil, además de DataLab y Museo de la primera ejecución editorial. La paleta mantiene contrastes de 13,35:1 para el texto principal, 5,71:1 para el secundario y 6,30:1 para el texto de los botones. Las versiones cortas de las intros quedan accesibles desde Media sin autoplay.

## Ambientes por área

Se aplica la distribución indicada por el usuario: Museo y contenidos editoriales conservan papel cálido y tipografía de revista; DataLab usa un laboratorio científico de grafito, retícula sutil, lecturas monoespaciadas y controles diferenciados; Zaragoza usa blanco, azul y escudo del club existente; Play se presenta como un programa deportivo con marcador de progreso y área de juego. No indica que exista una emisión en directo. Studio se propone como mesa de edición neutra y Pro como informe técnico claro. Las dos últimas direcciones son propuestas de diseño del asistente.

Las variantes viven en `assets/linea2-areas.css`, limitadas al contenedor de cada área, y mantienen la navegación, el logo y las funciones comunes.

La ejecución [46040079753](https://github.com/lineadepase/lineadepase.github.io/actions/runs/46040079753), sobre `2036592`, superó las 69 pruebas. Se inspeccionaron las capturas de DataLab y Zaragoza en escritorio, Play y Pro en móvil, y Studio en tablet. No se ha publicado ni fusionado main.

## Respuesta de Play y preparación de mapas en Studio

Play marca la respuesta elegida y la correcta con texto y símbolos además del color, conserva un historial de aciertos y preguntas para repasar, y ofrece enlaces de aprendizaje en el resumen. Al avanzar, el foco pasa a la pregunta; al terminar, al resultado. Reiniciar limpia historial y resumen.

Studio añade un formulario de mapa de temporada que toma las temporadas del generador existente y transfiere temporada, formato y tipo WebP mediante una URL GET. El formulario funciona sin JavaScript. Se amplía la prueba real de navegador para verificar los valores recibidos por el taller.

La primera prueba del nuevo mapa encontró que el selector de temporadas del taller se rellena con JavaScript y no contiene opciones estáticas. Se corrigió el generador de Studio para obtener las temporadas de los identificadores de las jornadas cuando ese selector está vacío, y se añadió una prueba de regresión. La ejecución [46071615634](https://github.com/lineadepase/lineadepase.github.io/actions/runs/46071615634), sobre `f6e25cc`, superó 47 pruebas de lógica/generación y 28 de navegador: 75 en total. Se revisaron las capturas de Studio en escritorio y móvil estrecho y Play en escritorio. No se ha publicado ni fusionado main.

## Escenarios de DataLab y cuaderno de Pro

DataLab incorpora el experimento «Mismo xG, distinta historia»: compara número de remates y probabilidad constante por remate en dos escenarios independientes. Muestra esperanza y probabilidad de al menos un gol, diferencias en puntos porcentuales y un reinicio al ejemplo de 1 xG. Se explican los supuestos y no se presenta como una recomendación táctica.

Pro incorpora una ficha de investigación con pregunta, hipótesis, fuentes, método, validación y límites. Permite guardar y recuperar un borrador local de forma explícita, descargarlo en texto y borrarlo. No hay guardado automático ni transmisión externa. Los campos vacíos se exportan como «Pendiente de definir» y el documento se identifica como borrador. Los textos y su longitud se validan al recuperar o exportar.

La ejecución [46072289256](https://github.com/lineadepase/lineadepase.github.io/actions/runs/46072289256), sobre `b5b47cc`, superó 41 pruebas de lógica, 12 de generación y 36 de navegador: 89 en total. Se revisaron las capturas completas de DataLab y Pro en escritorio y móvil estrecho: los escenarios y campos se apilan, los controles permanecen dentro de su área y las acciones de descarga, guardado y borrado resultan accesibles. La revisión usa tamaños simulados de navegador, no una tablet física. No se ha publicado ni fusionado main.

## Trivial temático de Play

El reto inicial se amplía a tres rondas de tres preguntas: intuición y goles esperados, lectura del partido e investigación con criterio. Cada respuesta explica el razonamiento; al cambiar de tema se reinician puntuación, historial y resumen. El resultado enlaza al botón existente para guardar Play en el pasaporte, sin añadir sellos automáticamente. La puntuación no se persiste. Se conservan el bloqueo de respuestas repetidas, el foco al avanzar y los indicadores de acierto con texto y símbolos.

La ejecución [46072832453](https://github.com/lineadepase/lineadepase.github.io/actions/runs/46072832453), sobre `c24a626`, superó 42 pruebas de lógica, 12 de generación y 40 de navegador: 94 en total. Se revisaron las capturas de Play en escritorio y móvil estrecho; el selector, las respuestas y las acciones se mantienen dentro del área. No se ha publicado ni fusionado main.

## Mesa de redacción de Studio

Studio añade un borrador de publicación descriptivo a partir de dos jornadas reales del mismo conjunto de datos usado en Zaragoza. Incluye pregunta del autor, lectura opcional, marcadores Zaragoza–rival, sede, fecha, corte, cobertura y enlaces a las fichas con sus fuentes. Las estadísticas de fichas incompletas se omiten y las ausentes se identifican como no disponibles. La ficha advierte de los límites de comparar solo dos partidos. No genera interpretaciones, no persiste texto ni publica. Cambiar cualquier campo invalida la salida anterior; la descarga exige preparar de nuevo el borrador.

La ejecución [46073530366](https://github.com/lineadepase/lineadepase.github.io/actions/runs/46073530366), sobre `86bb8e0`, superó 42 pruebas de lógica, 12 de generación y 44 de navegador: 98 en total. Se revisaron las capturas de Studio en escritorio y móvil estrecho, con los controles y campos dentro del área. La prueba de navegador verifica texto descargado, omisión de estadísticas pendientes, enlaces de origen, invalidación de salida, rechazo de jornadas idénticas y ausencia de persistencia. No se ha publicado ni fusionado main.

## De Zaragoza a la mesa de redacción

La selección de exactamente dos jornadas del explorador ofrece un botón para trasladarlas a la mesa de redacción de Studio. El traslado usa los identificadores reales del archivo, conserva pregunta y lectura, invalida la salida anterior y lleva el foco a la pregunta. Si se retira una jornada o los filtros dejan la pareja incompleta, el botón vuelve a ocultarse. El enlace existente al comparador visual se mantiene.

La ejecución [46073820496](https://github.com/lineadepase/lineadepase.github.io/actions/runs/46073820496), sobre `c29fdde`, superó 42 pruebas de lógica, 12 de generación y 48 de navegador: 102 en total. El nuevo recorrido se comprobó en escritorio, tablet simulada, móvil y móvil estrecho, verificando pareja, conservación de texto, foco, invalidación de salida y ocultación del botón al quitar una jornada. No se ha publicado ni fusionado main.

## Cuaderno de visita del Museo

Las dos obras incorporan pistas y contraste de interpretación mediante desplegables nativos, disponibles sin JavaScript. El cuaderno separa observación, interpretación y comprobaciones pendientes. Su descarga de texto incluye la sala elegida, el contexto, la fuente y el enlace a la metodología; no persiste notas ni las mezcla con el pasaporte. Exige una observación y marca explícitamente los apartados pendientes.

La ejecución [46074104127](https://github.com/lineadepase/lineadepase.github.io/actions/runs/46074104127), sobre `c065a7b`, superó 42 pruebas de lógica, 12 de generación y 52 de navegador: 106 en total. Se revisaron las capturas del Museo en escritorio y móvil estrecho. El navegador verifica apertura de pistas, contraste, contenido de ambas descargas, metodología correspondiente y ausencia de persistencia al recargar. No se ha publicado ni fusionado main.

## Índice de experiencias

Se añade un índice desplegable de trece accesos directos, agrupados por área, a los experimentos, trivial, explorador, cuadernos y pasaporte. Funciona con enlaces y desplegables nativos, sin JavaScript. Cada área ofrece un retorno al índice. El índice aclara la conservación de los cuadernos: descarga para Museo y Studio, guardado explícito para Pro y recorrido independiente en el pasaporte. No cambia las URLs históricas.

La ejecución [46074748105](https://github.com/lineadepase/lineadepase.github.io/actions/runs/46074748105), sobre `44374e2`, superó 42 pruebas de lógica, 12 de generación y 56 de navegador: 110 en total. El índice se comprobó con JavaScript desactivado en los cuatro tamaños, incluyendo acceso directo a redacción, retorno y cuaderno de Museo. Se revisaron las capturas del índice abierto en escritorio y móvil estrecho. No se ha publicado ni fusionado main.

## Secuencia de remates con dificultad variable

DataLab añade un quinto experimento con entre uno y doce remates ficticios, cada uno con probabilidad propia. Calcula la distribución de Poisson binomial por convolución, su esperanza y la probabilidad de al menos un gol. Mantiene explícito el supuesto de independencia y explica que no estima xG real ni modela rebotes o dependencias de una posesión. Los controles permiten añadir, quitar y reiniciar remates, llevando el foco al control pertinente. El índice pasa de trece a catorce experiencias. Las pruebas verifican distribución conocida, extremos, entradas inválidas, masa, esperanza, producto de fallos, invariancia al orden y equivalencia con la binomial cuando todas las probabilidades coinciden.

La primera revisión visual de la secuencia detectó expansión interna de la columna en móvil, aunque la página no presentaba desplazamiento global. Se limita el tamaño mínimo de los elementos de la rejilla, se adapta la tabla de dos columnas y se comprueban los límites geométricos de los controles además del ancho global.

La ejecución [46075553439](https://github.com/lineadepase/lineadepase.github.io/actions/runs/46075553439), sobre `aba0469`, superó 44 pruebas de lógica, 12 de generación y 60 de navegador: 116 en total. Se revisaron escritorio y móvil estrecho, incluida la captura corregida sin recorte de controles ni tabla. No se ha publicado ni fusionado main.


## Paquete B: áreas separadas y continuidad

Nuevo inicio en `/datalab-prototipo/inicio/`, con ocho entradas de área y acceso desde la vista continua anterior. Cabecera, navegación, pie y contenido se generan de forma compartida; cada entrada carga sus módulos. La vista continua conserva scripts de compatibilidad generados desde los mismos módulos, enlaces compartidos y claves de almacenamiento.

La ejecución [46128006801](https://github.com/lineadepase/lineadepase.github.io/actions/runs/46128006801), sobre `5e6af25`, superó 138 pruebas: 45 de lógica, 13 de generación y 80 de Chromium. Se revisaron inicio y ambientes, corrigió la anchura de títulos del directorio en móvil y repitió la batería con éxito. Los nuevos recorridos verifican retorno, pasaporte y Pro entre páginas, pareja Zaragoza → Studio, fuentes correctas desde las páginas anidadas y navegación sin JavaScript. Las auditorías estáticas pasan para 71 páginas y el sitemap conserva sus 58 URLs. Todas las entradas nuevas mantienen `noindex,nofollow`; no se ha publicado ni fusionado main. El siguiente paquete es C, catálogo y presentación.


## Paquete C: catálogo, instrucciones y descargas

Se centralizan 35 recursos existentes en `datos/linea2-catalogo.json`, con tipo, áreas, instrucciones, contexto y límites. `linea2_catalogo.py` valida sus rutas y genera catálogos para ambas vistas. Se incorporan los perfiles de Liga F, los siete recursos de Play y las tres piezas audiovisuales; las lecturas editoriales no se presentan como juegos puntuables y la explicación de construcción de xG no se presenta como validación del modelo futuro.

El parámetro `ldp_origen` añade un regreso al área cuando se abre un recurso desde el catálogo. Solo admite nombres de área conocidos y destinos locales. Las rutas y los canonicals históricos se conservan. El retorno añadido requiere JavaScript; sin él siguen disponibles las páginas originales y el regreso del navegador.

La rutina `actualizar_seo.py` terminó correctamente en una copia de los archivos versionados y conservó idénticas las nueve entradas del prototipo. Las pruebas de exportación comprueban firmas y dimensiones de PNG, SVG con descripción, WebP, kit ZIP con tres SVG y texto alternativo, carrusel de dos SVG, mapa paginado en dos WebP y texto de comparación. Al seleccionar carrusel, la prueba tuvo que usar el botón visible del formato nuevo en lugar del control anterior oculto; no se modificó el generador para resolverlo. La prueba completa de descargas pasó también en Chrome local.


Cierre del paquete C: ejecución [46129942787](https://github.com/lineadepase/lineadepase.github.io/actions/runs/46129942787), sobre `a6f83e6`, con 156 pruebas superadas (45 de lógica, 15 de generación y 96 de Chromium). Además pasaron cuatro suites auxiliares y ocho pruebas locales en Chrome. Se inspeccionaron catálogos en escritorio y móvil estrecho y se comprobaron firmas y contenido de las exportaciones, incluido carrusel y mapa paginado. Se ajustó la prueba para usar el control visible y esperar al consentimiento antes de descargar; no se alteraron los generadores para hacerla pasar. Auditorías estáticas sin incidencias: 71 páginas, 3.250 enlaces y recursos locales, 153 imágenes y 58 URLs indexables conservadas. No se ha publicado ni fusionado main. El paquete D queda pendiente, incluida la vigencia de fuentes y reglas y la revisión de navegadores distintos de Chromium.


## Paquete D: candidata verificada

La ejecución [46151963572](https://github.com/lineadepase/lineadepase.github.io/actions/runs/46151963572), sobre `29db3ee`, terminó correctamente: **412 comprobaciones** (45 de lógica, 19 de generación y 116 de navegador por motor en Chromium, Firefox y WebKit). Los cuatro tamaños son 1440, 820, 390 y 320 píxeles. Se verifican recorridos, cálculos, descargas reales, notas, rutas y accesibilidad automática. No equivale a una certificación de accesibilidad ni a una prueba de todos los dispositivos físicos.

Informe de cierre y límites: [candidata](linea2-candidata.md). Las ocho entradas finales se preparan fuera del repositorio; no se han activado en la web pública. La regeneración completa se ha probado en esa copia.


## Revisión de identidad por indicación del usuario

Se rehace la portada con verde de campo y se da identidad de página completa a las ocho áreas. Museo pasa a abrir con historia del fútbol y sus datos; las obras analíticas se conservan como galería complementaria. Play pasa a llamarse Juegos de forma visible y conserva rutas e identificadores guardados. Detalles y fuentes: [revisión de identidad](linea2-revision-identidad.md). La candidata previa sigue sin aprobación de publicación.

La ejecución [46154179127](https://github.com/lineadepase/lineadepase.github.io/actions/runs/46154179127), sobre `fdec239`, terminó correctamente: **412 comprobaciones** (45 de lógica, 19 de generación y 116 por motor en Chromium, Firefox y WebKit). Los cuatro tamaños comprobados son 1440, 820, 390 y 320 píxeles. Las diez comprobaciones locales de candidata y las pruebas dirigidas de ratón y teclado también pasan.


## Función de las áreas y ampliación de Pro

DataLab se centra en experimentar y analizar; Studio, en preparar archivos y borradores; Media, en vídeos y explicaciones; Pro, en métodos y preparación de investigaciones. Cada entrada explica su cometido y qué permite obtener. Pro incorpora tres casos de estudio con regreso al área y una ficha de ejemplo que presenta un plan sin resultados calculados. [Detalle y verificación](linea2-funcion-areas.md).

La ejecución [46155313789](https://github.com/lineadepase/lineadepase.github.io/actions/runs/46155313789), sobre `31bb521`, terminó correctamente el 28 de noviembre: **412 comprobaciones** (45 de lógica, 19 de generación y 116 por motor en Chromium, Firefox y WebKit), en cuatro tamaños. Resultado confirmado y cierre documentado el 2 de diciembre de 2026.


## Actualidad del Zaragoza y plantillas de partido

Se incorpora al recorrido de Zaragoza el artículo de noviembre de 2026: Jaume Jardí encabeza la clasificación editorial con 2,62 puntos por 90 minutos, sujeto al mínimo de 180 minutos. La ficha muestra también a Joaquín y Rubén Díez, explica el índice y aclara que no es un premio oficial del club. El corte local de la temporada llega a la jornada 14 (28 de noviembre); seis fichas están completas y ocho siguen pendientes, por lo que las comparaciones de cobertura incompleta no se presentan como definitivas.

Studio muestra dos plantillas reales con funciones separadas: la previa contextual de Copa y la pieza del resultado de liga. La previa de Zaragoza–Burgos usa el arte editorial recibido y enlaza las fuentes del horario. El usuario confirma el inicio a las 21:00; Studio ya no muestra la advertencia anterior sobre fichas que discrepaban. El resultado Alcorcón–Zaragoza lleva a su crónica; el dato de xG se atribuye al proveedor y no se trata como medición universal.

Comprobaciones: 21 pruebas Python, 45 JavaScript y **360 de navegador en CI** (120 en Chromium, 120 en Firefox y 120 en WebKit; cuatro tamaños por motor). También pasaron 8 pruebas locales dirigidas a escritorio/tablet/móvil y las auditorías de rutas, canonicals, imágenes y accesibilidad. La [ejecución completa](https://github.com/lineadepase/lineadepase.github.io/actions/runs/46876908538) terminó correctamente. La copia de revisión queda en `outputs/Linea-de-Pase-2-actualidad-v3`: 81 páginas, 3.711 enlaces/recursos, 167 imágenes y 67 URLs indexables. La rama de desarrollo conserva las 60 URLs indexables previas. Esta candidata no se ha publicado ni fusionado con `main`.

## Contacto web y cierre del paquete local · 4 de diciembre de 2026

Se integra en aviso legal y privacidad el alias de recepción `contacto@lineadepase.com`, con reenvío Cloudflare al buzón privado; la candidata verifica que no se filtra una dirección personal. El aviso legal conserva `noindex,follow` hasta recibir los datos legales que faltan. Se corrige una expectativa rígida de ancho original para la imagen responsive de Copa.

La candidata `linea2-candidata-20261204-pro-v5` superó 32 pruebas Playwright seriales, en escritorio, tablet simulada y dos formatos móviles; 68 pruebas Python habían pasado antes en esta misma revisión. No se publica ni se fusiona `main`; la aprobación de la candidata sigue pendiente.
