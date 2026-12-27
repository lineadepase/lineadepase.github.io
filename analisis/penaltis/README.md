# ¿Conviene tirar los penaltis arriba?

Adónde fueron los penaltis de LaLiga, Premier League, Serie A, Bundesliga y Ligue 1 en la temporada 2017/18, y cuántos acabaron en gol. Se publica en [Línea de pase](https://lineadepase.com/proyectos/penaltis/).

## Organización

```
penaltis/
├── codigo/penaltis.py    clasificación de los lanzamientos y cálculo
├── codigo/pagina.py      página en proyectos/penaltis/ con las cifras de datos/salida/
├── datos/salida/         resultados agregados por altura, zona y liga
├── recursos/foto.json    autoría y licencia de la foto
└── pruebas/              pruebas con penaltis inventados
```

## Datos

Eventos recogidos por Wyscout y publicados por Pappalardo y Massucco en [Figshare](https://doi.org/10.6084/m9.figshare.c.4415000.v5) con licencia CC BY 4.0. Son los mismos archivos que usa [el análisis de los córners](../corners/README.md), que se encarga de descargarlos y comprobarlos. No se suben eventos individuales.

## Método

1. Se toman todos los eventos de tipo penalti. Cada uno lleva una sola etiqueta de zona, y el cálculo se detiene si falta o hay más de una.
2. La zona da la altura (arriba, media, abajo), el lado (centro o un lado) y si el balón va a puerta, al palo o fuera.
3. Solo cuenta el lanzamiento directo: un gol en el rechace no convierte el penalti en gol.
4. Los intervalos del 95 % salen de remuestrear penaltis 4.000 veces.

## Comprobación

| Liga | Este análisis | Otra fuente |
| --- | --- | --- |
| Premier League | 80 penaltis, 56 goles | 80 y 56, [registro oficial](https://www.premierleague.com/en/news/846226) |
| LaLiga | 113 penaltis, 81 goles | 113 y 82, [Cuadernos de Fútbol](https://www.cuadernosdefutbol.com/2018/06/los-penaltis-de-la-temporada-2017-18-en-primera-division/) |

La diferencia de un gol en LaLiga está sin aclarar.

## Ejecución

Desde la raíz del repositorio:

```
pip install -r analisis/penaltis/requirements.txt
python analisis/penaltis/codigo/penaltis.py --descargar
python analisis/penaltis/codigo/pagina.py
python -m pytest analisis/penaltis/pruebas
```

`pagina.py` necesita además Pillow (`herramientas/requirements-web.txt`).

## Límites

- Una sola temporada, de 2017/18, y solo 66 penaltis altos.
- Se sabe adónde fue el balón, no adónde quería tirarlo el jugador.
- Los datos no recogen hacia qué lado se lanzó el portero.
