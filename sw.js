// Network first, so updates arrive right away; the cache keeps the versions playable offline. Whipline's art comes in as each area is played.
const CACHE = 'city-swing-v69', FILES = ['./', 'index.html', 'v1/', 'v2/', 'v2/look-cardboard.js', 'v3/', 'v3/interface/look.js', 'v3/interface/ui.js', 'v3/interface/sfx.js', 'whipline.jpg', 'new.jpg', 'old.jpg', 'three.min.js', 'manifest.webmanifest', 'whipline-180.png', 'whipline-192.png', 'whipline-512.png', 'whipline-maskable-512.png', 'icon-180.png', 'icon-192.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('city-swing-') && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request, e.request.mode === 'navigate' ? { cache: 'no-cache' } : {}).then(r => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(k => k.put(e.request, c)).catch(() => {}); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
