const CACHE = "macau-property-dominion-v84";
const ASSETS = ["./", "./index.html", "./styles.css?v=84", "./multiplayer.js?v=84", "./app.js?v=84", "./manifest.webmanifest?v=84", "./icon.svg?v=23"];
self.addEventListener("install", event => event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS)).then(() => self.skipWaiting())));
self.addEventListener("activate", event => event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", event => event.respondWith(caches.match(event.request).then(hit => hit || fetch(event.request))));
