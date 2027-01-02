// Opens the app without internet. Fresh files are used whenever there is a connection.
const CACHE = 'garden-5';
const FILES = ['./', 'index.html', 'pets.html', 'pets.webmanifest', 'pet-gold.html', 'pet-gold.webmanifest', 'pet-choco.html', 'pet-choco.webmanifest', 'pet-grey.html', 'pet-grey.webmanifest', 'pet-tuxedo.html', 'pet-tuxedo.webmanifest', 'styles.css', 'config.js', 'shared.js', 'art.js', 'app.js', 'manifest.webmanifest', 'fonts/bricolage.woff2', 'fonts/bricolage-ext.woff2', 'fonts/figtree.woff2', 'fonts/figtree-ext.woff2', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/pets-180.png', 'icons/pets-192.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE && x !== 'home-key').map(x => caches.delete(x)))).then(() => self.clients.claim())));
// With no message inside, it is the evening reminder. Dad's come with details, locked so only his phone can read them.
self.addEventListener('push', e => {
  let say = null;
  try { say = e.data ? e.data.json() : null; } catch (err) {}
  if (say && say.day) return e.waitUntil(dayWords(say).then(b => self.registration.showNotification(say.t, { body: b, icon: 'icons/icon-192.png', tag: 'day', data: 'day' })));
  e.waitUntil(say && say.t ? self.registration.showNotification(say.t, { body: say.b, icon: say.i === 'pets' ? 'icons/pets-192.png' : 'icons/icon-192.png' })
    : self.registration.showNotification('Time to water your garden', { body: 'How was today? Log what you spent, even if it was nothing.', icon: 'icons/icon-192.png', tag: 'evening' }));
});
// The 10 pm note lists the day's payments. The phone asks his private sheet for them itself. If that is slow, it says only to look.
async function dayWords(say) {
  const ctl = new AbortController(), limit = setTimeout(() => ctl.abort(), 9000);
  try {
    const key = await (await (await caches.open('home-key')).match('home-key')).json();
    const j = JSON.parse(await (await fetch(key.api, { method: 'POST', signal: ctl.signal, body: JSON.stringify({ code: key.code }) })).text());
    const list = j.spends.filter(x => x.d === say.day && !['cardbill', 'own', 'topup', 'logged', 'refund', 'got', 'meal', 'salary', 'before', 'owed'].includes(x.cat)), rs = n => '₹' + Math.round(n).toLocaleString('en-IN');
    if (!list.length) return 'No payments came in today. Tap if something is missing.';
    return `${list.length === 1 ? '1 payment' : list.length + ' payments'}, ${rs(list.reduce((a, x) => a + x.amt, 0))}. Tap to add details.\n` + list.slice(0, 5).map(x => `${x.shop || 'Spend'} ${rs(x.amt)}${x.detail ? ', ' + x.detail : x.cat === 'unsorted' ? ', to sort' : ''}`).join('\n') + (list.length > 5 ? `\nand ${list.length - 5} more` : '');
  } catch (err) { return say.b; } finally { clearTimeout(limit); }
}
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const day = e.notification.data === 'day';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(open => {
    if (!open.length) return self.clients.openWindow(day ? './#day' : './');
    if (day) open[0].postMessage('day');
    return open[0].focus();
  }));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  // always checks with the site for a newer file, because a phone may otherwise keep an old one for 10 minutes
  const fresh = () => fetch(e.request, { cache: 'no-cache' });
  e.respondWith(Promise.resolve().then(fresh).catch(() => fetch(e.request)).then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
