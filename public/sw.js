const CACHE_NAME = 'streamhub-ui-v1';
const ASSETS_TO_CACHE = [
  '/',
  '/manifest.json',
  '/favicon.ico',
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE);
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);

  // Bypass cache completely for dynamic live streaming chunks or custom methods
  if (
    url.pathname.endsWith('.m3u8') || 
    url.pathname.endsWith('.ts') || 
    e.request.method !== 'GET'
  ) {
    e.respondWith(fetch(e.request));
    return;
  }

  // Network-first caching strategy for static pages and scripts
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        // Only cache valid GET responses
        if (res.status === 200) {
          const resClone = res.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(e.request, resClone);
          });
        }
        return res;
      })
      .catch(() => {
        return caches.match(e.request).then((cachedRes) => {
          if (cachedRes) return cachedRes;
          // Return generic response if no cache match
          return new Response('Offline Content Unavailable', { status: 503, statusText: 'Service Unavailable' });
        });
      })
  );
});
