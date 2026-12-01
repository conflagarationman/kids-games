// Offline support: cache everything, serve from cache, refresh in the background when online.
// All the games share one site, so only clear out this game's own old caches.
const CACHE = 'count-it-v2';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png', './cover.svg',
  '../shared/KidsRounded.woff2', '../shared/grownup.js', '../shared/grownup.css', '../shared/kidkit.js', '../shared/kidkit.css',
  '../shared/art/apple.png', '../shared/art/strawberry.png', '../shared/art/star.png', '../shared/art/balloon.png', '../shared/art/fish.png', '../shared/art/blossom.png', '../shared/art/cookie.png', '../shared/art/ladybug.png', '../shared/art/car.png', '../shared/art/cupcake.png', '../shared/art/point.png',
  '../shared/animals/duck.png', '../shared/animals/frog.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE && k.startsWith('count-it-')).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.open(CACHE).then(async cache => {
    const cached = await cache.match(e.request, { ignoreSearch: true });
    const fresh = fetch(e.request).then(res => { if (res.ok) cache.put(e.request, res.clone()); return res; }).catch(() => null);
    return cached || (await fresh) || cache.match('./index.html');
  }));
});
