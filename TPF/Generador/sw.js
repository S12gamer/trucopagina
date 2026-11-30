/**
 * sw.js
 * ─────────────────────────────────────────────────────────
 * Service Worker ÚNICO de la PWA. Lo comparten las dos páginas:
 *   - index.html       (genformevs · Generador de Formatos)
 *   - genportevs.html  (Generador de Portafolios)
 *
 * Objetivo: que ambas funcionen SIN CONEXIÓN con solo haberlas
 * abierto una vez en línea, sin necesidad de instalar la app.
 * Al abrir cualquiera de las dos páginas se registra este SW,
 * y en su instalación se precachea TODO (las dos páginas, sus
 * scripts, librerías, fuentes, plantillas y el CDN de Quill).
 * ─────────────────────────────────────────────────────────
 */

// Sube este número cada vez que cambies archivos precacheados
// para forzar que los usuarios reciban la versión nueva.
const CACHE_VERSION = 'v4';
const CACHE_NAME = `reportes-app-${CACHE_VERSION}`;

/* ── Archivos propios (mismo origen) ── */
const APP_SHELL = [
  './',
  // genformevs
  './index.html',
  './styles.css',
  './app.js',
  './pwa.js',
  './equipos.js',
  './materias.js',
  './competencias.js',
  './ocultar.js',
  './imagenes.js',
  './editor-visual.js',
  './pdf.js',
  './teclado.js',
  // genportevs
  './genportevs.html',
  './plantilla.js',
  // PWA
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png',
  // librerías locales (compartidas)
  './libs/FileSaver.min.js',
  './libs/jszip.min.js',
  './libs/pizzip.min.js',
  './libs/pdf-lib.min.js',
  './libs/pdf.min.js',
  './libs/pdf.worker.min.js',
  './libs/heic2any.min.js',
  // fuentes locales
  './fonts/fonts.css',
  './fonts/dm-mono-latin-400-normal.woff2',
  './fonts/dm-mono-latin-500-normal.woff2',
  './fonts/dm-sans-latin-300-normal.woff2',
  './fonts/dm-sans-latin-400-normal.woff2',
  './fonts/dm-sans-latin-500-normal.woff2',
  './fonts/dm-sans-latin-600-normal.woff2',
  './fonts/dm-sans-latin-700-normal.woff2',
  './fonts/playfair-display-latin-400-italic.woff2',
  './fonts/playfair-display-latin-400-normal.woff2',
  './fonts/playfair-display-latin-700-normal.woff2',
  './fonts/playfair-display-latin-900-normal.woff2',
];

/* ── CDN que aún usa genformevs (Quill). Cross-origin sin CORS → 'no-cors' ── */
const CDN_ASSETS = [
  'https://cdn.jsdelivr.net/npm/quill@2.0.2/dist/quill.snow.css',
  'https://cdn.jsdelivr.net/npm/quill@2.0.2/dist/quill.js',
];

/* ── Plantilla .docx de genformevs (descargada de GitHub en tiempo de ejecución) ──
   Si en app.js agregas más materias en githubUrls, añade aquí su URL. */
const TEMPLATE_ASSETS = [
  'https://raw.githubusercontent.com/s12gamer/gxdasnz/main/Formato%20vacio%20form2.docx',
];

const PRECACHE_URLS = [...APP_SHELL, ...CDN_ASSETS, ...TEMPLATE_ASSETS];

/* Orígenes externos cuyas respuestas sí se guardan en caché al vuelo.
   Cualquier otro (p. ej. Firebase de rastreo) pasa directo a la red. */
const CACHEABLE_HOSTS = [
  'cdn.jsdelivr.net',
  'cdnjs.cloudflare.com',
  'unpkg.com',
  'raw.githubusercontent.com',
  'fonts.googleapis.com',
  'fonts.gstatic.com',
];

// Si la red tarda más que esto y hay copia en caché, se abre la copia.
const NAV_TIMEOUT_MS = 3500;

/* ── INSTALL: precachea todo ── */
self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);

      // Se cachea uno por uno: si UN recurso falla no se cae todo el precache.
      await Promise.allSettled(
        PRECACHE_URLS.map(async (url) => {
          try {
            const isCDN = CDN_ASSETS.includes(url);
            const req = isCDN
              ? new Request(url, { mode: 'no-cors' })
              : new Request(url, { cache: 'reload' }); // evita copias viejas del caché HTTP
            const res = await fetch(req);
            if (res.ok || res.type === 'opaque') await cache.put(url, res);
            else console.warn('[SW] Respuesta no válida al precachear:', url, res.status);
          } catch (err) {
            console.warn('[SW] No se pudo precachear:', url, err);
          }
        })
      );

      self.skipWaiting();
    })()
  );
});

/* ── ACTIVATE: limpia caches de versiones anteriores ── */
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(
        names
          .filter((name) => name.startsWith('reportes-app-') && name !== CACHE_NAME)
          .map((name) => caches.delete(name))
      );
      await self.clients.claim();
    })()
  );
});

/* ── FETCH ── */
self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  const mismoOrigen = url.origin === self.location.origin;

  // Navegación (abrir/recargar cualquiera de las dos páginas)
  if (request.mode === 'navigate') {
    if (mismoOrigen) event.respondWith(navegar(event));
    return;
  }

  // Recursos: solo los propios y los de CDN conocidos
  if (mismoOrigen || CACHEABLE_HOSTS.includes(url.hostname)) {
    event.respondWith(staleWhileRevalidate(event));
  }
});

/* Clave de caché de una página: sin ?query ni #hash (p. ej. index.html?tr=123
   debe abrir la copia de index.html). */
function claveDePagina(request) {
  const u = new URL(request.url);
  u.search = '';
  u.hash = '';
  return u.href;
}

async function navegar(event) {
  const { request } = event;
  const cache = await caches.open(CACHE_NAME);
  const clave = claveDePagina(request);

  // Red: se intenta siempre para traer la versión más nueva y refrescar la copia.
  const red = fetch(request).then((res) => {
    if (res && res.ok) cache.put(clave, res.clone());
    return res;
  });
  event.waitUntil(red.catch(() => {}));

  const enCache = await cache.match(clave);

  // Primera visita (aún sin copia): hay que esperar a la red.
  if (!enCache) {
    try { return await red; } catch (err) { return paginaDeRespaldo(cache, clave); }
  }

  // Hay copia: gana la red si responde bien y a tiempo; si no, la copia.
  // (Sin conexión el fetch falla al instante, así que abre de inmediato.)
  const espera = new Promise((r) => setTimeout(() => r(null), NAV_TIMEOUT_MS));
  const res = await Promise.race([
    red.then((r) => (r && (r.ok || r.type === 'opaqueredirect') ? r : null)).catch(() => null),
    espera,
  ]);
  return res || enCache;
}

// Sin copia exacta de la página pedida y sin red: se abre la app (nunca la página equivocada
// si la solicitada sí está guardada).
async function paginaDeRespaldo(cache, clave) {
  return (
    (await cache.match(clave)) ||
    (await cache.match(new URL('./index.html', self.registration.scope).href)) ||
    Response.error()
  );
}

async function staleWhileRevalidate(event) {
  const { request } = event;
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(request);

  const networkFetch = fetch(request)
    .then((response) => {
      // Guarda respuestas válidas (200 normales u "opacas" de CDN sin CORS).
      if (response && (response.ok || response.type === 'opaque')) {
        cache.put(request, response.clone());
      }
      return response;
    })
    .catch(() => undefined);

  event.waitUntil(networkFetch);

  if (cached) return cached;
  return (await networkFetch) || Response.error();
}
