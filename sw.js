// Network first, so updates arrive right away; the cache keeps the game playable offline.
const CACHE = 'city-swing-v7';
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./', 'index.html', 'three.min.js', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png']))); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(CACHE).then(k => k.put(e.request, c)).catch(() => {}); return r; }).catch(() => caches.match(e.request)));
});
