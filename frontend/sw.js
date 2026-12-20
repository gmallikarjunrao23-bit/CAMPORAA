// Docker replaces this release tag with a digest of the static files on each build.
const scope = self.registration.scope;
const prefix = "campora-static-" + new URL(scope).pathname + ":";
const cacheName = prefix + "release-v2";
const fallback = new URL("offline.html", scope).href;

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(cacheName);
      await cache.add(new Request(fallback, { cache: "reload" }));
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter(
            (key) =>
              (key.startsWith(prefix) && key !== cacheName) ||
              key === "campora-offline-v1",
          )
          .map((key) => caches.delete(key)),
      );
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (
    request.method !== "GET" ||
    !request.url.startsWith(scope) ||
    request.headers.has("authorization") ||
    request.headers.has("range")
  )
    return;
  const path = new URL(request.url).pathname.slice(
    new URL(scope).pathname.length,
  );
  if (/^api(?:\/|$)/i.test(path)) return;
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request, { cache: "no-store" }).catch(async () =>
        (await caches.open(cacheName)).match(fallback),
      ),
    );
    return;
  }

  // Only public, same-origin assets are eligible. Session HTML always goes online.
  if (!/^(?:assets|css|js|vendor)\//.test(path)) return;
  const cached = caches
    .open(cacheName)
    .then((cache) => cache.match(request))
    .catch(() => null);
  const fresh = fetch(request);
  event.waitUntil(
    fresh
      .then(async (response) => {
        if (
          response.status !== 200 ||
          response.redirected ||
          /private|no-store/i.test(response.headers.get("cache-control") || "")
        )
          return;
        const copy = response.clone();
        const cache = await caches.open(cacheName);
        await cache.put(request, copy);
      })
      .catch(() => {}),
  );
  event.respondWith(cached.then((hit) => hit || fresh));
});
