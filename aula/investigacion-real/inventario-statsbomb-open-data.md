# Inventario del repositorio StatsBomb Open Data

**Consulta del índice oficial:** 13 de diciembre de 2026
**Fuente:** `data/competitions.json`, árbol y ficheros `data/matches/` y `data/three-sixty/` del repositorio `hudl/open-data`.
**Estado del proyecto:** el inventario se hizo sin añadir ni alojar archivos StatsBomb en este sitio.

## Cobertura del índice

El archivo oficial contiene 80 pares de competición y temporada. «Incluido en el índice» no significa que exista una temporada completa de eventos: el número real de partidos debe leerse del JSON de partidos y comprobarse, y el 360 debe contarse por ID de partido.

| Competición | Temporadas que figuran en el índice |
|---|---|
| 1. Bundesliga (masculina) | 2015/16; 2023/24 |
| Africa Cup of Nations | 2023 |
| Champions League | 1970/71, 1971/72, 1972/73, 1999/2000, 2003/04, 2004/05, 2006/07, 2008/09, 2009/10, 2010/11, 2011/12, 2012/13, 2013/14, 2014/15, 2015/16, 2016/17, 2017/18, 2018/19 |
| Copa América | 2024 |
| Copa del Rey | 1977/78, 1982/83, 1983/84 |
| FA Women's Super League | 2018/19, 2019/20, 2020/21, 2023/24 |
| FIFA U20 World Cup | 1979 |
| FIFA World Cup (masculina) | 1958, 1962, 1970, 1974, 1986, 1990, 2018, 2022 |
| Frauen Bundesliga | 2023/24 |
| Indian Super League | 2021/22 |
| La Liga | 1973/74, 2004/05, 2005/06, 2006/07, 2007/08, 2008/09, 2009/10, 2010/11, 2011/12, 2012/13, 2013/14, 2014/15, 2015/16, 2016/17, 2017/18, 2018/19, 2019/20, 2020/21 |
| Liga F | 2023/24 |
| Liga Profesional (Argentina) | 1981, 1997/98 |
| Ligue 1 | 2015/16, 2021/22, 2022/23 |
| Major League Soccer | 2023 |
| North American League | 1977 |
| NWSL | 2018, 2023 |
| Premier League | 2003/04, 2015/16 |
| Serie A (masculina) | 1986/87, 2015/16 |
| Serie A Women | 2023/24 |
| UEFA Euro (masculina) | 2020, 2024 |
| UEFA Europa League | 1988/89 |
| UEFA Women's Euro | 2022, 2025 |
| Women's World Cup | 2019, 2023 |

**Precisión:** los rangos de la tabla son solo una forma compacta de listar temporadas; el índice no contiene todas las temporadas dentro de cada rango. La máquina de análisis debe leer `competitions.json` y no inferir temporadas ausentes a partir de esos rangos.

## Partidos con archivo StatsBomb 360

El campo `match_available_360` permite localizar pares que anuncian disponibilidad, pero no cuenta partidos. Para no sobreestimar la muestra, se cruzaron los ID de los JSON de partidos oficiales con los nombres de archivo del directorio oficial `data/three-sixty/`.

| Competición | Temporada | Partidos con eventos en el JSON de partidos | Partidos con archivo 360 |
|---|---:|---:|---:|
| 1. Bundesliga | 2023/24 | 34 | 34 |
| Africa Cup of Nations | 2023 | 52 | 1 |
| FIFA World Cup | 2022 | 64 | 64 |
| La Liga | 2020/21 | 35 | 35 |
| Ligue 1 | 2021/22 | 26 | 26 |
| Ligue 1 | 2022/23 | 32 | 32 |
| Major League Soccer | 2023 | 6 | 6 |
| UEFA Euro | 2020 | 51 | 51 |
| UEFA Euro | 2024 | 51 | 51 |
| UEFA Women's Euro | 2022 | 31 | 31 |
| UEFA Women's Euro | 2025 | 31 | 31 |
| Women's World Cup | 2023 | 64 | 64 |
| **Total** |  | **477** | **426** |

