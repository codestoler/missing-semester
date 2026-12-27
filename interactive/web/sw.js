// The page owns the verified binary cache. Keep navigation offline-capable
// even when the app is hosted under a GitHub Pages project subdirectory.
const root=self.registration.scope;
const key=new URL("index.html",root).href;
const revision="__REVISION__";
const prefix="ms-page:"+root+":";
const cacheName=prefix+revision;
self.addEventListener("install",event=>event.waitUntil((async()=>{
  const response=await fetch(key,{cache:"no-store"});
  if(!response.ok)throw Error("Missing entry page");
  const hash=await crypto.subtle.digest("SHA-256",await response.clone().arrayBuffer());
  if(Array.from(new Uint8Array(hash),x=>x.toString(16).padStart(2,"0")).join("")!==revision)
    throw Error("Page revision mismatch");
  await (await caches.open(cacheName)).put(key,response);
  await self.skipWaiting();
})()));
self.addEventListener("activate",event=>event.waitUntil((async()=>{
  await self.clients.claim();
  for(const name of await caches.keys())
    if(name.startsWith(prefix)&&name!==cacheName)await caches.delete(name);
})()));
self.addEventListener("fetch",event=>{
  const url=new URL(event.request.url);
  url.search=url.hash="";
  if(event.request.mode!=="navigate"||![root,key].includes(url.href))return;
  event.respondWith((async()=>{
    const page=await (await caches.open(cacheName)).match(key);
    return page||fetch(event.request);
  })());
});
