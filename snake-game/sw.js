const PREFIX = 'lsong-arcade-snake-';
const CACHE = PREFIX + '3';
const ENTRY = './index.html';
const FILES = [ENTRY, './style.css?v=1', './game.js?v=1', './engine.js',
  './manifest.webmanifest?art=50dbfc3ec98a', './icons/icon.svg?art=796908a23591', './icons/icon-180.png?art=4f6e5dc858ce', './icons/icon-192.png?art=1cb6f5bd05a9', './icons/icon-512.png?art=90b7c4016de6', './icons/icon-maskable-512.png?art=5f6437d9eab9'];
const scope = new URL(self.registration.scope);
const allowed = new Set(FILES.map(path => new URL(path, scope).href));

self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const key of await caches.keys()) {
    if (key.startsWith(PREFIX) && key !== CACHE) await caches.delete(key);
  }
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  const page = e.request.mode === 'navigate' && url.origin === scope.origin &&
    (url.pathname === scope.pathname || url.pathname === new URL(ENTRY, scope).pathname);
  if (!page && !allowed.has(url.href)) return;
  e.respondWith(fetch(e.request).catch(async () => (await (await caches.open(CACHE)).match(page ? ENTRY : e.request)) || Response.error()));
});
