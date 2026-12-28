const C='angkot-v1';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(['./','manifest.webmanifest','icon-192.png'])))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const asset=/\.glb$|cdn\.jsdelivr\.net/.test(r.url);
  const net=()=>(r.mode==='navigate'?fetch(r.url,{cache:'no-store'}):fetch(r)).then(res=>{if(res.ok){const copy=res.clone();caches.open(C).then(c=>c.put(r,copy))}return res});
  e.respondWith(asset?caches.match(r).then(m=>m||net()):net().catch(()=>caches.match(r)));
});
