/**
 * Service Worker (sw.js)
 * Enables PWA Offline Support and caching for key assets.
 * Cache Strategy: 
 * - HTML: Network First (Freshness)
 * - Assets: Cache First (Speed)
 */
const CACHE_NAME = "rodrigo-weather-v2";
const urlsToCache = ["/", "/index.html", "/manifest.json"];

// INSTALL: Cache core files
self.addEventListener("install", (event) => {
    self.skipWaiting(); // Force activation immediately
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            console.log("[SW] Caching core assets");
            return cache.addAll(urlsToCache);
        })
    );
});

// ACTIVATE: Clean up old caches
self.addEventListener("activate", (event) => {
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cache) => {
                    if (cache !== CACHE_NAME) {
                        console.log("[SW] Clearing old cache:", cache);
                        return caches.delete(cache);
                    }
                })
            );
        })
    );
    self.clients.claim(); // Take control of open clients
});

// FETCH: Smart Strategy
self.addEventListener("fetch", (event) => {
    const request = event.request;

    // STRATEGY 1: Network First for HTML (Navigation)
    // Ensures user always gets the latest version of the app
    if (request.mode === "navigate") {
        event.respondWith(
            fetch(request)
                .then((networkResponse) => {
                    return caches.open(CACHE_NAME).then((cache) => {
                        cache.put(request, networkResponse.clone());
                        return networkResponse;
                    });
                })
                .catch(() => {
                    return caches.match(request); // Fallback to offline cache
                })
        );
        return;
    }

    // STRATEGY 2: Cache First for Assets (Images, JS, CSS)
    // Speeds up loading by using cached version if available
    event.respondWith(
        caches.match(request).then((cachedResponse) => {
            if (cachedResponse) {
                return cachedResponse;
            }
            return fetch(request).then((networkResponse) => {
                // Optional: Dynamic caching for new assets could go here
                return networkResponse;
            });
        })
    );
});
