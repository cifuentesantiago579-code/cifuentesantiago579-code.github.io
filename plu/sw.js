// Guarda el buscador en el celular para que abra sin internet.
const C='plu-v2';
const BASE=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(BASE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(r.mode==='navigate'||(u.origin===location.origin&&u.pathname.endsWith('/index.html'))){
    // Primero internet (para recibir actualizaciones), si no hay, la copia guardada
    const net=fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(C).then(c=>c.put('./index.html',cp))}return res});
    e.waitUntil(net.catch(()=>{}));
    // Si la señal tarda más de 1,5 s, abre la copia guardada
    const slow=new Promise(ok=>setTimeout(ok,1500)).then(()=>caches.match('./index.html'));
    e.respondWith(Promise.race([net,slow]).then(x=>x||net).catch(()=>caches.match('./index.html')));
    return;
  }
  if(u.origin===location.origin||/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){
    e.respondWith(caches.match(r).then(hit=>{const net=fetch(r).then(res=>{if(res.ok||res.type==='opaque'){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res}).catch(()=>hit);return hit||net}));
  }
});
