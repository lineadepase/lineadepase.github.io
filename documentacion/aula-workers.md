# Worker de comprobación del aula

El control Workers Builds fallaba porque la orden de rama `npx wrangler preview` exige un bloque `previews` y el repositorio no tenía configuración de Wrangler. La configuración se ha añadido con `previews: {}` y el nombre del Worker ya existente.

Este Worker sirve únicamente los archivos de `aula/`. No migra el sitio principal a Workers: la publicación actual continúa en GitHub Pages. Se comprobó en el panel que el Worker no tenía dominios/rutas personalizados y sus URL estaban desactivadas; se mantienen `workers_dev: false` y `preview_urls: false`, sin rutas en el archivo. No se han añadido dominios ni cambiado DNS.

Se evita usar la raíz completa como directorio de activos: contiene metadatos de desarrollo y un vídeo que supera el límite de tamaño por activo de Workers. El aula es autónoma y sus recursos relativos funcionan desde la raíz de la vista previa; la URL canónica prevista de publicación sigue siendo https://lineadepase.com/aula/.

`package.json` y `package-lock.json` fijan Wrangler 4.171.0 para que la integración no instale una versión distinta en cada ejecución. El sitio público sigue siendo estático; esta dependencia se utiliza para comprobaciones/despliegues de Workers.

Comprobación sin publicar: `npm ci` y `npm run cf:check`. El dry-run prepara el Worker y los activos sin subirlos. El estado real del control de Cloudflare debe comprobarse después de enviar la rama.

La integración principal del aula, su revisión humana y la fusión a main siguen pendientes de aceptación. No hay un nuevo entrenamiento ni datos reales añadidos por esta configuración.

Fuentes oficiales consultadas: https://developers.cloudflare.com/workers/previews/configuration/ y https://developers.cloudflare.com/workers/static-assets/binding/.
