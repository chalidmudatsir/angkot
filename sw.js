const C='angkot-v2';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(['./','manifest.webmanifest','icon-192.png'])))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('angkot-')&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request;
  // potongan aset diurus dan disimpan oleh game sendiri
  if(r.method!=='GET'||r.headers.has('range')||/\.bin(\?|$)/.test(r.url))return;
  const tetap=/cdn\.jsdelivr\.net/.test(r.url);
  const net=()=>(r.mode==='navigate'?fetch(r.url,{cache:'no-store'}):fetch(r)).then(res=>{if(res.status===200){const copy=res.clone();caches.open(C).then(c=>c.put(r,copy)).catch(()=>{})}return res});
  e.respondWith(tetap?caches.match(r).then(m=>m||net()):net().catch(()=>caches.match(r)));
});
