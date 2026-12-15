// Offline support: cache everything, serve from cache, refresh in the background when online.
// All the games share one site, so only clear out this game's own old caches.
const CACHE = 'count-it-v6';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png', './cover.svg',
  '../shared/KidsRounded.woff2', '../shared/grownup.js', '../shared/grownup.css', '../shared/kidkit.js', '../shared/kidkit.css',
  '../shared/art/apple.png', '../shared/art/strawberry.png', '../shared/art/star.png', '../shared/art/balloon.png', '../shared/art/fish.png', '../shared/art/blossom.png', '../shared/art/cookie.png', '../shared/art/ladybug.png', '../shared/art/car.png', '../shared/art/cupcake.png', '../shared/art/point.png',
  '../shared/animals/duck.png', '../shared/animals/frog.png'];

importScripts('../shared/offline.js');
setupOffline(CACHE, 'count-it-', FILES);
