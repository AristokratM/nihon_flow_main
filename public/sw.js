// Komorebi Minimal Network-First Service Worker
// Keeps app updates, Supabase auth, and Pro subscription status always fresh
// while satisfying browser PWA installability criteria.

const CACHE_NAME = 'komorebi-runtime-v1';

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;

  // Never intercept non-GET requests (mutations, checkout calls, auth)
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  // Never cache cross-origin API calls (Supabase, Creem, Google Fonts, etc.)
  if (url.origin !== self.location.origin) return;

  // Skip dev/HMR or API endpoints
  if (
    url.pathname.startsWith('/api/') ||
    url.pathname.startsWith('/@') ||
    url.pathname.includes('hot-update')
  ) {
    return;
  }

  // Network-first strategy: always load fresh app & subscription state when online,
  // falling back to cache only if the user is offline.
  event.respondWith(
    fetch(request)
      .then((networkResponse) => {
        if (
          networkResponse &&
          networkResponse.status === 200 &&
          networkResponse.type === 'basic'
        ) {
          const responseClone = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(request, responseClone).catch(() => {});
          });
        }
        return networkResponse;
      })
      .catch(async () => {
        const cached = await caches.match(request);
        if (cached) return cached;
        if (request.mode === 'navigate') {
          const cachedIndex = await caches.match('/');
          if (cachedIndex) return cachedIndex;
        }
        return new Response('Offline', {
          status: 503,
          statusText: 'Service Unavailable',
        });
      })
  );
});
