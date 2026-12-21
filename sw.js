const cacheName = 'life-numbers-b2c6731974633e';
const startPage = new URL('./', self.registration.scope).href;

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const response = await fetch(startPage, {cache: 'no-store'});
    if (!response.ok || !(await response.clone().text()).includes('id="life-reader"')) {
      throw new Error('首页暂不可用');
    }
    const cache = await caches.open(cacheName);
    await cache.put(startPage, response);
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith('life-numbers-') && key !== cacheName).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const request = event.request;
  const address = new URL(request.url);
  if (request.method !== 'GET' || address.origin !== self.location.origin) return;
  if (![startPage, startPage+'index.html'].includes(address.origin+address.pathname)) return;
  event.respondWith((async () => {
    const cached = await caches.match(startPage, {cacheName});
    try {
      const online = await fetch(request, {signal: AbortSignal.timeout(4500)});
      if (online.ok && (await online.clone().text()).includes('id="life-reader"')) return online;
      return cached || online;
    } catch {
      return cached || Response.error();
    }
  })());
});
