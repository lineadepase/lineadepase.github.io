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

## Composición

1. **Fondo cal** `#f4f7f1` con un rayado diagonal muy suave y una franja azul marino arriba. Sin césped.
2. **Cabecera:** píldora naranja `PREVIA` (acento `#ff6a2b`), competición y jornada; fecha grande en azul marino y hora en naranja. Sin hora confirmada, «HORA POR CONFIRMAR» en pequeño debajo. Estadio (y TV si se indica).
3. **Duelo:** escudos oficiales a los lados con sus nombres, «VS» naranja en el centro, el estadio del **local** de fondo muy suave y, abajo, los **skylines de las dos ciudades unidos en uno** sobre una línea azul marino. Cada skyline va en el color de su equipo que contraste con el fondo (principal o secundario; azul marino si ninguno).
4. **Panel de datos:** clasificación (puesto y puntos), **últimos 5** resultados en cuadros de color (V verde, E gris, D rojo, del más antiguo al más reciente) y goles a favor y en contra. Indica tras qué jornada están los datos.
5. **El dato:** recuadro azul marino con filete naranja y una frase corta y comprobada.
6. **Firma** «Línea de Pase» con subrayado naranja y `lineadepase.com`.

## Datos del partido

```json
{"fecha": "2026-12-06", "hora": "18:30", "competicion": "Primera Federación", "fase": "Jornada 15",
 "local": "Real Zaragoza", "visitante": "Águilas FC", "estadio": "Ibercaja Estadio",
 "tv": "opcional", "dato_clave": "frase corta con un dato comprobado"}
```

## Controles

No se escribe la imagen (salvo `--prueba`, que marca «PRUEBA · NO PUBLICAR») si falta algún dato, la hora, el dato clave, un escudo o skyline verificado, o si el equipo no está en la clasificación (en Copa no se exige), o si algún texto se sale del lienzo.

## Uso

```bash
python analisis/real-zaragoza/codigo/plantilla_previa.py analisis/real-zaragoza/textos/previa_<fecha>.json
python analisis/real-zaragoza/codigo/plantilla_previa.py ... --prueba
```
