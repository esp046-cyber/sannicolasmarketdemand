/* San Nicolas Market Guide — service worker. Bump VERSION on each release. */
const VERSION = "v1.0.0";
const SHELL = "sn-shell-" + VERSION;
const RUNTIME = "sn-runtime-" + VERSION;
const PRECACHE = [
  "./", "./index.html", "./offline.html", "./manifest.webmanifest",
  "./css/styles.css", "./js/app.js", "./js/data-products.js", "./js/data-guides.js",
  "./favicon.ico", "./favicon.svg", "./apple-touch-icon.png",
  "./icons/icon-72.png", "./icons/icon-96.png", "./icons/icon-128.png", "./icons/icon-144.png",
  "./icons/icon-152.png", "./icons/icon-192.png", "./icons/icon-384.png", "./icons/icon-512.png",
  "./icons/icon-maskable-192.png", "./icons/icon-maskable-512.png",
  "./icons/favicon-16x16.png", "./icons/favicon-32x32.png", "./images/og-image.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(SHELL).then((c) => c.addAll(PRECACHE)));
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k.startsWith("sn-") && k !== SHELL && k !== RUNTIME).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") self.skipWaiting();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.mode === "navigate") {
    event.respondWith((async () => {
      try {
        const net = await fetch(req);
        const c = await caches.open(RUNTIME); c.put(req, net.clone());
        return net;
      } catch (e) {
        return (await caches.match(req, { ignoreSearch: true })) || (await caches.match("./index.html")) || (await caches.match("./offline.html"));
      }
    })());
    return;
  }

  /* stale-while-revalidate for same-origin assets and data */
  event.respondWith((async () => {
    const cached = await caches.match(req);
    const refresh = fetch(req).then(async (res) => {
      if (res && res.ok) { const c = await caches.open(RUNTIME); c.put(req, res.clone()); }
      return res;
    }).catch(() => null);
    if (cached) { refresh.catch(() => {}); return cached; }
    const res = await refresh;
    return res || (req.destination === "document" ? caches.match("./offline.html") : Response.error());
  })());
});
