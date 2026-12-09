# ¿Cuántos puntos cuesta subir desde Primera Federación?

Cinco temporadas (2021/22 a 2025/26), 10 grupos de 20 equipos y 38 partidos: ¿cuántos puntos hicieron falta para ascender, cuántos líderes a mitad de curso acabaron campeones y qué ritmo le pide eso al Real Zaragoza de 2026/27? Se publica en [Línea de pase](https://lineadepase.com/proyectos/puntos-ascenso/).

## Estructura

```
puntos-ascenso/
├── codigo/
│   ├── datos.py       descarga con pausas, lectura de las tablas de Wikipedia y comprobaciones
│   ├── analisis.py    umbrales, remuestreo, líderes a mitad de curso y ritmo del Zaragoza
│   ├── graficos.py    web y LinkedIn 1600×900, Facebook 1200×630, Instagram 1080×1350 (6)
│   ├── web.py         página del estudio y textos de las redes
│   └── ejecutar.py    ejecuta todo en orden
├── datos/salida/      clasificaciones, posiciones por jornada y resultados
├── documentacion/     manifiesto de descargas (revisión y SHA-256) y registro de calidad
├── graficos/          PNG y SVG
├── publicaciones/     textos de cada red, carrusel y textos alternativos
├── pruebas/           pruebas con casos de solución conocida
└── requirements.txt
```

## Método

1. Se leen las dos tablas de cada temporada: victorias, empates, derrotas, goles y ajustes. Puntos = 3 por victoria + 1 por empate + ajuste.
2. Rango, mediana y media de los puntos del 1.º y del 5.º; intervalos del 90 % por remuestreo (10.000, semilla fija).
3. Ascendidos: los marcados en la fuente (4 por temporada).
4. Líderes: posición de cada equipo tras las jornadas 14, 19 y 28, solo en grupos con la clasificación completa.
5. Zaragoza: clasificación y simulación del grupo 2 ya publicadas en `analisis/grupo2-simulacion` y `analisis/real-zaragoza`.

## Cómo ejecutarlo

```
pip install -r analisis/puntos-ascenso/requirements.txt
python analisis/puntos-ascenso/codigo/ejecutar.py --cache <carpeta local>   # descarga (lenta: Wikipedia limita)
python analisis/puntos-ascenso/codigo/ejecutar.py --solo-analizar           # sin descargar
python -m pytest analisis/puntos-ascenso/pruebas
```

## Límites

Muestra corta (10 grupos). Datos de Wikipedia sin contrastar con la RFEF; las incidencias están en `documentacion/calidad_datos.json`.

## Fuentes

[Wikipedia en español](https://es.wikipedia.org/wiki/Primera_Federaci%C3%B3n), CC BY-SA 4.0; los CSV derivados se comparten con la misma licencia.

Análisis personal. Sin relación con ningún club ni competición.
