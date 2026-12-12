# Difusión diaria de Footboku

## Activación y cuentas

Autorización: Ángel solicita la publicación diaria cuando el juego esté en uso, en Facebook, Instagram y LinkedIn; delega la elección de formatos y horarios. Se utiliza Metricool, que el usuario indica como su programador habitual. No se debe confundir tener una cuenta con tener su conexión habilitada en la herramienta de trabajo.

Identidades conocidas: Instagram `@lineadepasefutbol`, LinkedIn `https://www.linkedin.com/in/angel-marqueta-alonso-a8831164`. La página de Facebook se identifica a partir de la marca conectada en Metricool; si hay varias o la identidad no está clara, se debe resolver antes de publicar. No usar perfiles ajenos ni cambiar de cuenta para sortear un bloqueo.

La tarea local de preparación se ejecuta a las **06:35 Europe/Madrid**. Solo programa si:

1. La página pública `/footboku/` contiene el juego real, no una página 404 ni una redirección al inicio.
2. El motor publicado coincide con el de las imágenes.
3. Las cuentas de destino están verificadas y la integración permite la acción.
4. No existe ya una publicación de ese reto, red y formato, ni en cola ni publicada.

La tarea puede preparar hasta siete días por adelantado para que la cola de Metricool no dependa de encender el equipo cada mañana. El trabajo local necesita el dispositivo disponible; Metricool ejecuta lo que ya haya quedado programado en su servicio. GitHub Actions prepara un paquete diario a las 03:17 UTC, independientemente de la tarea local, pero no programa ni publica por sí mismo.

## Piloto inicial de 28 días

Horarios en Madrid, con cambio estacional automático:

| Red | Formato | Frecuencia | Hora |
| --- | --- | --- | --- |
| Instagram | Historia vertical | Diaria | 07:15 |
| Facebook | Historia vertical | Diaria | 07:20 |
| Facebook | Publicación con imagen y enlace | Diaria | 10:05 |
| Instagram | Publicación con imagen | Lunes, miércoles y viernes | 07:45 |
| LinkedIn | Publicación con imagen y enlace | Diaria | 11:05 |
| Web | Nuevo tablero | Diaria | 00:00 |

Es una hipótesis para construir un hábito de mañana, no una afirmación de que estas horas aseguren más visualizaciones. El feed de Instagram se reserva a tres días para mantener variedad; la historia sí ofrece el reto cada mañana. LinkedIn tiene su propio texto centrado en lógica, fútbol y una pausa para pensar. No se intentan crear historias de LinkedIn: ese formato fue retirado.

El 12/12/2026 se confirma la conexión de Metricool para la marca Línea de pase. Sus recomendaciones señalan las 10:00 como franja fuerte de Facebook y las 11:00 de LinkedIn. Se ajustan ambos feeds a las 10:05 y 11:05, manteniendo las historias temprano. Instagram devuelve valores cero: no se interpretan como evidencia de una hora óptima. Antes de programar, contrastar las recomendaciones de audiencia que devuelva Metricool. Tras 28 días reales, comparar formatos y horarios con datos propios. No aumentar el número de publicaciones para compensar un día de bajo alcance. Los reels demostrativos pueden ser una prueba posterior; no se generan vídeos ni se prometen publicaciones de vídeo en esta versión.

## Materiales

```sh
python herramientas/footboku_redes.py --fecha 2026-12-14 --salida work/footboku-redes
```

Produce historia 1080 × 1920, feed 1080 × 1350, LinkedIn 1200 × 1200, textos, alt, JSON del tablero sin solución y `plan-publicacion.json`. Este último contiene IDs deterministas por fecha/red/formato, fechas ISO con zona horaria, enlaces UTM y archivos a utilizar. Su estado es **prepared / not_scheduled**: generarlo no demuestra que se haya programado nada.

Para comprobar la condición de lanzamiento:

```sh
python herramientas/footboku_redes.py --fecha 2026-12-14 --salida work/footboku-redes --verificar-web
```

Si no coincide el juego público, la orden termina con error y deja `web_check.status = blocked`. No interpretar una petición HTTP correcta a una página de error como lanzamiento confirmado. La comprobación no valida por sí sola el funcionamiento completo de la interfaz: antes del lanzamiento siguen siendo necesarias las pruebas de navegador.

