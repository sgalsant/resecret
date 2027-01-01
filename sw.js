// Permite jugar sin conexión. Con red se usa siempre la versión publicada; sin ella, la última guardada.
// El prefijo evita tocar cachés de otras aplicaciones del mismo dominio.
const PREFIJO = 'resecret-', CACHE = PREFIJO + '4';
const ARCHIVOS = ['./', 'index.html', 'motor.js', 'progreso.js', 'sala.js', 'manifest.webmanifest', 'externo/qrcode.js', 'externo/rubik.woff2', 'iconos/icono-180.png', 'iconos/icono-192.png', 'iconos/icono-512.png', 'iconos/icono-mascara-512.png'];
// Fotos y cámaras de la sala (unos 3 MB). Se guardan después: si falla alguna, el juego se instala igual.
const SALA = ['sala/final.webp', ...[['f', 0, 6], ['m', 1, 12], ['d', 1, 5]].flatMap(([c, a, b]) => Array.from({ length: b - a + 1 }, (_, i) => `sala/${c}${a + i}.webp`)), ...[1, 2, 3, 4].flatMap(i => [`sala/cam${i}.webp`, `sala/cam${i}.webm`, `sala/cam${i}.mp4`])];

self.addEventListener('install', e => {
  const c = caches.open(CACHE);
  e.waitUntil(c.then(c => c.addAll(ARCHIVOS.map(a => new Request(a, { cache: 'reload' })))).then(() => Promise.allSettled(SALA.map(a => c.then(c => c.add(a))))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIJO) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || !r.url.startsWith(self.registration.scope) || r.headers.has('range')) return; // los vídeos por partes van directos a la red
  e.respondWith((async () => {
    const c = await caches.open(CACHE), guardada = () => c.match(r, { ignoreSearch: true });
    const red = fetch(r, { cache: 'no-cache' }).then(x => { if (x.ok) e.waitUntil(c.put(r.url.split(/[?#]/)[0], x.clone())); return x; });
    // Si la red tarda más de 4 segundos, se usa la copia guardada.
    const tarde = new Promise(ok => setTimeout(ok, 4000)).then(guardada);
    try { return await Promise.race([red, tarde.then(x => x || red)]); } catch { return await guardada() || Response.error(); }
  })());
});
