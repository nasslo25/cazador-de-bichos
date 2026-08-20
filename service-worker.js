// Define un nombre de caché único para esta aplicación
const CACHE_NAME = 'cazando-bichitos-pwa-v2';

// Archivos básicos para el funcionamiento offline
const urlsToCache = [
  './',
  './index.html',
  './manifest.json',
  './icono.png',
  './logofirma.png'
];

// Evento de instalación: Almacena los recursos iniciales
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('Cache abierta con éxito. Guardando archivos...');
        return cache.addAll(urlsToCache);
      })
  );
  self.skipWaiting();
});

// Evento de activación: Limpia cachés antiguos si hay actualizaciones
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheName !== CACHE_NAME) {
            console.log('Borrando caché antigua:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// Evento de Fetch (Petición de red): Estrategia "Cache First, falling back to Network"
self.addEventListener('fetch', event => {
  // Ignorar peticiones a servicios externos pesados como MediaPipe en la caché agresiva,
  // permitiendo que el navegador las maneje naturalmente o fallando con gracia si no hay red
  if (event.request.url.includes('cdn.jsdelivr.net') || event.request.url.includes('unpkg.com')) {
      return; 
  }

  event.respondWith(
    caches.match(event.request)
      .then(response => {
        // Devuelve el archivo desde caché si existe
        if (response) {
          return response;
        }
        // Si no está en caché, lo busca en internet
        return fetch(event.request);
      })
  );
});