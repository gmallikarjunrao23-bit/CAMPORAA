// Only the public fallback is stored. Never cache API traffic or session pages.
const cacheName = "campora-offline-v1";
const fallback = new URL("offline.html", self.registration.scope).href;
self.addEventListener("install", (event) =>
  event.waitUntil(caches.open(cacheName).then((cache) => cache.add(fallback))),
);
self.addEventListener("activate", (event) =>
  event.waitUntil(self.clients.claim()),
);
self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (
    req.method !== "GET" ||
    req.mode !== "navigate" ||
    !req.url.startsWith(self.registration.scope)
  )
    return;
  event.respondWith(
    fetch(req).catch(async () =>
      (await caches.open(cacheName)).match(fallback),
    ),
  );
});
