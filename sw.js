// Opens the app without internet. Fresh files are used whenever there is a connection.
const CACHE = 'garden-1';
const FILES = ['./', 'index.html', 'styles.css', 'config.js', 'shared.js', 'art.js', 'app.js', 'manifest.webmanifest', 'fonts/bricolage.woff2', 'fonts/bricolage-ext.woff2', 'fonts/figtree.woff2', 'fonts/figtree-ext.woff2', 'icons/icon-180.png', 'icons/icon-192.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
