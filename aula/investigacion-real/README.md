# Estudio exploratorio de pases con datos abiertos

La revisión del alcance científico y las prioridades de mejora están en [`estado-cientifico-y-mejoras.md`](estado-cientifico-y-mejoras.md). La evaluación Wyscout de cinco ligas se ejecutó siguiendo [`protocolo-transferencia-cinco-ligas.md`](protocolo-transferencia-cinco-ligas.md). Los resultados agregados están en [resultados-transferencia-cinco-ligas.json](resultados-transferencia-cinco-ligas.json) y en la [página de lectura](../cinco-ligas.html). Para reproducirlos se verifican los ZIP y los DOI y se ejecuta `python validar_cinco_ligas.py --datos datos`.

El inventario oficial de StatsBomb Open Data, incluido el recuento real de partidos con 360 y la muestra del estudio xG, está en [`inventario-statsbomb-open-data.md`](inventario-statsbomb-open-data.md).

Los datos originales permanecen en carpetas locales excluidas de Git. No se deben convertir los eventos de StatsBomb a CSV/JSON descargable ni alojar archivos brutos en el sitio; la publicación prevista, si se incorpora esa fuente, se limita a análisis agregados con atribución y logotipo según el acuerdo público. El flujo de publicación incluye una comprobación preventiva de ficheros StatsBomb.

La línea StatsBomb separada está en [`statsbomb_xg/`](statsbomb_xg/). Su protocolo fija Euro 2024 como examen por competición y compara modelos de eventos con y sin variables 360 sobre remates emparejados. La carga se hace con `statsbombpy` sin credenciales; los archivos se consultan en memoria y el script de cobertura imprime solo recuentos agregados. La ejecución completa procesó 293 partidos y produjo una evaluación agregada. La página de resultados está en [Estudio xG y 360](../estudio-xg-360.html).

Desde la raíz, el entorno y la auditoría de cobertura se ejecutan así:

```powershell
python -m venv aula/investigacion-real/.venv
aula/investigacion-real/.venv\Scripts\python -m pip install -r aula/investigacion-real/statsbomb_xg/requirements.txt
aula/investigacion-real/.venv\Scripts\python aula/investigacion-real/statsbomb_xg/ejecutar.py
```

La carga necesita conexión. No genera un CSV, JSON de eventos ni tabla de remates descargable. La salida contiene solamente recuentos y cobertura para evaluar si la muestra permite continuar.

Este estudio comprueba si la ubicación **inicial** de un pase mejora una predicción probabilística de su éxito, frente a una regla que asigna a todos los pases la tasa de acierto del grupo de entrenamiento.

## Fuente y permiso

Se utilizan los archivos `Events`, `Matches` y el diccionario de etiquetas de Pappalardo y Massucco, publicados en Figshare. El artículo identifica a Wyscout como proveedor de los registros de eventos. El script consulta DataCite para cada DOI y solo descarga si los tres registros declaran **CC BY 4.0**. También comprueba los bytes y las huellas SHA-256 fijadas en el código. Los archivos brutos permanecen en la carpeta local `datos/` y no se incluyen en el repositorio ni en la web.

La atribución obligatoria está en el informe generado. La licencia de estos archivos no cubre escudos, marcas, retransmisiones ni otros materiales de terceros.

## Pregunta y protocolo

- **Competición y periodo:** Primera División española, temporada 2017/18; 380 partidos jugados.
- **Objetivo:** etiqueta Wyscout `1801` (pase preciso) o `1802` (pase impreciso), contrastada con el diccionario de etiquetas del propio conjunto.
- **Entradas:** coordenadas de inicio del pase, en el sistema porcentual 0–100 del equipo atacante, y transformaciones cuadráticas de esas dos coordenadas. Se excluye el destino del pase porque se registra después del inicio y podría filtrar el resultado.
- **Modelo:** regresión logística con variables espaciales polinómicas y estandarización aprendida solo con entrenamiento.
- **Referencia:** tasa de acierto de los pases de entrenamiento, constante para cada caso del examen.
- **Separación:** cronológica por día. Los partidos del mismo día permanecen juntos; los más recientes quedan reservados para examen. El corte actual es el 2 de abril de 2018.
- **Medidas:** Brier y log loss para probabilidades; AUC para ordenación. Se calcula un intervalo bootstrap pareado por partido para la diferencia media de Brier, con 5.000 remuestras y semilla fija.

Es un análisis **exploratorio**, no preregistrado. Aunque los partidos del examen no entraron en el ajuste del modelo, sus resultados se revisaron durante el desarrollo de esta investigación. Por tanto, este corte no es una validación confirmatoria que los analistas nunca hayan visto; decisiones tomadas durante la exploración pueden influir en la lectura. Una temporada tampoco permite estimar rendimiento en otras ligas o años.

