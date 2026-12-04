# Revisión legal previa a publicación

Estado: borradores incorporados a la candidata de Línea de Pase 2.0; **no equivalen a revisión jurídica ni están listos para publicar**.

## Páginas creadas o revisadas

- `/aviso-legal/`: borrador no indexable mientras falten los datos legales del titular.
- `/condiciones-de-uso/`: uso del sitio, límites de los modelos, fuentes, licencias, derechos de terceros y enlaces externos.
- `/privacidad/`: mantiene la explicación de Analytics y cookies, y añade contacto, bases generales, derechos y pasaporte local.
- El generador de la candidata añade enlaces a las tres páginas junto a las preferencias de cookies.

## Datos que debe confirmar el titular

1. Nombre legal completo. La política usa «Ángel G. Marqueta Alonso» y la página Sobre mí muestra «Ángel Marqueta Alonso».
2. NIF y domicilio o dirección profesional/de notificaciones. El correo público `contacto@lineadepase.com` ya está configurado en Cloudflare Email Routing y se reenvía al buzón privado del titular; solo recibe mensajes, no permite responder desde esa dirección. El aviso legal permanece `noindex` hasta confirmar los datos de identidad y domicilio que faltan.
3. Si el servicio opera como persona física o entidad, y los datos registrales/profesionales que correspondan.
4. Periodo exacto de conservación configurado en la propiedad de Google Analytics y proveedores que actualmente tratan registros técnicos del alojamiento y protección.
5. Confirmar que siguen vigentes las condiciones de GitHub Pages, Cloudflare, Google Analytics, Google Fonts, YouTube y las plataformas de contacto/sociales. La política debe describir los tratamientos reales y sus transferencias, no asumirlos.
6. Volver a consultar las condiciones de cada fuente de datos antes de ampliar su reutilización. Los términos compartidos de FootballData/FutPythonTrader permiten usos personales, académicos y analíticos y fijan límites de descarga, pero no especifican permiso general para republicar sus CSV.

## Contacto electrónico configurado

- Dirección pública para la web y los derechos: `contacto@lineadepase.com`.
- Cloudflare Email Routing reenvía los mensajes al buzón privado confirmado por el titular. La dirección personal no se publica.
- El alias no ofrece envío saliente: al responder desde el buzón privado, ese proveedor podría mostrar su dirección como remitente. El titular ha decidido no contratar un buzón o servicio de envío de pago.
- La política describe el reenvío por Cloudflare y el destino Microsoft Outlook; revisar de nuevo si cambia el proveedor o la configuración.

No incluir NIF o domicilio personal en producción sin que el titular confirme expresamente los datos que quiere publicar y la dirección que puede usar legalmente.

## Fuentes oficiales consultadas

- [Ley 34/2002, artículo 10 (BOE)](https://www.boe.es/buscar/act.php?id=BOE-A-2002-13758): identificación e información de contacto del prestador.
- [Reglamento General de Protección de Datos, artículos 13 y 15–22 (EUR-Lex)](https://eur-lex.europa.eu/eli/reg/2016/679/oj): información sobre fines, base, destinatarios, conservación, transferencias y derechos.
- [Ley Orgánica 3/2018 (BOE)](https://www.boe.es/buscar/act.php?id=BOE-A-2018-16673): normativa española de protección de datos y derechos digitales.
- [AEPD: derecho de información](https://www.aepd.es/derechos-y-deberes/conoce-tus-derechos/derecho-de-informacion) y [guía de cookies](https://www.aepd.es/guias/guia-cookies.pdf).

Antes de retirar el `noindex` del aviso legal y publicar la sustitución, confirmar estos datos y revisar la versión final con asesoramiento jurídico adecuado a la actividad y situación del titular.
