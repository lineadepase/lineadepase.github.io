# Footboku · web estática y taller de casos

## Ejecutar y publicar

La web mantiene `index.html`, `estilos.css`, `juego.js`, el motor compartido, plantilla y casos. No necesita dependencias, framework, base de datos ni servidor de aplicación. Para probar PWA y compartir, sírvela por HTTP; en producción, HTTPS.

Desde la carpeta del proyecto puedes usar `python -m http.server 8767` y abrir `http://localhost:8767/`. Publica los archivos de la raíz en `/footboku/`; las herramientas editoriales no son necesarias en el alojamiento. La versión se publica en https://lineadepase.com/footboku/.

La reserva inicial contiene 46 casos, del 12 de diciembre de 2026 al 26 de enero de 2027. Se amplía automáticamente. Se abren a las 00:00 de **Europe/Madrid**, también para visitantes de otros husos. El archivo usa `?caso=N`. Un aviso permite cambiar de día sin perder la partida abierta. Antes del estreno o tras agotar el calendario hay un estado explícito.

Los futuros no se abren desde la interfaz, pero sus datos están en un JavaScript público. La solución también se calcula en el cliente. No hay protección frente a inspección técnica. El progreso y las estadísticas son locales; las repeticiones conservan el primer resultado.

Metadatos preparados para `https://lineadepase.com/footboku/`. Cambia la URL canónica e imagen social si publicas en otra ruta. Los PNG ya están incluidos.

## Comprobar antes de publicar

```bash
node herramientas/verificar.js
node herramientas/pruebas-motor.js
```

El verificador rechaza soluciones múltiples, falta de solución, declaraciones redundantes, imposibilidad de deducir con el método admitido, responsable identificable con menos de cuatro de las cinco declaraciones, fechas/números repetidos y huecos del calendario. La dificultad es orientativa; no mide el tiempo humano. En modo mentiroso, una declaración compuesta es falsa si al menos una afirmación lo es.

Para pruebas de navegador, Playwright es una dependencia **de desarrollo**, nunca de la web. Con Playwright Node y Chromium instalados:

```bash
node herramientas/probar.js
```

Hay regresiones adicionales con Playwright Python:

```bash
python herramientas/probar-regresiones.py evidencias
```

No hace falta instalar estas herramientas en el hosting. Consulta `CAMBIOS.md` para los resultados y límites de la revisión.

## Generar automáticamente un lote completo

```bash
node herramientas/reserva.js 7 2026-12-28 35791 reserva.json 20000
```

Argumentos: cantidad (1–100), primera fecha, semilla, archivo de salida y máximo de intentos. El motor propone tableros y restricciones aleatorias, prueba unicidad, deducción, redundancia y mínimo de declaraciones, y escribe solo un lote completo. Si agota el límite, falla sin escribir un lote parcial. Repetir semilla, argumentos y catálogo inicial permite reproducir el resultado.

La herramienta alterna seis escenas futbolísticas y la plantilla ficticia. Los textos son borradores y el lote queda marcado `revisionEditorial: pendiente`. El generador de lotes crea casos normales; el buscador anterior `generar.js` sigue disponible para candidatos normales o mentirosos. La matemática se automatiza; la naturalidad, variedad y calibración requieren revisión editorial.

Después de revisar el lote:

```bash
node herramientas/importar.js reserva.json
node herramientas/verificar.js
node herramientas/probar.js
```

El importador verifica todo antes de reemplazar `casos.js`; rechaza fechas repetidas y huecos. No hace commits ni despliega. Los casos 10–16 del lote entregado ya están importados: no vuelvas a importar ese JSON sobre esta versión.

Para una rutina diaria basta con preparar y publicar una reserva: la web abre el caso correspondiente por fecha sin intervención. El workflow `.github/workflows/footboku.yml` comprueba la reserva dos veces al día (03:17 y 15:43 UTC). Cuando quedan menos de 30 días, genera hasta cubrir 45, verifica, prueba en navegador, incorpora el lote y solicita el despliegue de GitHub Pages. Solo reemplaza el catálogo si las comprobaciones pasan. Las ejecuciones fallidas quedan en GitHub Actions; la reserva previa se conserva. Metricool conserva su tarea de difusión separada. Los materiales se generan con `herramientas/footboku_redes.py`, versión 3, y enlazan `?caso=N`.

## Producir un libro propio de Footboku

El cuaderno usa los mismos casos y motor que la web. Exporta datos verificados y maqueta un PDF A4 con reglas, campos, declaraciones, espacio de respuesta y soluciones separadas. Tiene identidad gráfica propia.

```bash
node herramientas/exportar.js libro.json
python herramientas/cuaderno.py libro.json Footboku-cuaderno.pdf --cantidad 9
```

La maquetación requiere Python y ReportLab, solo en el taller editorial. Usa Arial o DejaVu Sans para conservar tildes. Las dos muestras (color y tinta reducida) tienen 21 páginas y nueve casos, incluido uno mentiroso. Usa --tinta-reducida para imprimir con fondo blanco; los relatos están en herramientas/relatos-cuaderno.json y no añaden restricciones. El exportador incluye la traza lógica completa; el cuaderno prioriza los razonamientos editoriales cuando existen.

Para un libro de 60–100 casos: genera lotes, revisa los relatos, selecciona por variedad y dificultad, impórtalos en una copia editorial del proyecto, verifica y exporta. Conserva una copia separada para no alterar el calendario de producción. Antes de venderlo falta revisión humana, corrección editorial y adaptación al formato de impresión elegido. No hay una edición comercial final preparada.

## Datos y personalidad

`plantilla.js` mantiene el equipo, apellidos, motes, rasgos y excusas ficticios. `casos.js` describe fecha, partido, zona clave y declaraciones. `{4}` se sustituye por el apellido del dorsal 4. Los puestos no son pistas: solo cuentan declaraciones, dato fijo y zona clave. Los rivales dibujados no consumen fila ni columna.

`motor.js` se comparte entre navegador y Node. Las rondas simultáneas evitan que la dificultad dependa del orden de la lista. Las ayudas orientan, explican descartes y finalmente revelan una casilla, sin colocarla. La clasificación solo incluye lo que ese navegador haya resuelto.

La diversión, duración y retención todavía no se han probado con personas. Usa `PRUEBA-CON-JUGADORES.md`. Antes de publicar cualquier cambio o caso nuevo, pasa **`node herramientas/verificar.js`**.
