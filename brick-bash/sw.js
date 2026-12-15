// Offline support: cache everything, serve from cache, refresh in the background when online.
// All the games share one site, so only clear out this game's own old caches.
const CACHE = 'brick-bash-v3';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png', './cover.svg', './art/brick-r.png', './art/brick-o.png', './art/brick-y.png', './art/brick-g.png', './art/brick-b.png', './art/brick-p.png', './art/brick-k.png', './art/paddle.png', './art/star.png', '../shared/KidsRounded.woff2', '../shared/grownup.js', '../shared/grownup.css', '../shared/art/star.png', '../shared/art/rainbow.png', '../shared/art/point.png'];

importScripts('../shared/offline.js');
setupOffline(CACHE, 'brick-bash-', FILES);