Las historias se programan con autopublicación y la URL visible en la imagen, sin sticker interactivo: Metricool documenta que el sticker de enlace requiere publicación manual. No prometer que la URL de la imagen es pulsable. Si se desea un sticker, sería una pieza manual aparte, que no debe crearse ni duplicarse automáticamente. El texto de Instagram dirige al perfil o a la historia; no presupone que una URL en el pie sea un enlace pulsable.

## Ejecución sin duplicados

Consultar Metricool antes de cada envío y después de programar. Conservar IDs, fecha/red/formato y estado devuelto en el registro local de publicación, fuera del sitio público. Si una llamada devuelve un resultado incierto, consultar de nuevo la cola antes de reintentar. No publicar juntas las piezas de una mañana perdida ni crear otra publicación porque la respuesta del primer intento tardó.

No se publican soluciones del día, estadísticas de participantes inventadas ni datos de usuarios. No se modifican publicaciones de otros proyectos ni se compran planes, anuncios o campañas. Si se detiene Footboku o su URL falla, detener nuevas programaciones y revisar las piezas pendientes sin anunciar un juego disponible.

## Medición

Objetivo principal: personas que llegan a jugar y vuelven, no solo impresiones. Registrar alcance, clics, respuestas, compartidos y resultados por red y formato cuando Metricool los proporcione. Distinguir las visitas a la web del alcance social: no son personas únicas comparables entre plataformas.

Los enlaces llevan `utm_source`, `utm_medium=social`, `utm_campaign=footboku_diario` y `utm_content` por formato. La web conserva su sistema actual de atribución por fuente/medio. Footboku emite eventos de inicio, finalización y compartir/descargar imagen **solo con la analítica aceptada**. Las notas y el tablero del usuario no se envían. Para estudiar conversiones se necesita acceso real al panel de analítica y, según el informe deseado, configurar las dimensiones o informes correspondientes. La ausencia de eventos no significa ausencia de jugadores: excluye a quienes rechazan analítica, y puede haber bloqueadores o distintos dispositivos. No se amplía silenciosamente la atribución actual a todos los parámetros UTM.

Fuentes consultadas el 12 de diciembre de 2026:

- [Meta: programación y estadísticas de audiencia](https://business-auth.facebook.com/business/learn/lessons/introduction-meta-business-suite).
- [Meta: historias y momentos de actividad de la audiencia](https://business-auth.facebook.com/business/learn/lessons/instagram-stories).
- [LinkedIn: analítica de publicaciones](https://www.linkedin.com/help/linkedin/answer/a523040/).
- [LinkedIn: retirada de Stories](https://business.linkedin.com/advertise/linkedin-pages/organic-stories).

## Imágenes disponibles para Metricool

El conector necesita medios accesibles. Se guardan los PNG de los retos en `assets/footboku-redes/v2/AAAA-MM-DD/` del repositorio público, sin soluciones, cuentas ni credenciales. Para programar se usa la URL raw de `main` y `saveExternalMediaFiles: true` para que Metricool conserve una copia. Antes de enviar hay que comprobar HTTP 200 y tipo PNG de cada imagen. La tarea diaria debe generar solo fechas faltantes, añadir únicamente estos PNG y subirlos a main antes de programar; no sobrescribir imágenes ya usadas ni modificar código desde esa tarea.

El registro local de publicaciones guarda IDs, UUID y estado confirmado fuera del repositorio. Antes de reintentar o ampliar la cola, debe consultar también los estados de Metricool. Historias sin texto se identifican con el registro y con fecha/hora/red/formato; nunca asumir que cualquier historia de otro proyecto es de Footboku.

## Revisión a campo 9 × 9

Desde la revisión solicitada el 12/12 se usa el motor `core9.js`, dorsales del 1 al 9 y tres triángulos de pase. Comprobar este motor en la web antes de programar. Los enlaces sociales incluyen `version=2`; nunca reutilizar los PNG del primer diseño 6 × 6. El borrador inicial de Facebook (UUID `821696266963798212`) se actualiza en lugar de duplicarse. Se debe consultar su ID actual antes de editar, porque Metricool lo cambia después de cada actualización. Para enviar o editar, incluir únicamente los bloques `*Data` de las redes presentes en `providers`; la respuesta puede traer bloques por defecto de otras redes que no deben reenviarse.
