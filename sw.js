const C = 'mk2-night-v13';
const F = ['./', 'index.html', 'three.min.js', 'THIRD-PARTY-NOTICES.txt', 'manifest.json', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(C);
    await c.addAll(F);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== C).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const net = fetch(e.request).then(res => {
    if (res && res.ok) {
      caches.open(C).then(c => c.put(e.request, res.clone())).catch(() => {});
    }
    return res;
  }).catch(() => null);
  e.waitUntil(net);
  e.respondWith((async () => {
    const cached = await caches.match(e.request, { ignoreSearch: true });
    return cached || (await net) || Response.error();
  })());
});
