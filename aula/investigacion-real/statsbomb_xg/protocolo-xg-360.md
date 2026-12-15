# Protocolo previo: xG de eventos y aportación del 360

**Versión:** 1.0
**Fecha:** 13 de diciembre de 2026
**Estado:** protocolo fijado antes de extraer las etiquetas de las particiones

## Pregunta

¿Mejora la ubicación de los defensores visibles y del portero la estimación de gol de un remate, respecto a modelos que solo utilizan la información del evento?

## Muestra fijada

La muestra de comparación principal se limita a partidos que tienen un archivo 360 disponible. El repositorio oficial confirma estos recuentos de partido:

| Uso | Competición | Temporada | Partidos con 360 |
|---|---|---:|---:|
| Ajuste | 1. Bundesliga | 2023/24 | 34 |
| Ajuste | La Liga | 2020/21 | 35 |
| Ajuste | Ligue 1 | 2021/22 | 26 |
| Ajuste | Ligue 1 | 2022/23 | 32 |
| Ajuste | FIFA World Cup | 2022 | 64 |
| Ajuste | UEFA Euro | 2020 | 51 |
| Examen final | UEFA Euro | 2024 | 51 |
| **Total** |  | **293** |

Los partidos completos de examen Euro 2024 no se usarán para ajustar, elegir variables, calibrar ni seleccionar hiperparámetros. La mezcla de ligas y torneos se hará visible en el informe. Es una prueba de transferencia a una competición distinta; no equivale a una temporada futura de clubes ni representa a todos los torneos.

Se contará el número de remates elegibles después de cargar los eventos. No se afirmará que un número de partidos garantiza potencia suficiente: si hay pocos goles, mala cobertura o intervalos demasiado amplios, se publicará como piloto exploratorio y no como prueba concluyente.

## Resultado y cohortes

- **Objetivo:** `1` si el resultado oficial del evento StatsBomb es `Goal`; `0` para los demás desenlaces de un remate válido.
- **Cohorte principal:** remates con evento válido y un frame 360 unido por el UUID/event ID. Los modelos con y sin variables 360 se evalúan exactamente sobre estas mismas filas.
- **Penaltis:** se identifican con el tipo de remate y se separan en el informe. La comparación principal se repetirá como sensibilidad sin penaltis para que su alta probabilidad no oculte el ajuste en juego abierto.
- **Referencia externa:** `shot_statsbomb_xg` solo se compara como referencia de StatsBomb; nunca entra como variable del xG propio.
- **Sin 360:** los partidos/eventos sin frame no se rellenan ni se mezclan en la comparación emparejada. Podrán usarse después en un estudio de xG de eventos distinto.

## Variables

### Modelo base de eventos

Regresión logística con distancia y ángulo hasta la portería, calculados desde la ubicación del remate en el campo normalizado StatsBomb de 120 × 80. Las distancias se describirán como unidades de coordenadas, no como metros medidos.

### Modelo de eventos ampliado

Regresión logística con distancia, ángulo, tipo de remate, parte del cuerpo, técnica, patrón de juego, presión registrada, primer toque, mano a mano y portería vacía, si cada campo está disponible antes del desenlace y supera los controles de calidad. La falta de un campo se contabilizará; no se imputará una categoría inventada.

### Modelo con 360

El mismo conjunto de variables de eventos más: número de rivales visibles, rivales dentro del triángulo entre el balón y los postes, distancia al rival visible más cercano y posición/distancia del portero visible. Se registrará si falta el actor, el portero o el frame y cuántos jugadores son visibles. Esos indicadores de cobertura no se confundirán con “presión” completa: el 360 solo ve la porción del campo incluida en la imagen.

Las variables 360 se derivan geométricamente de las posiciones anónimas. No se usan nombres, IDs de jugadores, el resultado del remate ni coordenadas posteriores al disparo como entradas.

## Partición y comparación

- Agrupar siempre por partido: nunca repartir remates del mismo partido entre entrenamiento y examen.
- Entrenar en las seis filas del conjunto de ajuste y examinar una sola vez en UEFA Euro 2024.
- Usar validación agrupada por partido solo dentro del conjunto de ajuste para detectar errores de código y estimar variación; no cambiar el conjunto de prueba tras ver el resultado.
- Comparar regresión logística base, logística ampliada y logística con 360. Si se incorpora gradient boosting, tendrá protocolo y ajuste agrupado dentro del entrenamiento; no se elegirá por el examen Euro 2024.
- Comparar además `shot_statsbomb_xg` en la misma cohorte siempre que esté presente.

## Evaluación

Métricas: Brier y log loss como principales para probabilidades; AUC y curva de calibración como complementarias. Se informan también número de partidos, remates, goles, porcentaje de remates con frame y disponibilidad de las variables 360. La incertidumbre se remuestrea por partido, no por remate aislado.

Se publicarán resultados completos, también si las variables 360 no mejoran los modelos de eventos. Un cambio pequeño en una métrica no se presentará como utilidad para un club.

## Archivo y publicación

La carga se realiza con `statsbombpy` sin credenciales. Eventos y frames viven en memoria durante el cálculo; los JSON originales, CSV por remate y tablas individuales no se guardan en la web ni en el repositorio. La web ofrecerá solo métricas y gráficos agregados, con «Datos: StatsBomb» y el logotipo indicado por sus condiciones. Los informes detallados mantendrán el tamaño de muestra suficiente para que no se reconstruyan registros individuales.

Si una descarga falla, un ID no coincide, el frame no se puede asociar al evento, las coordenadas quedan fuera de rango o no hay variación del objetivo, el registro se documenta y se excluye según las reglas; no se cambia la competición de examen a posteriori.
