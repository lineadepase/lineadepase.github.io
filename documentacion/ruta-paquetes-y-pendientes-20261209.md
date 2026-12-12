# Revisión de Línea de pase 2.0 y ruta de paquetes

Revisión de la web pública y de una candidata local del 9 de diciembre de 2026. La candidata permanece sin publicar y sin fusionar en `main`.

## Comparación de contenido

- La web pública tiene 63 URL en el sitemap que responde actualmente. La comparación descargó las 63; no encontró fallos de lectura ni rutas públicas ausentes en la candidata.
- La copia de desarrollo incorpora además la ficha de resultado de la jornada 15, que era accesible en la web actual pero no aparecía en su sitemap. El sitemap de la candidata reúne 71 rutas indexables: las anteriores, esa ficha y las siete áreas públicas nuevas. Pasaporte queda fuera del sitemap y con `noindex,follow`.
- La comparativa encuentra dos diferencias para cotejo: la portada, cuyo contenido se reorganizó alrededor de accesos y la última publicación, y la simulación del grupo, recalculada con los resultados hasta J15. No son páginas perdidas; se documentan como cambios editoriales/metodológicos deliberados.
- La simulación se limita a marcadores y muestra sus supuestos. El texto usa el 95 % redondeado de las simulaciones para acabar entre los cinco primeros; no lo presenta como probabilidad de ganar un partido. Los datos avanzados comparables siguen teniendo corte J14: las hojas disponibles cubren 6 de 15 partidos de liga y J15 no aporta métricas completas.
- Se incorporaron a la portada J15, resultado, jornada completa, clasificación y medios de resultado. La página que conservaba la previa J15 ahora muestra primero el resultado final; el bloque anterior queda identificado como archivo con su corte J14. Las imágenes de resultado de Copa y J15 usan la misma plantilla visual de césped, medallón y escudos; la previa J15 conserva la plantilla de previa recibida. Studio enlaza directamente al cartel histórico de previa.
- DataLab, Pro, Juegos y Studio tienen dos piezas visuales cada uno, elegidas de los proyectos y del archivo existentes. Sobre mí, enlaces sociales, condiciones, aviso legal, privacidad, rutas históricas y SEO se conservan.

## Paquetes realizados en esta revisión

1. **Paridad y actualidad.** Comparación automática de la web en uso con 2.0; inclusión de la ruta J15 que faltaba en el sitemap local; actualización de noticias y datos tras el partido; sincronización de la simulación.
2. **Lectura editorial y plantillas.** Resultado de J15 en primer plano, previa anterior claramente archivada, resultado de Copa con su plantilla y enlaces de Studio reparados.
3. **Presentación visual.** Galerías por área, alt descriptivos y carga diferida; imágenes vinculadas a estudios o piezas históricas existentes.
4. **Pruebas y correcciones.** Se corrigieron expectativas antiguas de las pruebas, el titular que la ficha J15 no actualizaba y enlaces a anclas de previa que ya no existían.

## Regla para las próximas publicaciones de partido

Desde esta revisión, cada previa nueva debe mantener la plantilla de previa aprobada por el titular y cada resultado debe usar la misma composición gráfica del cartel de resultado del Real Zaragoza–Águilas FC de la J15 (césped, medallón, escudos, marcador y goleadores). La ficha del partido y la tarjeta social deben apuntar a esa misma pieza final; no se publicarán variantes de diseño hechas para una sola página. La pieza de J15 aparece tanto en `jornada-15.html` como en `previa-jornada-15.html`, y la previa archivada conserva su arte original.

## Ruta propuesta

