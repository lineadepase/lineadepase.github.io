# Revisión de Línea de Pase 2.0

Revisión editorial, de procedencia y de preparación para publicación. Actualizada el 4 de diciembre de 2026.

## Estructura acordada

- **Inicio** es la portada de Línea de Pase 2.0 y orienta a quien llega por primera vez.
- **DataLab** es una pestaña independiente para experimentar y entender métodos y datos.
- **Museo** reúne historia del fútbol, archivo y piezas con procedencia visible.
- **Juegos** aloja el trivial histórico y las actividades interactivas. El Museo invita a jugar, pero no duplica el juego.
- **Zaragoza** sigue la temporada y compara jornadas con su cobertura y contexto.
- **Pro** explica métodos y prepara investigaciones; **Studio** convierte resultados en piezas; **Media** sirve para ver y escuchar explicaciones.
- **Pasaporte** guarda el recorrido y las notas en el navegador de quien lo usa.

La copia de publicación prevista asigna Inicio a `/` y conserva las rutas históricas. El sitio actual sigue intacto hasta que se apruebe esa transición.

## Navegación común

La portada y las páginas históricas comparten seis entradas principales: **Inicio**, **DataLab**, **Zaragoza**, **Descubrir**, **Recursos** y **Pasaporte**. Descubrir agrupa Museo, Juegos y Media; Recursos agrupa Pro y Studio. Los menús nativos explican cada destino y mantienen su URL. Museo es historia y archivo; Juegos contiene retos y trivial; Media reúne vídeos, artículos y explicaciones; Pro presenta método y proyectos de análisis; Studio sirve para crear láminas y publicaciones.

El generador incorpora esta navegación al preparar una candidata y verifica que el contenido de las páginas históricas no cambie fuera de su menú. Las entradas antiguas y canónicas se conservan; el pasaporte continúa fuera del sitemap con `noindex,follow`.

## Información legal

La candidata incorpora condiciones de uso y enlaza las condiciones, el aviso legal y la política de privacidad/cookies desde el pie. El aviso legal continúa con `noindex` porque faltan datos del titular que no deben suponerse: nombre legal completo, NIF, domicilio o dirección profesional/de notificaciones y confirmación de los datos registrales que procedan. El correo `contacto@lineadepase.com` ya está configurado como dirección entrante con reenvío al buzón privado del titular; no permite enviar respuestas desde el alias. La política de privacidad describe este flujo y los proveedores implicados. La lista de comprobaciones y los textos legales están en `documentacion/revision-legal-pendientes.md`; no se presenta la candidata como legalmente validada.

## Datos de FutPythonTrader

