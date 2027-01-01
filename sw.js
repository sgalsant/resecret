// Permite jugar sin conexión. Con red se usa siempre la versión publicada; sin ella, la última guardada.
// El prefijo evita tocar cachés de otras aplicaciones del mismo dominio.
const PREFIJO = 'resecret-', CACHE = PREFIJO + '2';
const ARCHIVOS = ['./', 'index.html', 'motor.js', 'progreso.js', 'manifest.webmanifest', 'externo/qrcode.js', 'externo/rubik.woff2', 'iconos/icono-180.png', 'iconos/icono-192.png', 'iconos/icono-512.png', 'iconos/icono-mascara-512.png'];

self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(ARCHIVOS.map(a => new Request(a, { cache: 'reload' })))).then(() => self.skipWaiting())));

self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIJO) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || !r.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE), guardada = () => c.match(r, { ignoreSearch: true });
    const red = fetch(r, { cache: 'no-cache' }).then(x => { if (x.ok) e.waitUntil(c.put(r.url.split(/[?#]/)[0], x.clone())); return x; });
    // Si la red tarda más de 4 segundos, se usa la copia guardada.
    const tarde = new Promise(ok => setTimeout(ok, 4000)).then(guardada);
    try { return await Promise.race([red, tarde.then(x => x || red)]); } catch { return await guardada() || Response.error(); }
  })());
});
