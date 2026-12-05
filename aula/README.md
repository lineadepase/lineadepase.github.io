# Línea de Pase — aula de machine learning

Entrega técnica 10.0.0, del 5 de diciembre de 2026. La marca pública es Línea de Pase. Titular declarado: Ángel Marqueta Alonso. Contacto: contacto@lineadepase.com.

## Abrir e integrar

Abre index.html del ZIP autónomo para revisar la guía. recorrido.html contiene la nueva ruta breve, calibración e historia de scouting; practicas.html contiene probabilidades, contexto y sobreajuste; laboratorio.html conserva exploración, listas, notas, informes, sesiones y vídeo local.

Destino propuesto confirmado con el usuario: https://lineadepase.com/aula/. La ruta no está publicada; devolvía 404 al revisarla. Las canónicas están preparadas para ese destino. El sitio principal sí está en línea y no se ha modificado.

Para incorporarlo, usa Linea_de_Pase_Integracion_Aula.zip: contiene una carpeta aula/ y referencias separadas de configuración. No reemplaza la portada, CNAME ni sitemap existentes. Lee INTEGRACION.md del ZIP de integración y revisa la rama codex/aula-ml-20261205 del repositorio lineadepase/lineadepase.github.io antes de fusionar. Si eliges otra ruta, actualiza canónicas y siteUrl.

## Novedades de esta entrega

- Registro público de correcciones y versiones.
- Kit de piloto con formulario vacío y resumen local que separa autor y lectores externos.
- Protocolo de investigación preparado, sin datos ni estudio ejecutado.
- Integración aplicada en una copia aislada de main y subida a codex/aula-ml-20261205; main y producción no se han modificado.

## Contenido conservado

- Ruta orientativa de cinco minutos con cinco ideas y enlaces de profundización. No se ha cronometrado con lectores.
- Calibración visual sobre los mismos cien tiros inventados: ambas variantes tienen 74 aciertos al umbral 50 %, pero distinta coincidencia entre probabilidades y frecuencias. El ejemplo se diseñó para enseñar; no entrena ni valida un calibrador real.
- Historia ficticia de scouting con capas de contexto, cuatro posibles decisiones y comentarios explicados, sin puntuación de fichajes.
- Integración por carpeta preparada para la web real, con reglas de encabezados limitadas a /aula/, enlace de entrada y fragmento de sitemap.

Se conservan los ejemplos anteriores, fuentes, glosario, cuestionario, ficha de investigación y guion para charla/vídeo/pódcast. No se ha producido audio/vídeo ni ejecutado un estudio sobre fútbol real.

## Privacidad

El módulo no incorpora analítica ni transmite controles o respuestas. Las actividades viven en memoria y se reinician al recargar. El laboratorio ofrece guardado local opcional y copias JSON, que pueden contener notas privadas; los vídeos no se exportan.

Esto no describe automáticamente todo lineadepase.com: su alojamiento puede registrar accesos y la web principal contiene consentimiento de analítica. Debe revisarse la configuración real y el aviso. La carpeta /aula/ no es un origen separado del resto del dominio; el almacenamiento está sujeto a ese origen. Los enlaces a fuentes externas se visitan cuando el lector los elige.

## Desarrollo y pruebas

Instala dependencias con `npm ci`. Los scripts `npm test`, `npm run test:lesson`, `npm run test:practicas` y `npm run test:recorrido` comprueban las respectivas lógicas. Los scripts terminados en `:browser` comprueban los recorridos con Edge instalado; para Firefox usa BROWSER_ENGINE=firefox e instala el navegador Playwright. PLAYWRIGHT_BROWSERS_PATH permite indicar su ubicación.

`node tests/tablet-recorrido.cjs` requiere la conexión USB que el usuario habilitó manualmente y la página local abierta en la tablet. No configura conexiones ni visita páginas personales. Las pruebas nuevas de hardware están en EVIDENCIAS/tablet-recorrido.*. No deben confundirse con la evaluación de comprensión de un lector.

`python tools/build.py` reconstruye los datos y modelo ficticios del laboratorio; `python tools/release.py` genera el ZIP público y el de código; `python tools/integration.py` prepara la carpeta para integrar. El servidor local `python tools/preview_server.py` sirve la entrega en 127.0.0.1:8765; no es un despliegue público.

Se usan únicamente datos inventados en los modelos incluidos. El predictor del laboratorio no se aplica a estadísticas importadas. No se incluyen datos ni modelos derivados de StatsBomb ni se acredita rendimiento deportivo real. La entrega no concede una licencia abierta al código por defecto. Consulta LISTA_PUBLICACION.md para la aceptación pendiente.
