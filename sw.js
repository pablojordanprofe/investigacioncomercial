/* Proyecto PJP · service worker · versión 20261228-215952
   Guarda la portada, las unidades (siguen cifradas) y las tipografías para usar la web sin conexión.
   Páginas: primero la red (para ver siempre lo último) y, si no hay conexión, la copia guardada. */
const V = 'pjo-20261228-215952';
const CORE = ["./", "index.html", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png", "icons/favicon-32.png", "fonts/archivo-latin-ext.woff2", "fonts/archivo-latin.woff2", "fonts/caveat-latin-ext.woff2", "fonts/caveat-latin.woff2", "fonts/fuentes.css", "fonts/newsreader-italic-latin-ext.woff2", "fonts/newsreader-italic-latin.woff2", "fonts/newsreader-latin-ext.woff2", "fonts/newsreader-latin.woff2", "fonts/spacemono-400-latin-ext.woff2", "fonts/spacemono-400-latin.woff2", "fonts/spacemono-700-latin-ext.woff2", "fonts/spacemono-700-latin.woff2", "soluciones.html", "ut1.html", "ut10.html", "ut11.html", "ut12.html", "ut2.html", "ut3.html", "ut4.html", "ut5.html", "ut6.html", "ut7.html", "ut8.html", "ut9.html"];

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(V);
    await c.addAll(CORE.map(u => new Request(u, { cache: 'reload' })));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    /* solo las copias de esta web: en el mismo dominio puede haber otras */
    for (const k of await caches.keys()) if (k.startsWith('pjo-') && k !== V) await caches.delete(k);
    await self.clients.claim();
  })());
});

const conTiempo = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('lento')), ms))]);

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(V), clave = url.origin + url.pathname;
    if (url.pathname.includes('/fonts/')) { const f = await c.match(clave); if (f) return f; }
    try {
      const r = await conTiempo(fetch(req), 6000);
      if (r.ok) c.put(clave, r.clone());
      return r;
    } catch (err) {
      return (await c.match(clave)) || (await caches.match(req, { ignoreSearch: true }))
        || (req.mode === 'navigate' ? await c.match(new URL('index.html', self.registration.scope).href) : undefined)
        || new Response('Sin conexión', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
    }
  })());
});
