// Funcionamento offline: a página vem da rede quando possível, e do cache sem conexão.
// Arquivos de /_next/static têm hash no nome, então podem vir sempre do cache.
const CACHE = "bicocontrol-v1";

const store = async (key, response) => (await caches.open(CACHE)).put(key, response);

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.add("/")).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

// A página informa os arquivos que usou. Guarda os novos e apaga os de versões antigas.
// Lista vazia significa que o navegador não a fornece: não apaga nada.
const syncStatic = async (urls) => {
  if (!urls.length) return;
  const cache = await caches.open(CACHE);
  const missing = [];
  for (const url of urls) if (!(await cache.match(url))) missing.push(url);
  await cache.addAll(missing);
  for (const { url } of await cache.keys()) {
    if (url.includes("/_next/static/") && !urls.includes(url)) await cache.delete(url);
  }
};

self.addEventListener("message", (event) => {
  if (event.data?.type === "cache") event.waitUntil(syncStatic(event.data.urls));
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok && url.pathname === "/") {
            event.waitUntil(store("/", response.clone()));
          }
          return response;
        })
        .catch(async () => (await caches.match("/")) ?? Response.error()),
    );
  } else if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(
      caches.match(request).then(async (hit) => {
        if (hit) return hit;
        const response = await fetch(request);
        if (response.ok) event.waitUntil(store(request, response.clone()));
        return response;
      }),
    );
  }
});
