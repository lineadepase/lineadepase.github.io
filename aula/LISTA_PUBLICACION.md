# Revisión de publicación — Línea de Pase

Entrega 10.16.1 · 9 de diciembre de 2026.

## Incorporado

- Aviso beta y correo de contacto en las páginas principales.
- Glosario accesible y hoja imprimible de una página.
- Recuadros de lectura en los ejercicios: separan evidencia del ejemplo y límites de la conclusión.
- Compartir con iconos visibles y etiquetas accesibles para Facebook, X, LinkedIn, WhatsApp y Telegram. Cada botón enlaza a un formulario de compartir del propio servicio con la URL canónica; no se carga un SDK ni se envían respuestas.
- Metadatos de vista previa y una imagen de compartir PNG de 1200 × 630, lista para el dominio público.
- Comprobador de publicación de solo lectura para verificar páginas, tarjeta social y descargas después de integrar el módulo.
- Enlace flotante «Volver arriba» en las páginas principales, con área táctil de 48 px, nombre visible y respaldo en el pie.
- Nueva página de privacidad con alcance del módulo, almacenamiento opcional y límites de archivos exportados.
- El manual describe navegación, compartir, datos locales y expectativas.
- El paquete de integración incluye `COMPROBAR_PUBLICACION.py`, una verificación de solo lectura para ejecutar después de publicar.
- Caso de scouting ficticio y desplegable que recorre la pregunta, los datos, el entrenamiento, el examen reservado y la decisión humana.
- Iconos de las redes sociales algo más pequeños (18 px); el área de pulsación se mantiene en 46 px para no perder comodidad.
- Recorrido opcional del ejemplo de scouting con botones «Anterior», «Siguiente» y «Ver todos». Sin JavaScript o al imprimir se muestran los seis pasos.
- Catálogo del laboratorio regenerado con 240 perfiles ficticios. El modelo lineal se ajusta con 180 y se evalúa con 60 reservados; la fuente generadora permite repetir el ejemplo sin datos de terceros.
- Resultado de la simulación explicado junto a sus límites: 3,80 frente a 5,62 pases/90 de MAE para esta demostración artificial; no constituye un hallazgo sobre fútbol real.
- Se corrigieron cargas repetidas de los recursos de compartir y navegación en las ocho páginas del aula.
- Ficha pública del modelo con procedencia sintética, método, división de la muestra, métricas reproducibles y límites de interpretación.
- Los errores del laboratorio reciben una explicación directa y un enlace a la ficha metodológica.
- Pruebas de regresión para equilibrio por posición, repetibilidad, métricas, predicciones finitas, cobertura y enlaces/documentos esenciales.
- El flujo de integración continua cubre páginas y documentación del aula además del modelo y el laboratorio.
- Pruebas de interacción en navegador para escritorio y móvil emulado: filtros, teclado, listas y persistencia local.
- Comprobación postpublicación de páginas, versión y huellas SHA-256 del manifiesto en el Worker de producción. Si Cloudflare bloquea las solicitudes automatizadas al dominio público, el flujo lo informa como aviso.
- Generación y prueba de hashes desde los bytes preparados en Git, para evitar falsos hashes debidos a finales de línea del equipo local.

## Límites aún vigentes

- El piloto con 3–5 aficionados no se ha hecho y queda aplazado.
- No se ha hecho una auditoría de accesibilidad externa ni se certifica conformidad WCAG. La nueva página de privacidad describe el funcionamiento del aula, pero no sustituye el aviso legal del dominio ni una revisión jurídica.
- Los ejemplos siguen siendo sintéticos. No se incorporan datos de StatsBomb ni afirmaciones de rendimiento de jugadores reales.
- El aula está publicada como beta educativa; la revisión visual completa con lectores, teclado y dispositivos reales sigue pendiente. Los checks automáticos no sustituyen esa revisión.

## Revisión que debe cerrarse antes de publicar