El total de partidos en esta tabla es 477 para las doce selecciones; 426 tienen archivo 360. Los 51 restantes son partidos de la Copa Africana de Naciones 2023. En las otras once selecciones de esta tabla, todos los partidos presentes en su JSON de partidos tienen un archivo 360. Las cifras describen los archivos disponibles, no necesariamente todas las jornadas jugadas de cada competición.

## Diseño recomendado para el xG

Conviene mantener dos preguntas relacionadas pero distintas:

1. **Modelo de referencia de xG con eventos:** regresión logística con distancia y ángulo como base; después se pueden añadir variables anteriores al remate, como parte del cuerpo, tipo de remate, situación a balón parado y tipo de asistencia, siempre que se documente su definición y disponibilidad.
2. **¿Qué añade el 360?:** comparar un modelo de eventos con otro que añade información espacial del 360, usando exactamente los mismos remates con cobertura 360. Para que la comparación sea justa, los dos modelos se entrenan y evalúan sobre los mismos partidos y remates.

La muestra 360 disponible es prometedora para una comparación exploratoria, pero no equivale a una gran temporada completa: suma 426 partidos distribuidos de forma desigual; 35 son de La Liga 2020/21, 34 de Bundesliga 2023/24, 58 de Ligue 1 en dos campañas y 102 de las dos Eurocopas masculinas. La Copa Africana solo aporta un partido 360 y los seis partidos de MLS son muy pocos para una conclusión propia. Los conteos de remates deberán obtenerse de los eventos antes de elegir el modelo final.

### Partición sugerida

- **Análisis principal:** evaluación por partido con todos los 360 disponibles, agrupando los eventos del mismo partido en una sola partición. Comparar ambos modelos solo en remates que pertenezcan a partidos con 360.
- **Examen de competición:** reservar UEFA Euro 2024 (51 partidos) como examen final por competición; entrenar y ajustar únicamente con competiciones/temporadas anteriores. El Euro 2020 puede contribuir al ajuste, pero no al examen de 2024.
- **Sensibilidad:** repetir el examen en FIFA World Cup 2022 (64 partidos), como otra competición internacional reservada. Mantenerlo como análisis secundario y no seleccionar el resultado más favorable.
- **Datos sin 360:** usar los demás partidos para desarrollar y evaluar el xG de eventos si se define otro examen por partido. No rellenar posiciones 360 que no existen ni comparar poblaciones diferentes como si fueran idénticas.

Antes de ejecutar se debe comprobar el recuento de remates, las clases de evento (tiros y goles), la presencia de `shot_statsbomb_xg`, la cobertura real del 360 por partido y la estructura de `freeze_frame`. El xG de StatsBomb solo será una referencia comparativa externa, nunca una variable de entrada del modelo propio.

## Publicación y archivos

El repositorio oficial distribuye eventos en JSON; convertirlos a CSV no elimina su carácter de dato fuente. En Línea de Pase no se publicarán los JSON/CSV de eventos, paquetes con datos, ni tablas a nivel de remate que permitan reconstruir registros. Solo se expondrán resultados agregados, gráficos y material metodológico revisado, con «Datos: StatsBomb» y el logotipo indicado por el acuerdo público. Los archivos de trabajo deben permanecer fuera de Git y del directorio público del sitio.

El control automático de archivos brutos está en [`../pruebas/auditar-datos-statsbomb-publicos.py`](../pruebas/auditar-datos-statsbomb-publicos.py). Es una barrera preventiva para archivos identificables; no reemplaza la revisión del contenido de cada versión de publicación.

## Fuentes oficiales

- [Índice de competiciones y temporadas](https://raw.githubusercontent.com/statsbomb/open-data/master/data/competitions.json)
- [Repositorio oficial y acuerdo de uso](https://github.com/hudl/open-data)
- [README oficial: cita y logotipo para publicar análisis](https://github.com/hudl/open-data/blob/master/README.md)
- [Acuerdo público de uso (PDF)](https://github.com/hudl/open-data/blob/master/LICENSE.pdf)

El inventario puede cambiar si StatsBomb actualiza el repositorio. Antes de descargar o publicar se debe volver a leer el índice y los términos vigentes.
