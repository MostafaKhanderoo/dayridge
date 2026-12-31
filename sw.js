
const scope = self.registration.scope;
const prefix = "dayridge:" + scope + ":";
const cacheName = prefix + "69aa691c522fbaac63c9";
const paths = new Set(["index.html","manifest.webmanifest","dayridge.png","assets/index-BP23p1_q.js","assets/index-DYesZhlK.css","assets/inter-cyrillic-ext-wght-normal-msQlbvh4.woff2","assets/inter-cyrillic-wght-normal-2agz58b6.woff2","assets/inter-greek-ext-wght-normal-B3KD7d9_.woff2","assets/inter-greek-wght-normal-Cya7PFu9.woff2","assets/inter-latin-ext-wght-normal-D1UEuuI2.woff2","assets/inter-latin-wght-normal-B-_oQOMI.woff2","assets/inter-vietnamese-wght-normal-DhWuCktV.woff2","assets/logo-TvKpb4-v.svg","assets/vazirmatn-arabic-wght-normal-DNu_iU-z.woff2","assets/vazirmatn-extra-wght-normal-B8aCuley.woff2","assets/vazirmatn-latin-ext-wght-normal-BlTpNCzY.woff2","assets/vazirmatn-latin-wght-normal-B8sBRHPO.woff2"].map(path => new URL(path, scope).href));
self.addEventListener("install", event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll([...paths])));
});
self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(prefix) && key !== cacheName) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", event => {
  if(event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  url.search = "";
  const key = url.href === scope ? scope + "index.html" : url.href;
  if (paths.has(key)) event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    return await cache.match(key) || fetch(event.request);
  })());
});
