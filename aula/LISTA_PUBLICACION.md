# Revisión y publicación de Línea de Pase

Entrega 9.0.0 · 5 de diciembre de 2026 · Ángel Marqueta Alonso · contacto@lineadepase.com.

## Dictamen

**Publicable como divulgación:** preparada técnicamente como candidata a beta del aula. Contiene explicaciones con fuentes, ejercicios ficticios reproducibles y pruebas documentadas. La revisión de comprensión y la integración pública siguen pendientes.

**Estado profesional:** la implementación y la entrega tienen estructura editorial y técnica revisable. No se da por cerrado un lanzamiento profesional verificado hasta completar las revisiones humanas y del entorno final. No es un predictor profesional validado de rendimiento, táctica o fichajes.

**Estado de Internet:** lineadepase.com ya está en línea. El nuevo módulo propuesto en /aula/ no está publicado; la comprobación de esa ruta devolvió 404. No se ha modificado la web, el repositorio de publicación, DNS, Cloudflare ni su aviso de privacidad.

## Completado en esta entrega

- Ruta breve de cinco ideas, con tiempo orientativo explícitamente no medido.
- Calibración de probabilidades: mismos cien casos inventados, comparación gráfica/tabular y diferencia respecto al acierto binario.
- Historia de scouting con contexto y observaciones narradas, cuatro decisiones y comentarios sin recomendación real de contratación.
- Nueva ruta comprobada en Edge y Firefox, incluida lectura sin JavaScript, foco, reinicio, anchuras e impresión (desplegar/restaurar contenido).
- Nuevas actividades comprobadas en tablet física TCL/Chrome, en orientación vertical, mediante selección programática y eventos táctiles. La prueba se pausó al detectar uso simultáneo y se repitió cuando el usuario liberó el dispositivo.
- Revisión HTTP de la web real, ruta propuesta, canónicas y paquete de incorporación por carpeta.
- Simulación local de /aula/ con las cuatro páginas y encabezados limitados a esa ruta, conservando una portada de prueba independiente. No equivale a integración en producción.

Las pruebas de las funciones conservadas y su alcance anterior siguen documentadas en la entrega 8.0.0. EVIDENCIAS identifica las ejecuciones realmente realizadas en esta entrega.

## Qué falta y qué hay que hacer

| Estado | Revisión | Acción concreta |
|---|---|---|
| Pendiente | Precisión y comprensión humanas | Revisión de un especialista y piloto con aficionados siguiendo evaluacion_usuarios.md. Registrar interpretaciones erróneas y corregirlas; no sustituirlo por el cuestionario automático. |
| Parcial | Dispositivos y accesibilidad | Tablet vertical y navegadores de escritorio comprobados en los recorridos descritos. Completar Safari/iOS, lector de pantalla, zoom manual, impresión/PDF, selector nativo/descargas/vídeos de Android y orientación horizontal. |
| Preparado, no aplicado | Integración en la web | Confirmar repositorio/rama/flujo de publicación actuales; revisar el ZIP de integración; incorporar aula/ y el enlace de navegación sin reemplazar la portada. |
| Pendiente | Encabezados y caché del alojamiento | Confirmar configuración real detrás de Cloudflare. Aplicar una regla limitada a /aula/, comprobar MIME/HTTPS/encabezados y revisar caché. No asumir que GitHub Pages interprete `_headers`. |
| Pendiente | Privacidad y contacto | Contrastar registros/servicios globales y el aviso existente. Comprobar recepción efectiva del correo, derechos de código/marca y materiales. La carpeta no aísla almacenamiento del mismo origen. |
| Pendiente | Publicación y aceptación final | Decidir expresamente publicar la entrega concreta, desplegar por el flujo confirmado y probar las cuatro URL desde Internet. Guardar versión/hashes y ensayar la reversión del cambio de incorporación. |

## Orden de cierre

1. Revisar la entrega y los resultados con personas, y completar QA manual relevante.
2. Confirmar el proyecto realmente publicado y revisar INTEGRACION.md del ZIP de integración. Las cabeceras públicas sugieren GitHub Pages detrás de Cloudflare, pero no identifican cuenta o repositorio ni acreditan acceso.
3. Incorporar el contenido de aula/ y los ajustes revisados. Añadir canónicas al sitemap solo al publicar; los archivos suministrados son fragmentos, no reemplazos de la web existente.
4. Después de la decisión expresa de publicación, desplegar y aceptar desde https://lineadepase.com/aula/. No dar por cerrado el lanzamiento por superar una prueba local.

## Para investigar fútbol real

Se necesitan datos autorizados, pregunta y población definidas, revisión de calidad, protocolo temporal previo, referencia sencilla, incertidumbre y revisión profesional. No se han ejecutado esos estudios. Ninguna de las simulaciones demuestra utilidad deportiva real ni sustituye permisos de fuentes ajenas.
