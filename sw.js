// Offline support for the home page (and the unlisted pages under it): cache everything, serve from cache,
// refresh in the background when online. Each game has its own sw.js with a narrower scope, which takes over
// inside that game's folder; the home page registers all of them, so one visit online makes every game work offline.
// All the games share one site, so only clear out the home page's own old caches.
const CACHE = 'home-v10';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png',
  './shared/KidsRounded.woff2', './shared/grownup.js', './shared/grownup.css',
  './bubble-pop/cover.svg', './bubble-pop/icon-192.png', './magic-paint/cover.svg', './magic-paint/icon-192.png',
  './little-band/cover.svg', './little-band/icon-192.png', './web-hero/cover.svg', './web-hero/icon-192.png',
  './brick-bash/cover.svg', './brick-bash/icon-192.png', './memory-match/cover.svg', './memory-match/icon-192.png', './count-it/cover.svg', './count-it/icon-192.png',
  './trim-the-tree/cover.svg', './trim-the-tree/icon-192.png',
  './verses/', './verses/index.html'];

importScripts('./shared/offline.js');
setupOffline(CACHE, 'home-', FILES);
