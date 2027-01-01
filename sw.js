const CACHE = "macau-property-dominion-v87";
const ASSETS = ["./", "./index.html", "./styles.css?v=86", "./multiplayer.js?v=86", "./app.js?v=86", "./manifest.webmanifest?v=86", "./icon.svg?v=23", "./macau-landmarks-hero-v1.png", "./audio/macau-city-walk.mp3?v=87"];
self.addEventListener("install", event => event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS)).then(() => self.skipWaiting())));
self.addEventListener("activate", event => event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  if (request.mode === "navigate") {
    event.respondWith(fetch(request).catch(() => caches.match("./index.html")));
  } else {
    event.respondWith(caches.match(request).then(hit => hit || fetch(request)));
  }
});
