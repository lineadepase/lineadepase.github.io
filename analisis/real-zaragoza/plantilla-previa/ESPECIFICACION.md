# Plantilla oficial de previas del Real Zaragoza

Cartel de partido con el estilo de lineadepase.com. Es distinta a propósito de la de resultado (medallón sobre césped): la previa anuncia, el resultado cierra.

| Qué | Dónde |
|---|---|
| Generador | `../codigo/plantilla_previa.py` |
| Recursos (escudos, skylines, estadios) | `../plantilla-resultado/equipos.json`, los mismos que el resultado |
| Datos | `datos/salida/clasificacion.csv`, `datos/salida/partidos_liga.csv`, `datos/entrada/grupo2_resultados.csv` |

## Formatos

| Archivo | Tamaño | Uso |
|---|---|---|
| `previa_portada.png` | 1080 × 1350 (4:5) | Instagram y portada del carrusel |
| `previa_web.png` | 1920 × 1080 (16:9) | Web, LinkedIn y Facebook |

## Estilo oficial: «Noche»

Elegido por Ángel el 29/11/2026. Fondo azul marino con degradado y rayado suave, franja naranja arriba, textos en blanco, skylines y estadio en blanco, panel translúcido y «El dato» en un recuadro naranja. Se distingue de un vistazo de la imagen de resultado (medallión sobre césped). Los estilos «cal» (fondo claro de la web) y «duelo» (colores de los dos equipos) quedan disponibles con `--estilo`, pero no se usan sin pedirlo.

## Composición

1. **Fondo** azul marino (estilo «Noche»). Sin césped.
2. **Cabecera:** píldora naranja `PREVIA` (acento `#ff6a2b`), competición y jornada; fecha grande en azul marino y hora en naranja. Sin hora confirmada, «HORA POR CONFIRMAR» en pequeño debajo. Estadio; debajo, **TV** con icono (si se indica) y **tiempo previsto** a la hora del partido (icono, temperatura y probabilidad de lluvia), desde el JSON (`tiempo`) o la previsión de Open-Meteo con las coordenadas del estadio en `equipos.json`. Sin previsión disponible, la previa sale sin el tiempo.
3. **Duelo:** escudos oficiales a los lados con sus nombres, «VS» naranja en el centro, el estadio del **local** de fondo muy suave y, abajo, los **skylines de las dos ciudades unidos en uno** sobre una línea azul marino. Cada skyline va en el color de su equipo que contraste con el fondo (principal o secundario; azul marino si ninguno).
4. **Panel de datos:** clasificación (puesto y puntos), **últimos 5** resultados en cuadros de color (V verde, E gris, D rojo, del más antiguo al más reciente) y goles a favor y en contra. Indica tras qué jornada están los datos.
5. **Según el modelo de Línea de pase:** barra 1X2 (gana el local, empate, gana el visitante) con las probabilidades de la simulación del grupo 2 (`analisis/grupo2-simulacion/datos/salida/partidos_zaragoza.csv`), en los colores de cada equipo, indicando tras qué jornada está ajustado el modelo. Si el modelo no tiene el partido (p. ej., Copa), no se muestra.
6. **La pregunta de la previa** (`pregunta`), en grande: la misma pregunta abierta del artículo de la web, para invitar a comentar.
7. **El dato:** recuadro azul marino con filete naranja y una frase corta y comprobada.
8. **Firma** «Línea de pase» con subrayado naranja y `lineadepase.com`.

## Datos del partido

```json
{"fecha": "2026-12-06", "hora": "18:30", "competicion": "Primera Federación", "fase": "Jornada 15",
 "local": "Real Zaragoza", "visitante": "Águilas FC", "estadio": "Ibercaja Estadio",
 "tv": "opcional", "dato_clave": "frase corta con un dato comprobado",
 "tiempo": {"temperatura": 6, "lluvia": 10, "codigo": 2},
 "pregunta": "¿Ampliará el líder su racha en casa ante el Águilas?"}   // opcional; si falta, se consulta la previsión
```

## Controles

No se escribe la imagen (salvo `--prueba`, que marca «PRUEBA · NO PUBLICAR») si falta algún dato, la hora, el dato clave, la pregunta, un escudo o skyline verificado, o si el equipo no está en la clasificación (en Copa no se exige), o si algún texto se sale del lienzo.

