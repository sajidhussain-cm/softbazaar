/* SoftBazaar service worker.
   Strategy, deliberately conservative:
   - Static brand assets and product icons: cache-first (they change
     rarely and are versioned by deploys of this file's CACHE name).
   - Page navigations: network-first, falling back to the cached page
     when offline — the store is always freshest online.
   - Everything else (API, admin, the /get/ download gateway): never
     intercepted, never cached. Downloads and form posts must always
     hit the network exactly as the site intends. */
const CACHE = "softbazaar-v1";
const PRECACHE = ["/brand-mark.png", "/favicon-32.png", "/manifest.webmanifest"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(PRECACHE)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function isStaticAsset(url) {
  return (
    url.pathname.startsWith("/icons/") ||
    url.pathname.startsWith("/icons-pwa/") ||
    url.pathname.startsWith("/_next/static/") ||
    url.pathname === "/brand-mark.png" ||
    url.pathname === "/og-image.png" ||
    /^\/favicon-\d+\.png$/.test(url.pathname)
  );
}

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET" || url.origin !== self.location.origin) return;
  if (
    url.pathname.startsWith("/api/") ||
    url.pathname.startsWith("/admin") ||
    url.pathname.startsWith("/get/")
  ) {
    return; // never intercept
  }

  if (isStaticAsset(url)) {
    event.respondWith(
      caches.match(event.request).then(
        (hit) =>
          hit ||
          fetch(event.request).then((res) => {
            const copy = res.clone();
            caches.open(CACHE).then((cache) => cache.put(event.request, copy));
            return res;
          })
      )
    );
    return;
  }

  if (event.request.mode === "navigate") {
    event.respondWith(
      fetch(event.request)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put(event.request, copy));
          return res;
        })
        .catch(() => caches.match(event.request))
    );
  }
});
