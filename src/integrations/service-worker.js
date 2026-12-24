/* Template: the quoted placeholders are filled in by offline.ts at build time.
   Pages: network first, so visitors see the latest. Built assets have a hash in their name, so cache first. */
const CACHE = 'seeker-' + '__VERSION__';
const FILES = '__FILES__';

self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('seeker-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())
));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  /* ignoreVary: servers often send "Vary: Origin", which would hide cached scripts and fonts */
  const cached = () => caches.match(e.request, { ignoreSearch: true, ignoreVary: true });
  e.respondWith(url.pathname.startsWith('__ASSETS__')
    ? cached().then(r => r || fetch(e.request))
    : fetch(e.request).catch(() => cached().then(r => r || Response.error())));
});