Los [términos de uso publicados](https://futpythontrader.com.br/terms), actualizados el 30/11/2026, permiten uso personal, académico y analítico. El análisis del Zaragoza encaja en ese propósito: descarga privada, controles de calidad y publicación de resultados agregados, con fuente, fecha de corte y límites. No se sube el CSV ni se publican cuotas. Los términos no conceden expresamente una licencia para redistribuir el archivo original; por ello se mantiene fuera de Git y de la web. Si cambia el alcance del producto o el titular modifica sus términos, se revisa antes de ampliar el uso.

Procedimiento reproducible: `python herramientas/actualizar_futpythontrader.py`. La rutina detiene la integración si la competición, temporada, estructura, partidos o indicadores contrastados no coinciden. El dataset se consulta en [FutPythonTrader · Datasets](https://futpythontrader.com.br/datasets).

## Museo: revisión de imágenes

Las cuatro imágenes actualmente mostradas tienen ficha de origen y condiciones visibles junto a cada pieza. Las variantes WebP son conversiones técnicas sin recorte ni retoque; las dos obras con cláusula ShareAlike indican ahora que su adaptación conserva la licencia correspondiente.

| Pieza | Autoría y licencia que se muestra | Tratamiento |
| --- | --- | --- |
| Emblema de 1932 | Autor desconocido; dominio público según la ficha de Wikimedia Commons | Conversión WebP, atribución de procedencia |
| Plantilla 1955–56 | Radabaus; CC BY 4.0 | Conversión WebP; crédito, licencia y cambios declarados |
| La Romareda (2006) | Martin Belam / currybet; CC BY-SA 2.0 | Conversión WebP; se mantiene CC BY-SA 2.0 |
| Trofeo de la Recopa (2007) | Willtron; CC BY-SA 3.0 | Conversión WebP; se mantiene CC BY-SA 3.0 |

Enlaces originales: [emblema](https://commons.wikimedia.org/wiki/File:Real_Zaragoza_emblem_1932.png), [plantilla](https://commons.wikimedia.org/wiki/File:Plantilla_del_Real_Zaragoza_1955-1956.jpg), [estadio](https://commons.wikimedia.org/wiki/File:La_Romareda_(Zaragoza).jpg) y [trofeo](https://commons.wikimedia.org/wiki/File:Recopa_de_Europa_Real_Zaragoza.jpg). La verificación cubre la licencia publicada en esas fichas, no constituye una garantía jurídica de titularidad sobre marcas u otros derechos de terceros.

Antes de añadir una imagen, guardar su URL de origen, autor, licencia, fecha de consulta, cambios realizados y texto alternativo. No reutilizar imágenes del club, retransmisiones o prensa por el mero hecho de que aparezcan en una página pública.

## Reto semanal y contenido del Zaragoza

- El reto de Juegos se selecciona por semana ISO de un banco de doce preguntas, cada una con explicación y enlace de ampliación. La rotación puede repetirse al completar el banco; no promete novedades editoriales cada semana.
- Antes de añadir o cambiar preguntas, comprobar respuesta, explicación, enlace y compatibilidad móvil/teclado. Una afirmación sobre un partido o temporada debe enlazar a la fuente concreta; un ejemplo ficticio debe identificarse como tal.
- Para el Zaragoza, mantener la fecha de corte y las fuentes de cada jornada; contrastar el marcador y los indicadores publicados. Una ausencia no se convierte en cero. Las lecturas editoriales se revisan después de recalcular los datos.
- El CSV original y las cuotas permanecen privados. Publicar solo agregados necesarios para la pregunta analítica, con atribución y límites; conservar el registro local de controles para poder reproducir el resultado.

## Controles antes de pasar la candidata a producción

1. Preparar una copia limpia con `python herramientas/linea2_candidata.py --destino <carpeta-vacía-fuera-del-repositorio>`; no publicar desde el prototipo.
2. Comprobar la conservación de páginas históricas, rutas, redirecciones, canónicas, sitemap, tarjetas sociales y estado `noindex,follow` del pasaporte.
3. Ejecutar las pruebas Python y de navegador del repositorio en escritorio, tablet y móvil; revisar las capturas y los informes de accesibilidad y errores de consola.
4. Verificar en la candidata el consentimiento antes de medir visitas, los tres enlaces legales, el funcionamiento sin almacenamiento local y el comportamiento de exportación del pasaporte.
5. Revisar visualmente las páginas representativas de Inicio, DataLab, Museo, Juegos, Zaragoza, Pro, Studio y Media, además de teclado, impresión y carga inicial.
6. Aprobar explícitamente la candidata antes de cualquier cambio en `main` o publicación.

Estado de esta revisión: la separación de áreas y la candidata técnica están preparadas; el paso a producción sigue pendiente de revisión final de la candidata y aprobación del titular.

## Resultado de Copa y estado del sorteo · 4 de diciembre de 2026

El Real Zaragoza venció al Burgos CF por 5–0 el 3 de diciembre: Saidu (26 y 54), Pau Sans (33 y 38) y Edu Espiau (75). Marcador, goleadores y minutos quedaron contrastados en la [ficha oficial del partido](https://www.realzaragoza.com/partidos/temporada-2026-2027-copa-del-rey-4-real-zaragoza-vs-burgos-cf-5246) y la [crónica oficial del club](https://www.realzaragoza.com/noticias/la-copa-descubre-al-mejor-zaragoza-5-0). La ficha editorial conserva la previa como pieza archivada y distingue sus datos de corte del resultado.

La RFEF anunció el sorteo de dieciseisavos para el viernes 4 de diciembre a las 13:00 [hora peninsular](https://rfef.es/en/node/115308). A las 10:31 CET, el emparejamiento todavía no estaba publicado; no se atribuye rival ni horario a la siguiente eliminatoria hasta disponer de una fuente oficial posterior al sorteo.

## Paquete de contacto y cierre de candidata · 4 de diciembre de 2026

El aviso legal y la política de privacidad usan `contacto@lineadepase.com`, alias de recepción verificado y reenviado por Cloudflare al buzón privado del titular. No se publica la dirección de destino ni se promete envío saliente. El aviso legal continúa con `noindex,follow` hasta confirmar la identidad legal, NIF y domicilio de notificaciones.

La candidata local `linea2-candidata-20261204-pro-v5` incorpora el alias y la explicación del reenvío. La prueba de navegador confirma que ambas páginas lo muestran y que la candidata no incluye una dirección `@hotmail.com`. La expectativa de carga de la previa de Copa se ajustó para aceptar la imagen responsive seleccionada por el navegador, comprobando que terminó de cargar y tiene dimensiones naturales válidas.

Verificación local: `python -m unittest discover -s herramientas/pruebas` pasó 68 pruebas; `npx playwright test candidata.spec.cjs --workers=1 --reporter=dot` pasó 32 de 32 pruebas en escritorio, tablet simulada, móvil y móvil estrecho. Una ejecución paralela tuvo dos fallos intermitentes en el test de accesibilidad y de ancho; ambos pasaron aislados y la matriz serial completa terminó sin fallos. `git diff --check` no detectó errores de espacio. Las pruebas no sustituyen la comprobación en un dispositivo físico ni la confirmación de los datos legales pendientes.

Estado: candidata preparada para revisión local; no se ha publicado ni fusionado `main`. La sustitución de la web continúa pendiente de aprobación explícita.
