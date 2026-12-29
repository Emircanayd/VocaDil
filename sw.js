/* VocaDil offline shell. The IndexedDB name stays compatible with the earlier Kelime Defterim PWA. */
const CACHE_NAME = 'vocadil-shell-v1.5-navigation-render-optimization-heart-pulse';
const APP_SHELL = [
  './',
  './index.html',
  './styles.css',
  './db.js',
  './app.js',
  './manifest.webmanifest',
  './data/vocadil-initial-backup.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(APP_SHELL);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((key) => (key.startsWith('kelime-defterim-') || key.startsWith('vocadil-')) && key !== CACHE_NAME).map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    try {
      // Network-first keeps published updates fresh; the cache is the offline fallback.
      const response = await fetch(request, { cache: 'no-cache' });
      if (response && response.ok && response.type === 'basic') {
        await cache.put(request, response.clone());
        return response;
      }
      const cached = await cache.match(request, { ignoreSearch: true });
      return cached || response;
    } catch (error) {
      const cached = await cache.match(request, { ignoreSearch: true });
      if (cached) return cached;
      if (request.mode === 'navigate') {
        return (await cache.match('./index.html')) || new Response('VocaDil çevrimdışı ve bu sayfa henüz önbelleğe alınmamış.', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
      }
      throw error;
    }
  })());
});
