// Offline support: cache everything, serve from cache, refresh in the background when online.
// All the games share one site, so only clear out this game's own old caches.
const CACHE = 'magic-paint-v16';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png', '../shared/KidsRounded.woff2', '../shared/grownup.js', '../shared/grownup.css',
  '../shared/animals/dog.png', '../shared/animals/cow.png', '../shared/animals/pig.png', '../shared/animals/duck.png', '../shared/animals/frog.png', '../shared/animals/rabbit.png', '../shared/animals/bear.png', '../shared/animals/penguin.png', '../shared/animals/monkey.png', '../shared/animals/panda.png', '../shared/animals/elephant.png', '../shared/animals/giraffe.png', '../shared/animals/cat.png', '../shared/animals/lion.png', '../shared/animals/dinosaur.png',
  '../shared/art/point.png', '../shared/art/frame.png', '../shared/art/paintbrush.png',
  '../shared/art/star.png', '../shared/art/heart.png', '../shared/art/purple-circle.png', '../shared/art/blue-diamond.png', '../shared/art/yellow-circle.png', '../shared/art/green-square.png', '../shared/art/red-triangle.png', '../shared/art/orange-heart.png', '../shared/art/blossom.png', '../shared/art/sunflower.png', '../shared/art/tulip.png', '../shared/art/rainbow.png', '../shared/art/sun.png', '../shared/art/moon.png', '../shared/art/apple.png', '../shared/art/strawberry.png', '../shared/art/butterfly.png', '../shared/art/ladybug.png', '../shared/art/mushroom.png', '../shared/art/leaf.png', '../shared/art/car.png', '../shared/art/fire-truck.png', '../shared/art/bus.png', '../shared/art/tractor.png', '../shared/art/train.png', '../shared/art/airplane.png', '../shared/art/helicopter.png', '../shared/art/sailboat.png', '../shared/art/rocket.png', '../shared/animals/whale.png', '../shared/art/tropical-fish.png', '../shared/art/fish.png', '../shared/art/octopus.png', '../shared/art/crab.png', '../shared/art/dolphin.png', '../shared/art/turtle.png', '../shared/art/shell.png', '../shared/art/ice-cream.png', '../shared/art/cupcake.png', '../shared/art/donut.png', '../shared/art/cookie.png', '../shared/art/cherries.png', '../shared/art/banana.png', '../shared/art/watermelon.png', '../shared/art/snowflake.png', '../shared/art/snowman.png', '../shared/art/xmas-tree.png', '../shared/art/gift.png', '../shared/art/glowing-star.png', '../shared/art/planet.png', '../shared/art/comet.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE && k.startsWith('magic-paint-')).map(k => caches.delete(k))))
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
