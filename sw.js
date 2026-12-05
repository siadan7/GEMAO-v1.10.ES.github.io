/* GEMAO 1.10 · Caché del programa y manual. No sustituye al TXT ni a los originales de imágenes. */
const CACHE = 'gemao-operarios-contactos-1.10-ayuda-actualizada';
self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(['./index.html', './AYUDA_GEMAO.html'])).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => (k.startsWith('gemao-agua-') || k.startsWith('gemao-programado-') || k.startsWith('gemao-catalogos-') || k.startsWith('gemao-busqueda-') || k.startsWith('gemao-proveedores-') || k.startsWith('gemao-fabricantes-') || k.startsWith('gemao-empresas-') || k.startsWith('gemao-compras-') || k.startsWith('gemao-codigos-') || k.startsWith('gemao-operarios-contactos-')) && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin || !(/\/(?:index\.html|AYUDA_GEMAO\.html)$/.test(url.pathname) || event.request.mode === 'navigate')) return;
  event.respondWith(fetch(event.request).then((response) => {
    if (response.ok) { const copy = response.clone(); event.waitUntil(caches.open(CACHE).then((cache) => cache.put(event.request, copy))); }
    return response;
  }).catch(() => caches.match(event.request).then((cached) => cached || (event.request.mode === 'navigate' ? caches.match('./index.html') : Response.error()))));
});
