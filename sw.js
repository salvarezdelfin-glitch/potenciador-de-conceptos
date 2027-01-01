// Guarda la app para abrir rápido y sin conexión; los datos siempre vienen de Supabase.
const CACHE = 'potenciador-mydeoysv';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icon.svg', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== 'pc-pesado' && k !== 'pc-fotos').map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  // datos móviles: modelos, escenarios, ilustraciones y librerías se guardan una vez y ya no se vuelven a bajar
  const pesado = (u.origin === location.origin && /\/(modelos|escenarios)\//.test(u.pathname)) || /(^|\.)(jsdelivr\.net|cdnjs\.cloudflare\.com|unpkg\.com|fonts\.googleapis\.com|fonts\.gstatic\.com)$/.test(u.hostname) || (u.hostname === 'sebastianalvarezdelfin.github.io' && u.pathname.startsWith('/portafolio/img/'));
  if (e.request.method === 'GET' && pesado) {
    e.respondWith(caches.open('pc-pesado').then(c => c.match(e.request.url).then(r => r || fetch(e.request.url, { mode: 'cors' }).then(n => { if (n.ok) c.put(e.request.url, n.clone()); return n; }).catch(() => fetch(e.request)))));
    return;
  }
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // la app: red primero (siempre la versión nueva), caché si no hay internet
  e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(CACHE).then(k => k.put(e.request, c)); return r; })
    .catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
});
