/* Service worker della Lern-App: la tiene sul telefono anche senza rete.
   La pagina si chiede prima alla rete (cosi' gli aggiornamenti arrivano subito), il resto alla cache.
   6e32a951a2 cambia a ogni build: la cache vecchia viene buttata. */
var CACHE = 'polnisch-6e32a951a2';
var FILES = ['./', './index.html', './manifest.webmanifest', './fonts/Nunito.ttf',
  './icon-192.png', './icon-512.png', './apple-touch-icon.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var pagina = req.mode === 'navigate' || /\/(index\.html)?$/.test(new URL(req.url).pathname);
  if (pagina) {
    e.respondWith(fetch(req).then(function (r) {
      var copia = r.clone();
      caches.open(CACHE).then(function (c) { c.put('./index.html', copia); });
      return r;
    }).catch(function () { return caches.match('./index.html'); }));
    return;
  }
  e.respondWith(caches.match(req).then(function (r) { return r || fetch(req); }));
});
