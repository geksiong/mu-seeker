/* Network first, cache as the fallback: always current online, still works offline. */
const NAME = 'seeker-4';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'css/style.css',
  ...['content', 'core', 'library/texts', 'library/essays', 'library/beside', 'library', 'inquire', 'sit', 'explore', 'app'].map(f => `js/${f}.js`),
  ...['latin-500', 'latin-ext-500', 'latin-700', 'latin-ext-700'].map(f => `fonts/shippori-mincho-${f}-normal.woff2`),
  ...['latin-400', 'latin-ext-400', 'latin-700', 'latin-ext-700'].map(f => `fonts/zen-kaku-gothic-new-${f}-normal.woff2`),
  'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('seeker-') && k !== NAME).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(NAME).then(c => c.put(e.request, copy))); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || Response.error())));
});
