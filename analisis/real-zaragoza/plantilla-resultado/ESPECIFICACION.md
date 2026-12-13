# Plantilla oficial de resultados del Real Zaragoza

Estándar gráfico de **todas** las publicaciones de resultados del Real Zaragoza en Línea de pase (liga, Copa del Rey, eliminatorias, amistosos y cualquier otra competición). No es una pieza puntual: no se sustituye ni se rediseña sin que lo pida Ángel.

| Qué | Dónde |
|---|---|
| Referencia visual permanente | `referencia/referencia-resultado-j14.png` |
| Medidas, colores, tipografía, límites | `plantilla.json` |
| Equipos, estadios y recursos verificados | `equipos.json` |
| Recursos nuevos | `recursos/escudos/`, `recursos/monumentos/`, `recursos/estadios/` |
| Generador | `../codigo/plantilla_resultado.py` (composición y controles) y `../codigo/plantilla_arte.py` (césped y balón) |
| Pruebas | `../pruebas/` |

La referencia fija el **estilo y la distribución**. No es una fuente de recursos: sus escudos, edificios y balón no se recortan ni se copian.

## 1. Formatos

| Archivo | Tamaño | Uso |
|---|---|---|
| `resultado_web.png` y `.webp` | 1920 × 1080 (16:9) | Web, LinkedIn y Facebook (primera imagen) |
| `resultado_1_portada.png` | 1080 × 1350 (4:5) | Primera imagen del carrusel de Instagram, que obliga a que todas compartan proporción |
| `resultado_historia.png` | 1080 × 1920 (9:16) | Historia de Instagram y WhatsApp |

El medallón mantiene su composición en los tres formatos. La historia amplía el lienzo de césped arriba y abajo y sitúa el jugador del partido y el acceso al análisis bajo el medallón.

## 2. Composición

Coordenadas del medallón con el centro en (0, 0) y radio 505.

1. **Fondo.** Césped dibujado por código con semilla fija: desenfoque progresivo hacia el fondo, foco central, viñeta y una línea de cal abajo.
2. **Medallón.** Círculo con borde blanco, sombra suave y un filete dorado en la parte baja.
3. **Mitades.** Izquierda, color del **local**; derecha, color del **visitante**. El Zaragoza va en el lado que le toque. Si los dos colores son casi iguales, el visitante usa su secundario.
4. **Estadio.** Silueta del estadio del **equipo local** (donde se juega), arriba y centrada, y su nombre en una placa. Se tiñe **entera** con una de las tintas alternativas de `plantilla.json` (`tintas_estadio`: azul marino, blanco y gris medio): la que mejor contrasta con las **dos** mitades a la vez. Sin placas claras detrás ni estadios partidos.
5. **Skyline de cada ciudad.** Silueta completa de la ciudad (`recursos/skylines/`, campo `skyline` en `equipos.json`), **tal cual**, curvada sobre el borde exterior del aro, encima del nombre: la base sigue la circunferencia y ocupa **toda la cinta del nombre**, desde el cartel del estadio hasta el final del recuadro, sea cual sea el largo del nombre. Cada lado toma su propio tamaño máximo (el del Zaragoza es siempre el mismo); si la silueta es alta, la altura disponible en el extremo del aro la limita y puede no llenar todo el largo. En blanco sobre color se engrosa ligeramente. Si un equipo aún no tiene skyline, se compone con sus monumentos verificados.
6. **Aro azul** (`#0d1b3f`) con los **nombres completos** siguiendo la curva, separados por un filete dorado. Un nombre muy largo pasa a dos líneas curvas; no se abrevia.
7. **Balón** con el estilo del oficial de las competiciones de la RFEF 2026-27 («Horizonte», el mismo en Primera Federación y en Copa del Rey): blanco, termosellado, con detalles circulares rojos, granates y dorados, dibujado por código y **sin marca ni textos**. Si la RFEF cambia de balón, se cambia el dibujo en `plantilla_arte.balon()`.
8. **Marcador** grande en azul sobre un halo blanco, con el guion en el centro exacto. Debajo, si procede, «Penaltis 4-3» o «Tras la prórroga».
9. **Goleadores y expulsados** bajo el escudo de su equipo: nombre corto y minuto («Sangalli 37'», «Pau Sans (p) 45+5'»; varios goles del mismo jugador en una línea), y las rojas con un rectángulo rojo delante. Máximo tres líneas por lado («+N más»). Las amarillas no se muestran: no caben sin recargar la imagen.
10. **Escudos oficiales** a ambos lados, con la misma superficie visible y centros reflejados. Nunca se deforman.
10. **Franja** con calendario y fecha (DD/MM/AAAA), trofeo y competición, balón y jornada o fase. Los amistosos pueden no tener fase.
11. **Firma** «Línea de pase» en Big Shoulders Display 800, color cal `#f4f7f1`, con un trazo naranja `#ff6a2b` (el acento de la web). Solo texto: no se inventa ni se rediseña un logotipo.

