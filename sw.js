// Copia de la app para que abra sin conexión. Cada versión se baja entera antes de sustituir a la anterior.
// VERSION la pone `node pruebas/version.js` a partir del contenido de los archivos: no se escribe a mano.
const VERSION = "992e4eb2";
const CACHE = "lexus-" + VERSION;
const APP = ["index.html", "pantallas.css", "simulador.css", "radio.js", "pantallas.js", "simulador.js", "manifest.json",
  "letra/jost-latin-200-normal.woff2", "letra/jost-latin-300-normal.woff2", "letra/jost-latin-400-normal.woff2",
  "iconos/icono-192.png", "iconos/icono-512.png", "iconos/apple-touch-icon.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(APP.map(f => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting()));
});
// Solo se borran copias viejas de ESTA app: las demás de jc7190.github.io comparten el mismo espacio
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(l => Promise.all(l.filter(k => k.startsWith("lexus-") && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const raiz = new URL(self.registration.scope), url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== raiz.origin || !url.pathname.startsWith(raiz.pathname)) return;
  const archivo = url.pathname.slice(raiz.pathname.length) || "index.html";
  if (!APP.includes(archivo)) return;
  e.respondWith(caches.open(CACHE).then(c => c.match(archivo)).then(r => r || fetch(e.request)));
});
