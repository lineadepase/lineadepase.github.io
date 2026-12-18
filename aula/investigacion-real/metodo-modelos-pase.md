# Comparación de modelos de acierto

Se usan pases con coordenadas de origen y destino y resultado inequívoco de Wyscout. Las coordenadas se normalizan de 0 a 100. El destino de un pase hipotético se propone manualmente. El tipo registrado del pase se analiza después del evento y no entra en el predictor.

## Diseño

LaLiga 2017/18 se divide por fechas distintas en aproximadamente 60 % para ajuste, 20 % para calibración y 20 % para examen. Los cortes efectivos aparecen en el archivo agregado. La calibración ajusta una regresión logística sobre la puntuación del modelo usando solo el tramo intermedio. Se comparan regresión logística y árboles de impulso por histogramas, con y sin calibración.

Serie A, Premier League, Ligue 1 y Bundesliga 2017/18 se evalúan sin ajustar con sus resultados. Comparten proveedor y temporada. El diseño ya ha sido examinado retrospectivamente y requiere una temporada independiente para una confirmación prospectiva.

## Interpretación

Brier y pérdida logarítmica menores indican menos error. AUC mide ordenación. El error de calibración agrupa las previsiones en diez bandas. La diferencia de Brier entre árboles calibrados y logística se calcula por partido y se remuestrean partidos completos 2.000 veces. Un intervalo negativo favorece a los árboles bajo este procedimiento.

Los árboles exportados reproducen las predicciones del estimador en una muestra de comprobación. La exportación utiliza la representación interna de scikit-learn y debe revisarse al actualizar la dependencia. Los modelos desconocen defensores, compañeros disponibles y coste de perder el balón. Las estimaciones no identifican la mejor decisión real.

## Reproducción

Preparar los archivos mediante `python analizar_perfiles.py --descargar` y ejecutar `python comparar_modelos_pase.py` en el entorno de requirements.txt. Se comprueban las huellas y licencias. La salida contiene reglas de árboles, coeficientes y resultados agregados.

Datos recopilados por Wyscout. Pappalardo y colaboradores, [artículo](https://www.nature.com/articles/s41597-019-0247-7). [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
