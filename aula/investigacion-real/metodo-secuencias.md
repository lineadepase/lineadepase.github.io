# Secuencias y sensibilidad

El estudio examina pases con un pase acertado anterior del mismo equipo, dentro de 15 segundos y sin eventos intermedios en la secuencia registrada. La cadena se corta ante cualquier otro evento. Es una selección estricta que puede excluir secuencias válidas.

Se comparan árboles calibrados con y sin desplazamiento del pase anterior y tiempo transcurrido. Ambos modelos conocen la geometría del pase actual. Se ajustan y calibran en fechas separadas de LaLiga y se evalúan en fechas posteriores y cuatro ligas de 2017/18. Los intervalos remuestrean partidos completos con igual peso. Equipos compartidos y una sola temporada limitan la independencia.

El modelo de la web conserva la versión geométrica. El estudio de secuencias es exploratorio y requiere otra temporada independiente para confirmación. No mide la posición de defensores o receptores disponibles.

## Coste hipotético

El valor esperado se calcula como p por valor de destino menos valor de origen menos (1 − p) por coste de pérdida. El coste se expresa en puntos de valor espacial. Es un supuesto editable sin estimación empírica del coste real.

## Reproducción

Preparar los archivos con `python analizar_perfiles.py --descargar`. Generar los modelos con `python comparar_modelos_pase.py` y ejecutar `python estudiar_secuencias.py`. Ejecutar `python publicar_sensibilidad.py`. El HTML del informe se genera con `python generar_informe_secuencias.py`. El PDF etiquetado se genera desde la raíz con `node aula/pruebas/navegador/generar-informe-secuencias.cjs` y pypdf instalado.

Datos recopilados por Wyscout. Pappalardo y colaboradores, [artículo](https://www.nature.com/articles/s41597-019-0247-7). [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Se han filtrado y transformado los datos.
