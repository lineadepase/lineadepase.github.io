# Actualización pospartido de Copa

La web no debe mostrar un resultado hasta que el partido figure como finalizado en dos fuentes oficiales independientes. Para Real Zaragoza–Burgos (3 de diciembre de 2026), prepara una ficha JSON revisada con estos campos:

```json
{
  "estado": "finalizado",
  "competicion": "Copa del Rey",
  "fecha": "2026-12-03",
  "local": "Real Zaragoza",
  "visitante": "Burgos CF",
  "goles_local": 0,
  "goles_visitante": 0,
  "fuentes": [
    "https://www.realzaragoza.com/partidos/temporada-2026-2027-copa-del-rey-4-real-zaragoza-vs-burgos-cf-5246",
    "https://www.burgoscf.es/partidos/temporada-2026-2027-copa-del-rey-4-real-zaragoza-vs-burgos-cf-5246"
  ]
}
```

Los ceros son marcadores de esquema y **no** representan el resultado del encuentro. Sustitúyelos únicamente después de contrastar el final del partido en ambas fuentes. Ejecuta `python herramientas/registrar_resultado_copa.py ruta/a/la-ficha.json`. El importador rechaza partidos programados, fechas futuras, marcadores no enteros, competiciones distintas, dominios no oficiales y fuentes duplicadas del mismo dominio. Guarda los datos en `datos/copa/2026-27.json`, separados de los resultados de liga.

Tras registrar un resultado, revisa los cambios, actualiza el texto y las piezas gráficas de Copa por separado, reconstruye la candidata y repite las comprobaciones visuales antes de publicar. El importador no navega por internet, no inventa estadísticas individuales y no publica ni fusiona ramas.
