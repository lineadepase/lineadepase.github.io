# Línea de Pase — aula de machine learning

Entrega técnica 10.18.0, del 9 de diciembre de 2026. Titular declarado: Ángel Marqueta Alonso. Contacto: contacto@lineadepase.com.

## Novedades de 10.18.0

- Comprobación automática de enlaces, recursos y anclas internos de las páginas del aula.
- Las pruebas de navegador cubren Chromium de escritorio, móvil emulado, Firefox y WebKit.
- La auditoría axe-core con criterios WCAG 2.2 AA se ejecuta en las ocho páginas principales en los cuatro proyectos de navegador.
- El flujo de integración continua instala y prueba los tres motores de navegador.
- El validador omite recursos externos al aula y recursos compartidos ausentes únicamente cuando se trabaja en un checkout parcial; la CI completa comprueba el repositorio entero.

## Novedades de 10.17.0

- Auditoría automatizada de accesibilidad con axe-core y Playwright en las ocho páginas principales, en escritorio y móvil emulado, siguiendo criterios WCAG 2.2 AA.
- La revisión detectó y corrigió un enlace del manual cuyo color de texto heredado no contrastaba con el fondo.
- Las pruebas de navegador pasan a 22 recorridos: ocho páginas por dos tamaños, además de los escenarios de uso del laboratorio.
- La revisión automática no sustituye pruebas con personas que usan lector de pantalla, ampliación o dispositivos reales.

## Novedades de 10.16.1

- Pruebas de interacción con Chromium en escritorio y en una vista móvil emulada: búsqueda, filtros, pestañas con teclado, guardado local y listas.
- Las pruebas observan que las acciones del laboratorio no hacen solicitudes a otros dominios.
- Tras integrar en `main`, se contrasta la versión y los SHA-256 del Worker de producción. Si el firewall limita la consulta de GitHub Actions al dominio principal, lo informa como aviso y valida directamente el Worker.
- El control de publicación espera a que Cloudflare sirva la nueva versión para evitar confundir un despliegue en curso con un fallo.
- Las huellas se calculan sobre los bytes preparados en Git para evitar diferencias de finales de línea entre sistemas operativos.

## Novedades de 10.15.0

- Las pruebas comprueban que cada rol futbolístico tenga la misma cantidad de perfiles en ajuste y examen.
- Se verifica la repetibilidad del conjunto sintético, la validez de las predicciones, la cobertura declarada y el cableado de los recursos públicos.
- La integración continua ejecuta estas comprobaciones al cambiar las páginas y documentos del aula, además del código del laboratorio.

## Novedades de 10.14.0

- Ficha pública del modelo: procedencia sintética, variables, división de entrenamiento y examen, comparación, resultados y límites.
- Explicación junto a los errores del laboratorio para que el público entienda qué significa la cifra y por qué no representa rendimiento con futbolistas reales.
- Se incorpora la ficha a la documentación del aula y a los enlaces de la guía.
- Se sincroniza la versión del laboratorio, la privacidad, las vistas sociales y el manifiesto de integridad.

## Novedades de 10.13.0

- El laboratorio vuelve a iniciar con 240 perfiles sintéticos generados en el propio archivo; no se restauran datos de proveedores ni estadísticas de partidos reales.
- El examen reserva 60 perfiles que no participan en el ajuste del modelo lineal. La pantalla y la guía explican qué representa el resultado y qué no se puede afirmar.
- El aula resume el resultado didáctico: MAE aproximado de 3,80 pases por 90 para el modelo y 5,62 para la referencia sencilla en esta simulación. La relación se incluyó deliberadamente en los datos ficticios.
- Se eliminaron cinco cargas repetidas de compartir y navegación en cada una de las ocho páginas del aula.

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

El aula se ofrece como beta educativa en `https://lineadepase.com/aula/`. No equivale a investigación empírica sobre fútbol, auditoría independiente, certificación de accesibilidad ni evaluación con lectores externos. El piloto con aficionados no se ha realizado; la revisión final de privacidad debe contrastarse con la configuración vigente de Cloudflare y del dominio.

No se han incorporado datos de StatsBomb ni derivados mientras no exista autorización escrita. Antes de presentar resultados deportivos hacen falta datos con derechos de uso claros, un protocolo de evaluación y revisión externa. La lista de revisión y las propuestas futuras están en `LISTA_PUBLICACION.md` y `NUEVAS_PROPUESTAS.md`.

Para actualizar el manifiesto tras cambiar archivos públicos, prepara primero esos archivos con `git add`, ejecuta `node aula/pruebas/actualizar-manifiesto.cjs` y añade el manifiesto generado. El test de integridad usa el contenido del índice de Git, que es el que quedará en el commit y en el despliegue.
