/* Page toujours prise sur le réseau quand il répond (les corrections arrivent tout de suite), copie gardée pour jouer sans réseau. */
const CACHE="mission-madrid-v2";
const FONTS="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700&family=Barlow:wght@400;500;600&display=swap";
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(async c=>{await c.add(new Request("./",{cache:"reload"}));await c.add(FONTS).catch(()=>{});}));self.skipWaiting();});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith("mission-madrid-")&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim()));});
self.addEventListener("fetch",e=>{
  const u=new URL(e.request.url);
  const page=u.origin===location.origin&&u.pathname.startsWith(new URL("./",location).pathname);
  const font=u.hostname==="fonts.googleapis.com"||u.hostname==="fonts.gstatic.com";
  if(e.request.method!=="GET"||!(page||font))return;
  e.respondWith(caches.open(CACHE).then(async c=>{
    const hit=await c.match(e.request,{ignoreSearch:page});
    if(font&&hit)return hit;
    /* "no-cache" : ne pas resservir la copie que le navigateur garde quelques minutes */
    const net=fetch(e.request.url,page?{cache:"no-cache"}:{}).then(r=>{if(r.ok||r.type==="opaque")c.put(e.request,r.clone());return r;});
    if(!hit)return net;
    e.waitUntil(net.catch(()=>{}));
    return Promise.race([net,new Promise((_,no)=>setTimeout(no,4000))]).catch(()=>hit);
  }));
});
