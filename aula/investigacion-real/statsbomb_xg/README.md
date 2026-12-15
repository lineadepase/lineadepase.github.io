# Modelo de goles esperados con StatsBomb Open Data

Autor del proyecto: Ángel G. Marqueta Alonso.

El proyecto estima la probabilidad de gol de un remate. Compara una regresión logística basada en distancia y ángulo con modelos que incorporan datos del evento y posiciones visibles del 360. También evalúa un modelo de gradient boosting. El protocolo fija UEFA Euro 2024 como examen y mantiene separados los partidos de ajuste.

## Reproducir el análisis

Se requiere Python 3.14 y conexión a Internet. Desde esta carpeta, en PowerShell, se puede crear un entorno e instalar las dependencias.

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe ejecutar.py
.\.venv\Scripts\python.exe graficos.py
```

La descarga y el procesamiento de los 293 partidos pueden tardar varios minutos. La opción `--trabajadores 1` reduce las peticiones simultáneas. El valor predeterminado es 4 y admite hasta 6. Si una petición falla, la ejecución se detiene para evitar una muestra incompleta. La revisión de los datos está fijada en `datos.py`.

La salida local está en `resultados-locales/`. Contiene métricas agregadas y gráficos de calibración y error. Los eventos y las posiciones se procesan en memoria. No se exportan remates individuales ni archivos originales. La carpeta de resultados está excluida de Git para permitir su revisión antes de publicar.

## Archivos

- `datos.py` consulta el repositorio público sin credenciales.
- `variables.py` calcula la geometría del remate y resume las posiciones visibles.
- `modelo.py` define los modelos, la validación por partido y las métricas.
- `ejecutar.py` carga la muestra, compara modelos y guarda el resumen agregado.
- `graficos.py` crea gráficos a partir del resumen.
- `publicar_resumen.py` prepara la página y sus gráficos agregados para revisión editorial después de ejecutar `graficos.py`.
- `protocolo-xg-360.md` explica la muestra, las decisiones y las limitaciones.

## Resultado de la primera ejecución

La ejecución del 15 de diciembre de 2026 procesó los 293 partidos previstos. El ajuste utilizó 5.738 remates con 360 de 238 partidos. Euro 2024 aportó 1.281 remates con 360 y 106 goles en 51 partidos. La regresión ampliada de eventos obtuvo un Brier de 0,0666 y la de 360 obtuvo 0,0667. La diferencia de 360 menos eventos fue 0,000132, con intervalo del 95 % por partido entre −0,002094 y 0,002249. La evidencia de mejora del 360 es insuficiente en esta prueba. StatsBomb xG obtuvo 0,0634 en los mismos remates.

La página de resultados está en `../../estudio-xg-360.html`. Los modelos se eligieron con validación agrupada dentro del ajuste. Euro 2024 queda expuesta desde esta ejecución y cualquier nueva selección requiere otro examen independiente.

## Lectura y atribución

Un xG de 0,20 representa una probabilidad estimada del 20 % para un remate con esas características. La calibración compara esas probabilidades con la frecuencia de goles observada en grupos de remates. Los coeficientes describen asociaciones del modelo y dependen de la escala y de las categorías de referencia.

Los datos 360 muestran la parte visible del campo. Un rival ausente del fotograma puede estar fuera de cámara. Las distancias se expresan en unidades del campo normalizado de StatsBomb.

Datos: StatsBomb. La publicación debe incluir el logotipo indicado en las [condiciones del repositorio](https://github.com/statsbomb/open-data/blob/master/README.md) y respetar el [acuerdo de uso](https://github.com/statsbomb/open-data/blob/master/LICENSE.pdf). El uso comercial requiere comprobar los permisos aplicables. No se deben publicar archivos de eventos, fotogramas ni tablas por remate.
