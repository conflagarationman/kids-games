// Offline support: cache everything, serve from cache, refresh in the background when online.
// All the games share one site, so only clear out this game's own old caches.
const CACHE = 'little-band-v13';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png', '../shared/KidsRounded.woff2', '../shared/grownup.js', '../shared/grownup.css',
  './sounds/piano-60.mp3', './sounds/piano-63.mp3', './sounds/piano-66.mp3', './sounds/piano-69.mp3', './sounds/piano-72.mp3', './sounds/piano-75.mp3', './sounds/piano-78.mp3', './sounds/piano-81.mp3', './sounds/piano-84.mp3', './sounds/bells-60.mp3', './sounds/bells-63.mp3', './sounds/bells-66.mp3', './sounds/bells-69.mp3', './sounds/bells-72.mp3', './sounds/bells-75.mp3', './sounds/bells-78.mp3', './sounds/bells-81.mp3', './sounds/bells-84.mp3', './sounds/guitar-60.mp3', './sounds/guitar-63.mp3', './sounds/guitar-66.mp3', './sounds/guitar-69.mp3', './sounds/guitar-72.mp3', './sounds/guitar-75.mp3', './sounds/guitar-78.mp3', './sounds/guitar-81.mp3', './sounds/guitar-84.mp3', './sounds/horn-60.mp3', './sounds/horn-63.mp3', './sounds/horn-66.mp3', './sounds/horn-69.mp3', './sounds/horn-72.mp3', './sounds/horn-75.mp3', './sounds/horn-78.mp3', './sounds/horn-81.mp3', './sounds/horn-84.mp3',
  '../shared/art/piano.png', '../shared/art/bell.png', '../shared/art/guitar.png', '../shared/art/trumpet.png', '../shared/art/drum.png', '../shared/art/clap.png', '../shared/art/star.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE && k.startsWith('little-band-')).map(k => caches.delete(k))))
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
