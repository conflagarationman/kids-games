// Offline support: cache everything, serve from cache, refresh in the background when online.
// All the games share one site, so only clear out this game's own old caches.
const CACHE = 'bubble-pop-v17';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png', '../shared/KidsRounded.woff2', '../shared/grownup.js', '../shared/grownup.css',
  '../shared/animals/dog.png', '../shared/animals/cow.png', '../shared/animals/pig.png', '../shared/animals/duck.png', '../shared/animals/frog.png', '../shared/animals/horse.png', '../shared/animals/owl.png', '../shared/animals/monkey.png', '../shared/animals/chicken.png', '../shared/animals/elephant.png', '../shared/animals/snake.png', '../shared/animals/bear.png', '../shared/animals/whale.png', '../shared/animals/rabbit.png', '../shared/animals/penguin.png', '../shared/animals/giraffe.png', '../shared/animals/panda.png', '../shared/animals/zebra.png', '../shared/animals/hippo.png', '../shared/animals/crocodile.png', '../shared/animals/cat.png', '../shared/animals/lion.png', '../shared/animals/sheep.png', '../shared/animals/bee.png', '../shared/animals/dinosaur.png',
  '../shared/art/point.png', '../shared/art/crown.png', '../shared/art/magnet.png', '../shared/art/turtle.png', '../shared/art/boom.png', '../shared/art/bubbles.png', '../shared/art/magnifier.png', '../shared/art/palette.png', '../shared/art/abc.png', '../shared/art/numbers.png', '../shared/art/star.png', '../shared/art/book.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE && k.startsWith('bubble-pop-')).map(k => caches.delete(k))))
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
