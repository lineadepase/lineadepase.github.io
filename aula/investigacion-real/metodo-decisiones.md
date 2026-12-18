# Laboratorio de decisiones de pase

## Pregunta

¿Cómo cambian el acierto estimado y el valor espacial cuando se propone otro destino para el balón? La herramienta permite modificar coordenadas de 0 a 100 y comparar tres alternativas hipotéticas. No registra las elecciones del visitante.

## Datos y ajuste

Datos recopilados por Wyscout, publicados por Pappalardo y colaboradores en https://doi.org/10.1038/s41597-019-0247-7 bajo CC BY 4.0. Se filtran pases con etiqueta de resultado y dos coordenadas válidas. Las coordenadas normalizadas representan el sentido de ataque hacia la derecha.

Una regresión logística estima el acierto a partir de las coordenadas de origen, los desplazamientos longitudinal y lateral, la distancia y términos cuadráticos. Se estandarizan las variables durante el ajuste. Los coeficientes publicados se transforman a la escala original para reproducir la predicción en el navegador.

El corte se determina con el 70 % de las fechas distintas de LaLiga 2017/18. Las fechas posteriores quedan reservadas para evaluación. Serie A 2017/18 se usa como prueba externa. Los partidos completos permanecen en una sola partición. No se ajusta el modelo con los resultados de examen. El diseño ya se ha explorado y necesita una evaluación prospectiva independiente.

## Valor y apoyo

El cambio esperado es probabilidad de acierto por valor espacial del destino menos valor del origen. Se supone valor futuro cero si falla el pase. Los valores espaciales proceden del modelo descrito en metodo-amenaza.md. La escala mostrada se multiplica por cien.

El apoyo cuenta pases del ajuste en la pareja de zonas de origen y destino, cada una de doce zonas. Menos de 30 ejemplos activa un aviso orientativo. El umbral es una decisión didáctica y no representa un intervalo de confianza.

## Límites

El destino se conoce en los pases observados y se propone manualmente en el simulador. La selección de pases intentados introduce sesgo. No se observan compañeros disponibles, defensores, presión, orientación corporal ni el coste de una pérdida. Las métricas validan el acierto de pases observados, no la calidad de una decisión contrafactual. El valor espacial es una aproximación y sus propias pruebas muestran diferencias pequeñas frente a una referencia por zona.

## Reproducción

Instalar requirements.txt en un entorno de Python. Desde esta carpeta, ejecutar primero python analizar_perfiles.py --descargar si faltan los archivos locales. Ejecutar python analizar_amenaza.py y después python analizar_decisiones.py. Se verifican las huellas de las fuentes antes del ajuste. El último programa genera ../decisiones-datos.js con coeficientes, recuentos agregados y métricas. Los eventos originales permanecen fuera del repositorio y de la web.
