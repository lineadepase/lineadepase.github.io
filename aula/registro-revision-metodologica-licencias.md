# Registro de método, fuentes y permisos

Este registro separa las comprobaciones que pueden repetirse con código de las decisiones que requieren lectura humana. «Licencia indicada» reproduce la información de la fuente; no constituye una opinión jurídica ni amplía los derechos de terceros.

## Fuentes de datos y condiciones declaradas

| Fuente | Uso en el Aula | Condición indicada por la fuente | Comprobación reproducible | Revisión pendiente |
|---|---|---|---|---|
| Perfiles inventados por `data.js` | Ejercicios del laboratorio | Datos sintéticos propios, sin registros de partidos o personas reales | Generación determinista y pruebas del modelo | Revisar que textos e imágenes no sugieran que son futbolistas reales |
| Pappalardo y Massucco / Wyscout | LaLiga y Premier League 2017/18; eventos de pase | Los tres registros Figshare declaran CC BY 4.0. DOI: [eventos](https://doi.org/10.6084/m9.figshare.7770599.v1), [partidos](https://doi.org/10.6084/m9.figshare.7770422.v1), [etiquetas](https://doi.org/10.6084/m9.figshare.11743818.v1). Artículo: [Pappalardo et al. (2019)](https://doi.org/10.1038/s41597-019-0247-7). | Los scripts consultan DataCite, comprueban tamaño y SHA-256, atribución y licencia antes de descargar. Los archivos brutos no se suben al repositorio. | Comprobar la atribución visible y que ninguna marca, imagen o dato personal tenga condiciones distintas. Confirmar por escrito el alcance de redistribución de tablas derivadas antes de reutilizarlas fuera de las métricas agregadas actuales. |
| Eventos oficiales DFL | Piloto de siete partidos de Bundesliga y 2. Bundesliga 2022/23; solo eventos y metadatos de partido | El artículo comunica que los datos se publican con autorización de la DFL bajo CC BY 4.0: [Bassek et al. (2025)](https://doi.org/10.1038/s41597-025-04505-y); [registro Figshare](https://doi.org/10.6084/m9.figshare.28196177.v1). | El script comprueba DOI, licencia, identificadores fijados, tamaños y SHA-256. No descarga posiciones ni vídeo. | Revisar la atribución exacta, el tratamiento de nombres de equipos/personas y que el uso siga limitado a los siete XML previstos. No presentar siete partidos como evidencia generalizable. |
| Afriskaut, Dynasty Scouting League 2024 | Evaluación exploratoria en 85 partidos y 26.815 pases con etiqueta explícita | El repositorio declara licencia Apache 2.0 para el conjunto y pide atribuir a Afriskaut: [repositorio y licencia](https://github.com/Afriskaut/dynasty-scouting-league-2024-open-data). | Código y pruebas revisan los archivos seleccionados y dejan huellas y recuentos en los resultados agregados. Los datos brutos no se incluyen en el repositorio de Línea de Pase. | Confirmar que el aviso de licencia y la atribución acompañan cada reproducción; valorar con revisión humana las limitaciones de etiquetas y nombres incluidos en la fuente. |
| StatsBomb Open Data | Estudio exploratorio de xG: 293 partidos con 360, resultados agregados en [estudio-xg-360.html](estudio-xg-360.html). Los demás análisis del Aula no lo utilizan | El acuerdo público, actualizado el 8 de septiembre de 2023, permite compartir públicamente análisis y conclusiones; prohíbe facilitar los datos a terceros y explotar comercialmente los datos o los análisis derivados; exige acreditar las publicaciones de análisis con el logotipo StatsBomb (apartados 1.2.1, 1.2.2 y 1.4). El README oficial también pide indicar la fuente y usar el logotipo. | `auditar-datos-statsbomb-publicos.py` busca archivos brutos identificables de StatsBomb entre los archivos públicos y hace fallar la revisión si los encuentra. La página del estudio muestra la atribución y el logotipo. | No se ha recibido respuesta a la solicitud adicional de Línea de pase. Mantener el uso no comercial, la atribución y el logotipo; no ofrecer eventos, fotogramas ni tablas por remate. Cualquier actividad monetizada requiere confirmar antes los permisos. |

## Revisión metodológica

| Análisis | Lo que consta en código y protocolo | Estado de revisión humana independiente |
|---|---|---|
| Demostración del modelo del Aula | Perfiles inventados; separación entre ajuste y examen; métricas reproducibles; límites visibles en la ficha | Pendiente: verificar que la explicación no presenta una relación sintética como evidencia sobre fútbol real |
| LaLiga 2017/18 | Análisis exploratorio con eventos Wyscout; corte cronológico por fecha; el examen se consultó durante el desarrollo | Pendiente: especialista independiente debe revisar la definición de éxito del pase, el corte, las referencias y la interpretación |
| Premier League 2017/18 | Protocolo y huella fijados antes de calcular sus resultados; misma temporada y proveedor que LaLiga | Pendiente: revisión independiente de equivalencia de eventos y alcance de la comparación |
| Piloto DFL 2022/23 | Protocolo actualizado antes de puntuar; solo siete partidos; cambian temporada, competición y proveedor; interpretación exploratoria | Pendiente: revisar orientación, etiquetas, selección de partidos y límites de muestra |
| Afriskaut 2024 | Revisión correctiva de orientación documentada; resultado exploratorio, no ciego; 85 de 136 partidos | Pendiente: revisar la concordancia de etiquetas, la exclusión por orientación y la atribución de la fuente |
| xG y 360, Euro 2024 | Protocolo fijado antes de extraer los resultados; ajuste con 238 partidos y examen con 51 de una competición reservada; interpretación exploratoria | Pendiente: revisar variables, calibración y alcance de un único torneo |

## Firmas de revisión pendientes

Completar cada bloque cuando la revisión realmente se haya realizado. Una prueba automática no sustituye estas firmas.

- **Revisión futbolística:** nombre y función: pendiente · fecha: pendiente · informes revisados: pendiente · observaciones: pendiente.
- **Revisión metodológica/estadística:** nombre y función: pendiente · fecha: pendiente · protocolos y código revisados: pendiente · observaciones: pendiente.
- **Revisión de licencias y atribución:** nombre y función: pendiente · fecha: pendiente · fuentes y materiales revisados: pendiente · decisión y límites: pendiente.
- **Prueba de lectura con aficionados:** número y perfil de participantes: pendiente · fecha: pendiente · dudas observadas y cambios: pendiente. No incluir datos personales identificables en este registro.

## Regla editorial antes de ampliar conclusiones

Hasta cerrar las revisiones anteriores, los estudios se presentan como exploratorios y el Aula mantiene el aviso de beta. No se afirma que el modelo evalúe futbolistas, recomiende fichajes o mejore decisiones de un club. Todo cambio de datos, etiqueta, protocolo o corte de evaluación debe quedar explicado y versionado.
