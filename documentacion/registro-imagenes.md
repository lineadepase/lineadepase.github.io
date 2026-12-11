# Registro editorial de imágenes

Actualizado el 11 de diciembre de 2026. El registro separa fotografías identificables de ilustraciones y gráficos propios. Una imagen con licencia no se reutiliza fuera de los términos enlazados.

## Fotografías con licencia verificada

| Uso | Autoría y licencia | Archivo/página de referencia | Cambios registrados |
| --- | --- | --- | --- |
| Selección española en Riazor, antes del España–Bélgica de julio de 2024 | Estevoaei · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | `assets/fotos/seleccion-espanola-riazor-2024.jpg`; [Commons](https://commons.wikimedia.org/wiki/File:Partido_Espa%C3%B1a_-_B%C3%A9lxica_en_Riazor,_clasificatorio_Eurocopa_2025_10.jpg) | Recorte y adaptaciones de tamaño. Crédito visible en portada, investigación y galería. Datos de licencia en `analisis/futbol-femenino/recursos/foto.json`. |
| Caroline Graham Hansen con el FC Barcelona, marzo de 2024 | MichaelEmilio · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | `proyectos/liga-f-xt/graficos/foto.jpg`; [Commons](https://commons.wikimedia.org/wiki/File:Brann_-_Bar%C3%A7a_Femen%C3%AD_CG3A7081_(cropped).jpg) | Recorte y adaptaciones de tamaño. Crédito visible en portada e investigación. Datos de licencia en `analisis/liga-f-xt/recursos/foto.json`. |
| Fundación del Real Zaragoza, 1932 | Ilustración editorial original de Línea de Pase | `assets/fotos/historia-zaragoza/fundacion-1932.svg`; ficha en `documentacion/museo-imagenes.json` | Infografía propia; no reproduce escudos ni documentos históricos. |
| Plantilla del Real Zaragoza 1955–56 | Radabaus · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | `assets/fotos/historia-zaragoza/plantilla-1955-56.webp` (derivado del `.jpg` original); [Commons](https://commons.wikimedia.org/wiki/File:Plantilla_del_Real_Zaragoza_1955-1956.jpg) | Reescalado proporcional a 720 px y reencodificación WebP; sin recorte ni retoque visual. El pie precisa que no es el once de una final ni de los Cinco Magníficos. |
| Exterior de La Romareda, foto de 2006 | Martin Belam (`currybet`) · [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/) | `assets/fotos/historia-zaragoza/la-romareda-2006.webp` (derivado del `.jpg` original); [Commons](https://commons.wikimedia.org/wiki/File:La_Romareda_(Zaragoza).jpg) | Reescalado proporcional a 720 px y reencodificación WebP; sin recorte ni retoque visual. El pie distingue la fecha de la fotografía de la inauguración del estadio. |
| Trofeo de la Recopa de Europa del Real Zaragoza | Willtron · [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) | `assets/fotos/historia-zaragoza/trofeo-recopa.webp` (derivado del `.jpg` original); [Commons](https://commons.wikimedia.org/wiki/File:Recopa_de_Europa_Real_Zaragoza.jpg) | Fotografía del trofeo, no de la final; reescalado proporcional a 720 px y reencodificación WebP, sin recorte ni retoque visual. |

Las adaptaciones que incluyen estas fotografías deben mantener su atribución y compartir bajo los términos de la licencia correspondiente. El retrato del autor se conserva en la página de firma y no se trata como fotografía de agencia.

## Ilustraciones, gráficos y marcas

| Recurso | Procedencia y estado editorial | Dónde se registra |
| --- | --- | --- |
| Gráficas estadísticas y diagramas de método | Generados por código a partir de los datos y supuestos descritos en el análisis. La figura incluye texto alternativo y un pie que explica variables o lectura; el pie no sustituye la ficha de datos del estudio. | Cada proyecto y su carpeta `analisis/`; inventario de rutas en `documentacion/linea2-inventario.json`. |
| Esquema de Monte Carlo | Vector original de Línea de Pase; representa el flujo del cálculo, no una captura ni un resultado adicional. | `analisis/grupo2-simulacion/recursos/modelo-montecarlo.svg`. |
| Escudos de clubes | Marcas de sus titulares. `equipos.json` conserva procedencia, archivo y huella cuando consta; esa ficha no equivale a una licencia abierta ni a una autorización escrita. No se retocan ni recrean con IA. | `analisis/real-zaragoza/plantilla-resultado/equipos.json`; fuente del escudo local en `assets/real-zaragoza-escudo-origen.txt`. |
| Siluetas de Zaragoza y estadios | Procedencia y condiciones registradas por recurso; algunas derivan de fotografías CC BY-SA y otras son material aportado o propio. | `equipos.json`, entradas `monumentos`, `skyline` y `estadios`. |
| Logo y piezas de marca | El autor proporcionó las intros y autorizó su uso. Las versiones web se derivan de esos originales, sin redibujar el logo. | `assets/marca/README.md`. |
| Retrato del autor | Material personal facilitado para la página «Sobre mí». | `assets/angel-marqueta.webp`. |
| Iconos de redes sociales | Marcas de cada plataforma, usadas como enlaces de servicio; no son ilustraciones propias ni recursos de libre reutilización general. | Componentes de compartir y enlaces sociales de la web. |
| Previas y resultados ya publicados | Se conservan sin rehacer. Las composiciones y plantillas son de Línea de Pase; la imagen del resultado de la J15 fue aportada por el autor. La procedencia/licencia de cada elemento integrado en las piezas antiguas no está documentada de forma separada, así que no se ofrecen como recursos reutilizables ni se afirma que cada fondo sea de licencia abierta. Los escudos siguen siendo marcas de sus titulares. Las piezas con escena creada con IA lo indican en su contexto. | Archivos de `proyectos/real-zaragoza/graficos/jornada-*/` y páginas de partido; J15: `proyectos/real-zaragoza/graficos/jornada-15/resultado-zaragoza-aguilas.webp`. |
| Imagen de Liga F / análisis StatsBomb | La fotografía de Graham Hansen tiene ficha CC BY-SA 4.0, pero la página y análisis asociados se excluyen de la candidata mientras no haya autorización para los datos StatsBomb. La licencia de la foto no habilita esos datos. | `analisis/liga-f-xt/recursos/foto.json`; exclusiones en `herramientas/linea2_candidata.py`. |

La candidata incorpora un esquema original de Monte Carlo en lugar de la portada genérica generada por IA. Las ilustraciones editoriales no se presentan como fotografías de partidos. Las marcas de clubes quedan documentadas como marcas, sin afirmar que sean recursos libres ni que exista una autorización escrita.

## Barrido automático de la candidata · 11/12/2026

El inventario `herramientas/auditar_recursos_visuales.py` recorre las páginas HTML y las referencias locales en HTML y CSS, comprueba los archivos y señala textos alternativos, pies de figura y recursos aún sin clasificar. En la candidata revisada encontró 299 recursos únicos y 588 referencias: no detectó archivos ausentes, imágenes sin texto alternativo, figuras sin pie ni recursos sin clasificar. La clasificación sirve para orientar la revisión editorial; no certifica por sí sola la autoría, la licencia ni el permiso de publicación de ningún archivo.

Para repetir el control después de regenerar la candidata: `python herramientas/auditar_recursos_visuales.py --raiz RUTA_DE_LA_CANDIDATA --salida informe-recursos-visuales.json`.

## Pendientes de procedencia

- La fuente registrada de cada escudo permite rastrear el archivo, pero el repositorio no contiene permisos escritos de sus titulares. Si se busca una autorización documental, debe solicitarse al titular; hasta entonces se mantienen solo como identificación editorial y se evita afirmar que están bajo licencia abierta.
- En futuras piezas fotográficas, registrar persona autora, URL de origen, licencia concreta, fecha de consulta y modificaciones antes de incorporar la imagen. Si falta uno de esos datos, usar una ilustración propia o dejar la foto fuera.
- La geometría del mapa de comunidades autónomas del estudio femenino procede de la colección [administrativeunit de la API-Features del IGN-CNIG](https://api-features.ign.es/collections/administrativeunit?f=html), bajo condiciones compatibles con [CC BY 4.0](https://centrodedescargas.cnig.es/CentroDescargas/limites-municipales-provinciales-autonomicos). El mapa y su pie identifican el origen; los polígonos están simplificados y se omiten componentes menores de 0,4 km² para hacer legible la lámina. La procedencia, licencia, fecha y parámetros se guardan en `comunidades.geojson`; el método de actualización está en `analisis/futbol-femenino/codigo/actualizar_geometria_ign.py`.

## Revisión antes de publicar

1. Identificar persona autora, página original, licencia y restricciones.
2. Anotar recortes, retoques y adaptaciones.
3. Mantener el pie de crédito junto a la fotografía y comprobar que sigue visible en móvil.
4. Comprobar que la miniatura, portada y redes respetan la licencia de la imagen incorporada.
5. Si un dato no se puede verificar, sustituir la fotografía por una ilustración propia o no publicarla.

## Pieza retirada de la candidata pública

El emblema atribuido a 1932 se retiró el 11 de diciembre de 2026. La ficha de Commons circunscribe su nota de dominio público a la Unión Europea y territorios con plazo equivalente, remite a una fuente secundaria y advierte que debe comprobarse que nadie haya reivindicado la autoría. La fecha de primera publicación no está acreditada en la ficha; por prudencia editorial no se distribuye la imagen.
