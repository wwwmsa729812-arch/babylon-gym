// بابل جيم: keeps the app working without internet. Version e7f8ef548c05
const CACHE = "babylon-gym-e7f8ef548c05";
const FILES = ["./", "./manifest.webmanifest", "./img/app/icon-192.png", "./img/app/icon-512.png", "./img/app/maskable-192.png", "./img/app/maskable-512.png", "./img/app/apple-touch-icon.png"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith("babylon-gym-") && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  if (req.mode === "navigate") {
    // The newest page when the site answers well and quickly. Otherwise (no internet, the site
    // down or answering with an error, or internet so slow it takes over 4 seconds) the saved copy.
    e.respondWith((async () => {
      const saved = await caches.match("./");
      const fresh = fetch(req).then((res) => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put("./", copy)); }
        return res;
      });
      if (!saved) return fresh;
      const slow = new Promise((resolve) => setTimeout(() => resolve(null), 4000));
      const res = await Promise.race([fresh.catch(() => null), slow]);
      return res && res.ok ? res : saved;
    })());
    return;
  }
  e.respondWith(caches.match(req).then((hit) => hit || fetch(req)));
});
