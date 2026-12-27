# ¿Es el 2-0 el resultado más peligroso?

Qué pasa después de ponerse 1-0, 2-0, 2-1 o 3-0 en LaLiga, Premier League, Serie A, Bundesliga y Ligue 1, temporada 2017/18. Se publica en [Línea de pase](https://lineadepase.com/proyectos/dos-cero/).

## Organización

```
ventajas/
├── codigo/ventajas.py    cálculo y comprobación con los marcadores
├── codigo/pagina.py      página en proyectos/dos-cero/ con las cifras de datos/salida/
├── datos/salida/         resultados agregados y lista de remontadas
├── recursos/foto.json    autoría y licencia de la fotografía
└── pruebas/              pruebas con partidos inventados
```

## Datos

Eventos recogidos por Wyscout y publicados por Pappalardo y Massucco en [Figshare](https://doi.org/10.6084/m9.figshare.c.4415000.v5) con licencia CC BY 4.0. Son los mismos archivos que usa [el análisis de los córners](../corners/README.md), que se encarga de descargarlos y comprobarlos. No se suben eventos individuales.

## Método

1. Se toma la primera vez que un equipo alcanza cada ventaja, en casa o fuera. El primer número es el del equipo que va por delante.
2. El resultado final se lee desde ese equipo: gana, empata o pierde.
3. El tiempo añadido cuenta como minuto 45 o 90.
4. El marcador al descanso se cuenta con los goles de los eventos, porque el dato oficial no coincide en tres partidos.
5. Los intervalos del 95 % salen de remuestrear partidos 4.000 veces.
6. Un partido queda fuera porque su único gol no está en los eventos (Chelsea–Manchester City, 30 de septiembre de 2017).

## Ejecución

Desde la raíz del repositorio:

```
pip install -r analisis/ventajas/requirements.txt
python analisis/ventajas/codigo/ventajas.py --descargar
python analisis/ventajas/codigo/pagina.py
python -m pytest analisis/ventajas/pruebas
```

`pagina.py` necesita además Pillow (`herramientas/requirements-web.txt`).

## Límites

- Una sola temporada, de 2017/18.
- Suele ponerse 2-0 el mejor equipo, así que la diferencia no se debe solo al marcador.
- No se tienen en cuenta las expulsiones, la calidad de los equipos ni el campo.
