// Opens the app without internet. Fresh files are used whenever there is a connection.
const CACHE = 'garden-12';
const FILES = ['./', 'index.html', 'pets.html', 'pets.webmanifest', 'pet-gold.html', 'pet-gold.webmanifest', 'pet-choco.html', 'pet-choco.webmanifest', 'pet-grey.html', 'pet-grey.webmanifest', 'pet-tuxedo.html', 'pet-tuxedo.webmanifest', 'styles.css', 'config.js', 'shared.js', 'art.js', 'app.js', 'manifest.webmanifest', 'fonts/bricolage.woff2', 'fonts/bricolage-ext.woff2', 'fonts/figtree.woff2', 'fonts/figtree-ext.woff2', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/pets-180.png', 'icons/pets-192.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
// With no message inside, it is the evening reminder. Dad's come with details, locked so only his phone can read them.
self.addEventListener('push', e => {
  let say = null;
  try { say = e.data ? e.data.json() : null; } catch (err) {}
  e.waitUntil(say && say.t ? self.registration.showNotification(say.t, { body: say.b, icon: say.i === 'pets' ? 'icons/pets-192.png' : 'icons/icon-192.png', data: say.open || '' })
    : self.registration.showNotification('Time to water your garden', { body: 'How was today? Log what you spent, even if it was nothing.', icon: 'icons/icon-192.png', tag: 'evening' }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const to = ['day', 'girls'].includes(e.notification.data) ? e.notification.data : '';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(open => {
    if (!open.length) return self.clients.openWindow(to ? './#' + to : './');
    if (to) open[0].postMessage(to);
    return open[0].focus();
  }));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  // always checks with the site for a newer file, because a phone may otherwise keep an old one for 10 minutes
  const fresh = () => fetch(e.request, { cache: 'no-cache' });
  e.respondWith(Promise.resolve().then(fresh).catch(() => fetch(e.request)).then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
