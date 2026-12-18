/* Resenha BMP — Service Worker (offline app shell) */
const CACHE = 'resenha-bmp-v30';
const ASSETS = [
  './',
  './index.html',
  './criar-clube.html',
  './css/criar-clube.css',
  './js/criar-clube.js',
  './manifest.webmanifest',
  './css/app.css',
  './assets/bola-menu.webp',
  './assets/campinho.webp',
  './assets/campinho.png',
  './assets/publicidade/LEIA-ME.txt',
  './js/rules.js',
  './js/data.js',
  './js/store.js',
  './js/ui.js',
  './js/app.js',
  './js/views/login.js',
  './js/views/inicio.js',
  './js/views/escalacao.js',
  './js/views/resenha.js',
  './js/views/parciais.js',
  './js/views/jogos.js',
  './js/views/ligas.js',
  './js/views/config.js',
  './icons/favicon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/maskable-512.png',
  './icons/apple-touch-icon.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req).catch(() => caches.match('./index.html'))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((cached) => {
      const fresh = fetch(req)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => cached);
      return cached || fresh;
    })
  );
});
