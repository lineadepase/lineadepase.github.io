# Próximas propuestas para Línea de pase

Entrega 10.18.0 · 9 de diciembre de 2026.

## Aplicado en esta versión

- Ficha pública para reproducir e interpretar la demostración del laboratorio.
- Explicación junto a los errores de qué significa la cifra, cuál es la referencia y qué límites tiene el ejemplo.
- Versión, configuración del aula, metadatos sociales y manifiesto de integridad sincronizados.
- Sin cambios en los créditos públicos: el sitio identifica Línea de pase y el titular editorial declarado.
- Pruebas automáticas de equilibrio por rol, repetibilidad, predicciones, cobertura y enlaces críticos del aula.
- La integración continua también se activa al modificar páginas y documentos; los cambios editoriales ya no pueden saltarse las pruebas del módulo.
- Pruebas de uso reales del navegador en escritorio y móvil emulado, incluida la navegación por teclado, los filtros, el guardado local y las listas.
- Control de solicitudes externas durante las pruebas del laboratorio.
- Comprobación tras publicar: compara con el manifiesto las huellas SHA-256 de los recursos del Worker, además de las canónicas y la versión de la imagen social. Si Cloudflare limita el acceso del runner al dominio principal, lo registra como aviso.
- Se detectó y corrigió la diferencia de finales de línea entre la copia de Windows y los bytes desplegados; el manifiesto se genera desde el índice de Git y el test compara esos mismos bytes.
- Auditoría axe-core automatizada sobre ocho páginas principales en escritorio y móvil emulado, con criterios WCAG 2.2 AA. Se corrigió el contraste del enlace al manual.
- Validador de enlaces, recursos locales y fragmentos con destino a encabezados en las páginas del aula.
- Compatibilidad automatizada de accesibilidad y flujos básicos en Chromium, Firefox y WebKit; CI prepara las tres instalaciones.

## Próximas mejoras recomendadas

1. **Piloto con aficionados.** Comprobar si 3–5 personas pueden explicar con sus palabras qué aprende el modelo, qué significa un error de 3,80 pases por 90 y por qué no es evidencia sobre futbolistas reales. Guardar únicamente dudas anónimas.
2. **Revisión humana de accesibilidad y privacidad.** Recorrer la guía con teclado y lector de pantalla; contrastar los avisos con la configuración activa del dominio y Cloudflare. La emulación automática, axe-core y WebKit de escritorio no sustituyen Safari/iOS, una tablet o una revisión con lectores de pantalla.
3. **Probar el flujo en Safari/iOS y lectores de pantalla reales.** WebKit de escritorio es una comprobación útil, no representa todos los dispositivos y versiones móviles de Apple.
4. **Investigar fútbol real, solo con permisos.** Obtener autorización escrita para cada fuente, fijar pregunta, población y protocolo, reservar partidos futuros y publicar comparación, errores e incertidumbre.
5. **Evaluar una tarea de club.** Tras validar el modelo con datos autorizados, medir si ahorra tiempo o mejora una tarea concreta frente al proceso habitual. No tomar goles o puntos como efecto del modelo sin un diseño que permita sostenerlo.
6. **Añadir control de cambios de contexto.** Con datos adecuados, comprobar degradación por temporada, posición y competición; definir cuándo retirar o recalibrar un modelo.

## Estado actual

El aula es publicable como beta educativa. La ficha y las métricas describen una simulación artificial reproducible, no un estudio empírico de fútbol ni una herramienta profesional de scouting. Los puntos 1, 2 y 3 requieren pruebas humanas; los puntos 4 a 6 dependen de permisos y evidencia real.
