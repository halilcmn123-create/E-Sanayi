/* Çevrimdışı çalışma: uygulama dosyaları önbellekten, diğerleri ağdan. Yeni sürüm yayınlarken V değerini artırın. */
const V = "ar-v190";
const SHELL = ["./", "./index.html", "./css/style.css", "./fonts/roboto-latin-400-normal.woff2", "./fonts/roboto-latin-ext-400-normal.woff2", "./fonts/roboto-latin-500-normal.woff2", "./fonts/roboto-latin-ext-500-normal.woff2", "./fonts/roboto-latin-700-normal.woff2", "./fonts/roboto-latin-ext-700-normal.woff2", "./fonts/source-sans-3-latin-400-normal.woff2", "./fonts/source-sans-3-latin-ext-400-normal.woff2", "./fonts/source-sans-3-latin-600-normal.woff2", "./fonts/source-sans-3-latin-ext-600-normal.woff2", "./fonts/source-sans-3-latin-700-normal.woff2", "./fonts/source-sans-3-latin-ext-700-normal.woff2", "./js/data.js", "./js/tsb.js", "./js/eski.js", "./js/video.js", "./js/haberler.js", "./js/bakim.js", "./js/ek.js", "./js/genel.js", "./js/baslik.js", "./js/genel-video.js", "./js/araba-video.js", "./js/arac.js", "./js/agac.js", "./js/araba-sayi.js", "./js/alt.js", "./js/diger.js", "./js/kodlar.js", "./js/model-veri.js", "./js/arama.js", "./js/parca-veri.js", "./js/parca.js", "./js/konu.js", "./js/logo.js", "./js/firsat.js", "./js/ismak.js", "./js/ismak-veri.js", "./js/ev.js", "./js/ev-veri.js", "./js/moto-veri.js", "./js/simge.js", "./js/app.js", "./manifest.webmanifest", "./gizlilik.html", "./icons/icon-192.png", "./icons/icon-512.png", "./icons/icon-maskable-512.png", "./icons/apple-touch-icon.png"];

self.addEventListener("install", e => e.waitUntil(caches.open(V).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting())));

self.addEventListener("activate", e => e.waitUntil(
  caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith("ar-") && k !== V).map(k => caches.delete(k))))
    .then(() => self.clients.claim())
));

/* Hızlı açılış: uygulama dosyaları telefondaki kopyadan gelir. Yeni sürüm (V değişince) arkada iner; app.js sayfayı kendisi yeniler (ya da düğme gösterir). */
const KABUK = new Set(SHELL.map(u => new URL(u, self.location).pathname));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  const ag = () => fetch(e.request.url, { cache: "no-cache" }).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(V).then(c => c.put(e.request, copy)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })
    .then(m => m || (e.request.mode === "navigate" ? caches.match("./index.html") : Response.error())));
  e.respondWith(KABUK.has(u.pathname)
    ? caches.open(V).then(c => c.match(e.request, { ignoreSearch: true })).then(m => m || ag())
    : ag());
});
