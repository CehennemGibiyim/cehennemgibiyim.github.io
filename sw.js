// Önce ağdan dener (her zaman güncel), çevrimdışıysa son kaydedilen kopyayı gösterir.
const CACHE = 'portfolio-v6';
const keyFor = (req) => {
  const url = new URL(req.url);
  return url.origin === location.origin ? url.pathname : req;
};
const offlineResponse = () => new Response('Offline', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll([
    './', 'index.html', 'manifest.webmanifest', 'data.json', 'stats.json', 'icon-192.png', 'icon-512.png',
    'assets/icon-64.png', 'assets/portrait.jpg', 'assets/apple-touch-icon.jpg', 'assets/qrcode.js', 'assets/app.js'
  ])).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith((async () => {
    let response;
    try {
      response = await fetch(req);
    } catch {
      const cached = await caches.match(req) || await caches.match(keyFor(req));
      if (cached) return cached;
      if (req.mode === 'navigate') {
        const shell = await caches.match('index.html');
        if (shell) return shell;
      }
      return offlineResponse();
    }
    if (response.ok && response.type === 'basic') {
      try {
        const copy = response.clone();
        const cache = await caches.open(CACHE);
        await cache.put(keyFor(req), copy);
      } catch { /* ağ yanıtı cache yazılamasa da kullanılabilir */ }
    }
    return response;
  })());
});
