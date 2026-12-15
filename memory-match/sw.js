// Offline support: cache everything, serve from cache, refresh in the background when online.
// All the games share one site, so only clear out this game's own old caches.
const CACHE = 'memory-match-v3';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png', './cover.svg',
  '../shared/KidsRounded.woff2', '../shared/grownup.js', '../shared/grownup.css', '../shared/kidkit.js', '../shared/kidkit.css',
  '../shared/art/star.png', '../shared/art/speaker.png', '../shared/art/point.png',
  '../shared/animals/bear.png', '../shared/animals/bee.png', '../shared/animals/cat.png', '../shared/animals/chicken.png', '../shared/animals/cow.png', '../shared/animals/crocodile.png', '../shared/animals/dinosaur.png', '../shared/animals/dog.png', '../shared/animals/duck.png', '../shared/animals/elephant.png', '../shared/animals/frog.png', '../shared/animals/giraffe.png', '../shared/animals/hippo.png', '../shared/animals/horse.png', '../shared/animals/lion.png', '../shared/animals/monkey.png', '../shared/animals/owl.png', '../shared/animals/panda.png', '../shared/animals/penguin.png', '../shared/animals/pig.png', '../shared/animals/rabbit.png', '../shared/animals/sheep.png', '../shared/animals/snake.png', '../shared/animals/whale.png', '../shared/animals/zebra.png'];

importScripts('../shared/offline.js');
setupOffline(CACHE, 'memory-match-', FILES);
