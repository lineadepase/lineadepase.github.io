# Vista previa del aula con Cloudflare Workers

Revisión de integración de la entrega 10.12.0, 9 de diciembre de 2026.

## Alcance

La configuración de Wrangler sirve solo los activos de `aula/`; no migra el sitio principal. La web actual continúa publicada por su flujo existente y `workers_dev` y `preview_urls` siguen desactivados. No se han añadido rutas, dominios ni cambios DNS.

La carpeta sincronizada contiene las ocho páginas del aula, recursos y PDFs. `aula/.assetsignore` evita exponer la lista de publicación, propuestas, manifiesto interno y `_headers`. Este último es una convención de Cloudflare Pages; no se trata como una regla activa de respuesta para el Worker. La copia de referencia de encabezados vive en `documentacion/encabezados-aula-referencia.json` y debe revisarse aparte.

El sitemap mantiene todas las URL de la web y contiene ahora ocho URL del aula con última modificación 2026-12-09. El enlace de navegación ya está en la portada del PR; no se reemplazó la portada ni la política general de privacidad.

## Verificación sin publicar

`package.json` y `package-lock.json` fijan Wrangler 4.171.0. Ejecutar `npm ci` y `npm run cf:check`; el comando ejecuta `wrangler deploy --dry-run` y no publica ni activa el Worker. Revisar la lista de activos para confirmar que no incluya `.assetsignore`, `_headers`, `MANIFIESTO.json` ni documentación operativa.

El paquete local 10.12.0 ya pasó sus verificaciones de enlaces, metadatos, accesibilidad automatizada, flujo guiado, impresión, vista móvil, hashes y ZIP. Esta actualización ya está sincronizada en el checkout local de la rama del PR. Después de enviarla al remoto, deben volver a ejecutarse el dry-run, las comprobaciones del repositorio y las acciones de GitHub sobre la nueva cabecera. Los checks anteriores corresponden a otra revisión del PR y no prueban este cambio hasta que terminen los checks nuevos.

## Encabezados y producción

El archivo `_headers` de la carpeta autónoma no configura los encabezados del Worker ni acredita la configuración del dominio. La propuesta no aplicada está en `documentacion/encabezados-aula-referencia.json`. Si el aula se publica detrás del proxy Cloudflare, crear una regla de respuesta limitada a:

```text
http.host eq "lineadepase.com" and starts_with(http.request.uri.path, "/aula/")
```

Usar esa referencia como propuesta, validar que la CSP permite las funciones reales y confirmar las reglas existentes antes de tocar la cuenta. No aplicar la política al resto del sitio. `frame-ancestors` requiere un encabezado HTTP. Nada de esto se ha activado en producción.

Solo después de la aprobación de publicación, verificar desde Internet las ocho rutas, MIME, imagen social y PDFs; probar las cabeceras y los enlaces de navegación; guardar el commit y el estado anterior de las reglas para poder revertir. Ahora mismo `/aula/` y la imagen siguen en 404.

## Datos y privacidad

El aula educativa usa ejemplos sintéticos y no añade datos de StatsBomb ni predicciones deportivas reales. La aplicación ScoutLab es un producto local separado. No añadir sus catálogos o logotipo a este Worker mientras los derechos de redistribución no estén resueltos por escrito.

Los documentos de privacidad describen el módulo; contrastarlos con los servicios, registros y políticas globales efectivamente activos en el dominio. No se ha ejecutado una revisión jurídica ni un piloto con lectores.

## Contexto de Cloudflare

La compilación previa del control Workers Builds fallaba porque `npx wrangler preview` exige `previews` en la configuración. Se añadió `previews: {}`. En la revisión anterior, la compilación real terminó correctamente y subió 23 activos; ese resultado es de la versión anterior y debe renovarse para esta actualización 10.12.0.

Fuentes consultadas en la revisión anterior: https://developers.cloudflare.com/workers/previews/configuration/ y https://developers.cloudflare.com/workers/static-assets/binding/.
