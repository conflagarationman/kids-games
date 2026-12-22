// Offline support: cache everything, serve from cache, refresh in the background when online.
// All the games share one site, so only clear out this game's own old caches.
const CACHE = 'trim-the-tree-v1';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png', './cover.svg',
  '../shared/KidsRounded.woff2', '../shared/grownup.js', '../shared/grownup.css', '../shared/kidkit.js', '../shared/kidkit.css',
  '../shared/art/star.png', '../shared/art/point.png', '../shared/art/snowman.png',
  '../shared/animals/dog.png', '../shared/animals/cat.png', '../shared/animals/penguin.png', '../shared/animals/bear.png', '../shared/animals/rabbit.png', '../shared/animals/owl.png', '../shared/animals/panda.png', '../shared/animals/elephant.png', '../shared/animals/monkey.png', '../shared/animals/duck.png', '../shared/animals/sheep.png', '../shared/animals/pig.png'];

importScripts('../shared/offline.js');
setupOffline(CACHE, 'trim-the-tree-', FILES);
