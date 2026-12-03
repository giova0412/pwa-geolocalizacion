// Paso 7: Registro y caché en sw.js
// Asegura que el cascarón de la aplicación cargue incluso con conectividad intermitente.

const CACHE_NAME = 'geopwa-v4';
const ASSETS = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './manifest.json',
  './icon-192.png'
];

// Instalación: guarda el cascarón (app shell) en caché
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(ASSETS)));
  self.skipWaiting();
});

// Activación: elimina cachés de versiones anteriores
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Fetch: primero caché, si no existe va a la red y guarda una copia
// (así también quedan disponibles Leaflet y los mosaicos del mapa ya vistos)
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;

  e.respondWith(
    caches.match(e.request).then((cacheada) => {
      if (cacheada) return cacheada;

      return fetch(e.request)
        .then((respuesta) => {
          if (respuesta && (respuesta.ok || respuesta.type === 'opaque')) {
            const copia = respuesta.clone();
            caches.open(CACHE_NAME).then((c) => c.put(e.request, copia));
          }
          return respuesta;
        })
        .catch(() => {
          // Sin red: si era una navegación, devolvemos el index.html cacheado
          if (e.request.mode === 'navigate') return caches.match('./index.html');
        });
    })
  );
});
