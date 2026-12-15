# Footboku 0.4.1 · Revisión de 0.4.0

## Resultado

Se han corregido fallos de conservación del progreso y de validación. Las 46 jugadas conservan sus posiciones, declaraciones lógicas y soluciones. La revisión no añade otra mecánica ni cambia la dificultad a propósito. Sigue siendo una web estática sin dependencias de ejecución.

| Fallo encontrado | Corrección y comprobación |
| --- | --- |
| Restaurar una copia anterior podía reabrir un caso ya resuelto. | La combinación conserva la victoria y su certificado, primer resultado, intento, ayudas y tiempo. Regresión en Chromium, Firefox y WebKit. |
| La firma geométrica permitía confundir tableros equivalentes con progreso compatible. | Se separan firma de variedad y revisión exacta. Una permutación de jugadores mantiene la primera pero cambia la segunda; la copia se rechaza para el tablero cambiado. |
| Las copias necesitaban una transición compatible. | Nuevo formato 2 con revisiones exactas. Se admite el formato de 0.4.0 solo si coincide con la identidad conocida de aquella edición. Probado en los tres motores. |
| Los casos mal formados podían provocar excepciones en las herramientas. | Se rechazan listas inválidas, fotos repetidas/contradictorias, zonas incoherentes y modos no válidos con mensajes de validación. |
| Un archivo semanal guardado como `null` podía romper el expediente al desbloquearlo. | Se normaliza la lectura y se conserva la posibilidad de resolverlo. Regresión en los tres motores. |
| Tras resolver, cambiar el reloj o revelar el campo rompía los botones de la repetición. | Los controles se enlazan al SVG nuevo en cada redibujado y conservan el paso elegido. Fallo reproducido en 0.4.0 y corregido en los tres motores. |
| Un catálogo antiguo durante una actualización podía hacer que se guardara un estado incompatible. | Si falta la revisión completa, se ofrece recargar antes de leer o escribir progreso. Probado que el dato anterior queda intacto. |
| Una importación calculaba campos y luego reutilizaba el texto original del catálogo. | Ahora se serializa el catálogo validado completo, con todas sus revisiones y metadatos. |
| El despliegue solo comprobaba tres archivos. | Ahora verifica HTML, estilos, todos los scripts de la página y otros recursos de versión. Un CSS servido distinto hace fallar el control. Conexiones limitadas para servidores pequeños. |
| Las imágenes de redes asumían 6×6 y una sola posición conocida. | Generador adaptado a 6×6/7×7/8×8, rivales y todas las posiciones confirmadas, sin incluir posiciones deducidas. Muestras generadas para los casos 13, 14 y 15. |

Se refuerza además la revalidación de recursos online del service worker, las fechas de las copias y la cancelación de lecturas de archivos. La caché permanece separada de otras aplicaciones.

## Qué está comprobado

- 46 casos: solución única, deducción admitida, necesidad de pistas y ausencia de duplicados por las simetrías verificadas.
- Las revisiones exactas de los 46 casos coinciden con la edición 0.4.0; no se han cambiado sus soluciones.
- 104 expedientes semanales y pruebas de perfiles y simetrías.
- Recorrido de los 46 casos en Chromium; regresiones y preferencias en Chromium, Firefox y WebKit, entre 320 y 1280 píxeles.
- Restauración de una copia antigua sin perder una victoria; importación de una copia 0.4.0 compatible; recuperación del archivo semanal inválido.
- HTML autónomo y caché sin conexión. El test offline registra explícitamente el worker en localhost.
- Candidata pública servida localmente: funciona sin el cartel privado, mantiene un historial separado y su comprobador detecta un CSS desactualizado.
- Un lote importado en una copia deja 47 casos distintos con revisiones completas y huella de catálogo actualizada.

Los informes y pruebas reproducibles están en `comprobaciones/` y `juego/herramientas/`.

## Qué falta para publicar

1. **Integrar la candidata en una rama del repositorio y pasar GitHub Actions.** Está preparada en `web/`: carpeta `footboku/`, generador de redes en `herramientas/footboku_redes.py` y workflow `.github/workflows/footboku.yml`. No basta con copiar solo `index.html` o `juego.js`. La ejecución real en GitHub aún no se ha hecho.
2. **Una prueba breve en dispositivos físicos y con jugadores.** Al menos un iPhone y un Android; comprobar lectura, colocación, acusación, compartir y conservación al volver. Probar también el caso 15 y uno grande. La diversión y el tiempo humano no se deducen de las pruebas automáticas. Para publicar como beta puedes recoger estas observaciones durante el estreno; no se afirma que la validación humana ya esté hecha.
3. **Coordinar calendario, historial y redes.** El catálogo conserva las fechas 12/12/2026–26/01/2027. La candidata pública usa `footboku-v4-*` para no interpretar como iguales los casos de la web anterior. Sus datos no se borran. Las copias compatibles de las pruebas se importan expresamente. Regenerar las imágenes con el nuevo catálogo y actualizar la automatización que usa Metricool antes de reutilizar publicaciones programadas.
4. **Comprobar el despliegue real.** Abrir `https://lineadepase.com/footboku/`, resolver/guardar/recargar y ejecutar el comprobador sobre el checkout que se haya publicado. Desde este entorno no se ha podido confirmar el acceso externo: hubo errores de red, lo que no demuestra un fallo de la web. La prueba local no sustituye este paso.

La copia local del repositorio consultada estaba en `2934b676`. Se han preparado los archivos de integración fuera de ella; no se han aplicado cambios a Git, Pages, Metricool ni a las publicaciones existentes. Antes de integrar debe compararse con la rama vigente de GitHub.

## Entrega

- `Footboku-0.4.1-prueba.html`: prueba autónoma, sin instalar nada.
- `juego/`: fuentes completas privadas. Mantienen el espacio de progreso de 0.4.0 cuando el caso es compatible.
- `web/`: candidata de publicación, con los modos públicos preparados; no está desplegada.
- `Codigo-completo.md`: fuentes completas para revisar, no fragmentos.
- `cuadernos/`: los cuatro casos en papel conservados de 0.4.0, ya que las jugadas no cambian.
- `comprobaciones/`: evidencias; no contienen opiniones de personas reales.

## Antes del merge de publicación

```bash
node footboku/herramientas/verificar.js
node footboku/herramientas/verificar-calidad.js
node footboku/herramientas/pruebas-motor.js
node footboku/herramientas/pruebas-perfil.js
node footboku/herramientas/pruebas-revision.js
node footboku/herramientas/pruebas-simetrias.js
node footboku/herramientas/probar.js
python footboku/herramientas/probar-calidad.py evidencias-calidad
python footboku/herramientas/probar-auditoria.py evidencias-auditoria
```

Tras publicar, ejecutar `node footboku/herramientas/comprobar-publicacion.js`. Las pruebas de navegador requieren Playwright de desarrollo. Las fuentes y el juego no necesitan frameworks ni servidor propio.
