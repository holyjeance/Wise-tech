/* Service worker de Wise-tech : le site s'ouvre sans connexion après une première visite.
   Page et fichiers : on affiche tout de suite la copie enregistrée, puis on la met à jour
   en arrière-plan. Une modification du site apparaît donc à l'ouverture suivante.
   Pour repartir d'un cache propre, changez VERSION. */
const VERSION = 'wise-tech-2027-01-02b';
const CORE = [
  './index.html',
  './manifest.webmanifest',
  './pwa.js',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png'
];
const FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(VERSION)
      .then((cache) => cache.addAll(CORE.map((url) => new Request(url, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const sameOrigin = url.origin === self.location.origin;
  if (req.mode === 'navigate' && sameOrigin) {
    event.respondWith(showPage(event));
  } else if (sameOrigin || FONT_HOSTS.includes(url.hostname)) {
    event.respondWith(cacheThenUpdate(event));
  }
});

async function showPage(event) {
  const cache = await caches.open(VERSION);
  const cached = await cache.match('./index.html');
  const refresh = fetch(new Request('./index.html', { cache: 'no-cache' })).then((res) => {
    if (res.ok) cache.put('./index.html', res.clone()).catch(() => {});
    return res;
  });
  if (cached) {
    event.waitUntil(refresh.catch(() => {}));
    return cached;
  }
  return refresh.catch(() => new Response(
    '<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<title>Hors ligne</title><body style="font-family:sans-serif;padding:2rem"><h1>Wise-tech</h1>' +
    '<p>Vous êtes hors ligne. Reconnectez-vous, puis rechargez la page.</p></body></html>',
    { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
  ));
}

async function cacheThenUpdate(event) {
  const cache = await caches.open(VERSION);
  const cached = await cache.match(event.request);
  const refresh = fetch(event.request).then((res) => {
    if (res.ok || res.type === 'opaque') cache.put(event.request, res.clone()).catch(() => {});
    return res;
  });
  if (cached) {
    event.waitUntil(refresh.catch(() => {}));
    return cached;
  }
  return refresh;
}
