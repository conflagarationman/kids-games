// Offline support: cache everything, serve from cache, refresh in the background when online.
// All the games share one site, so only clear out this game's own old caches.
const CACHE = 'web-hero-v13';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png', './matter.min.js', './cover.svg', '../shared/KidsRounded.woff2', '../shared/grownup.js', '../shared/grownup.css',
  '../shared/art/star.png', '../shared/art/point.png'];

importScripts('../shared/offline.js');
setupOffline(CACHE, 'web-hero-', FILES);