| Área | Revisión | Evidencia esperada |
|---|---|---|
| Índice del recorrido | Activar los ocho enlaces de `recorrido-completo.html` y confirmar que cada uno llega a la sección correcta. | Ocho destinos presentes y utilizables con teclado y pantalla táctil. |
| Teclado | Recorrer enlaces, menú, ejercicios, glosario e iconos. Verificar orden lógico, foco visible, activación con Enter y ausencia de trampas. | Lista de páginas/dispositivos y resultados; corregir cualquier control inaccesible. |
| Lector de pantalla | Revisar títulos, nombres de enlaces, estado de ejercicios y controles de compartir en NVDA/Firefox o VoiceOver/Safari. | Revisión por combinación lector/navegador y problemas corregidos. |
| Zoom y móvil | Probar 200 % y 400 %, ancho de 320–390 px, orientación horizontal y ampliación del texto. | Sin pérdida de información ni desplazamiento horizontal ajeno a tablas. |
| Compartir | Confirmar `og:image`, `twitter:image`, alt, URL versionada y respuesta `200 image/png` para la imagen. Tras desplegar, refrescar la URL con los depuradores sociales y comprobar la vista en la app. | Página y PNG públicos en `200`; Facebook y LinkedIn vuelven a leer la URL, y las publicaciones nuevas muestran foto y título. |
| Tamaño de botones sociales | Revisar visualmente los glifos de 18 px y activar los objetivos táctiles en móvil. | Símbolos discretos y botones con objetivo de 46 × 46 px. |
| Comprobador pospublicación | Desde la carpeta de integración, ejecutar `python COMPROBAR_PUBLICACION.py`. | Ocho páginas, canónicas, metadatos, PNG para cinco agentes sociales y dos PDFs correctos. Los encabezados ausentes se listan como avisos para revisar en Cloudflare. |
| Integridad tras cada despliegue | Revisar el resultado del trabajo `produccion` de la acción de GitHub después de integrar cambios del aula en `main`. | El manifiesto remoto coincide con la versión del commit; páginas y recursos devuelven 200 y sus hashes coinciden. |
| Interacciones de la aplicación | Consultar el trabajo `navegador` de la acción de GitHub. | Pasan los seis recorridos Chromium en escritorio y móvil emulado. No equivale a una prueba en hardware real ni con lector de pantalla. |
| Caso de principio a fin | En la guía principal, abrir «Ver un ejemplo de principio a fin» con ratón, teclado y pantalla táctil; verificar que el ejemplo empieza cerrado y que el orden termina en revisión humana. | El lector puede explicar el uso como apoyo a la observación y que el ejemplo no decide un fichaje ni usa datos reales. |
| Privacidad | Contrastar `privacidad.html` con almacenamiento, importación local, vídeos, exportaciones, analítica y servicios añadidos por el dominio; comprobar que `https://lineadepase.com/privacidad/` siga accesible. | Texto actualizado al despliegue; enlace al aviso general del dominio operativo y revisión jurídica si corresponde. |
| Volver arriba | En cada página, bajar, activar el botón flotante con teclado y volver al principio; comprobar pie de página sin JavaScript y movimiento reducido. | Enlace visible al desplazarse, foco anunciado y destino `#top` correcto. |
| Integración y privacidad | Revisar rama, destino, scripts, cookies, encabezados, CSP y privacidad en el alojamiento real. | Diferencia aprobada; respuestas de red y encabezados documentados. |
| Lectores externos | Mantener aplazado hasta que el titular lo reactive; después, observar 3–5 personas y registrar dudas sin llamarlo muestra representativa. | Notas anonimizadas y cambios documentados. |
| Publicación | Añadir solo `aula/`, enlace y URLs acordadas; volver a comprobar navegación, PDFs y reversión. | `/aula/` funciona en HTTPS y los enlaces sociales usan el destino de producción. |

**Evaluación:** el paquete puede someterse a revisión para beta. No lo describiría como publicación profesional cerrada hasta comprobar integración, privacidad, navegación asistiva y producción. No se ha desplegado.
