// Each worker keeps its own scope, asset paths and cache prefix.
function setupOffline(cacheName, prefix, files) {
  self.addEventListener('install', e => {
    e.waitUntil(caches.open(cacheName).then(c => c.addAll(files)).then(() => self.skipWaiting()));
  });
  self.addEventListener('activate', e => {
    e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== cacheName && k.startsWith(prefix)).map(k => caches.delete(k))))
      .then(() => self.clients.claim()));
  });
  self.addEventListener('fetch', e => {
    if (e.request.method !== 'GET') return;
    const cache = caches.open(cacheName);
    const fresh = fetch(e.request).catch(() => null);

    // Keep the worker alive through the write without delaying a cache hit.
    e.waitUntil(fresh.then(res => {
      if (!res || !res.ok) return;
      const copy = res.clone();
      return cache.then(c => c.put(e.request, copy));
    }).catch(err => console.warn('Cache refresh failed', err)));

    e.respondWith(cache.then(async c => {
      const response = await c.match(e.request, { ignoreSearch: true }) || await fresh;
      if (response) return response;
      if (e.request.mode === 'navigate') return c.match('./index.html');
      return Response.error();
    }));
  });
}
