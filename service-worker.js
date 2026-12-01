const CACHE_NAME = 'vishwkarma-static-v1';

const PRECACHE_ASSETS = [
  './manifest.json',
  './assets/css/style.css',
  './assets/css/mobile-app.css',
  './assets/css/software-download.css',
  './assets/js/app.js',
  './assets/icons/icon-192x192.png',
  './assets/icons/icon-512x512.png',
  './assets/icons/icon-maskable-512x512.png',
  './assets/icons/apple-touch-icon.png'
];

// Never cache PHP documents, auth/session routes, admin panels, APIs, uploads, or dynamic query requests
const STATIC_ASSET_EXT = /\.(css|js|png|jpe?g|webp|svg|ico|woff2?|ttf|json)$/i;
const SENSITIVE_OR_DYNAMIC = /(\.php(\?|$)|\/(admin|api|ajax|login|register|logout|dashboard|profile|discussion|student-chat|upgrade|verify-email|forgot-password|reset-password|maintenance)(\/|$|\.)|uploads\/)/i;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.allSettled(PRECACHE_ASSETS.map((url) => cache.add(url)))
    )
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((names) =>
      Promise.all(
        names
          .filter((name) => name !== CACHE_NAME && name.startsWith('vishwkarma-static-'))
          .map((name) => caches.delete(name))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  let url;
  try {
    url = new URL(req.url);
  } catch (_) {
    return;
  }

  // Only handle same-origin HTTP(S) static assets; let PHP, navigations, and third-party scripts pass through
  if (url.origin !== self.location.origin) return;
  if (req.mode === 'navigate') return;
  if (SENSITIVE_OR_DYNAMIC.test(url.pathname)) return;
  if (!STATIC_ASSET_EXT.test(url.pathname)) return;

  event.respondWith(
    caches.match(req).then((cached) => {
      const networkFetch = fetch(req)
        .then((res) => {
          if (res && res.status === 200 && res.type === 'basic') {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => cached);

      return cached || networkFetch;
    })
  );
});