Tipografía: Big Shoulders Display (licencia OFL, `../codigo/recursos/fuentes/`), la de los titulares de lineadepase.com. Dorado de la franja `#ffd23f`. Sin efectos metálicos, brillos ni adornos añadidos.

## 2 bis. Copa del Rey

Misma composición con identidad propia: cuando la competición es la Copa del Rey se aplica el tema `copa` de `plantilla.json` (granate `#5c0b1c` en aro, franja, firma y siluetas; oro `#e2b34a` en filetes e iconos). La franja muestra la eliminatoria y, si procede, «Penaltis 4-3» o «Tras la prórroga». No se usa el logotipo oficial de la competición.

## 3. Datos del partido

```json
{
  "fecha": "2026-11-28",
  "competicion": "Primera Federación",
  "fase": "Jornada 14",
  "local": "AD Alcorcón",
  "visitante": "Real Zaragoza",
  "goles_local": 1,
  "goles_visitante": 1,
  "estadio": "Estadio Santo Domingo",
  "estado": "finalizado",
  "fuentes": [
    {"url": "https://…", "marcador": "1-1", "consultado": "2026-11-28"},
    {"url": "https://…", "marcador": "1-1", "consultado": "2026-11-28"}
  ]
}
```

Opcionales: `goles` (lista con `equipo`: `local` o `visitante`), `penaltis` (`[4, 3]`), `prorroga`, `sede_neutral`, `estadio_confirmado` (el partido se juega fuera del estadio habitual del local y está comprobado), `eliminatoria_global` (tanda sin empate en el partido).

- **Liga:** `resultado_redes.py` monta estos datos con `datos/salida` y `textos/resultado_jornada.json`; allí se anota `verificacion` (`estado` y `fuentes`).
- **Copa, amistosos y otras:** se escribe el JSON en `../textos/partido_<fecha>.json` y se ejecuta `plantilla_resultado.py` sobre él.

Cada fuente se apunta **después de abrirla** y ver el marcador final. No se rellena de memoria.

## 4. Recursos (`equipos.json`)

Un recurso solo se usa con todos estos campos y `"verificado": true`:

```json
{"id": "puente-de-piedra", "nombre": "Puente de Piedra",
 "archivo": "recursos/monumentos/puente-de-piedra.png",
 "sha256": "…", "fuente": "https://…", "licencia": "CC BY-SA 4.0, Autor",
 "consultado": "2026-11-29", "verificado": true, "tintar": true}
```

- Rutas relativas a esta carpeta. `sha256` con `sha256sum <archivo>`; si el archivo cambia, el recurso deja de valer.
- **Escudos:** archivo oficial del club o uno ya verificado, en PNG con fondo transparente. Nunca generados, redibujados ni retocados con IA.
- **Monumentos y estadios:** lugar real. La ilustración se hace a partir de una fotografía fiable con autor y licencia que permita derivarla (o propia). PNG con transparencia; con `tintar: true` se usa su silueta en azul o blanco según el fondo, con `false` se respeta su color. Antes de marcarla como verificada se compara con la fotografía. No valen edificios genéricos ni inventados.
- Si una licencia exige citar al autor, la atribución va en el pie de la imagen en la web y al final del texto en redes.
- **Colores:** `principal` y `secundario` en hexadecimal, comprobados, con su fuente.
- Cada archivo se guarda una sola vez y se referencia desde el registro (el escudo del Zaragoza es el de `assets/`).
- Todo lo que se sube al repositorio queda publicado en la web: solo recursos que se puedan publicar.

## 5. Controles antes de publicar

La imagen **no se escribe** si falla alguno; el motivo queda en `control_<partido>.json` y el programa termina con código 2.

| Control | Comprueba |
|---|---|
| `datos-completos`, `fecha`, `marcador`, `fase`, `juega-el-zaragoza` | Datos presentes y coherentes |
| `partido-finalizado` | `estado` es `finalizado` |
| `resultado-contrastado` | Dos fuentes de sitios distintos, mismo marcador, consultadas desde el día del partido; ninguna discrepa |
| `goleadores-cuadran`, `tanda` | Goleadores y penaltis encajan con el marcador |
| `sin-duplicado` | El partido no consta en `publicaciones.json` (no se toca lo ya generado; `--sustituir` para rehacerlo a propósito) |
| `escudo-*`, `colores-*`, `monumento*`, `estadio` | Recursos verificados e íntegros, sin repeticiones |
| `encaje-*`, `contraste-*` | Ilustraciones enteras, con tamaño mínimo y contraste |
| `*-texto-*`, `*-nada-cortado` | Tipografía legible y nada fuera del medallón |
| `*-simetria-escudos`, `*-marcador-despejado`, `*-dimensiones`, `*-tipografia` | Composición |
| `texto-*` (con `--texto`) | El texto de la publicación nombra a los dos equipos, da el resultado y no lo contradice |

