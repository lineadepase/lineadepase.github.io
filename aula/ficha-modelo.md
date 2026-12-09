# Ficha del modelo de demostración

**Línea de Pase · versión 10.16.1 · 9 de diciembre de 2026**

## Para qué sirve

Esta ficha permite reproducir e interpretar el resultado que aparece en el laboratorio. Describe un ejemplo educativo; no es una evaluación de futbolistas, equipos ni competiciones.

## Datos

- **Procedencia:** perfiles sintéticos creados por `data.js`. No se importan de una competición ni de un proveedor.
- **Tamaño:** 240 perfiles ficticios, distribuidos en cuatro roles.
- **Entradas:** precisión de pase, pases progresivos, conducciones y pases de creación, todas simuladas.
- **Resultado estimado:** pases completados por 90, también generado artificialmente.
- **Cómo se construyó el resultado:** `pases = max(18, redondear(18 + 0,52 × precisión + 0,66 × progresivos + 0,55 × conducciones + 1,6 × creación + ajuste de rol + ruido))`. El ajuste artificial es +3 para defensas y −4 para delanteros; el ruido es determinista. Por eso se sabe de antemano que los datos contienen una relación que el modelo puede aprender.
- **Derechos:** no se incluyen datos de StatsBomb ni derivados. No se utilizará esa fuente sin autorización escrita.

## Método y examen

El aula ajusta una regresión lineal ordinaria con 180 perfiles. Cada cuarto perfil se reserva para un examen de 60; así hay ejemplos de los cuatro roles en ambos grupos. El modelo no ve el resultado de esos 60 perfiles durante el ajuste.

La referencia sencilla predice siempre la media de pases del grupo de ajuste. La comparación se calcula en los mismos 60 perfiles reservados:

| Medida | Modelo lineal | Referencia sencilla |
|---|---:|---:|
| Error medio absoluto (MAE), pases/90 | 3,80 | 5,62 |
| Raíz del error cuadrático medio (RMSE), pases/90 | 4,68 | 7,17 |

La banda descriptiva se construye con el percentil 80 de los errores absolutos del grupo de ajuste. Contiene el valor reservado en 45 de los 60 casos (75 %). No es un intervalo de confianza ni una garantía para casos futuros.

## Qué se puede concluir

En este conjunto diseñado, la regresión recupera parte de la relación insertada y queda más cerca de los valores inventados que la referencia sencilla. El ejemplo ayuda a explicar entrenamiento, examen y comparación.

## Qué no se puede concluir

No demuestra que el mismo método estime bien los pases de jugadores reales, que una variable cause otra, que el modelo generalice a otra temporada o competición, ni que mejore una decisión de scouting, entrenamiento o partido. La separación tampoco es temporal y los 240 perfiles no representan una muestra real.

## Reproducibilidad

El generador está en `data.js`; las comprobaciones automáticas están en `pruebas/data.test.cjs`. Se pueden ejecutar con `node --test aula/pruebas/*.test.cjs`. El catálogo, los coeficientes y las métricas se generan sin llamadas de red. Para estadísticas importadas por el usuario, el predictor sintético queda deshabilitado.
