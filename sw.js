/* Offline: eerst netwerk (zodat updates direct binnenkomen), anders de bewaarde versie. */
const CACHE = "eva-sportplan-v74";
const CORE = ["./", "./index.html", "./css/app.css", "./data/exercises.js", "./data/recipes.js", "./data/weeks.js", "./data/blocks.js", "./js/ui.js", "./js/state.js", "./js/sync.js", "./js/week.js", "./js/routines.js", "./js/logger.js", "./js/growth.js", "./js/moves.js", "./js/pages.js", "./js/player.js", "./data/media.js", "./data/library.js", "./js/library.js", "./js/food.js", "./js/export.js", "./js/backup.js", "./js/main.js", "./js/boot.js", "./fonts/cormorant-garamond.woff2", "./fonts/cormorant-garamond-italic.woff2", "./fonts/inter.woff2", "./img/havermout.jpg", "./img/bliss.jpg", "./img/kwarkbakje.jpg", "./manifest.json", "./icon-180.png", "./icon-192.png", "./icon-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  // Video's en stilstaande beelden: de browser haalt ze zelf op (video gebruikt deelverzoeken, die kan de cache niet bewaren)
  if (new URL(e.request.url).pathname.includes("/media/")) return;
  e.respondWith(
    fetch(e.request).then(r => {
      if (r && (r.ok || r.type === "opaque")) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(m => m || (e.request.mode === "navigate" ? caches.match("./index.html") : undefined)))
  );
});
