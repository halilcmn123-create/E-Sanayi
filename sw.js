/* Çevrimdışı çalışma: önce ağ, olmazsa önbellek. Yeni sürüm yayınlarken V değerini artırın. */
const V = "ar-v100";
const SHELL = ["./", "./index.html", "./css/style.css", "./fonts/nunito-latin-400-normal.woff2", "./fonts/nunito-latin-600-normal.woff2", "./fonts/nunito-latin-700-normal.woff2", "./fonts/nunito-latin-800-normal.woff2", "./fonts/nunito-latin-ext-400-normal.woff2", "./fonts/nunito-latin-ext-600-normal.woff2", "./fonts/nunito-latin-ext-700-normal.woff2", "./fonts/nunito-latin-ext-800-normal.woff2", "./js/data.js", "./js/tsb.js", "./js/eski.js", "./js/video.js", "./js/haberler.js", "./js/bakim.js", "./js/ek.js", "./js/genel.js", "./js/baslik.js", "./js/genel-video.js", "./js/araba-video.js", "./js/arac.js", "./js/agac.js", "./js/araba-sayi.js", "./js/alt.js", "./js/kodlar.js", "./js/parca-veri.js", "./js/parca.js", "./js/ev.js", "./js/ev-veri.js", "./js/moto-veri.js", "./js/app.js", "./manifest.webmanifest", "./gizlilik.html", "./icons/icon-192.png", "./icons/icon-512.png", "./icons/icon-maskable-512.png", "./icons/apple-touch-icon.png"];

self.addEventListener("install", e => e.waitUntil(caches.open(V).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting())));

self.addEventListener("activate", e => e.waitUntil(
  caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith("ar-") && k !== V).map(k => caches.delete(k))))
    .then(() => self.clients.claim())
));

self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  e.respondWith(
    fetch(e.request.url, { cache: "no-cache" }).then(r => {
      if (r.ok) { const copy = r.clone(); caches.open(V).then(c => c.put(e.request, copy)); }
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true })
      .then(m => m || (e.request.mode === "navigate" ? caches.match("./index.html") : Response.error())))
  );
});
