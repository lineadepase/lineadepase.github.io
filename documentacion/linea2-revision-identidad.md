# Línea de pase 2.0: revisión de identidad y Museo

28 de noviembre de 2026. Candidata de desarrollo; no publicada.

## Cambios de esta revisión

- **Inicio:** se sustituye el fondo de papel por verde de campo, tipografía de gran tamaño, una pizarra de preguntas y entradas que anticipan la identidad de cada área. La portada tiene un único encabezado principal.
- **DataLab:** laboratorio claro de planos y medidas, trama de coordenadas, azul científico, resultados numéricos y experimentos en paneles blancos. Se conservan las fórmulas, supuestos y límites.
- **Museo:** el contenido principal pasa a ser historia del fútbol y datos en contexto. La exposición «El juego que cambia» recorre 1863, 1891, 1930 y 1991, y compara los formatos del Mundial femenino de 1991 y 2023. Las redes de pases y el mapa de amenaza quedan como galería complementaria de archivo reciente.
- **Juegos:** sustituye al nombre visible «Play» en navegación, títulos, retornos y pasaporte. Mantiene `/play/`, sus anclas y los identificadores del progreso guardado para conservar los enlaces y las copias anteriores.
- **Zaragoza:** blanco y azul del club, jerarquía deportiva y acceso al seguimiento completo.
- **Studio:** mesa de edición con papel, trama de trabajo y herramientas de creación.
- **Pro:** informe técnico claro, con método y cuaderno de investigación.
- **Media:** sala audiovisual oscura, vídeos y lecturas con identidad diferenciada.
- **Pasaporte:** cuaderno de viaje con sellos y progreso local.

La marca original se conserva. La revisión afecta a las ocho entradas, la portada, el prototipo continuo y los puntos de retorno de las herramientas históricas. Los análisis, sus datos, sus direcciones y las páginas históricas siguen disponibles.

## Fuentes de la exposición histórica

