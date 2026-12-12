# Línea de pase 2.0: función de DataLab, Studio, Media y Pro

28 de noviembre de 2026. Rama de desarrollo; sin publicar.

| Área | Para qué entrar | Qué obtienes |
| --- | --- | --- |
| DataLab | Cambiar variables, experimentar y explorar análisis. | Una comparación, un resultado o una pregunta mejor formulada, con sus supuestos. |
| Studio | Preparar una pieza a partir de datos existentes. | Gráficos, mapas, comparaciones y borradores descargables. |
| Media | Ver vídeos y leer explicaciones. | Comprensión de una idea y acceso al experimento o al proyecto relacionado. |
| Pro | Revisar procedimientos y preparar una investigación. | Referencias, una pregunta documentada y una ficha con método, comprobaciones y límites. |

Cada entrada incorpora una explicación de su función, de lo que permite obtener y de cuándo pasar a otra área. Los destinos históricos y los experimentos se conservan.

## Contenido concreto de Pro

- Un recorrido para estudiar el modelo xT de Liga F: ajuste, comprobaciones y acciones que quedan fuera.
- Un recorrido para leer perfiles estadísticos de jugadoras y distinguirlos de una valoración deportiva.
- Un recorrido para plantear un estudio territorial a partir del proyecto de fútbol femenino, contrastando indicadores con información local.
- Una ficha de ejemplo sobre tiros del Zaragoza en casa y fuera: pregunta, fuentes, método, comprobación y límites. Es un plan de análisis; no incorpora resultados calculados ni una conclusión validada.
- La guía del proceso de investigación y la ficha personal con guardado local explícito, recuperación, descarga y borrado.

Los tres casos enlazan proyectos existentes y permiten volver a Pro. No se altera el contenido de esos análisis ni se presenta como un modelo nuevo el ejemplo de trabajo.

## Verificación

La ejecución [46155313789](https://github.com/lineadepase/lineadepase.github.io/actions/runs/46155313789), sobre `31bb521`, terminó correctamente el 28 de noviembre: **412 comprobaciones** (45 de lógica, 19 de generación y 116 por motor en Chromium, Firefox y WebKit), en cuatro tamaños. Resultado confirmado y cierre documentado el 2 de diciembre de 2026.

## Novedades integradas

Zaragoza incorpora la edición de noviembre del jugador del mes, con Jaume Jardí, clasificación y regla editorial explicada. El corte de datos local es la jornada 14; las fichas incompletas se mantienen identificadas. Studio presenta una previa de Copa y un resultado de liga como plantillas de comunicación distintas de sus generadores estadísticos. La discrepancia entre el horario de RFEF (21:00) y la ficha del club (20:00) queda señalada para revisión humana. En móvil, las tarjetas se apilan y el aviso conserva lectura y enlaces.

El paquete pasa 21 pruebas Python, 45 JavaScript y 360 pruebas de navegador en CI: 120 por motor en Chromium, Firefox y WebKit, a 1440, 820, 390 y 320 px. Otras 8 pruebas locales dirigidas también pasan. La [ejecución completa](https://github.com/lineadepase/lineadepase.github.io/actions/runs/46876908538) verifica 81 páginas de candidata, 3.711 enlaces y recursos, 167 imágenes, nombres accesibles y controles táctiles. La copia de revisión queda fuera del repositorio y no se ha publicado.

Las diez comprobaciones locales de candidata pasan. La revisión detectó un salto de altura al recalcular tamaños de exportación en Studio: se reserva el espacio de la tabla para mantener estables los botones, se anuncia el estado de cálculo y se actualizan las versiones de los recursos. La prueba mide que la zona no se contraiga; las descargas reales pasan también en WebKit de escritorio y tablet simulada. Se revisaron los cuatro espacios a 1440 y 320 píxeles, también con la ficha de ejemplo abierta: sin desbordamientos. Se comprobaron las tres rutas de regreso a Pro. La auditoría de la candidata comprueba 79 páginas, 65 URLs indexables y 3.537 enlaces y recursos locales.

Las comprobaciones de móvil son simuladas. Main, la portada pública y el sitemap del repositorio siguen sin cambiar; la aprobación de publicación continúa pendiente.
