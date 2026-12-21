const C = 'mk2-v3';
const F = ['./', 'index.html', 'manifest.json', 'icon-192.png', 'icon-512.png'];
const CDN = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(C);
    await c.addAll(F);
    try { await c.add(new Request(CDN, { mode: 'cors' })); } catch (_) {}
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
