# Revisión en navegador

La puerta de calidad para la web candidata es `npm test`. Se ejecuta en GitHub Actions sobre la rama de desarrollo. No despliega la web ni modifica `main`.

Se usa Chromium en cuatro tamaños: escritorio (1440), tablet (820), móvil (390) y móvil estrecho (320). El contexto es nuevo en cada prueba, la hora local es Europe/Madrid y se bloquean las peticiones a servicios externos. Los datos y notas usados para probar el pasaporte son ficticios.

La revisión Axe comprueba también el aviso de consentimiento mientras está visible y el menú principal desplegado. Las páginas históricas que no ofrecen el panel de preferencias se revisan sin exigirles ese control.

El informe guarda capturas por área y trazas de los fallos durante 14 días. Generar una captura no equivale a revisarla visualmente: el resultado debe inspeccionarse antes de dar la revisión visual por terminada.

Las pruebas antiguas del prototipo se conservan aparte en `npm run test:prototype`; `npm run test:all` las ejecuta junto con las de la candidata. Algunas expectativas antiguas aún deben migrarse a la navegación y rutas públicas 2.0, así que no se usan como puerta de publicación hasta esa actualización.

Desde esta carpeta, en un entorno Linux con Python 3:

```
npm ci --ignore-scripts
npx playwright install --with-deps chromium
npm test
```

Las dependencias están fijadas en package-lock.json. No se requiere ningún secreto de producción. El servidor de prueba se limita a 127.0.0.1.
