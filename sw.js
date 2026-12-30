// 組み立てのときに、版とファイルの一覧が入る。
const VERSION = '1b67c069ee9a5ba7';
const FILES = ["./assets/cities-HIiT2VTt.js","./assets/index-FeL3Zob6.css","./assets/index-lF0fMBpi.js","./icon-192.png","./icon-512.png","./icon-maskable-512.png","./index.html","./manifest.webmanifest"];
const PREFIX = 'yonagi-app-';
const CACHE = PREFIX + VERSION;
const LAZY = /\/cities-[\w-]{8}\.js$/;

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) =>
    cache.addAll(FILES.filter((file) => !LAZY.test(file)).map((file) => new Request(file, { cache: 'reload' })))));
});

self.addEventListener('activate', (event) => {
  // 同じ場所にある別の画面の控えには触れない。
  event.waitUntil(caches.keys()
    .then((names) => Promise.all(names.filter((name) => name.startsWith(PREFIX) && name !== CACHE).map((name) => caches.delete(name))))
    .then(() => self.clients.claim()));
});

self.addEventListener('message', (event) => {
  if (event.data === 'activate') self.skipWaiting();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  // GASとの通信はここを素通りさせ、端末に控えを残さない。
  if (request.method !== 'GET' || url.origin !== self.location.origin || !url.href.startsWith(self.registration.scope)) return;
  const key = request.mode === 'navigate' ? './index.html' : request;
  event.respondWith(caches.open(CACHE).then(async (cache) => {
    const saved = await cache.match(key, { ignoreSearch: true, ignoreVary: true });
    if (saved) return saved;
    const response = await fetch(request);
    if (response.ok && LAZY.test(url.pathname)) await cache.put(request, response.clone()).catch(() => {});
    return response;
  }));
});
