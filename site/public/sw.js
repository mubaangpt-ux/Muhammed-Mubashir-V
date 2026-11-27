const PAGE_CACHE = "mubaan-pages-v1";
const OLD_CACHES = ["site-static-v5", "site-dynamic-v5"];

self.addEventListener("install", (event) => event.waitUntil(self.skipWaiting()));

self.addEventListener("activate", (event) => {
  event.waitUntil(Promise.all([
    self.clients.claim(),
    ...OLD_CACHES.map((name) => caches.delete(name)),
  ]));
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  const lastSegment = url.pathname.split("/").filter(Boolean).at(-1) ?? "";
  const wantsPage = request.mode === "navigate" || (request.destination === "" && !lastSegment.includes("."));
  if (request.method !== "GET" || url.origin !== self.location.origin || url.search || !wantsPage) return;

  const network = fetch(request);
  event.respondWith(network.catch(async () => {
    const cache = await caches.open(PAGE_CACHE);
    return (await cache.match(request))
      ?? (request.mode === "navigate" ? await cache.match("/") : undefined)
      ?? Response.error();
  }));
  event.waitUntil(network.then((response) => {
    if (response.ok && response.headers.get("content-type")?.includes("text/html")) {
      const copy = response.clone();
      return caches.open(PAGE_CACHE).then((cache) => cache.put(request, copy));
    }
  }).catch(() => {}));
});