## Uso

```bash
python analisis/real-zaragoza/codigo/plantilla_previa.py analisis/real-zaragoza/textos/previa_<fecha>.json
python analisis/real-zaragoza/codigo/plantilla_previa.py ... --prueba
```

## Publicar la página web (obligatorio)

La imagen sola no basta: la página `proyectos/real-zaragoza/previa-jornada-N.html` tiene que pasar por los generadores del sitio antes de subirla a `main`:

```bash
python herramientas/previas.py
python herramientas/actualizar_seo.py
```

Así recibe canonical, Open Graph y tarjeta de X con su imagen social (`assets/compartir/...-social.jpg`), las versiones de caché vigentes y el bloque de exploración. Antes de dar la previa por publicada, compara su estructura con la de la jornada anterior (`<meta property="og:image"` y `<!-- exploracion -->` presentes) y comprueba en lineadepase.com que la página carga con ellos. Las redes se programan después, cuando la web ya está publicada.

Antecedente: la previa de la J15 (Águilas) se publicó sin este paso y salió sin imagen al compartir el enlace; se corrigió el 5/12/2026.

## Reglas añadidas (29/11/2026, prueba con el Castilla)

- Cada skyline ocupa siempre **su mitad** (local a la izquierda, visitante a la derecha), aunque falte el del rival.
- En la barra del modelo, el color de un equipo que no se distingue del fondo o del otro equipo se sustituye por gris claro, con el texto en azul marino.
- Los nombres van en una sola línea; si son largos, se reduce el cuerpo hasta que caben.

## Mapa de publicaciones (resultado y previa)

Cada imagen se adapta a su destino; las plantillas son la pieza principal, no la única:

| Destino | Previa | Resultado |
|---|---|---|
| Web (ficha y portada) | 16:9 + artículo con todo el detalle | 16:9 + ficha con alineaciones, tarjetas y estadísticas |
| Instagram (feed) | 4:5 de portada + carrusel con más datos | 4:5 de portada + carrusel (goles, cifras, clasificación) |
| Historias | 9:16 (pendiente) | 9:16 (pendiente) |
| LinkedIn y Facebook | 16:9 | 16:9 |

La imagen principal resume; el detalle completo va en la web y en las imágenes de carrusel.

## Datos primero (datos_plantilla.py)
- **Jugador a seguir**: el del Zaragoza con más goles + asistencias en liga.
- **En juego**: puntos y ventaja con el 2.º si gana, empata o pierde (solo liga; se calcula con la clasificación vigente y nombra su jornada, «tras la JN», porque otros partidos de la misma jornada pueden jugarse antes).
- **Coincide con el calendario**: fecha y rival deben figurar en `proximos.csv`; si no, bloquea.
- **Textos**: `textos_previa_<fecha>.json` con texto alternativo y pie (modelo, jugador a seguir, en juego, pregunta).
- Pendiente: historias 9:16 con cuenta atrás.

## Historia 9:16 y bloques de datos (diciembre 2026)
- **Historia 9:16** (`previa_historia.png`, 1080×1920): cuenta atrás arriba («FALTAN N DÍAS», «MAÑANA», «HOY ES EL DÍA»), la portada 4:5 completa en el centro y, debajo, «A SEGUIR» y «EN JUEGO». Si el partido ya se jugó, se bloquea.
- **Web 16:9**: «A SEGUIR» y «EN JUEGO» van bajo el dato clave. La 4:5 no los lleva (no hay sitio); están en el pie de la publicación.
- **En juego al día**: en liga, la clasificación tiene que ser la de la jornada anterior al partido; si no, se bloquea. Por eso la previa se genera la semana del partido.

## Nombres de los equipos (13/12/2026, indicación de Ángel)

En las plantillas (imágenes de previa y de resultado) se usa siempre el **nombre oficial** del equipo, el campo `nombre` de `plantilla-resultado/equipos.json`, nunca un apodo ni una forma abreviada. En los textos que acompañan a las publicaciones y en la web se puede usar también la forma con la que se conoce al equipo (el Barça, el Castilla, el Hércules, el efesé, el Pucela...), siempre que quede claro de quién se habla.
