const cachePrefix = 'bartnick-spanisch-';
const cacheName = cachePrefix + 'v2';
const scope = self.registration.scope;
const assets = [
  './',
  'einstellungen.html',
  'manifest.webmanifest',
  'app.css',
  'app.js',
  'quiz.js',
  'settings.js',
  'reference.js',
  'conjugation.js',
  'verb-data.js',
  'example-data.js',
  'example.js',
  'coast.jpg',
  'apple-touch-icon.png',
  'icon-192.png',
  'icon-512.png'
];
const assetURLs = assets.map(path => new URL(path, scope).href);
const cachedURLs = new Set(assetURLs);

async function prepareOffline() {
  const cache = await caches.open(cacheName);
  if ((await Promise.all(assetURLs.map(url => cache.match(url)))).every(Boolean)) return;
  await cache.addAll(assetURLs.map(url => new Request(url, { cache: 'reload' })));
}

self.addEventListener('install', event => {
  event.waitUntil(prepareOffline().then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(cachePrefix) && key !== cacheName)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => {
  if (event.data?.type !== 'spanisch-check-cache') return;
  event.waitUntil(prepareOffline().then(
    () => event.source?.postMessage({ type: 'spanisch-cache-status', ready: true }),
    () => event.source?.postMessage({ type: 'spanisch-cache-status', ready: false })
  ));
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (!url.href.startsWith(scope)) return;
  url.search = '';
  const key = url.href === new URL('index.html', scope).href ? scope : url.href;
  if (!cachedURLs.has(key)) return;

  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    return await cache.match(key) || fetch(event.request);
  })());
});
