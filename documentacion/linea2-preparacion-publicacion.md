# Revisión de Línea de Pase 2.0

Revisión editorial, de procedencia y de preparación para publicación. Actualizada el 4 de diciembre de 2026.

## Estructura acordada

- **Inicio** es la portada de Línea de Pase 2.0 y orienta a quien llega por primera vez.
- **DataLab** es una pestaña independiente para experimentar y entender métodos y datos.
- **Museo** reúne historia del fútbol, archivo y piezas con procedencia visible.
- **Juegos** aloja el trivial histórico y las actividades interactivas. El Museo invita a jugar, pero no duplica el juego.
- **Zaragoza** sigue la temporada y compara jornadas con su cobertura y contexto.
- **Pro** explica métodos y prepara investigaciones; **Studio** convierte resultados en piezas; **Media** sirve para ver y escuchar explicaciones.
- **Mi recorrido** es una libreta opcional: marca áreas y guarda una nota solo en este navegador; no necesita cuenta ni se sincroniza.

La copia de publicación prevista asigna Inicio a `/` y conserva las rutas históricas. El sitio actual sigue intacto hasta que se apruebe esa transición.

## Navegación común

La portada y las páginas históricas comparten seis entradas principales: **Inicio**, **DataLab**, **Zaragoza**, **Descubrir**, **Recursos** y **Mi recorrido**. Descubrir agrupa Museo, Juegos y Media; Recursos agrupa Pro y Studio. Los menús nativos explican cada destino y mantienen su URL. Museo es historia y archivo; Juegos contiene retos y trivial; Media reúne vídeos, artículos y explicaciones; Pro presenta método y proyectos de análisis; Studio sirve para crear láminas y publicaciones.

El generador incorpora esta navegación al preparar una candidata y verifica que el contenido de las páginas históricas no cambie fuera de su menú. Las entradas antiguas y canónicas se conservan; Mi recorrido continúa fuera del sitemap con `noindex,follow`.

## Información legal

La candidata incorpora condiciones de uso y enlaza las condiciones, el aviso legal y la política de privacidad/cookies desde el pie. El titular confirmó su nombre como «Ángel Marqueta Alonso», que es persona física y no autoriza publicar su domicilio particular ni su DNI/NIF; no es una empresa y no tiene CIF. Por ello, no se inventan ni se publican esos datos. El aviso legal continúa con `noindex` mientras se determina qué información identificativa resulta exigible al sitio y si existe una dirección profesional válida que el titular quiera usar. El correo `contacto@lineadepase.com` ya está configurado como dirección entrante con reenvío al buzón privado del titular; no permite enviar respuestas desde el alias. La política describe el flujo y los proveedores. Véase `documentacion/revision-legal-pendientes.md`; los borradores no se presentan como revisión jurídica.

## Datos de FutPythonTrader