| Paquete | Trabajo de máquina | Trabajo humano | Estado |
|---|---|---|---|
| 0. Paridad de contenido y actualización deportiva | Comparar rutas y contenido, actualizar fuentes locales, revisar fichas, imágenes, noticias, tablas y modelo | Ninguno | Hecho en esta revisión |
| 1. Navegación, contenido y diseño | Verificar áreas, accesos, menús exclusivos, iconos, botón de volver arriba, imágenes, texto alternativo y usos del nombre «Real Zaragoza» | Ninguno | Hecho; capturas de escritorio y móvil revisadas |
| 2. Confianza, privacidad y datos | Revisar corte y procedencia, cobertura de métricas, cookies, consentimiento, enlaces y páginas legales; comprobar que no se cargue Analytics antes de aceptar | Ninguno para pruebas; el titular ya confirmó los datos editoriales y el criterio de Analytics | Hecho; consentimiento y privacidad pasan las pruebas del navegador |
| 3. Calidad técnica y rendimiento | Pruebas Python, modelo, Chromium en escritorio/tablet/móvil/móvil estrecho, accesibilidad automatizada, enlaces, imágenes, SEO y peso de recursos | Ninguno | Hecho; resumen al final de este documento |
| 4. Candidata de publicación | Preparar copia independiente, mapa de redirecciones si hiciera falta, lista de despliegue y verificación previa | Ninguno | Pendiente después de cerrar el paquete 3 |
| 5. Sustitución de la web | Publicar la candidata, verificar respuesta y enlaces tras el cambio, vigilar errores y disponer de vuelta atrás | **Aprobación explícita del titular para publicar o fusionar** | No autorizada todavía; no se ejecutará sin aprobación |

## Tareas humanas pendientes

- No hace falta que el titular ejecute pruebas ni que vuelva a revisar manualmente las páginas para completar las comprobaciones técnicas. Las haré en navegador y en los cuatro tamaños indicados.
- La única intervención humana necesaria para el cambio de producción será la aprobación explícita para publicar/fusionar cuando la candidata y el resumen de verificación estén listos. La candidata se puede revisar de forma opcional, pero esa revisión no sustituye mis pruebas automáticas y visuales.
- Si más adelante cambia la actividad (ingresos, publicidad, patrocinios, encargos o venta), el titular tendrá que avisar para volver a revisar los textos legales. El estado actual que confirmó es portfolio personal de divulgación, sin ingresos.

## Resultado de validación de la candidata v89

- 91 pruebas Python y 7 pruebas del modelo aprobadas.
- 48 pruebas Playwright aprobadas: escritorio 1440 px, tablet simulada 820 px, móvil 390 px y móvil estrecho 320 px.
- Las comprobaciones de accesibilidad automatizada no encontraron infracciones en las páginas y tamaños recorridos. Menús, navegación por teclado, cookies, compartir, volver arriba, galerías, descargas y la ficha J15 se probaron en navegador.
- Comparación pública: 63/63 rutas del sitemap actual descargadas; ninguna ausente en la candidata. El cotejo textual señala las dos diferencias explicadas arriba.
- Auditoría local de la candidata: 86 páginas, 5.376 referencias; sin enlaces, anclas o IDs duplicados problemáticos. Las 206 imágenes tienen texto alternativo informativo o están marcadas como decorativas; ninguna carece de `alt`.
- La carga local de Inicio midió 648.185 bytes en los cuatro tamaños, por debajo del límite de 1 MiB definido por la prueba. Es una medición de servidor local sin compresión ni red móvil; no equivale a datos reales de Core Web Vitals.
- Se revisaron visualmente capturas de Inicio (escritorio y móvil) y Media (escritorio). Las galerías de DataLab, Pro, Juegos y Studio cargaron sus dos piezas en las cuatro anchuras.
- Candidata local: `http://127.0.0.1:4195/` (no pública), carpeta `work/linea2-candidata-20261209-comparativa-v89/`. Informe de contenido: `documentacion/comparativa-web-publica-vs-linea2-20261209-v89.md`.

**Dictamen técnico:** candidata completa para revisión final de publicación; nivel profesional razonable para un portfolio divulgativo personal. No se publica automáticamente. El último paso de producción sigue siendo la aprobación expresa del titular.

## Documentos de control

- Comparación detallada: `documentacion/comparativa-web-publica-vs-linea2-20261209-v89.md`.
- Inventario de rutas: `documentacion/linea2-inventario.md`.
- Pendientes legales: `documentacion/revision-legal-pendientes.md`.
- Preparación de publicación: `documentacion/linea2-preparacion-publicacion.md`.
