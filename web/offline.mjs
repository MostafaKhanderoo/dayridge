import { readdir, readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";

const assets = ["index.html", "manifest.webmanifest", "dayridge.png",
  ...(await readdir("dist/assets")).sort().map(file => "assets/" + file)];
const hash = createHash("sha256");
for (const path of assets) hash.update(path).update(await readFile("dist/" + path));

await writeFile("dist/sw.js", `
const scope = self.registration.scope;
const prefix = "dayridge:" + scope + ":";
const cacheName = prefix + "${hash.digest("hex").slice(0,20)}";
const paths = new Set(${JSON.stringify(assets)}.map(path => new URL(path, scope).href));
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
`);
