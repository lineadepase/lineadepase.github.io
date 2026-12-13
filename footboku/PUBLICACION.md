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