- [FIFA: historia de las reglas](https://inside.fifa.com/en/news/london-s-football-history-laws-of-the-game-2902981), para 1863 y 1891.
- [FIFA: partidos por edición del Mundial](https://www.fifa.com/es/tournaments/mens/worldcup/articles/cuantos-partidos-se-jugaron-en-cada-edicion-de-los-mundiales?searchOverlay=1), para los 18 encuentros de 1930.
- [FIFA: origen y crecimiento del Mundial femenino](https://www.fifa.com/en/tournaments/womens/womensworldcup/articles/facts-history-launch-start), para el torneo de 1991.
- [FIFA: formato de 2023](https://inside.fifa.com/en/womens-football/media-releases/match-schedule-confirmed-for-fifa-womens-world-cup-2023), para las 32 selecciones y los 64 encuentros de esa edición.

Los cocientes de crecimiento se calculan con esos recuentos. No se presentan como mediciones de calidad, igualdad o causalidad. Es una primera exposición, no una historia exhaustiva del fútbol. No se incorporan fotografías históricas con derechos inciertos.

## Verificación

La ejecución [46154179127](https://github.com/lineadepase/lineadepase.github.io/actions/runs/46154179127), sobre `fdec239`, terminó correctamente: **412 comprobaciones** (45 de lógica, 19 de generación y 116 por motor en Chromium, Firefox y WebKit). Los cuatro tamaños comprobados son 1440, 820, 390 y 320 píxeles. Las diez comprobaciones locales de candidata y las pruebas dirigidas de ratón y teclado también pasan.

Se han revisado capturas de las nueve entradas en escritorio y móvil de 320 píxeles: sin desbordamiento horizontal y con un único encabezado principal visible. Se corrigieron los contrastes de las tarjetas del inicio, la cabecera de la exposición y el botón audiovisual. La copia supera la auditoría de 79 páginas, 65 URLs indexables y 3.519 enlaces y recursos locales. Se han vuelto a probar las descargas y la continuidad del pasaporte conservando el formato anterior.

Las pruebas de dispositivo son simuladas y la comprobación automática de accesibilidad no es una certificación completa. La web pública y main no se han modificado. La candidata anterior queda sustituida visualmente por esta revisión; ninguna de las dos está aprobada para publicar.

## Cabecera común de marca · 2 de diciembre de 2026

Por indicación del usuario, la franja del logo se extiende a todo el ancho de pantalla con un degradado verde tomado de la propia marca. La firma de edición y el acceso al pasaporte usan colores claros; una línea verde grisácea separa la navegación, que conserva el color propio de cada sección. En pantallas de 320 px el logo reduce su ancho a 160 px para mantener en una sola fila el acceso al pasaporte. Los contenidos, nombres y URLs no cambian.

Verificación de la candidata v7: pruebas de rutas/metadatos y accesibilidad automática en escritorio, tablet simulada y móviles de 390 y 320 px; todas las páginas cargan el mismo fondo de cabecera y no hay desplazamiento horizontal. La matriz pasó en accesibilidad en los cuatro tamaños; la comprobación aislada de rutas de tablet pasó al repetirla tras una caída intermitente del servidor local. La candidata sigue sin publicar y no modifica `main`.

## Indicador del área activa · 2 de diciembre de 2026

El menú muestra ahora el nombre de la sección en su color temático y una banda de tres píxeles en el borde inferior del enlace actual. La banda no altera la altura del menú; se conservan `aria-current="page"` y el indicador visible de foco por teclado.

Verificación de la candidata v8: auditoría automática de accesibilidad en escritorio, tablet simulada y móviles de 390 y 320 px (cuatro pasadas). Revisé las ocho áreas en los cuatro anchos: el enlace actual coincide con el color temático y no aparece desplazamiento horizontal.

## Revisión integral y propuesta de pestañas · 2 de diciembre de 2026

La navegación queda tratada como una fila de pestañas: cada enlace recibe un fondo casi imperceptible y esquinas rectas; al pasar el puntero toma el acento de su área; el foco de teclado conserva su contorno visible; la activa añade borde y banda inferior de tres píxeles. En móvil se envuelve en dos filas. La última comprobación redujo el tinte de la pestaña activa para que el contraste de Studio supere 4,5:1.

La revisión de la candidata registra 81 páginas, 3.830 enlaces y recursos locales, 179 imágenes sin alt ausente y sin rutas/anclas problemáticas; hay 80 canonicals y 67 entradas indexables en sitemap, con el pasaporte fuera del índice. Las interacciones principales de las ocho áreas pasan en Chromium a 1440, 820, 390 y 320 px (24/24 en ejecución serial); Axe pasa en los mismos cuatro tamaños. Los simuladores son responsivos y no equivalen a revisar físicamente cada dispositivo.

### Mejoras propuestas y estado

1. **Recorrido móvil — resuelto en esta entrega.** Museo, Zaragoza, DataLab y Studio incluyen un índice de anclas tras el título y vuelta al inicio.
2. **Experimento inicial — resuelto en esta entrega.** DataLab abre con el supuesto didáctico explícito del 20 % por disparo.
3. **Carga de imágenes — resuelto en esta entrega.** Nueve piezas tienen vistas previas WebP. La auditoría de la candidata no encuentra páginas sobre el presupuesto de 1.200 KiB; la portada queda en 28 KiB de imágenes según esa estimación.
4. **Datos del Zaragoza — requiere trabajo editorial antes de presentar la sección como cobertura estadística completa.** El corte local llega a J14 y el comparador de grupo también a J14 (29 de noviembre); 6 de 14 partidos tienen métricas completas verificadas. Se excluyen de las medias las fichas que no pasan la revisión. Mantener el aviso visible y completar las fuentes antes de ampliar conclusiones.
5. **Museo — mejora gradual.** Añadir relatos y datos históricos del club con fuentes citadas y material visual cuyo derecho de publicación esté documentado.

La revisión no detecta bloqueos de navegación o indexación. La candidata conserva las URLs anteriores y añade siete áreas indexables; el pasaporte queda en `noindex,follow`. No se ha publicado ni fusionado `main`.


## Cierre de la revisión final · 2 de diciembre de 2026

- **Índice de recorrido** en Museo, Zaragoza, DataLab y Studio, con enlaces a secciones existentes y retorno al inicio de cada página. En móvil puede saltar directamente a la parte que interesa.
- **DataLab:** el ejemplo de remates empieza ahora en 20 % por disparo. Con cinco intentos, el resultado calculado es 67,2 % de al menos un gol y 1,0 goles esperados. La página avisa que el 20 % es un supuesto didáctico, no una tasa del Real Zaragoza.
- **Peso de imágenes de la portada:** nueve vistas previas WebP derivadas, manteniendo los originales y los enlaces a resolución completa. La auditoría vuelve a medir el ahorro sobre la copia candidata.
- **Datos del Zaragoza:** las fichas del club permiten revisar los resultados y algunas métricas, pero varias desglosan menos tiros que el total declarado y publican ceros anómalos en campos como córners y faltas. No se promocionan esas fichas como completas. Se mantiene la cobertura estadística validada según los archivos fuente y el control local; los demás partidos no entran en las medias.
- **Copa:** la plantilla de Studio conserva la hora de las 21:00, que figura en la confirmación de RFEF enlazada en la propia página. La ficha de agenda del club muestra una hora distinta; conviene dar prioridad a RFEF y volver a comprobar el horario antes de publicar la previa.

## Próximas mejoras recomendadas

1. **Datos y actualización:** acordar una fuente estadística estable para cada métrica, documentar su procedencia y automatizar la revisión tras cada jornada. No completar a mano una cifra que no esté publicada o no cuadre.
2. **Museo:** convertir la cronología en piezas narrativas sobre hitos del Real Zaragoza, cada una con fuente, fecha y crédito/licencia de la imagen visibles.
3. **Prueba con personas:** pedir a alguien que no haya participado en el diseño que encuentre una historia del Museo, una previa y un experimento de DataLab; corregir dudas de navegación antes de abrir la nueva versión.
4. **Dispositivos reales:** completar una pasada en la tablet física y en un móvil real. Los anchos simulados de navegador no prueban comportamiento táctil, fuentes del dispositivo ni rendimiento real de red.


## Revisión del reconocimiento del jugador y análisis del Zaragoza · 2 de diciembre de 2026

- La puntuación publicada para noviembre es un índice limitado de goles, asistencias, minutos y tarjetas. No permite sostener una elección neutral entre posiciones: no incluye defensa, creación, presión ni una evaluación comparable de portería. El extra de minutos equivale a los mismos 0,5 puntos por 90 para todos; el umbral de 180 minutos excluyó, por ejemplo, a Pau Sans (dos goles en 138 minutos).
- La edición de noviembre conserva su URL y la clasificación que se publicó, pero ahora explica su alcance en el artículo, la novedad y el área Zaragoza. No se le atribuyen al modelo datos que no existen.
- El protocolo futuro contempla cuatro dimensiones y comparación por rol, minutos y oportunidades, junto con mínimos de cobertura y una validación de sensibilidad antes de fijar ponderaciones. Un defensa o un portero sí puede ganar cuando haya datos individuales suficientes. El método detallado está en [metodo-reconocimiento-jugador.md](metodo-reconocimiento-jugador.md).
- Zaragoza muestra ahora balance de liga con puntos por partido, diferencia de goles y partición casa/fuera calculados desde `datos/zaragoza.json`. La página separa este balance de resultados de las métricas de rendimiento incompletas: 6 de 14 fichas estadísticas completas.
- Verificación final del paquete: 44 pruebas unitarias de Python. La tanda completa de 120 recorridos de navegador aprobó 116; cuatro dieron errores de navegación/descarga al ejecutarse en paralelo. La repetición de los tres flujos implicados en cuatro tamaños (12/12) y una repetición adicional del flujo de Museo en escritorio pasaron. La candidata conserva las URLs anteriores y se revisa en escritorio, tablet simulada y dos anchos móviles; el hardware real queda pendiente.
- La regeneración preserva el comparador del Grupo 2 en J14 cuando el CSV de respaldo está atrasado en J8; una fuente CSV más nueva prevalece. Se verifican ambos casos para evitar retrocesos silenciosos de datos.
- La página del índice de noviembre se titula y describe como índice ofensivo observable, también en metadatos sociales y datos estructurados. La URL histórica se conserva; el gráfico prioritario aparece en la primera carga.

La candidata mantiene la navegación temática, las rutas y los metadatos de publicación. La aprobación de publicación sigue pendiente; no se ha publicado ni fusionado a `main`.
