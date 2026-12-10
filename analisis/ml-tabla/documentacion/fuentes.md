# Fuentes, revisiones y licencia de los datos

Las posiciones y puestos finales se transcribieron de las tablas de clasificación y de evolución de Wikipedia en español. Las versiones consultadas el 7 de diciembre de 2026 fueron:

| Temporada | Fuente versionada |
|---|---|
| 2021/22 | [Primera División RFEF 2021–22, revisión 173816385](https://es.wikipedia.org/w/index.php?title=Primera_Divisi%C3%B3n_RFEF_2021-22&oldid=173816385) |
| 2022/23 | [Primera Federación 2022–23, revisión 175490634](https://es.wikipedia.org/w/index.php?title=Primera_Federaci%C3%B3n_2022-23&oldid=175490634) |
| 2023/24 | [Primera Federación 2023–24, revisión 174338709](https://es.wikipedia.org/w/index.php?title=Primera_Federaci%C3%B3n_2023-24&oldid=174338709) |
| 2024/25 | [Primera Federación 2024–25, revisión 176330662](https://es.wikipedia.org/w/index.php?title=Primera_Federaci%C3%B3n_2024-25&oldid=176330662) |
| 2025/26 | [Primera Federación 2025–26, revisión 176039698](https://es.wikipedia.org/w/index.php?title=Primera_Federaci%C3%B3n_2025-26&oldid=176039698) |

**Atribución:** Wikipedia contributors, artículos indicados arriba, con licencia [Creative Commons Attribution-ShareAlike 4.0 International](https://creativecommons.org/licenses/by-sa/4.0/). El CSV derivado conserva la atribución y se publica bajo CC BY-SA 4.0.

La extracción y el recorte de datos son propios. No se han utilizado escudos, fotografías, datos de eventos ni material de StatsBomb. La atribución no sustituye la verificación con fuentes oficiales: la página del estudio describe el análisis como exploratorio y enumera las discrepancias detectadas en la fuente.

## Resultados del Grupo 2 de 2026/27

- J1–J14: resultados y fichas individuales ya archivados por Línea de Pase; cada partido conserva su URL de fuente en `analisis/real-zaragoza/datos/entrada/grupo2_partidos.csv` (fichas de Flashscore).
- J15: el campo `fuente_url` de las diez filas añadidas al CSV de resultados apunta a una página de jornada de [Futbolme](https://futbolme.com/resultados-directo/torneo/primera-federacion-grupo-2/3056/). Como contraste editorial, la página de [AS, resultados y clasificación de la jornada 15](https://as.com/futbol/mas_futbol/primera-rfef-grupo-2-resultados-partidos-y-clasificacion-de-la-jornada-15-f202612-n/) fue consultada el 10 de diciembre de 2026; el registro separado está en `datos/entrada/contrastes_resultados.json`. No se debe confundir este contraste con el enlace guardado como fuente original en el CSV.
- El cálculo Elo solo usa equipo local, visitante, marcador, fecha y jornada. Las métricas avanzadas de los CSV de seguimiento no entran en el modelo.
- El Elo y sus métricas son cálculos propios a partir de esos resultados; no se republica la base completa de un proveedor.
