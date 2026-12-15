# Difusión diaria de Footboku · investigación, versión 0.4.1

La web vigente combina casos diarios de 6×6 y casos especiales de 7×7 u 8×8, jugadores ficticios, rivales que aportan pistas, declaraciones, zona clave y responsable. El jugador acusa y demuestra su conclusión. No usar mensajes de sudoku de 9×9, sumas ni triángulos. La generación de casos y la publicación social son procesos separados.

## Juego y reserva

`footboku/herramientas/mantener-reserva.js` mantiene de 30 a 45 días mediante el workflow `.github/workflows/footboku.yml`, a las 03:17 y 15:43 UTC. Incluye unicidad, deducción, mínimo de declaraciones, pruebas de navegador y petición explícita de publicación de Pages tras el commit automático. Ningún fallo debe sustituir la reserva válida. El cambio de día del juego es a las 00:00 de Madrid.

## Materiales y Metricool

Autorización vigente del usuario: difusión de Footboku en Instagram, Facebook y LinkedIn. Marca Línea de pase 7427981. Confirmar conexiones: Instagram lineadepasefutbol, Facebook 1377342072125412, LinkedIn urn:li:person:X4liXh8koc. No usar otras cuentas.

```bash
python herramientas/footboku_redes.py --fecha AAAA-MM-DD --salida work/footboku-redes/AAAA-MM-DD --verificar-web
```

El comprobador exige que motor, interfaz y catálogo públicos coincidan con el checkout actualizado de main. No genera ni programa si no se puede confirmar. Las imágenes solo muestran zona y camiseta fija: nunca solución ni culpable. El archivo plan-publicacion.json contiene formatos, horarios, textos, alt y medios; se añaden los PNG a `assets/footboku-redes/v4/AAAA-MM-DD/`, sin sobrescribir materiales utilizados.

Calendario piloto en Europe/Madrid:

| Red | Formato | Frecuencia | Hora |
| --- | --- | --- | --- |
| Instagram | Historia | Diaria | 07:15 |
| Facebook | Historia | Diaria | 07:20 |
| Instagram | Feed | Lunes, miércoles y viernes | 07:45 |
| Facebook | Feed | Diaria | 10:05 |
| LinkedIn | Feed | Diaria | 11:05 |

Son horarios piloto, no una garantía de alcance. Las historias llevan texto vacío en el payload y una URL visible en la imagen: no se afirma que sea pulsable ni que tenga sticker. Instagram y Facebook usan STORY o POST según corresponda; LinkedIn solo POST. No se generan vídeos en este flujo.

La tarea local de difusión se ejecuta a las 06:35 Madrid y mantiene siete días futuros. Necesita el equipo disponible para ampliar la cola; Metricool ejecuta lo ya programado independientemente. La reserva de casos de GitHub funciona sin el ordenador.

Antes de crear o editar, consultar registro y cola de Metricool. El registro privado está en `C:/Users/dealo/Documents/Codex/2026-12-12/s/work/footboku-publicacion/registro.json`. Conservar UUID al actualizar; el ID puede cambiar. Nunca duplicar ni reintentar a ciegas una respuesta incierta. La migración a 0.4.1 actualiza las 31 piezas pendientes del 14 al 20 de diciembre de 2026 conservando horarios y formatos; las ya publicadas permanecen intactas.

Usar solo bloques específicos de las redes destino, `draft=false`, `autoPublish=true`, `saveExternalMediaFiles=true` y URL raw pública de los PNG nuevos. Después verificar por una lectura independiente fecha, red, formato, texto, medio, borrador y autopublicación. Actualizar el registro solo con resultados confirmados. No confundir PENDING con PUBLISHED.

No modificar publicaciones ajenas, ampliar frecuencia, pagar ni usar cuentas diferentes. Tras 28 días del piloto iniciado el 13/12/2026, contrastar resultados disponibles sin atribuir visitas ni partidas que no se hayan medido. Informar solo de errores materiales, acción necesaria y cambios relevantes.

## Enlaces y creatividad: preferencia del usuario del 15/12/2026

Usar siempre enlace directo al caso donde la red lo admita. En Facebook feed usar tarjeta de enlace: URL HTTPS en texto, sin imagen adjunta, para que su vista previa lleve al juego. La página incluye la ilustración de cómic en og:image. En LinkedIn activar linkedinData.previewIncluded=true; su tarjeta puede usar la ilustración como imagen adjunta de la vista previa. Verificar los campos devueltos; una imagen normal adjunta a Facebook no se convierte en enlace.

Ilustración base encargada por el usuario: assets/footboku-redes/creatividad/footboku-comic-v3.png. Jugadores ficticios cabezones, campo, humor y acusaciones cruzadas, sin soluciones ni responsables. Usar esta creatividad en los feeds; el texto conserva número, título y enlace específico del caso. Alt de la ilustración: Jugadores cabezones de cómic del Atlético Ribera se acusan entre sí tras encajar un gol. Footboku: Acusa y demuestra. No describir el campo lógico diario como si apareciera en esa imagen. Para futuras variantes conservar esta dirección visual, sin reutilizar una imagen que señale al culpable de un caso.

Instagram feed: imagen de cómic y llamada al enlace del perfil, sin prometer que el texto dibujado se puede tocar. Instagram Stories: Metricool confirma que enlaces y stickers interactivos requieren completar manualmente la historia desde la app (https://help.metricool.com/schedule-and-post-on-instagram-6b6q5). El conector disponible no expone un sticker automático. La preferencia es añadirlo siempre que exista un flujo compatible verificado. Mientras no se haya configurado y comprobado un flujo manual, conservar la autopublicación existente y avisar de esta limitación; no simular un botón pulsable ni desactivar las historias automáticas silenciosamente. Facebook Stories: no inventar campos de enlace que el conector no documenta. Las historias actuales conservan sus materiales diarios.

Revisión creativa solicitada por el usuario: viñeta de prensa deportiva, tinta irregular, textura mate de papel y humor de vestuario. Uniformes inspirados en el símbolo original de Línea de Pase: camiseta turquesa, pantalón naranja, medias turquesas y ribetes azul marino; portero con variante naranja. El logo original no se redibuja ni modifica. La creatividad v3 sustituye a las versiones anteriores en nuevas publicaciones.

Los personajes deben representar futbolistas adultos jóvenes de 20–30 años, sin arrugas ni rasgos envejecidos. Mantener líneas de campo coherentes, portería sobre la línea de gol y áreas rectangulares; no usar curvas decorativas que se confundan con marcas reglamentarias.

## Estado de revisión de la creatividad

El usuario no está convencido de la creatividad v3 y pide replantearla. Las variantes de cómic son propuestas en revisión; no utilizarlas en nuevas publicaciones ni como imagen Open Graph hasta que el usuario elija una dirección satisfactoria. Conservar los materiales diarios de campo y los enlaces HTTPS actuales. Esta instrucción prevalece sobre la sustitución de medios descrita más arriba. Mantener vigente la preferencia por enlaces pulsables en los formatos compatibles y la limitación del sticker automático.
