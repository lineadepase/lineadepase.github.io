# Línea de Pase 2.0: revisión de identidad y Museo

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
