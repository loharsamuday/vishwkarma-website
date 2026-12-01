const CACHE_NAME = 'study-dashboard-static-v2';

// Security & session guard: never cache PHP pages, login sessions, admin panels, APIs, or dynamic query requests
const STATIC_ASSET_EXT = /\.(css|js|png|jpe?g|webp|svg|ico|woff2?|ttf|json)$/i;
const SENSITIVE_OR_DYNAMIC = /(\.php(\?|$)|\/(admin|ajax|login|register|logout|profile|dashboard|my-memory|revision|daily-|study-|write-story)(\/|$|\.)|uploads\/)/i;

// Install event
self.addEventListener('install', event => {
  self.skipWaiting();
});

// Activate event - clean up old caches (including legacy v1 cache that stored dynamic HTML)
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// Fetch event - Cache static assets only; always go network-only for PHP, auth, admin & dynamic routes
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;

  let url;
  try {
    url = new URL(req.url);
  } catch (_) {
    return;
  }

  if (url.origin !== self.location.origin) return;
  if (req.mode === 'navigate') return;
  if (SENSITIVE_OR_DYNAMIC.test(url.pathname)) return;
  if (!STATIC_ASSET_EXT.test(url.pathname)) return;

  event.respondWith(
    caches.match(req).then(cached => {
      const netFetch = fetch(req)
        .then(response => {
          if (response && response.status === 200 && response.type === 'basic') {
            const responseToCache = response.clone();
            caches.open(CACHE_NAME).then(cache => {
              cache.put(req, responseToCache);
            });
          }
          return response;
        })
        .catch(() => cached);

      return cached || netFetch;
    })
  );
});

// --- BACKGROUND SYNC LOGIC ---

function openDB() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open('StudyAppDB', 1);
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

self.addEventListener('sync', event => {
    if (event.tag === 'sync-offline-actions') {
        event.waitUntil(syncOfflineActions());
    }
});

async function syncOfflineActions() {
    try {
        const db = await openDB();
        const tx = db.transaction('offlineActions', 'readonly');
        const store = tx.objectStore('offlineActions');
        
        const request = store.getAll();
        
        request.onsuccess = async () => {
            const actions = request.result;
            for (let action of actions) {
                const bodyParams = new URLSearchParams();
                for (const key in action.data) {
                    bodyParams.append(key, action.data[key]);
                }

                try {
                    const response = await fetch(action.url, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/x-www-form-urlencoded'
                        },
                        body: bodyParams.toString()
                    });
                    
                    if (response.ok || response.status === 302) {
                        // Delete successfully synced action
                        const delTx = db.transaction('offlineActions', 'readwrite');
                        delTx.objectStore('offlineActions').delete(action.id);
                    }
                } catch(err) {
                    console.error('Failed to sync action:', err);
                }
            }
            
            // Trigger a push notification to tell user sync is complete
            if (actions.length > 0 && self.registration && self.registration.showNotification) {
                 self.registration.showNotification("Offline Sync Complete", {
                     body: actions.length + " saved actions were just synced with the server!"
                 });
            }
        };
    } catch (e) {
        console.error('IndexedDB Error in SW:', e);
    }
}
