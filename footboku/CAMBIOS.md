# Footboku · versión corregida

12 de diciembre de 2026. Entrega basada en el documento de Claude, con la misma arquitectura estática. No se ha desplegado esta versión ni se han cambiado las publicaciones sociales existentes.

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
