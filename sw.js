// Service worker — lets the simulator install as an app and open quickly.
// It caches the page shell, but always lets the live AI requests pass through.
// You do not need to edit this file.

const CACHE = "er-psych-sim-v1";
const SHELL = ["/", "/index.html", "/manifest.json", "/icon-192.png", "/icon-512.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);

  // NEVER cache the AI calls — always go to the network so patients respond live.
  if (url.pathname.startsWith("/.netlify/functions/")) {
    return; // let the browser handle it normally
  }

  // For everything else: try cache first, fall back to network.
  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request))
  );
});
