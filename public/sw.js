self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open("nexus-static-v1").then((cache) =>
      cache.addAll(["/", "/offline", "/manifest.webmanifest", "/icons/icon-192.png"])
    )
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== "nexus-static-v1").map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  // Never cache auth, account, admin, checkout, api, or order flows
  if (/^\/(api|account|admin|checkout|login|register)/.test(url.pathname)) {
    event.respondWith(fetch(req));
    return;
  }
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open("nexus-static-v1").then((cache) => cache.put(req, copy));
          return res;
        })
        .catch(async () => {
          const cached = await caches.match(req);
          return cached || caches.match("/offline");
        })
    );
    return;
  }
  event.respondWith(
    caches.match(req).then((cached) => cached || fetch(req).then((res) => {
      if (res.ok && (url.pathname.startsWith("/icons/") || url.pathname === "/manifest.webmanifest")) {
        const copy = res.clone();
        caches.open("nexus-static-v1").then((cache) => cache.put(req, copy));
      }
      return res;
    }).catch(() => cached))
  );
});
