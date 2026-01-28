/**
 * Service Worker (sw.js)
 * Enables PWA Offline Support and caching for key assets.
 * Cache Strategy: Cache First, Fallback to Network.
 */
const CACHE_NAME = "rodrigo-weather-v1";
const urlsToCache = ["/", "/index.html", "/manifest.json"];

self.addEventListener("install", (event) => {
    self.skipWaiting();
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            return cache.addAll(urlsToCache);
        })
    );
});

self.addEventListener("fetch", (event) => {
    event.respondWith(
        caches.match(event.request).then((response) => {
            return response || fetch(event.request);
        })
    );
});
