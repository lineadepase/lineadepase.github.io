# Línea de Pase — aula de machine learning

Entrega técnica 10.12.0, del 7 de diciembre de 2026. Titular declarado: Ángel Marqueta Alonso. Contacto: contacto@lineadepase.com.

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

El paquete queda mejor preparado para revisión y publicación como beta educativa. No equivale a una auditoría independiente, certificación de accesibilidad, ni evaluación con lectores externos. El piloto con aficionados sigue aplazado por decisión del titular. La publicación y la revisión de la configuración real de Cloudflare/privacidad siguen pendientes.

Usa `Linea_de_Pase_Integracion_Aula_10.12.0.zip` para revisar una integración separada y `LISTA_PUBLICACION.md` para los pasos previos a producción. No sustituyas la portada ni la configuración del sitio existente.
