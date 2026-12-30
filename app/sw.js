// Primero internet (precios al dia); si no hay senal, lo ultimo guardado en el celular.
const CAJA = 'huellitas-app-1';
const BASE = ['./', 'datos.js', 'logo.webp', 'bano.webp', 'icono-192.png', 'manifest.webmanifest'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CAJA).then(c => c.addAll(BASE))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('huellitas-app') && k !== CAJA).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (/\/fotos\d\.js$/.test(u.pathname)) {  // las fotos cambian de version (?v=), asi que la guardada sirve siempre
    e.respondWith(caches.open(CAJA).then(async c => {
      const ya = await c.match(e.request); if (ya) return ya;
      const r = await fetch(e.request);
      if (r.ok) { for (const k of await c.keys()) if (new URL(k.url).pathname === u.pathname) await c.delete(k); await c.put(e.request, r.clone()); }
      return r;
    }));
    return;
  }
  const clave = e.request.mode === 'navigate' ? './' : e.request;
  e.respondWith(fetch(e.request.url, {cache: 'no-cache'}).then(r => { if (r.ok) { const copia = r.clone(); e.waitUntil(caches.open(CAJA).then(c => c.put(clave, copia))); } return r; })
    .catch(() => caches.match(clave).then(r => r || Response.error())));
});
