# Footboku

Sudoku diario de 9 × 9 sobre un campo, zonas de 3 × 3 y dorsales del 1 al 9. Tres triángulos de pase añaden sumas que intervienen en la deducción. Vive en `/footboku/`, con acceso desde `/play/`. Funciona como sitio estático, sin cuentas, base de datos ni servicios de pago.

## Reto diario

`core9.js` genera un tablero determinista a partir de la fecha de **Europe/Madrid** y de la versión del motor. El número 1 corresponde al 12 de diciembre de 2026. A medianoche hay otro tablero; una pestaña abierta muestra un enlace al nuevo reto sin borrar la partida anterior. El cambio no depende de GitHub Actions ni de una publicación diaria.

Cada eliminación de una pista se acepta solo si el tablero conserva una solución única y se resuelve mediante candidatos únicos por casilla o por fila, columna o bloque. El motor y su prueba de regresión deben permanecer estables: no modificar el generador v1 después del lanzamiento. Una versión futura deberá conservar el acceso a los retos anteriores ya compartidos.

Los enlaces `?fecha=AAAA-MM-DD` abren un reto pasado, nunca uno futuro. Compartir un resultado incluye esa fecha para que la persona receptora juegue el mismo tablero. La etiqueta canonical apunta a la página principal del juego.

## Progreso y juego

- Partida, notas, tiempo activo, comprobaciones, ayudas y retos ganados se guardan en `localStorage`, clave `ldp-footboku-v1`.
- El cronómetro empieza al pulsar Empezar, se pausa al ocultar la pestaña y requiere Continuar al volver.
- Mostrar una pista cuenta como ayuda aunque no se aplique. Deshacer no reduce ayudas ni comprobaciones.
- Se cuentan victorias una sola vez por fecha; los retos antiguos no rompen ni prolongan artificialmente la racha actual.
- Sin almacenamiento se puede jugar, con un aviso sobre la pérdida de progreso.
- El archivo permite abrir días anteriores; un indicador muestra las camisetas colocadas.
- Al ganar se puede compartir o descargar una tarjeta PNG vertical sin la solución. Los eventos de inicio, finalización y compartir solo se emiten si se aceptó la analítica del sitio.
- No hay clasificación pública ni controles contra manipulación: son estadísticas personales, no una competición con premios.
- El campo y las camisetas tienen función visual; los triángulos A, B y C aportan restricciones de suma reales. El juego inspirado en Wordle queda para después.

## Preparación automática para redes

El workflow **Footboku diario** prepara cada día, a las 03:17 UTC (04:17/05:17 de Madrid), un artefacto descargable en GitHub Actions. Incluye:

- Historia vertical PNG, 1080 × 1920.
- Publicación PNG, 1080 × 1350, y LinkedIn PNG, 1200 × 1200.
- Textos adaptables a redes y texto alternativo.
- JSON del reto público, sin la solución.
- Plan por red y formato, con hora de Madrid, enlace por fecha y UTM, texto alternativo e ID para evitar duplicados.

También puede ejecutarse manualmente con una fecha. Las imágenes representan exactamente el tablero del motor de la web. Los artefactos se conservan 30 días. El horario de Actions puede sufrir retrasos sin afectar al juego.

**Activación:** el workflow programado empieza cuando este cambio está en la rama predeterminada y Actions está habilitado. Revisar la primera ejecución en la pestaña Actions. La generación de materiales no publica en redes. El usuario elige Metricool para la programación; necesita su conexión verificada. La tarea local de difusión prepara la cola a las 06:35 de Madrid y exige que el juego esté publicado. No hay credenciales en este código. Calendario, condición de lanzamiento y procedimiento en [PUBLICACION.md](PUBLICACION.md).

Preparación local (Node 22 o superior, Python 3.12 o superior):

```sh
python -m pip install Pillow==11.3.0 tzdata==2025.2
python herramientas/footboku_redes.py --fecha 2026-12-12 --salida work/footboku-redes
```

Para actualizar la imagen social permanente se puede añadir `--portada`; no se actualiza diariamente para no depender de las cachés sociales. Las imágenes de los retos diarios se descargan del artefacto de Actions.

## Comprobaciones

```sh
node --test footboku/core.test.cjs footboku/core9.test.cjs
python footboku/test_social.py
python -m pip install playwright
python -m playwright install chromium
python footboku/browser_test.py
python herramientas/auditar_enlaces.py
python herramientas/auditar_canonicos.py
python herramientas/auditar_imagenes.py
python herramientas/auditar_accesibilidad_visual.py
```

Las pruebas del motor recorren dos años de retos, verifican unicidad, deducción, ausencia de duplicados, estabilidad del primer tablero y medianoche de Madrid en invierno y verano. La prueba de navegador levanta su servidor local y comprueba notas, errores, deshacer, ayudas, pausa, recarga, victoria, compartir sin API, móvil, cambio de día y almacenamiento bloqueado.

Para ver la web localmente: `python -m http.server 8765` desde la raíz y abrir `http://localhost:8765/footboku/`.

## Compatibilidad del lanzamiento

El motor `core.js` v1 se conserva intacto. Los enlaces originales a `?fecha=2026-12-12` siguen mostrando el 6 × 6, con su progreso `ldp-footboku-v1`. La portada sin parámetros usa el campo v2. Los enlaces nuevos incluyen `version=2`, usan `core9.js` y guardan su partida en `ldp-footboku-v2`. El archivo de fechas conserva la versión elegida. No se convierte ni elimina una partida antigua.

Los triángulos se indican por letras, colores y líneas: las tres casillas de cada uno suman la cifra de la libreta. El solucionador aplica estas sumas al descartar candidatos, y las pistas explican cuándo se utiliza una de ellas. Los generadores y pruebas de ambas versiones se mantienen separados. Las piezas sociales de v2 se alojan en `assets/footboku-redes/v2/AAAA-MM-DD/`, sin sustituir los PNG antiguos.
