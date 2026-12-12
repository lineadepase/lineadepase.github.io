# Footboku · versión corregida

12 de diciembre de 2026. Entrega basada en el documento de Claude, con la misma arquitectura estática. Actualización de publicación: la versión de investigación está publicada en lineadepase.com/footboku/. La reserva inicial se ha ampliado a 46 casos, hasta el 26 de enero de 2027, y GitHub comprueba dos veces al día que queden 30–45 días. Los 31 posts del 13–19 de diciembre se han migrado y verificado en Metricool. El workflow 49031619137 ha terminado correctamente; el ejecutor confirma Pages por API cuando el dominio devuelve 403, sin afirmar acceso al juego desde esa IP. El acceso real y los archivos públicos se han comprobado desde el entorno local. El resto del documento conserva los resultados de la revisión inicial de 16 casos.

## Correcciones aplicadas

- `juego.js`: clasificación solo con casos resueltos localmente; enlace permanente `?caso=N` en texto e imagen; deshacer bloqueado tras ganar; repetición que conserva el primer resultado; recuperación de estadísticas y partidas incompletas; cronómetro visible; racha y calendario en Madrid; aviso de cambio de día sin sustituir la partida abierta; estados antes del estreno y después del último caso.
- `motor.js`: deducción por rondas simultáneas, independiente del orden de jugadores; comprobación real del mentiroso mediante descarte de hipótesis y contradicciones locales; registro de candidatos, técnicas y momento en que queda un solo responsable posible; validación estructural y ayudas graduales.
- `index.html`, `estilos.css`, `juego.js`: entrenamiento interactivo de dos movimientos; referencias entre compañeros resaltadas; prueba de la repetición y flecha ilustrativa según jugada; tres niveles de ayuda; personalidad en ficha y desenlace; animación breve respetando movimiento reducido; clasificación vacía legible en móvil; enlace a Línea de Pase.
- `sw.js`: solo gestiona recursos del juego, conserva cachés ajenas y no almacena errores HTTP; escrituras con `waitUntil`; enlace del archivo disponible sin conexión tras la primera visita.
- Recursos: iconos PNG de 192 y 512, imagen social y metadatos absolutos para `https://lineadepase.com/footboku/`.
- `casos.js`: conserva los nueve originales y añade siete casos generados del 21 al 27 de diciembre. Los nuevos tienen seis tipos de jugada y estructuras aleatorias, no simples cambios de nombres. Su revisión editorial figura como pendiente.
- Herramientas: generación de lotes, importación comprobada, exportación, cuaderno PDF y pruebas ampliadas. La web no incorpora dependencias; Playwright y ReportLab son herramientas opcionales de desarrollo/editoriales.

## Comprobado

- Verificador: 16/16 casos con solución única; sin declaraciones redundantes; responsable requiere cuatro o cinco de cinco declaraciones.
- Enumerador independiente en Python: 14.400 tableros por caso; coincide con las 16 soluciones y mínimos de declaraciones.
- Motor: los 16 terminan por el método admitido, incluido el mentiroso; reordenar jugadores y restricciones conserva rondas y dificultad. Pruebas de fecha en invierno y verano.
- `herramientas/probar.js`: juega los 16 casos, acusación errónea y correcta, victoria, enlaces, clasificación y bloqueo de deshacer; tutorial, futuro y móvil.
- Regresiones adicionales de navegador: almacenamiento incompleto, tres niveles de ayuda, referencias, estreno, fin del calendario, medianoche de Madrid desde Los Ángeles, entrenamiento, cachés ajenas, 404 y modo sin conexión.
- Cuaderno: PDF de 21 páginas con nueve casos; renderizado y revisión visual de páginas de juego y solución, incluida la del mentiroso.

## Límites y revisión humana pendiente

La dificultad es orientativa. No se ha medido diversión, duración ni retención con personas. El criterio «responsable al final» significa que exige al menos cuatro de las cinco declaraciones: no garantiza que nadie pueda identificarlo antes de completar la última camiseta. El informe conserva además la ronda en que queda un único candidato a responsable.

El modo mentiroso emplea hipótesis explícitas y contradicción local; no se presenta como idéntico al modo normal ni como demostración de que cualquier persona lo resolverá fácilmente. El motor admite la falsedad de una declaración compuesta cuando al menos una de sus afirmaciones es falsa.

Las flechas son ilustrativas y no añaden restricciones. Los casos futuros están en un archivo JavaScript público y un usuario técnico puede inspeccionarlos. Ocultarlos de verdad requeriría cambiar el sistema de publicación.

Los siete relatos nuevos son borradores generados. Conviene revisar naturalidad, variedad, nombres y sentido futbolístico antes de publicarlos. El PDF es una muestra con identidad propia, no una copia del diseño de Murdoku ni un libro terminado para venta.

Antes de publicar: `node herramientas/verificar.js` y las pruebas de navegador. La entrega contiene los archivos completos, no parches.

## Cuaderno revisado

Campo vectorial con dos porterías y red, áreas, áreas pequeñas, puntos de penalti, arcos y córners. Las áreas se adaptan al tablero y conservan B5–E6 y B1–E2. Introducciones humorísticas separadas de los hechos, declaraciones junto al campo y espacio para notas. Dos salidas: color y tinta reducida. Ambas muestras tienen nueve casos, soluciones al final y 21 páginas. La lógica de los casos no ha cambiado.