Estos controles no sustituyen a **mirar la imagen** antes de pedir el «ok»: parecido de monumentos y estadio, escudos, equilibrio y lectura en móvil.

## 6. Uso

```bash
# Liga (cinco imágenes del resultado; portada y web salen de la plantilla)
python analisis/real-zaragoza/codigo/resultado_redes.py

# Cualquier competición
python analisis/real-zaragoza/codigo/plantilla_resultado.py analisis/real-zaragoza/textos/partido_<fecha>.json

# Comprobar el texto de una publicación (en liga, partido.json queda en datos/salida/resultado/)
… plantilla_resultado.py partido.json --texto pie.txt --solo-texto

# Qué falta para los próximos partidos (proximos.csv y los que se añadan)
… plantilla_resultado.py --proximos "Burgos CF:Casa"

# Qué falta para un partido concreto
… plantilla_resultado.py --recursos "Real Zaragoza" "CDA Águilas FC" "Ibercaja Estadio"

# Anotar que ya hay borrador, programación o publicación
… plantilla_resultado.py partido.json --registrar programada

# Pruebas (nunca dentro del repositorio)
python -m unittest discover -s analisis/real-zaragoza/pruebas -p 'test_*.py'
python analisis/real-zaragoza/pruebas/generar_escenarios.py /ruta/temporal
```

Con `--prueba` la imagen sale aunque falten recursos, con huecos «Pendiente», marca «PRUEBA · NO PUBLICAR» y nombre `PRUEBA_…`. No se publica ni se sube.

Requisitos: Python con `pillow`, `numpy`, `pandas` y `playwright` (Chromium; `CHROME_PATH` si no es el de Playwright).

## 7. Flujo de publicación

1. Confirmar final y contrastar el marcador (dos sitios).
2. Comprobar fecha, estadio, competición, fase y goleadores.
3. Generar; si queda bloqueada, parar, registrar el motivo y avisar.
4. Mirar las imágenes.
5. Pasar cada texto por `--texto`.
6. Comprobar en Metricool que no existe ya la publicación.
7. Dejar **borradores** y pedir el «ok»; nada sale sin él.
8. Anotar con `--registrar`.

## 8. Coste y límites

- Coste por imagen: **0 €**. Césped, balón y composición se hacen en local; no se llama a ningún servicio de IA. Los tres formatos tardan unos segundos.
- Cada rival nuevo necesita antes escudo, colores, uno o dos monumentos y su estadio. Conviene prepararlos en la semana previa.
- El césped y el balón son sintéticos: más sobrios que los de la referencia.
- En un móvil de 390 px, la franja de la versión 16:9 se ve pequeña (cuerpo 40, unos 8 px); la 4:5 y la historia se leen mejor. Más tamaño ya no cabe en la banda.
- Cuando una silueta va en blanco sobre el color del equipo, se engrosa ligeramente para que no se pierdan los trazos finos.
- La verificación de fuentes depende de que quien las anota las haya abierto: el programa comprueba coherencia, no visita las páginas.

## Datos primero (datos_plantilla.py)
- **Jugador del partido por datos**: 3 por gol, 2 por asistencia, 0,5 por 90 minutos, +1 al portero con portería a cero, −0,3 por amarilla, −2 por roja; desempate por minutos. Se muestra con su justificación («1 gol, 90 minutos»). En 4:5 va bajo el círculo, en 16:9 a la derecha, fuera del medallón.
- **El partido en cifras**: posesión y tiros bajo el marcador, orientados local/visitante, solo si la ficha del club los publica.
- **Coincide con la web**: el marcador y los goleadores se comparan con `jornada-N.html`; si no coinciden, la imagen se bloquea.
- **Textos**: junto a la imagen web se escribe `textos_<partido>.json` con texto alternativo y pie de publicación generados con los mismos datos.
- **Goleadores obligatorios**: si el marcador tiene goles y no hay goleadores anotados, la imagen se bloquea.

## Jugador del mes (jugador_del_mes.py)
- Misma puntuación que el jugador del partido, sumada en los partidos de liga del mes y expresada **por 90 minutos**. Solo optan quienes jugaron al menos la mitad de los minutos posibles (180' en un mes de 4 partidos).
- Salidas: 4:5 (Instagram), 16:9 (web, LinkedIn y Facebook) y `textos_jugador_mes_<mes>.json` con texto alternativo, pie y top 3.
- Uso: `python3 jugador_del_mes.py 2026-11`. Se genera el día 1 de cada mes con el mes anterior.

## Nombres de los equipos (13/12/2026, indicación de Ángel)

En las plantillas (imágenes de previa y de resultado) se usa siempre el **nombre oficial** del equipo, el campo `nombre` de `plantilla-resultado/equipos.json`, nunca un apodo ni una forma abreviada. En los textos que acompañan a las publicaciones y en la web se puede usar también la forma con la que se conoce al equipo (el Barça, el Castilla, el Hércules, el efesé, el Pucela...), siempre que quede claro de quién se habla.
