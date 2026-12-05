# Estado de cierre — Línea de Pase

Entrega 10.0.0 · 5 de diciembre de 2026.

## Lo terminado

- Registro público de correcciones, con cambios de presentación y ampliaciones diferenciados.
- Piloto preparado: guía de sesión, CSV sin participantes y resumen que separa revisión de autor y lectores ajenos. El titular se ha ofrecido a probarlo; las respuestas aún están pendientes de evaluación.
- Protocolo real preparado como borrador: pregunta, población, ventanas futuras, referencia, modelo candidato, métricas, incertidumbre y criterio para afirmar mejora. No hay fuente autorizada incorporada ni resultados.
- Repositorio y base identificados: lineadepase/lineadepase.github.io, main 4078b6b1e9ef50fb12729c67d9e1cfb004a653b4. Su portada coincide con la web publicada en la comprobación realizada.
- Copia aislada y rama codex/aula-ml-20261205 con el aula, enlace de entrada, privacidad y sitemap. La copia de desarrollo con otros cambios se conserva intacta.
- Auditores del repositorio ejecutados: enlaces/anclas/alt/IDs, canónicas/sitemap, imágenes y accesibilidad estática. Se corrigió el nombre accesible de un selector de sesión.
- Navegación de la integración real comprobada en 1280/390 px; registro de correcciones con axe sin infracciones en las reglas seleccionadas. No es una certificación completa.

## ¿Ya es publicable y profesional?

**Como beta divulgativa:** la implementación y la incorporación al sitio están preparadas para revisión y publicación controlada. **No está publicada en /aula/** y no se da por terminado un lanzamiento profesional verificado.

**Como investigación o predictor deportivo profesional:** no. El protocolo no se ha ejecutado y los ejercicios no acreditan rendimiento real. Un resultado negativo del estudio futuro también podrá publicarse como tal, sin presentarlo como mejora.

## Lo que falta exactamente

| Pendiente | Qué hacer | Qué permite cerrarlo |
|---|---|---|
| Revisión del titular | Responder las preguntas de comprensión y anotar dudas/bloqueos reales. | Informe de respuestas y correcciones; se identifica como revisión de autor. |
| Lectores externos y especialista | Ejecutar el piloto y revisar precisión con personas ajenas a la creación. | Observaciones reales y cambios documentados; no puntuaciones inventadas ni aprobación automática. |
| QA manual restante | Safari/iOS, lector de pantalla, zoom manual, impresión/PDF, selector nativo/descargas/vídeos en Android y horizontal. | Recorridos, dispositivos y resultados registrados. Las pruebas previas de tablet vertical siguen con su alcance documentado. |
| Encabezados y servicios de Cloudflare | Revisar/aplicar la regla limitada a /aula/, privacidad y caché en la configuración real; comprobar correo y derechos del material. | Respuestas HTTP y aviso que coincidan con el servicio real. No se ha accedido al panel ni cambiado reglas. |
| Publicación | Revisar la rama/PR, decidir la fusión y publicar por el flujo real; volver a comprobar la base si main cambia. | /aula/ y sus cinco páginas accesibles desde Internet, controles/enlaces/descargas y reversión comprobados. |
| Investigación real | Identificar fuente/versión, permisos, calidad y revisor; confirmar protocolo antes de abrir el examen. | Documentación y datos válidos. El comprobador actual marca cuatro campos pendientes y no ejecuta entrenamiento. |

## Revisión de código e integración

Revisa la comparación: https://github.com/lineadepase/lineadepase.github.io/compare/main...codex/aula-ml-20261205 . Comprueba que solo se incorporan aula/, navegación, apartado de privacidad y cinco URLs del sitemap. No se deben incluir otros cambios de la copia de desarrollo ni sustituirla.

La decisión de publicar debe referirse a esta entrega concreta y a la configuración revisada. No basta con copiar `_headers` a GitHub Pages; el plan de Cloudflare y la aceptación en la URL real están en el documento de integración.
