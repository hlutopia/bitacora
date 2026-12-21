// sw.js - Service Worker para cacheo offline
const CACHE_NAME = 'bitacora-palito-v2';
const urlsToCache = [
  './',
  './index.html',
  'https://cdn.jsdelivr.net/npm/localforage@1.10.0/dist/localforage.min.js'
];

// Instalar: cachea los recursos críticos
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('Cacheando recursos:', urlsToCache);
        return cache.addAll(urlsToCache);
      })
      .catch((err) => console.warn('Error cacheando:', err))
  );
  self.skipWaiting();
});

// Activar: limpia caches viejos
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((name) => name !== CACHE_NAME)
          .map((name) => caches.delete(name))
      );
    })
  );
  self.clients.claim();
});

// Fetch: responde desde cache si no hay internet
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        // Si está en cache, úsalo
        if (response) {
          return response;
        }
        // Si no, intenta la red
        return fetch(event.request).then((networkResponse) => {
          // Si la respuesta es válida, guárdala en cache para la próxima
          if (networkResponse && networkResponse.status === 200) {
            const responseClone = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(event.request, responseClone);
            });
          }
          return networkResponse;
        }).catch(() => {
          // Si falla la red y no está en cache, retorna página en blanco
          return new Response('Offline', { status: 503 });
        });
      })
  );
});
