// Sin señal: guarda la última versión vista de la carta y la abre si no hay internet.
const C = "menu212-v1";
self.addEventListener("install", (e) => { self.skipWaiting(); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== C).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(C);
    try {
      const res = await Promise.race([fetch(r), new Promise((_, no) => setTimeout(no, 6000))]);
      if (res && res.ok && res.type === "basic") cache.put(r, res.clone());
      return res;
    } catch (_) {
      const hit = await cache.match(r, { ignoreSearch: true });
      if (hit) return hit;
      if (r.mode === "navigate") { const home = await cache.match("/", { ignoreSearch: true }); if (home) return home; }
      return Response.error();
    }
  })());
});