## Reproducir

Desde la raíz del repositorio:

```powershell
python -m venv aula/investigacion-real/.venv
aula/investigacion-real/.venv\Scripts\python -m pip install -r aula/investigacion-real/requirements.txt
aula/investigacion-real/.venv\Scripts\python aula/investigacion-real/analizar_pases.py
```

La primera ejecución necesita conexión para comprobar las licencias y descargar unos 78 MB de archivos comprimidos. El script conserva los archivos en `aula/investigacion-real/datos/`, carpeta excluida de Git. La salida agregada se escribe en `resultados-laliga-2017-2018.json`.

Para repetir sin conexión, una vez descargados y verificados los archivos:

```powershell
aula/investigacion-real/.venv\Scripts\python aula/investigacion-real/analizar_pases.py --sin-descarga
```

## Prueba entre competiciones

La validación complementaria ajusta el mismo modelo con LaLiga 2017/18 y lo aplica, sin reajuste, a la Premier League de esa temporada. Antes de calcular los resultados ingleses se fijó el protocolo en `protocolo-validacion-externa.md`; el programa verifica su SHA-256 y también el tamaño y las huellas de los archivos. El flujo comprueba de nuevo los derechos registrados por DataCite.

Desde la raíz del repositorio, con las dependencias anteriores instaladas, se puede repetir así:

```powershell
python aula/investigacion-real/validar_competicion.py --data-dir aula/investigacion-real/datos
```

La ejecución requiere conexión para consultar los tres registros de licencia. Los archivos brutos se guardan en la carpeta local excluida de Git. La salida agregada se escribe en `resultados-validacion-externa.json`; `--salida` permite elegir otra ruta. La página pública y el PDF resumen las métricas y mantienen a la vista las limitaciones.

Esta prueba solo cambia de competición. Mantiene temporada, proveedor, definiciones y fuente histórica; no equivale a una validación independiente, temporal ni a una recomendación de scouting.

## Piloto con eventos oficiales DFL

El piloto nuevo mantiene el modelo y las referencias del análisis anterior y lo aplica, sin reajuste, a siete partidos de Bundesliga y 2. Bundesliga de 2022/23. La fuente de Bassek et al. (2025) está publicada con autorización de la DFL y licencia CC BY 4.0 declarada en el artículo y confirmada por la API de Figshare. El script vuelve a consultar DOI y licencia al descargar.

El protocolo de versión 1.1 está en `protocolo-validacion-dfl.md`; su SHA-256 esperado está fijado en el script. Se corrigió la especificación de los campos XML después de revisar la estructura de los ficheros, pero antes de puntuar predicciones. Por ello, este piloto se presenta con transparencia como exploratorio, no como preregistro ciego. Los siete partidos se fijan en el código. Se descargan únicamente eventos y metadatos de partido; los archivos de tracking y cualquier vídeo no se descargan ni se utilizan.

Reproducir desde la raíz, con las dependencias de `requirements.txt` instaladas:

```powershell
python aula/investigacion-real/validar_dfl.py --data-dir aula/investigacion-real/datos --dfl-dir aula/investigacion-real/datos-dfl
```

La primera ejecución necesita conexión a Figshare y genera el directorio `datos-dfl/`, excluido de Git. La salida contiene solo métricas agregadas y las huellas SHA-256 de los catorce XML seleccionados. El informe está en `validacion-dfl.html` y `validacion-dfl.pdf`. La tarjeta social `share-card-dfl.png` se genera de forma reproducible con `python aula/pruebas/generar-share-card-dfl.py`; `--verificar` comprueba la copia versionada.

La mejora observada del Brier es pequeña (cerca del 1 % relativo) y se basa en siete partidos. Como diagnóstico adicional posterior a la evaluación, el script compara la probabilidad media estimada con la tasa observada y resume cinco intervalos fijos: 83,0 % previsto frente a 80,3 % completado. Esta lectura no estaba fijada en el protocolo. Cambian al mismo tiempo temporada, competición y proveedor; las etiquetas de resultado de pase pueden no ser idénticas. Los 5.241 pases pertenecen a solo siete encuentros, por lo que las filas no equivalen a 5.241 partidos independientes. No es una prueba de una temporada completa, no demuestra utilidad de scouting ni permite generalizar. No utiliza datos de StatsBomb.

## Qué no responde

El modelo no incorpora presión, intención, compañeros, rivales, marcador ni contexto táctico. No estima el mérito de un jugador, no demuestra causalidad y no es una herramienta de selección o fichaje. Antes de presentarlo como investigación cerrada hacen falta revisión metodológica y futbolística independiente y, para una afirmación general, examen en temporadas posteriores.
