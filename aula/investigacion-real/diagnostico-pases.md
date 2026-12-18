# Diagnóstico del modelo de pases

Se evalúan las reglas exportadas del modelo de árboles calibrados. LaLiga utiliza el último tramo de fechas, posterior al ajuste y la calibración. Las otras cuatro ligas se reservan completas. Todas pertenecen a 2017/18 y al mismo proveedor.

## Grupos

La distancia combina los ejes normalizados de 0 a 100 y no representa metros. El tipo es el registrado después del pase. El apoyo cuenta pases de ajuste en la pareja de zonas de origen y destino, cada una de doce zonas. Se distinguen menos de 100, entre 100 y 999 y al menos 1.000 ejemplos.

Se muestran grupos con 50 pases y cinco partidos como mínimo. La diferencia es observado menos previsto. El intervalo del 95 % remuestrea 2.000 veces partidos completos, ponderando por número de pases. Es un resumen de grupo y no un intervalo para una jugada individual. Los grupos pueden solaparse y las comparaciones son exploratorias.

Como control se ajustan otros árboles usando solo las coordenadas de origen. Se conserva la separación temporal y se calibra en el tramo intermedio. La diferencia de Brier compara el modelo con destino y el modelo sin destino, con igual peso por partido y remuestreo pareado. El modelo con destino dispone de información posterior al inicio del pase.

## Límites

El destino registrado puede diferir del destino pretendido en un pase fallido. El modelo no observa compañeros disponibles ni rivales. Los grupos poco frecuentes pueden presentar errores distintos y la calibración puede cambiar entre ligas. Una evaluación con otra temporada y un protocolo fijado de antemano sigue pendiente.

## Reproducción

Preparar los archivos con `python analizar_perfiles.py --descargar`. Ejecutar `python comparar_modelos_pase.py` y después `python diagnosticar_pases.py`. La salida contiene agregados.

Datos recopilados por Wyscout. Pappalardo y colaboradores, [artículo](https://www.nature.com/articles/s41597-019-0247-7). [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Se han filtrado y transformado los datos.