Los [términos de uso publicados](https://futpythontrader.com.br/terms), actualizados el 30/11/2026, indican uso personal, académico y analítico. El titular decide dar por suficientes esos términos para el uso actual y no hará consultas adicionales. El proyecto publicará análisis y resultados agregados con fuente, fecha de corte y límites; la descarga original y las cuotas permanecen privadas y no se redistribuye el CSV completo. Esta decisión se refiere a los análisis derivados y no presenta los términos como una licencia explícita para copiar o redistribuir el archivo original.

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

## Resultado de Copa y próximo cruce · 5 de diciembre de 2026

El Real Zaragoza venció al Burgos CF por 5–0 el 3 de diciembre: Saidu (26 y 54), Pau Sans (33 y 38) y Edu Espiau (75). Marcador, goleadores y minutos quedaron contrastados en la [ficha oficial del partido](https://www.realzaragoza.com/partidos/temporada-2026-2027-copa-del-rey-4-real-zaragoza-vs-burgos-cf-5246) y la [crónica oficial del club](https://www.realzaragoza.com/noticias/la-copa-descubre-al-mejor-zaragoza-5-0). La ficha editorial conserva la previa como pieza archivada y distingue sus datos de corte del resultado.

El sorteo ya se celebró. El Zaragoza recibirá al FC Barcelona en dieciseisavos en Ibercaja Estadio. El anuncio de venta de entradas del [Real Zaragoza](https://www.realzaragoza.com/noticias/hazte-con-tu-entrada-para-el-partido-contra-el-fc-barcelona-desde-el-miercoles-9-de-diciembre) fija el martes 15 de diciembre a las 21:00; su ficha del partido muestra una fecha distinta al renderizar. La candidata usa el horario escrito en el comunicado y deja como comprobación previa a publicación confirmar que el club no lo haya vuelto a cambiar.

## Paquete de contacto y cierre de candidata · 4 de diciembre de 2026

El aviso legal y la política de privacidad usan `contacto@lineadepase.com`, alias de recepción verificado y reenviado por Cloudflare al buzón privado del titular. No se publica la dirección de destino ni se promete envío saliente. El titular confirmó que el aviso refleja el portfolio actual y no quiere publicar domicilio particular ni DNI/NIF. El estado `noindex,follow` se mantiene por decisión SEO, sin presentarlo como exención legal.

La candidata local `linea2-candidata-20261204-pro-v7` incorpora el alias y la explicación del reenvío. La prueba de navegador confirma que ambas páginas lo muestran y que la candidata no incluye una dirección `@hotmail.com`. La expectativa de carga de la previa de Copa se ajustó para aceptar la imagen responsive seleccionada por el navegador, comprobando que terminó de cargar y tiene dimensiones naturales válidas.

Revisión de la portada y navegación · 4 de diciembre de 2026: se reincorpora un bloque compacto con la previa Zaragoza–Águilas, el 5–0 de Copa y el índice ofensivo de noviembre; se quita una capa redundante de accesos; los menús de área conservan el estado activo, pero solo se despliegan cuando la persona los abre; y el título SEO de Inicio describe el contenido.

Verificación local de `linea2-candidata-20261204-pro-v7`: `python -m unittest discover -s herramientas/pruebas -p 'test_*.py'` pasó 69 pruebas; `npx playwright test candidata.spec.cjs --workers=1 --reporter=list` pasó 32 de 32 en escritorio, tablet simulada, móvil y móvil estrecho. `git diff --check` está limpio. La tablet física no fue detectada por `adb`; no se presenta la simulación como prueba en dispositivo real. Las comprobaciones no resuelven los datos legales del titular.

Estado: candidata preparada para revisión local; no se ha publicado ni fusionado `main`. La sustitución de la web continúa pendiente de aprobación explícita.

## Portada automática y cierre de revisión · 4 de diciembre de 2026

La portada de la candidata `linea2-candidata-20261204-pro-v10` obtiene las tres publicaciones recientes de la sección editorial de la web actual. El generador lee título, fecha, resumen e imagen declarada por cada artículo, comprueba que la imagen local existe y genera las tarjetas de J15, el resultado de Copa y el futbolista del mes. Así se elimina la copia manual que podía quedar desactualizada. Se conservan las 63 URL previas y el sitemap preparado suma 70 URL indexables con las ocho áreas nuevas; el manifiesto registra 62 páginas históricas y mantiene el Pasaporte en `noindex,follow`.

La revisión visual de Inicio se hizo con capturas completas en escritorio, tablet simulada y móvil. Se corrigió el flujo de captura para que espere a que terminen de cargar las imágenes diferidas antes de guardar las capturas móviles; estas ya muestran las tres tarjetas con sus imágenes. No se conectó una tablet física: no apareció una aplicación de vista previa y `adb` no detectó un dispositivo.

Verificación de v10: 70 pruebas Python; matriz de navegador 32/32 en escritorio, tablet simulada, móvil y móvil estrecho; repetición del caso de rutas/capturas 4/4 tras corregir la espera de imágenes. La auditoría de accesibilidad informa controles táctiles de al menos 44 px, foco y contraste, y nombres accesibles en 90 páginas. La auditoría SEO confirma 84 páginas con canónica correcta y 70 URL en el sitemap. La primera carga local de Inicio midió entre 113.283 bytes (móvil) y 323.067 bytes (tablet simulada); escritorio, 210.753 bytes. No hubo solicitudes a servicios externos. La medición usa servidor local sin compresión ni red móvil y no representa métricas de campo.

Estado: v10 es una candidata visual y técnicamente sólida para inspección, pero aún no está lista para sustituir la web pública. El nombre y los plazos de Analytics están confirmados. No se publican domicilio particular ni DNI/NIF; hay que resolver qué información identificativa corresponde mostrar o mantener pendiente el lanzamiento. El uso de datos analíticos sigue el criterio del titular; no se redistribuyen CSV completos ni cuotas. No se ha publicado ni fusionado `main`.


## Revisión de experiencia del 4 de diciembre de 2026

- Inicio: se retiró la falsa cancha interactiva. El panel ahora presenta, como contenido editorial, tres formas de acercarse al fútbol: medir, recordar y contrastar.
- Juegos: «¿Gol o no gol?» se sustituyó por «¿Quién generó más peligro?». Tres comparaciones fijas hacen sumar valores xG didácticos y los ponen junto a marcadores ficticios. El ejercicio es comprobable, no aleatorio, y explica que xG mide la calidad estimada de las ocasiones, no el rendimiento total.
- Cronología: «¿Qué ocurrió antes?» oculta los años hasta responder; después muestra ambas fechas y enlaza con la cronología y sus fuentes del Museo.
- Mi recorrido: el nombre aclara su función opcional. Se conservan `/pasaporte/`, el esquema JSON, la clave de almacenamiento local y las notas existentes.
- «Mi recorrido» funciona como una libreta privada de visita: marcar las áreas exploradas, guardar una nota y exportar o trasladar una copia. No crea una cuenta, no sincroniza ni envía las notas; quien solo quiera navegar puede omitirla. Se conserva `/pasaporte/` para no romper enlaces existentes.
- En Zaragoza, la tabla extensa queda dentro de su contenedor desplazable en móviles estrechos, sin ensanchar toda la página.
- La candidata `linea2-candidata-20261204-pro-v18` se mantiene local. `python -m unittest discover -s herramientas/pruebas -p 'test_*.py'` pasó 70 pruebas; `npx playwright test candidata.spec.cjs --workers=1 --reporter=dot` pasó 32/32 en escritorio, tablet simulada, móvil y móvil estrecho; `git diff --check` no detectó errores de espacio. Las capturas completas de Inicio se revisaron en escritorio y móvil. La tablet física no se ha probado en esta vuelta.
- Estado: lista para que el titular inspeccione esta candidata; no sustituye todavía la web pública. Quedan sin publicar y sin fusionar `main` hasta recibir aprobación.

## Destacado de actualidad en Inicio · 4 de diciembre de 2026

La primera publicación de la lista editorial vigente ahora ocupa el lugar principal de «Lo último», con imagen a gran tamaño, fecha, titular, resumen y enlace. Las dos publicaciones siguientes se conservan como lecturas secundarias. La portada móvil apila la imagen y el resumen; no altera las URLs ni depende de una pieza escrita a mano en el HTML.

Verificación de `linea2-candidata-20261204-pro-v19`: 70 pruebas Python y 32 pruebas Playwright aprobadas, incluida la presencia del destacado más dos piezas secundarias en los cuatro tamaños de revisión. Se inspeccionaron capturas de Inicio en escritorio y móvil. La copia permanece local, sin publicación ni fusión.

## Distinción histórica y accesos de Inicio · 4 de diciembre de 2026

Se separan dos entidades homónimas que el trivial confundía: el nivel inicial pregunta por la fundación del Real Zaragoza actual en 1932; el experto pregunta por el Zaragoza Foot-Ball Club de Ricardo Arribas, fundado en 1921, y explica que fue una entidad anterior. Se incluye referencia académica de la Universidad de Zaragoza para el club de 1921 y una fuente oficial del club para la fundación de 1932.

La pieza de 1932 del Museo también explica la reutilización del nombre y enlaza las dos fuentes, para que el mismo matiz aparezca fuera del juego.

El recuadro que parecía interactivo en Inicio se convierte en accesos reales a DataLab, Museo y Juegos. Su propósito es permitir elegir una puerta de entrada; el texto indica que las ocho áreas también se encuentran más abajo. La revisión visual de la candidata v22 incluyó capturas de escritorio y móvil.

Verificación de `linea2-candidata-20261204-pro-v23`: 70 pruebas Python; Playwright 32/32 con comprobación explícita de la respuesta de 1932 y su explicación, distinción histórica en Museo, conservación de rutas y accesibilidad en escritorio, tablet simulada, móvil y móvil estrecho; `git diff --check` limpio. `adb devices -l` no detectó un dispositivo físico en esta sesión. La candidata queda disponible para revisión local; no se ha publicado ni fusionado `main`.

## Cierre de revisión y candidata v43 · 5 de diciembre de 2026

La copia de revisión es `linea2-candidata-20261205-pro-v43`, servida localmente en `http://127.0.0.1:4180/`; la conexión USB también deja verla en la tablet mientras siga activo el reenvío local. Sigue en `desarrollo/linea-de-pase-2`; no se ha publicado ni fusionado `main`.

La ficha de Copa de la candidata usa la imagen de resultado ya publicada en Lineadepase.com y conserva la previa en el archivo de la misma página. El artículo ya no dice que el sorteo está pendiente. Zaragoza muestra aparte el próximo partido de Copa contra el FC Barcelona. El anuncio del sorteo del Real Zaragoza y la noticia de venta de entradas fijan martes 15 de diciembre a las 21:00. La ficha estructurada todavía muestra miércoles 16 a las 00:00; la candidata prioriza los dos comunicados editoriales y deja documentada la discrepancia para revalidar el dato antes del lanzamiento.

Comprobaciones: 77 pruebas Python aprobadas; 32 pruebas Playwright aprobadas a 1440×1000, 820×1180, 390×844 y 320×740; la prueba cubre accesibilidad automatizada, rutas, metadatos, resultado, navegación, desbordamiento horizontal, teclado, impresión y carga inicial. Inicio y resultado se revisaron visualmente en la tablet física Android (1200×1920); Inicio también en captura de escritorio y móvil. `git diff --check` no detectó errores de espacio; Git solo avisó de conversiones normales LF/CRLF en archivos que ya estaban modificados.

Inventario de la candidata: conserva 62 páginas históricas; 74 páginas tienen navegación común; el sitemap preparado contiene 70 páginas indexables y Mi recorrido sigue con `noindex,follow`. La revisión no incluye despliegue en producción ni una inspección humana página por página de todos los archivos históricos.

### Revisión del titular antes de publicar

1. Abrir la portada y seguir el destacado grande de «Lo último»; confirmar que la imagen y el resumen representan la última publicación y que las piezas secundarias enlazan a su artículo.
2. Recorrer Inicio, DataLab, Museo, Juegos, Zaragoza, Pro, Studio, Media y Mi recorrido en ordenador y tablet; probar el menú, el trivial, el guardado local y las descargas que interesen. Comprobar especialmente que la pieza del 5–0 es la plantilla de resultado habitual y que la previa permanece claramente archivada.
3. Antes del lanzamiento, comprobar de nuevo en el Real Zaragoza el horario FC Barcelona–Zaragoza: los dos comunicados editoriales actualizados dicen martes 15 a las 21:00, mientras la ficha estructurada todavía muestra miércoles 16 a las 00:00. Volver a consultar la previa Zaragoza–Águilas y sus fuentes inmediatamente después del encuentro del 7 de diciembre; no incorporar un marcador hasta confirmarlo oficialmente.
4. El titular ha dicho que no tiene abogado y que el aviso le parece correcto en principio. Mantenerlo coherente con la actividad confirmada: portfolio personal de divulgación, sin ingresos ni captación de encargos; conservar el nombre y contacto público y no añadir domicilio particular ni DNI/NIF. No presentarlo como dictamen legal definitivo. Reevaluar si aparecen publicidad, patrocinio, afiliación, venta o encargos remunerados; la LSSI también contempla servicios gratuitos cuando constituyen una actividad económica.
5. En una sesión limpia de navegador, probar aceptar y rechazar la analítica y verificar en producción que Google Analytics no se carga antes del consentimiento, que rechazar es tan accesible como aceptar y que privacidad/cookies coincide con el tratamiento real. La automatización local aprobada no sustituye esa comprobación en el dominio público.
6. Cuando estén resueltos el horario y la consulta legal, actualizar la candidata, repetir las pruebas, revisar esta copia y obtener la aprobación explícita del titular. Solo entonces preparar la publicación; no sustituir la web pública ni fusionar `main` antes de esa aprobación.

### Dictamen

La experiencia, el diseño, la navegación y la candidata técnica alcanzan un nivel profesional para revisión del titular. No está lista para sustituir la web pública todavía: sigue pendiente resolver la información del aviso legal respetando la preferencia de privacidad, revalidar la fecha de Copa debido a la ficha estructurada desactualizada y hacer la última comprobación de analítica en producción.

## Revalidación de Copa y cierre de candidata · 5 de diciembre de 2026

La revisión actual encontró que el anuncio del sorteo del Real Zaragoza fue actualizado y ahora confirma martes 15 de diciembre a las 21:00; la noticia de entradas coincide. Su ficha estructurada continúa mostrando miércoles 16 a las 00:00. Se actualizó el calendario editorial de la candidata para reflejar los dos comunicados y se añadió una nota transparente sobre el dato estructurado discrepante. No se da por hecho que la ficha vaya a corregirse automáticamente: comprobarla de nuevo antes del lanzamiento.

### Revisión del titular antes de publicar

1. Abrir la candidata en ordenador y tablet; recorrer Inicio, DataLab, Museo, Juegos, Zaragoza, Pro, Studio, Media y Mi recorrido. Seguir enlaces, probar el menú, el trivial, el guardado local y las descargas que interesen.
2. En la portada, confirmar que «Lo último» sigue destacando la publicación más reciente con su imagen y resumen; comprobar que las otras dos tarjetas y el enlace del futbolista del mes llevan a los artículos correctos.
3. En Zaragoza y el artículo de Copa, verificar que el 5–0 usa el gráfico oficial de resultado y que la previa permanece identificada como pieza publicada antes del partido. Comparar marcador y goleadores con las fuentes oficiales.
4. Antes de publicar, comprobar otra vez el horario del FC Barcelona en los comunicados del club y resolver si la ficha del partido muestra ya el dato correcto. Tras el partido Zaragoza–Águilas del 7 de diciembre, actualizar marcador solo con confirmación oficial.
5. El titular no cuenta con abogado y considera correcto el aviso en principio. Revisar que la descripción siga reflejando la actividad real; no añadir domicilio particular ni DNI/NIF. Si la actividad pasa a tener ingresos, publicidad, patrocinios, afiliación, ventas o encargos remunerados, reevaluar el alcance de la LSSI antes de activar esos cambios.
6. En un navegador limpio, revisar que la analítica no se cargue hasta consentimiento, que aceptar y rechazar tengan el mismo nivel de visibilidad y que las páginas legales describan los servicios realmente activos.
7. Una vez resueltos los puntos legales y editoriales, abrir esta versión exacta en ordenador y tablet, aprobar el contenido y autorizar explícitamente el cambio. Hasta entonces la web pública y `main` no se sustituyen.

### Dictamen actualizado

La candidata es profesional como versión de revisión y puede inspeccionarse; las pruebas automatizadas no sustituyen la aprobación editorial ni la confirmación de los ajustes internos de Analytics. El aviso legal describe el alcance que el titular confirmó y se conserva su decisión de no publicar domicilio ni DNI/NIF. El marcador del Barcelona se publica como 15 de diciembre a las 21:00 según el comunicado de entradas del club, con la discrepancia de la ficha estructurada señalada para revisión final.


Verificación final de v44 (5 de diciembre de 2026): 77 pruebas Python y 32 pruebas Playwright aprobadas. Playwright cubrió escritorio 1440×1000, tablet simulada 820×1180, móvil 390×844 y móvil estrecho 320×740; comprobó navegación y rutas históricas, metadatos, accesibilidad automatizada, resultado, desbordamiento, teclado e impresión. Revisé capturas de la portada y del artículo de Copa en escritorio y móvil. La tablet física queda disponible para revisión del titular; la pasada física anterior correspondía a v43. `git diff --check` no detectó errores de espacio; Git solo mostró avisos de conversión normal LF/CRLF. Candidata: `linea2-candidata-20261205-pro-v44`.

### Cierre de candidata v51 · 5 de diciembre de 2026

La vista de revisión v51 incorpora la discrepancia 20:30/19:30 en la previa Águilas, el gráfico de resultado del Burgos generado con la plantilla correcta y el texto actualizado del sorteo ya celebrado. No se fija un resultado de Águilas antes del partido ni se cambia la portada pública.

Pruebas: 79 Python y 36 Playwright aprobadas a 1440×1000, 820×1180, 390×844 y 320×740. La auditoría del generador revisó 81 páginas y 185 imágenes sin alt ausente ni exceso de peso. La revisión de la tablet física queda pendiente porque la pantalla estaba apagada. El aviso legal describe la actividad confirmada por el titular; no se requiere buscar abogado para esta revisión y se respeta la decisión de no publicar domicilio ni DNI/NIF. Las configuraciones internas de Analytics quedan pendientes de comprobar.

El calendario de Águilas y Copa contiene discrepancias entre páginas oficiales; v51 muestra la fuente utilizada y el aviso correspondiente. Verificar de nuevo antes de publicar y sustituir la previa J15 por el resultado contrastado tras el partido del 7 de diciembre. El cambio público requiere revisión y aprobación explícita del titular.

## Cierre v52: contraste RFEF, Analytics y revisión del titular · 5 de diciembre de 2026

La designación arbitral oficial de la RFEF, publicada el 3 de diciembre, indica Real Zaragoza–Águilas a las 20:30. Coincide con el comunicado específico de venta de entradas del Real Zaragoza. La agenda y el calendario del club aún muestran 19:30. La previa de la candidata conserva 20:30, documenta las fuentes en conflicto y recomienda comprobar canales oficiales antes de acudir. El artículo se actualizó el 5 de diciembre; no se ha inventado un resultado.

La revisión del repositorio confirma que la integración utiliza el ID de Analytics `G-N6J2L7P4LP`, condiciona la carga a consentimiento y describe medición mejorada y plazos de conservación confirmados por el titular. El acceso a la consola de Google no está disponible en este entorno; quedan por confirmar allí los ajustes efectivos de la propiedad, los proveedores y transferencias que apliquen. La comprobación previa en navegador aisló solicitudes y verificó que antes de aceptar o tras rechazar no se cargan la etiqueta ni los eventos. No equivale a comprobar la consola ni el comportamiento servido desde el dominio público.

La puerta `npm test` queda alineada con las 36 pruebas de la candidata, que corren en la matriz de escritorio/tablet/móvil. Las pruebas antiguas del prototipo se conservan explícitamente con `npm run test:prototype`; la ejecución conjunta está disponible con `npm run test:all`. Una ejecución previa de la suite completa falló en expectativas de rutas y navegación obsoletas; no se presenta esa suite como verde ni se han borrado sus pruebas.

Comprobación de producción del 5 de diciembre: `/aviso-legal/` y `/condiciones-de-uso/` responden 404 en el sitio actual; `/privacidad/` responde 200. La candidata incluye las dos páginas que faltan. Esto se resolverá con la sustitución aprobada y no se ha alterado el sitio en producción.

### Lista concreta del titular

1. Abrir la candidata en ordenador y tablet física. Recorrer Inicio, DataLab, Museo, Juegos, Real Zaragoza, Pro, Studio, Media, Mi recorrido y Sobre mí; comprobar enlaces, menús, trivial, herramientas y lectura móvil.
2. Confirmar que «Lo último» muestra la publicación y la imagen correctas; revisar el resultado 5–0 del Burgos y que la previa del Águilas siga identificada como previa.
3. Decidir si se conserva el aviso visible sobre la discrepancia 20:30/19:30. Antes de publicar y antes de acudir al estadio, revisar la agenda oficial otra vez. Tras el partido, convertir la previa en resultado únicamente con marcador y goleadores confirmados.
4. Leer aviso legal, privacidad y cookies. La versión refleja el portfolio divulgativo sin ingresos que confirmó el titular y no publica domicilio ni DNI/NIF; avisar si algún dato o servicio ya no corresponde.
5. Si se mantiene Analytics, revisar en la consola de la propiedad `G-N6J2L7P4LP` los plazos, informes de identidad/publicidad, retención, ubicación/tratamiento de datos, proveedores y transferencias. La aceptación/rechazo ya pasó en local; repetir una pasada limpia sobre el dominio público al publicar.
6. Enviar correcciones editoriales o aprobar la candidata exacta. La web actual y `main` no cambian antes de esa aprobación expresa.

### Evaluación

La candidata está a nivel profesional para revisión y pruebas de aceptación. No se califica como sustituta publicable mientras falten la revisión visual del titular, la pasada en tablet física y la verificación de los ajustes de Analytics en su consola. El aviso legal no se marca como pendiente de abogado: queda sujeto a que el contenido siga describiendo fielmente la actividad confirmada por el titular.

## Ajustes tras la revisión visual del titular · v58 · 7 de diciembre de 2026

Se incorporaron piezas editoriales existentes al inicio de DataLab, Pro, Juegos y Studio. En las áreas con índice, la galería queda antes de ese índice para hacer visible el carácter del espacio desde la primera pantalla. No se generaron ilustraciones genéricas. «Sobre mí» quedó como enlace propio de la navegación principal y los menús «Descubrir» y «Recursos» comparten grupo de apertura exclusivo. La etiqueta de navegación del club es «Real Zaragoza»; la revisión de estilo corrige las menciones visibles claras que lo llamaban «el Zaragoza» o «Zaragoza ganó», manteniendo el nombre histórico Zaragoza Foot-Ball Club y las referencias a la ciudad.

Validación v58: **80 pruebas Python y 40 pruebas Playwright aprobadas**. Playwright cubrió escritorio (1440), tablet simulada (820), móvil (390) y móvil estrecho (320); también comprobó que las imágenes se sirven con texto alternativo, Sobre mí abre desde la barra y el segundo desplegable cierra el primero. Las auditorías revisaron **85 páginas, 4.533 enlaces/recursos, 84 canonicals, 70 URLs indexables y 207 imágenes**, sin rutas/anclas rotas, alt ausentes ni páginas sobre presupuesto. A 800 px, la página más pesada se estima en 866 KiB frente al límite de 1.200 KiB; es una estimación local, no una medición de red. La comprobación de accesibilidad visual encontró controles de al menos 44 px, foco visible y nombres accesibles.

La candidata está en revisión local y no se ha publicado ni fusionado con `main`. No se detectó una tablet física en esta sesión; la prueba de 820 px es simulada. Sigue pendiente que el titular revise esta versión, sobre todo las nuevas galerías y la navegación, y confirme Analytics en su consola antes de dar el cambio por listo.

## Corrección de nombres en accesos directos · v59 · 7 de diciembre de 2026

En la portada de la candidata, la tarjeta de temporada ahora se titula «Real Zaragoza». La regla de normalización se amplió para cubrir también enlaces y encabezados breves, además de las frases del cuerpo; se añadieron pruebas unitarias y de navegador para evitar que vuelva a aparecer la etiqueta abreviada. Los textos de acceso del prototipo también se alinearon. Se conservaron las URLs y los identificadores internos.

Verificación v59: **80 pruebas Python y 40 pruebas Playwright aprobadas** en escritorio, tablet simulada, móvil y móvil estrecho. La prueba de navegador confirma el nombre de la tarjeta y la navegación común; también mantiene la comprobación de las galerías visuales y de las plantillas de previa y resultado. `git diff --check` terminó sin errores de formato. `http://127.0.0.1:4195/` sirve v59 con HTTP 200. No se detectó una tablet física mediante ADB; la revisión física sigue pendiente. La candidata permanece local, sin publicación ni fusión con `main`.

## Preparación segura del resultado J15 · 7 de diciembre de 2026

Consulta previa al encuentro, a las 11:01 (hora peninsular): la ficha oficial del [Real Zaragoza](https://www.realzaragoza.com/partidos/temporada-2026-2027-primera-federacion-15-real-zaragoza-vs-aguilas-4057) todavía no mostraba información del partido y la [designación de la RFEF](https://rfef.es/sites/default/files/designaciones_1a_rfef_masculina_-_temp_2026-27_-_jornada_15_-_grupo_2.pdf?cb=71a5ce0f#page=1) lo programaba a las 20:30. No se sustituyó la previa ni se creó un marcador antes de que se dispute.

El generador de la plantilla de resultado ya admite el dominio oficial `aguilasfc.es` junto con `realzaragoza.com`. Además, ahora exige que el registro marque el partido como finalizado y rechaza fechas futuras; conserva los controles de marcador, un goleador por cada tanto y dos dominios oficiales independientes. El JSON del 5–0 de Copa se actualizó con su estado confirmado para mantener la compatibilidad con el nuevo control. Verificación: **82 pruebas Python aprobadas**, incluido el bloqueo de partidos programados/futuros y la aceptación del dominio oficial del Águilas. `git diff --check` sin errores. El resultado J15 y su pieza de publicación quedan pendientes del partido y de la comprobación de fuentes posteriores.

## Cierre de menús y revisión de candidata · v62 · 7 de diciembre de 2026

La navegación ahora cierra el grupo anterior mediante un fallback JavaScript, además del atributo HTML `details[name]`. La prueba de navegador elimina ese atributo antes de abrir «Descubrir» y «Recursos», y confirma que solo permanece uno abierto en escritorio, tablet simulada y móvil. La revisión visual también detectó y corrigió el título duplicado «Real Real Zaragoza» en la tarjeta de Copa; se añadió una comprobación para evitar que vuelva a aparecer.

Verificación v62: **83 pruebas Python y 40 pruebas Playwright aprobadas** en escritorio, tablet simulada (820 px), móvil y móvil estrecho. Capturas revisadas en escritorio y móvil. Las auditorías de la candidata revisaron **85 páginas, 4.591 enlaces/recursos y 207 imágenes**, sin rutas/anclas rotas, alt ausentes ni imágenes pendientes; el elemento de mayor peso estimado a 800 px ocupa 866 KiB frente al presupuesto de 1.200 KiB. La candidata conserva **62 páginas históricas** y prepara **70 URL indexables**. `http://127.0.0.1:4195/` sirve v62 con HTTP 200; la tarjeta muestra «Real Zaragoza» y no hay nombre duplicado.

El navegador gráfico y la tablet física no estuvieron disponibles para control: la automatización falló al iniciar y ADB no detectó dispositivos. La consola de Google Analytics tampoco dispone de un conector en este entorno. La prueba local sí confirma el consentimiento opt-in y que no se cargan eventos antes de aceptar; los ajustes internos de la propiedad siguen pendientes de comprobar en la consola. La candidata se mantiene local, sin publicación ni fusión con `main`; la revisión del titular y su aprobación siguen siendo necesarias para el cambio público.

## Pulido de navegación observado en tablet · v53

La revisión física encontró dos enlaces consecutivos a «Mi recorrido»: el botón de cabecera y una entrada al final de la navegación. Se conserva el atajo visible de cabecera y se elimina el enlace duplicado del menú. El recorrido sigue accesible desde cualquier página; las pruebas cubren que el acceso de cabecera se mantiene y que el menú queda con tres enlaces principales y dos grupos temáticos.

## Auditoría final de v53 · 5 de diciembre de 2026

La candidata obtuvo 79/79 pruebas Python y 36/36 pruebas Playwright tras el ajuste del menú. Las auditorías revisaron 85 páginas y 4.451 enlaces/recursos locales sin rutas ni anclas rotas; 84 canonicals y 70 URLs indexables; 199 imágenes (169 informativas, 30 decorativas), sin textos alternativos ausentes ni pendientes. La página más pesada a un ancho estimado de 800 px ocupa 866 KiB, por debajo del presupuesto de 1.200 KiB; la estimación no sustituye medición de red real. El análisis visual encontró controles de al menos 44 px, foco visible, contrastes SVG revisados y nombres accesibles en 90 páginas. La tablet física se revisó en Inicio, DataLab, Museo y Juegos; la matriz automatizada cubre los ocho espacios y pasaporte.

## Navegación exclusiva y cierre de revisión · v63 · 7 de diciembre de 2026

Se completó el fallback de navegación en las **74 páginas** con barra común. Al abrir «Descubrir» o «Recursos», el otro grupo se cierra incluso en navegadores que no gestionen de forma uniforme `details[name]`; se valida además que la solución funciona si se retira ese atributo. Se conserva el cierre al entrar en una página del grupo. No se modificó el resultado del Real Zaragoza–Águilas: queda pendiente hasta después del partido, como pidió el titular.

Verificación v63: **83 pruebas Python y 40 pruebas Playwright aprobadas** en escritorio, tablet simulada (820 px), móvil y móvil estrecho. La auditoría de enlaces revisó **85 páginas y 4.607 enlaces/recursos**, sin rutas, anclas, textos alternativos ni IDs duplicados problemáticos; los canonicals suman 84 y el sitemap 70 URLs. La auditoría de imágenes revisó **193 imágenes** (164 informativas y 29 decorativas), sin alt ausentes ni pendientes, y la página más pesada queda en 866 KiB frente al presupuesto de 1.200 KiB. La candidata conserva **62 páginas históricas**. `node --check assets/linea2-navigation.js` y `git diff --check` terminaron sin errores de código/formato (Git solo avisó de conversiones CRLF futuras en archivos existentes).

La candidata v63 se sirve en `http://127.0.0.1:4195/`; sigue sin publicarse ni fusionarse con `main`. La tablet física no apareció en ADB, por lo que la cobertura tablet es simulada. La confirmación de los ajustes internos de Google Analytics sigue pendiente de acceso a la consola; las pruebas locales sí verifican consentimiento opt-in y que no se envían datos antes de aceptarlo.
## Compartición social y revisión responsive · v70 · 7 de diciembre de 2026

Se añadieron controles de compartir únicamente con iconos SVG para WhatsApp, Telegram, X, LinkedIn y Facebook; en dispositivos compatibles se ofrece el menú nativo y siempre hay copia de enlace. Los botones tienen nombres accesibles, áreas táctiles de 44 px y enlaces operativos sin SDK externos. Se aplicaron a los artículos, previas/resultados y hubs de Museo y Juegos. El trivial comparte la ruta concreta del reto y el resultado solo contiene puntuación y enlace. DataLab comparte el estado reproducible de sus controles; no añade la nota personal ni el pasaporte. Las tarjetas OG/Twitter ahora tienen imágenes específicas para DataLab, Museo, Play y el resto de áreas. No se cargan widgets, píxeles ni servicios de terceros al compartir.

Se corrigió la actualización de enlaces de DataLab cuando se genera una vista y el orden de carga de los scripts diferidos. La preparación de la candidata ahora vuelve a aplicar los recursos suplementarios después de la regeneración SEO, para que esta no reemplace scripts revisados por copias anteriores.

Verificación v70: **86 pruebas Python y 44 Playwright de candidata aprobadas** en escritorio, tablet simulada (820 px), móvil (390 px) y móvil estrecho (320 px). La auditoría revisó **85 páginas, 4.929 enlaces/recursos locales y 207 imágenes**, sin rutas/anclas rotas, alt ausentes ni IDs duplicados. Hay 177 imágenes informativas y 30 decorativas; ninguna queda por revisar. La página más pesada se estima en 866 KiB a 800 px, bajo el límite de 1.200 KiB. La candidata conserva 62 páginas históricas y prepara 70 URLs en el sitemap.

La suite amplia que incluye pruebas del prototipo antiguo no se considera aprobada: se interrumpió tras 71 casos al hallar expectativas desactualizadas sobre el texto del CTA, la pregunta de fundación histórica y la presentación del pasaporte. Las pruebas específicas de la candidata sí pasan. La revisión de pantalla física sigue pendiente; la tablet simulada cubre los cuatro tamaños indicados. v70 se sirve localmente en `http://127.0.0.1:4195/`; no se ha publicado ni fusionado con `main`. El resultado Real Zaragoza–Águilas permanece intacto.

## Paquete de interacción social y retorno · v73 · 7 de diciembre de 2026

Se incorporó el icono de Instagram con su gradiente de marca. En la tablet comprobé que Firefox no ofrece Instagram entre los destinos de su menú nativo de compartir, así que el icono ahora copia el enlace y abre Instagram en otra pestaña para pegarlo allí. WhatsApp conserva su icono blanco sobre verde oscuro (#087c45). Se añadió el botón flotante «↑ Arriba», que aparece al desplazarse, se oculta al volver a la parte superior y mantiene un enlace de pie de página como alternativa sin JavaScript.

Verificación v73: **88 pruebas Python y 48 pruebas Playwright de candidata aprobadas**; las pruebas cubren escritorio, tablet simulada, móvil y móvil estrecho. En la tablet física confirmé el aspecto del acceso Instagram, que abre Instagram, el retorno a la parte superior y la visibilidad del botón. La auditoría estática revisó **85 páginas, 5.207 enlaces/recursos y 207 imágenes**, sin rutas/anclas rotas, alt ausentes ni IDs duplicados; 177 imágenes informativas y 30 decorativas; ninguna pendiente. La página más pesada se estima en 866 KiB frente al presupuesto de 1.200 KiB. `node --check assets/linea2-compartir.js` y `git diff --check` finalizaron sin errores; Git muestra únicamente avisos normales de conversión CRLF. La comprobación de accesibilidad visual informa áreas de control de al menos 44 px y foco visible.

La candidata local v73 queda en `linea2-candidata-20261207-review-v73`; no se ha publicado ni fusionado con `main`. Las pruebas de candidata están verdes. La suite heredada del prototipo sigue separada y pendiente de alinear con el contenido actual; tampoco se ha comprobado la configuración desde la consola de Google Analytics. La revisión manual final del titular continúa pendiente.

## Sistema visual de iconos sociales · v74 · 7 de diciembre de 2026

Se homogeneizaron las seis redes sociales en botones circulares sólidos de **48 × 48 px**, con logotipo blanco y color de marca: verde WhatsApp, azul Telegram, negro X, azul LinkedIn, azul Facebook y gradiente oscuro de Instagram. Los controles de copiar y compartir del dispositivo quedan al final como acciones utilitarias. El gradiente de Instagram oscurece los tonos para preservar contraste; añadí estado activo, foco visible y quité el desplazamiento de hover en pantallas táctiles para impedir estados pegados.

Verificación v74: **89 pruebas Python y 48 pruebas Playwright aprobadas** en escritorio, tablet simulada, móvil y móvil estrecho. En la tablet física confirmé que la fila se lee como un conjunto coherente, los iconos se distinguen y los enlaces mantienen su destino. La auditoría estática repitió **85 páginas, 5.207 enlaces/recursos y 207 imágenes**, sin rutas/anclas rotas, alt ausentes ni pendientes; la página más pesada se estima en 866 KiB frente a 1.200 KiB. JavaScript y `git diff --check` finalizaron sin errores; solo aparecen avisos de conversión de saltos de línea de Git. La candidata v74 se sirve en `http://127.0.0.1:4195/` en la rama `desarrollo/linea-de-pase-2`; no se ha publicado ni fusionado con `main`.

Las mejoras siguientes con mayor impacto son: terminar la alineación de las pruebas antiguas del prototipo; auditoría manual de teclado/lector de pantalla; confirmar la propiedad de Analytics en su consola; y una revisión editorial final de portada, artículos, previas y resultados. Estos puntos siguen siendo revisión previa a la publicación, no cambios automáticos a la web pública.

## Revisión de iconos y contenidos · candidata v76 · 7 de diciembre de 2026

Se sustituyó el icono de Instagram de contorno por una marca de cámara sólida con recortes, para igualar el peso visual del resto, y se elevó la versión de caché de `social2` a `social3`; así el navegador solicita de nuevo la hoja actualizada incluso si conserva la anterior. Los seis destinos mantienen sus colores de marca, botones circulares de 48 × 48 px y glifos blancos sólidos.

La comparación con el sitemap de lineadepase.com revisó **62 rutas públicas: 0 ausentes y 0 fallos de lectura**. La única alerta de cobertura está en la portada (34 % de términos frente a la versión pública), cuya extensión disminuye al dejar de duplicar fragmentos de artículos. Se documentó la correspondencia de esos temas con sus páginas vigentes. Se sincronizaron seis páginas de resultados y previas con la publicación actual y el generador de candidatas ahora conserva también los gráficos adaptados y el CSV público no versionado.

Verificación v76: **90 pruebas Python y 48 pruebas Playwright aprobadas** en escritorio, tablet simulada, móvil y móvil estrecho. En la tablet física se revisó la fila social, el resultado y la previa archivada; Instagram y WhatsApp se ven sólidos, con fondo de marca y el mismo tamaño táctil. La auditoría estática cubrió **85 páginas, 5.223 enlaces/recursos y 208 imágenes**, sin rutas/anclas rotas, textos alternativos ausentes ni IDs duplicados; la mayor página se estima en 866 KiB frente al presupuesto de 1.200 KiB. La candidata conserva las 62 rutas previas y prepara 70 URLs; `git diff --check` y `node --check` pasan.

La candidata v76 está servida para revisión en `http://127.0.0.1:4195/`, en `desarrollo/linea-de-pase-2`. No se ha publicado ni fusionado con `main`. Antes de publicar queda la revisión editorial final y la comprobación manual de teclado/lector de pantalla; cualquier cambio público requiere aprobación explícita.

## Ajuste de escala y foco de iconos · candidata v77 · 7 de diciembre de 2026

Tras la revisión del usuario, los botones de compartir pasan de 48 a **44 × 44 px** y sus glifos de 21 a **19 px**. El área interactiva conserva 44 px, los colores y marcas de red, el contraste y los nombres accesibles. Se incrementó el recurso a `social4` para invalidar la caché. Se amplió la prueba de teclado para recorrer WhatsApp → Telegram y verificar que el foco se distingue.

Verificación v77: **90 pruebas Python y 48 pruebas Playwright aprobadas** en escritorio, tablet simulada, móvil y móvil estrecho. El chequeo del foco por teclado, el tamaño táctil exacto y los glifos reducidos pasan; también pasan la auditoría estática de 85 páginas y la comprobación de desbordamiento horizontal. En la tablet física confirmé que la fila se ve más compacta y conserva la separación entre marcas.

La candidata v77 continúa local en `desarrollo/linea-de-pase-2`; no se ha publicado ni fusionado con `main`.

## Accesibilidad por teclado en todas las rutas · candidata v80 · 7 de diciembre de 2026

Se añadió un enlace visible al recibir foco («Saltar al contenido») a las 70 rutas públicas del sitemap de la candidata, incluidas las 62 páginas históricas que se conservan. El enlace lleva al único `<main>` de cada página, que recibe un destino enfocable; se unificó con el enlace existente de las páginas antiguas para que no aparezca duplicado. El foco usa alto contraste y el destino evita quedar tapado por la cabecera. Los iconos de compartir quedan en 44 × 44 px con glifos de 19 px, manteniendo el área táctil mínima ya pedida.

La prueba de navegador ahora acepta/rechaza el consentimiento antes del escaneo automatizado, recorre nueve áreas y cuatro páginas históricas con teclado y verifica un único enlace de salto, destino enfocable, un solo landmark `main`, un solo `h1` y el árbol de encabezados. Axe comprueba criterios WCAG 2.0/2.1/2.2 A/AA. Resultado: **91 pruebas Python y 48 pruebas Playwright aprobadas** en escritorio, tablet simulada (820 px), móvil (390 px) y móvil estrecho (320 px). La inspección estática previa de la candidata revisó **85 páginas, 5.286 referencias y 208 imágenes**; no encontró enlaces/anclas rotas, alt ausentes ni páginas sobre presupuesto. En la tablet física confirmé visualmente el foco del enlace y que Enter desplaza/focaliza el contenido principal.

La candidata sigue en revisión local, disponible en `http://127.0.0.1:4195/`; no se publica ni se fusiona con `main`. La comprobación no incluye una sesión con lector de pantalla: el dispositivo informa que no hay servicio de accesibilidad activado. Queda como verificación previa adicional recorrer la candidata con TalkBack o NVDA y que el titular apruebe los contenidos finales.

## Plantilla de resultado y revisión en tablet · candidata v101 · 9 de diciembre de 2026

Se incorpora como imagen principal de J15 el archivo de resultado que Ángel ha facilitado, comprobando que coincide byte a byte con el recurso ya guardado en el repositorio. La portada, Open Graph, Twitter, datos estructurados y el botón «Abrir imagen para compartir» apuntan ahora al mismo WebP original; `datos/previas.json` gobierna también la imagen editorial de las noticias de partido.

Verificación v101: **92 pruebas Python, 45 de JavaScript y 48 pruebas Playwright aprobadas** en escritorio, tablet simulada, móvil y móvil estrecho. Tras ampliar la prueba de consistencia a ambas páginas de resultado, sus cuatro comprobaciones —una por tamaño— también pasan. La auditoría estática revisó 94 páginas, 5.670 enlaces y recursos locales y 186 imágenes; no detectó rutas, anclas, textos alternativos ni IDs problemáticos. Canonicals y sitemap correctos: 93 páginas y 76 URLs indexables. Se abrió la candidata local en la tablet física y se revisaron Inicio y el resultado J15 en pantalla; la imagen se muestra completa, conserva sus proporciones y la noticia principal usa la misma pieza.

Corrección de inventario: los generadores sí están en esta rama (`codigo/plantilla_previa.py`, `plantilla_resultado.py` y `plantilla_arte.py`), junto con `plantilla-previa/ESPECIFICACION.md`, `plantilla-resultado/ESPECIFICACION.md` y el registro `plantilla-resultado/equipos.json`. La frase anterior que afirmaba que faltaban fue un error de revisión. Desde este paquete, las nuevas previas deben salir de `plantilla_previa.py` y todos los carteles principales de resultado de `resultado_redes.py` → `plantilla_resultado.py`; las piezas analíticas adicionales no los sustituyen. Se mantienen archivadas las publicaciones anteriores y la imagen J15 facilitada por Ángel. Esta candidata sigue sin publicarse ni fusionarse con `main`.

## Paquete de exclusión de fuentes y verificación responsive · candidata v102 · 9 de diciembre de 2026

Se incorporó al generador una regla de publicación para `proyectos/espana-eurocopa-redes/`, `proyectos/liga-f-perfiles/` y `proyectos/liga-f-xt/`, mientras StatsBomb no autorice su uso. En cada regeneración elimina el contenido y recursos de esas tres carpetas, deja una página temporal con `noindex,nofollow`, canonical correcto, navegación común, preferencias de cookies y contacto, y quita las rutas del sitemap. Si otra página vuelve a enlazar o cargar esos recursos, la preparación de la candidata falla con un mensaje explícito. También se retiraron del optimizador de imágenes las rutas residuales a esos proyectos.

La regeneración completa de la candidata se ejecutó en una carpeta temporal: conservó las 68 páginas históricas, preparó 76 URLs y aplicó la exclusión en las tres rutas. La candidata v101 recibió la misma regla y las tres carpetas quedaron reducidas a una página de aviso cada una. No se modificaron las previas ni los resultados archivados. El cambio no toca ni publica `main`.

Verificación de este paquete: **83 pruebas Python aprobadas** y **48 pruebas Playwright aprobadas** en escritorio (1440 px), tablet simulada (820 px), móvil (390 px) y móvil estrecho (320 px). La auditoría de las **99 páginas HTML** resolvió **5.446 enlaces y recursos locales**, sin rutas ni anclas rotas; corrigió tres referencias rotas en borradores antiguos de análisis. El sitemap conserva sus **76 rutas** indexables. Se revisaron capturas responsive del inicio: la noticia J15 mantiene la imagen de resultado facilitada y su resumen; la navegación conserva «Sobre mí» al final. No se simuló la prueba en tablet física en esta pasada.

La candidata sigue local en `linea2-candidata-20261209-publicacion-v101`, disponible mediante el servidor local de revisión. Continúan pendientes la revisión final de Ángel y su aprobación expresa antes de cualquier publicación o fusión.

## Paquete de nombre del club y plantillas de partido · candidata v103 · 9 de diciembre de 2026

La sección, navegación, título de pestaña, metadatos sociales, tarjeta de portada y marcadores identifican ahora al equipo como **Real Zaragoza**. Se conservan las referencias a la ciudad y al nombre histórico Zaragoza Foot-Ball Club. La normalización es idempotente: limpia los dobles «Real Real Zaragoza» que habían aparecido al aplicar dos veces el proceso, y una prueba de regresión verifica que una segunda pasada no cambia el contenido. También se corrigió el resumen del último resultado para que nombre al Real Zaragoza. El menú común cierra los grupos hermanos en el mismo clic; la prueba había revelado una carrera intermitente en escritorio que podía dejar dos secciones desplegadas.

Se actualizó el flujo editorial: cartel de previa con `plantilla_previa.py`; cartel principal del resultado con `resultado_redes.py` y su generador `plantilla_resultado.py`. Los carruseles de datos quedan como piezas de apoyo. Esta instrucción rige las publicaciones nuevas; no rehace las imágenes antiguas archivadas.

Verificación de este paquete: **83 pruebas Python de web, 24 pruebas de la plantilla de resultado y 48 pruebas Playwright aprobadas** en escritorio, tablet simulada (820 px), móvil (390 px) y móvil estrecho (320 px). La regeneración aislada confirmó las etiquetas «Real Zaragoza», el activo nuevo del menú y las tres rutas de StatsBomb en cuarentena; comprobó 100 páginas HTML. El menú se probó también de forma puntual en escritorio tras el arreglo. No se publica ni se fusiona con `main`.

## Paquete de auditoría editorial y preparación de partidos · candidata v104 · 9 de diciembre de 2026

Se añadió `herramientas/auditar_publicacion.py` como puerta previa a revisión: comprueba enlaces y anclas locales, texto alternativo, presupuesto de imágenes, nombre visible del Real Zaragoza, registro y huellas SHA-256 de recursos gráficos, exclusión de StatsBomb y consistencia entre las imágenes editoriales y las páginas de partido. También verifica que los generadores oficiales sigan conectados. La herramienta es de solo lectura sobre la candidata y puede guardar un informe JSON.

Para preparar las siguientes piezas con la plantilla aprobada se incorporó `herramientas/preparar_partido.py`: `previa` llama a `plantilla_previa.py`; `resultado` a `plantilla_resultado.py`; y `resultado-liga` a `resultado_redes.py`, que integra la plantilla de resultado. El paquete deja manifiesto de entrega y tareas de sincronización, pero no cambia páginas, sitemap ni publicación. Las imágenes históricas ya colgadas se conservan.

Comandos: `python herramientas/auditar_publicacion.py RUTA_CANDIDATA --fuentes RUTA_REPO --json informe.json`; `python herramientas/preparar_partido.py previa --datos partido.json --salida carpeta-vacia`; `python herramientas/preparar_partido.py resultado-liga --salida carpeta-vacia`.

La auditoría local de esta candidata revisó 99 páginas, 5.772 referencias y 249 imágenes; los 20 recursos registrados de plantillas tienen procedencia, licencia, fecha y hash. No detectó errores de nombres, enlaces, recursos o cuarentena de StatsBomb; el archivo más pesado quedó en 706 KiB, por debajo del umbral estático de 1.200 KiB. Es una comprobación estática, no sustituye medición real de Web Vitals ni revisión con lector de pantalla físico.

No se publica ni se fusiona con `main`. La aprobación visual final de Ángel y la verificación manual con TalkBack/NVDA siguen siendo tareas humanas antes del lanzamiento. La autorización StatsBomb sigue sin constar; por ello sus análisis permanecen excluidos del paquete público.


Verificación v104 de la puerta y los generadores: **91 pruebas Python aprobadas**; `py_compile` y `git diff --check` limpios. La regresión incluye una ruta de imagen con `real-zaragoza-burgos` y confirma que se conserva al normalizar los rótulos. La auditoría completa terminó con `ok: true` y cero incidencias. Las **48 pruebas Playwright** registradas en v102 siguen cubriendo el diseño de escritorio, tablet simulada y móvil; este paquete no modificó interfaz ni scripts del navegador, por eso no las repetí.


## Paquete de coherencia visual y Real Zaragoza · candidata v105 · 9 de diciembre de 2026

Se unificó la tipografía, escala, peso e interletraje de los H1 de las pestañas con el titular de Inicio. Cada área mantiene sus colores y recursos gráficos propios. Se añadió versión de caché a las hojas CSS actualizadas.

En Real Zaragoza, los accesos internos empiezan por **Rendimiento por jornada** y **Jugador del mes**. En móvil se muestran en una cuadrícula compacta de dos columnas con las seis opciones visibles. Se cambió el rótulo impreciso «Forma jornada a jornada» por «Rendimiento por jornada»; la explicación ahora indica que se comparan puntos, acumulados y diferencia de goles.

La ficha principal de Real Zaragoza muestra el mismo cartel oficial del último resultado que aparece en Inicio. Se obtiene del registro editorial y enlaza a la publicación con análisis y fuentes. Las previas y resultados nuevos deben prepararse con `plantilla_previa.py` y `plantilla_resultado.py`; las piezas antiguas quedan archivadas sin rehacerse. DataLab y Pro conservan sus gráficos; Studio muestra las plantillas aprobadas.

La auditoría incluye controles para el orden de accesos y la coincidencia entre el cartel del área Real Zaragoza y la imagen destacada de Inicio. Se revisó el desbordamiento horizontal después de añadir la imagen y se actualizó el CSS responsive en la candidata. La página de prueba local es `http://127.0.0.1:4195/`.

No se publica ni se fusiona con `main`. La aprobación visual de Ángel y la prueba manual con TalkBack/NVDA siguen pendientes. Los proyectos sin autorización de StatsBomb continúan en cuarentena.


Pruebas v105: **94 pruebas Python aprobadas** y **52 pruebas Playwright aprobadas** (escritorio, tablet simulada 820 px, móvil 390 px y estrecho 320 px). La nueva prueba compara el estilo del H1 entre Inicio y todas las pestañas, verifica el orden de accesos y la imagen compartida entre Inicio y Real Zaragoza; las pruebas de desbordamiento horizontal pasan en los cuatro tamaños.

## Pies de gráfica con lectura directa · candidata v106 · 9 de diciembre de 2026

Se retiraron los rótulos genéricos «Gráfico del…» y «Gráfico original…» de las piezas destacadas. DataLab identifica ahora los dos ejes de tiros y xG y explica que la correlación entre posesión y xG no prueba causalidad. Pro describe qué representa cada tramo de las probabilidades, el número de simulaciones y la jornada de corte. El pie del jugador del mes expresa el hallazgo en una frase y remite a la ficha para consultar variables y límites. El gráfico interactivo de jornadas también tiene un nombre accesible que explica las tres métricas disponibles.

Revisé los pies gráficos de toda la candidata: **55 figuras con imágenes de gráficos** (53 en páginas públicas y 2 en el prototipo), todas con pie explicativo y ninguna con la fórmula «Gráfico del…». Las fotografías y piezas de archivo conservan sus pies de contexto, atribución y licencia; no se les aplica una plantilla mecánica. Añadí la comprobación a `auditar_publicacion.py`, para fallar si una gráfica queda sin pie o reaparece la fórmula genérica.

Verificación v106: **113 pruebas Python aprobadas**; las pruebas visuales de galerías pasan en cuatro vistas (escritorio 1440 px, tablet simulada 820 px, móvil 390 px y móvil estrecho 320 px). La batería completa de candidata —52/52— había pasado antes de este ajuste editorial; tras actualizar las leyendas, volví a ejecutar el recorrido responsive específico y pasó 4/4. La auditoría de publicación mantiene `ok: true`, sin incidencias, y ahora incluye la regla de pies explicativos.

La candidata sigue en revisión local y no se publica ni se fusiona con `main`. La comprobación de accesibilidad automatizada no reemplaza la revisión manual con TalkBack/NVDA; esa sigue pendiente, igual que la confirmación final del titular. Los proyectos que requieren autorización de StatsBomb continúan en cuarentena.


## Paquete de gráficas vinculadas a sus explicaciones · candidata v110 · 9 de diciembre de 2026

Se conectó cada `svg[role="img"]` y `canvas[role="img"]` con el pie de figura visible mediante `aria-describedby`, conservando las descripciones existentes y evitando IDs duplicados. Si un gráfico no tenía nombre accesible, recibe el texto del pie como nombre. Un observador también aplica la relación cuando DataLab u otra herramienta crea el gráfico después de la carga inicial. Se cambió la versión del script en las páginas públicas para que los navegadores no reutilicen la copia anterior.

La prueba de navegador recorre las áreas con gráficos y comprueba que cada uno tenga nombre, que su pie visible esté anunciado y que `aria-describedby` no apunte a IDs inexistentes. La auditoría revisó 100 páginas HTML, 55 figuras de gráficas y tres rutas en cuarentena; terminó sin incidencias. La estimación de imágenes indica que la mayor página queda en 905 KiB al ancho de 800 px, dentro del límite de 1.200 KiB; es una estimación por atributos y no una medición de Web Vitals en una conexión real.

Verificación v110: **113 pruebas Python, 12 pruebas Node del Aula, 44 pruebas Playwright del Aula y 52 pruebas Playwright de la candidata** aprobadas. Las pruebas del Aula cubren Chromium, Firefox y WebKit; la candidata cubre escritorio, tablet simulada, móvil y móvil estrecho.

La comprobación manual con TalkBack/NVDA queda como siguiente verificación especializada. Esta candidata se prepara en una rama y no se fusiona con `main` sin aprobación.


## Puerta de lanzamiento y estabilización final · candidata v111 · 10 de diciembre de 2026

La batería de Playwright de la candidata pasa **180/180** casos con un trabajador, en escritorio, tablet simulada, móvil y móvil estrecho. El test de Play ahora resuelve el consentimiento antes de abrir cada recurso; así evita competir con el aviso de cookies y pasa **12/12** ejecuciones al repetirse tres veces por vista. Las pruebas de lógica pasan **45/45** y la suite estadística **12/12**.

La auditoría de publicación termina con `ok: true`: revisa **102 páginas HTML**, **5.927 enlaces y recursos locales**, **264 imágenes** (sin texto alternativo ausente ni pendiente), **56 figuras con pies**, las **9 publicaciones de partido**, los registros de licencia visual y la cuarentena de tres rutas StatsBomb. El mayor presupuesto estimado de página es 859 KiB frente al máximo estático de 1.200 KiB. La estimación no sustituye una medición de Web Vitals en producción.

Las tres páginas de proyectos que esperan autorización escrita de StatsBomb permanecen reemplazadas por páginas temporales `noindex,nofollow`; los recursos están excluidos, las rutas no figuran en sitemap y la auditoría falla si otra página vuelve a enlazarlos o cargarlos. El permiso sigue sin constar y no debe publicarse material de esa fuente hasta resolverlo.

**Revisión humana antes del lanzamiento:** abrir las vistas finales en la tablet física y aprobar la presentación; comprobar una vez las rutas públicas del dominio y la configuración del alojamiento; recorrer Inicio, Museo y Real Zaragoza con TalkBack o NVDA. La autorización de StatsBomb es una condición de contenido, no un paso que se pueda inferir de la auditoría. El PR de esta estabilización queda abierto en borrador, sin fusionar y sin publicar.


## Comprobación HTTP del dominio y rutas públicas · candidata v112 · 10 de diciembre de 2026

Se añadió `herramientas/auditar_dominio.py`, un control de solo lectura para repetir la revisión del sitio alojado. Verifica HTTPS, respuesta y tipo de contenido de Inicio, título y descripción, canonical, un H1, indexabilidad, imagen social segura, tamaño del HTML inicial (máximo 256 KiB), validez y unicidad de `sitemap.xml`, host HTTPS de cada URL, exclusión de rutas StatsBomb y referencia del sitemap en `robots.txt`. Con `--rutas` comprueba además cada URL del sitemap en paralelo, con el número de peticiones limitado entre 1 y 8.

Comando completo: `python herramientas/auditar_dominio.py https://lineadepase.com/ --rutas --hilos 4 --json informe-dominio.json`.

En la comprobación del 10/12/2026, el dominio respondió correctamente: **78/78 rutas del sitemap en HTTP 200**; canonical, título, descripción, H1, imagen social, robots y sitemap coherentes; **0** rutas de StatsBomb en el sitemap. El HTML de portada fue de **13.586 bytes**. El tiempo de respuesta varió entre **121 y 480 ms** en las distintas ejecuciones; es la petición HTTP completa y no una métrica Core Web Vitals ni una garantía de velocidad para cada visitante.

El sitemap de la candidata también se comparó ruta por ruta con el dominio actual: **78/78 conservadas**, ninguna ausente ni añadida.

Las ocho pruebas aisladas del auditor pasan. La batería de herramientas pasa **122/122** pruebas y la batería de plantillas de partido pasa **24/24**. La revisión local de la candidata v111 y sus 180 pruebas de navegador siguen vigentes. La revisión en Edge de Inicio, DataLab y Real Zaragoza se completó; no había una tablet física accesible desde las herramientas de control, por lo que su inspección visual real y el recorrido TalkBack/NVDA siguen en la lista de revisión humana.


## Medición sintética de rendimiento y presupuesto de recursos · candidata v113 · 10 de diciembre de 2026

Se incorporó `datalab-prototipo/pruebas/navegador/audit-performance.cjs`, invocable con `npm run audit:performance`. Recorre Inicio, DataLab, Museo, Juegos, Real Zaragoza, Pro, Studio, Media y Aula en escritorio, tablet y móvil. Cada vista usa un contexto nuevo y registra LCP con el elemento que lo produjo, CLS, FCP, tiempos de navegación, tareas largas, peso transferido y los ocho recursos más grandes. Permite limitar la medición a rutas concretas y repetirla hasta cinco veces. El informe JSON ayuda a detectar fallos HTTP, recursos rotos y regresiones de peso.

El auditor aplica límites preventivos de **1.200.000 bytes por página** para recursos del mismo origen y **512.000 bytes por recurso individual**. Son presupuestos de transferencia sin caché para detectar aumentos antes de una revisión; no son umbrales de aprobación de Core Web Vitals. Ejemplos: `npm run audit:performance -- --base-url https://lineadepase.com`; `npm run audit:performance -- --base-url https://lineadepase.com --paths /,/datalab/ --repeat 5 --output informe.json`.

En la candidata local, las **27/27** combinaciones de ruta y vista respondieron HTTP 200 y no hubo fallos de recursos. El máximo observado fue **806 KiB** de transferencia propia en Inicio y **347 KiB** para el recurso individual más pesado; todas las páginas quedaron bajo ambos presupuestos. En la repetición final, el LCP de laboratorio estuvo entre **152 y 400 ms** y el CLS entre **0 y 0,0051**. La portada pública también se recorrió en las 27 combinaciones sin errores; cinco repeticiones adicionales de la portada dieron LCP entre **240 y 656 ms** en escritorio y móvil. Una medición inicial atípica de 3,46 s no se reprodujo.

Estas cifras de Chromium sin limitación de red o CPU son pruebas de laboratorio: no describen la velocidad que recibe cada visitante y no equivalen a CrUX, RUM ni a una evaluación de campo de Core Web Vitals. La candidata local y el dominio público se midieron por separado y sus cifras no se comparan directamente. Para decidir sobre rendimiento real hará falta observar tráfico de usuarios después del lanzamiento.

No se cambia ni se publica la web en este paquete. La candidata sigue sin fusionar con `main`; la autorización de StatsBomb continúa siendo un bloqueo para publicar los proyectos que dependen de esa fuente.


## Carga adaptable de la portada · candidata v114 · 10 de diciembre de 2026

La portada ya entrega variantes WebP en `srcset` para la noticia principal y sus dos tarjetas de apoyo. El navegador elige el tamaño según el ancho disponible; se conservan el original, el recorte, el texto alternativo y el orden visual. La imagen principal sigue siendo eager y de alta prioridad; las tarjetas secundarias siguen en carga diferida. Las variantes existen previamente en `assets/adaptadas/`, así que no se volvió a exportar ni a redibujar el cartel de resultado.

La estimación del auditor de imágenes a un ancho de selección de hasta 800 px baja de **699.264 a 180.602 bytes** para la portada (74 % menos). La parte inicial baja de **231.912 a 93.106 bytes** (60 % menos); las imágenes secundarias permanecen diferidas. El valor real depende del dispositivo, densidad de pantalla, caché y negociación del navegador; es una estimación a partir del `srcset`, no una captura de transferencia en producción.

Se añadió una regresión que verifica que el cartel de portada conserve su prioridad, dimensiones, candidatos WebP y que cada URL candidata exista. `herramientas/calidad_web.py` termina sin cambios al repetirla. La auditoría general revisa **96 páginas y 261 imágenes**, sin alt ausentes o pendientes ni páginas por encima del presupuesto de 1.200 KiB.

El flujo de publicación conserva en `src` el original del cartel y el navegador selecciona los derivados ya registrados. La página puede volver a desplegarse una vez pase la revisión de este PR. La comprobación de accesibilidad con TalkBack/NVDA y tablet física sigue pendiente; los proyectos StatsBomb permanecen excluidos.
