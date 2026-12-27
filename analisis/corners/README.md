# Córners y goles en las cinco grandes ligas

¿Cuántos córners hacen falta para marcar un gol? El análisis sigue lo que ocurre después de cada saque de esquina de LaLiga, Premier League, Serie A, Bundesliga y Ligue 1 en la temporada 2017/18. Se publica en [Línea de pase](https://lineadepase.com/proyectos/corners/).

## Organización

```
corners/
├── codigo/analisis.py    descarga, cálculo y comprobación con los marcadores
├── codigo/web.py         página en proyectos/corners/ con las cifras de datos/salida/
├── datos/entrada/        archivos originales, fuera de Git
├── datos/salida/         resultados agregados
├── recursos/foto.json    autoría y licencia de la fotografía
└── pruebas/              pruebas con partidos inventados
```

## Datos

Eventos recogidos por Wyscout y publicados por Pappalardo y Massucco en [Figshare](https://doi.org/10.6084/m9.figshare.c.4415000.v5) con licencia CC BY 4.0. El programa comprueba la huella SHA-256 de cada archivo. En el repositorio no hay eventos individuales.

## Método

1. Un gol es de córner si lo marca el equipo que saca, propia puerta del rival incluida, en los 20 segundos posteriores y en la misma parte.
2. Cada gol se asigna solo al último córner anterior.
3. Un córner va al área si termina dentro de ella y es en corto si acaba fuera, a 25 metros o menos de la esquina. Las distancias suponen un campo de 105 × 68 metros.
4. Los destinos sin coordenada, o situados en una esquina exacta del campo, se dejan en «sin destino claro».
5. Los intervalos del 95 % salen de remuestrear partidos completos 2.000 veces.
6. Los goles de los eventos tienen que cuadrar con los marcadores (margen de dos). Coinciden 4.946 de 4.947.

## Ejecución

Desde la raíz del repositorio:

```
pip install -r analisis/corners/requirements.txt
python analisis/corners/codigo/analisis.py --descargar
python analisis/corners/codigo/web.py
python -m pytest analisis/corners/pruebas
```

`web.py` necesita además Pillow (`herramientas/requirements-web.txt`). La descarga ocupa unos 78 MB y el cálculo tarda alrededor de medio minuto.

## Límites

- Una sola temporada, de 2017/18.
- La diferencia entre sacar al área y en corto no demuestra que una opción cause más goles: los equipos no eligen al azar.
- Los minutos con cada marcador son aproximados, porque se toma el último evento registrado como final de cada parte.
- Hay pocos goles de córner por equipo para ordenar a los clubes con seguridad.
