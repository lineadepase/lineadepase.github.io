/* Footboku · service worker: funciona sin conexión y siempre intenta traer los casos más recientes */
const CACHE = 'footboku-v4-cache-0.4.1-finales';
const ARCHIVOS = ['./', 'index.html', 'estilos.css', 'motor.js', 'juego.js','finales.js', 'plantilla.js', 'casos.js', 'temporada.js','historia.js','experiencia.js','semana.js','perfil.js','preferencias.js','herramientas/reloj-prueba.js', 'icono.svg','icono-192.png','icono-512.png', 'manifest.webmanifest'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('footboku-v4-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
// Red primero (para que casos.js esté al día) y, si no hay conexión, la copia guardada
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), base = new URL(self.registration.scope);
  const paths = new Set(ARCHIVOS.map(p => new URL(p, base).pathname));
  if (e.request.method !== 'GET' || u.origin !== base.origin || !paths.has(u.pathname)) return;
  const key = u.pathname === base.pathname || u.pathname.endsWith('/index.html') ? new URL('index.html', base).href : u.origin + u.pathname;
  const result = fetch(e.request,{cache:'no-cache'}).catch(async () => await caches.match(key) || new Response('Abre Footboku con conexión una primera vez.', {status:503}));
  e.respondWith(result);
  e.waitUntil(result.then(async r => { if (r.ok && r.type === 'basic') { const c = await caches.open(CACHE); await c.put(key, r.clone()); } }).catch(() => {}));
});
