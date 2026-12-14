// Сначала сеть (чтобы обновления игры приходили сразу), без сети — из кэша
const CACHE='arena-v1';
const FILES=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable-512.png'];
const PEER='https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js';
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(async c=>{await c.addAll(FILES); await c.add(PEER).catch(()=>{});}).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('arena')&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||(new URL(r.url).origin!==location.origin&&r.url!==PEER)) return;
  e.respondWith(fetch(r).then(res=>{
    if(res.ok){const copy=res.clone(); e.waitUntil(caches.open(CACHE).then(c=>c.put(r,copy)));}
    return res;
  }).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||(r.mode==='navigate'?caches.match('index.html'):Response.error()))));
});
