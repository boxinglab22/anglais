// Garde toute l'appli hors ligne. Changer V à chaque mise à jour.
const V='gram-1',F=['./','index.html','content.js','manifest.webmanifest','icon-192.png','icon-512.png','audio/ar.mp3','audio/co.mp3','audio/fs.mp3','audio/if.mp3','audio/ig.mp3','audio/mo.mp3','audio/pa.mp3','audio/pp.mp3','audio/pr.mp3','audio/qu.mp3','audio/ti.mp3','audio/wa.mp3'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('gram-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request).then(n=>{if(n.ok||n.type==='opaque'){const c=n.clone();caches.open(V).then(k=>k.put(e.request,c))}return n})))});
// L'appli de prépa, sur la même adresse, vide les autres réserves quand elle se met à jour : on recomplète à chaque ouverture.
self.addEventListener('message',e=>{if(e.data==='fill')e.waitUntil(caches.open(V).then(async c=>{for(const f of F)if(!await c.match(f))await c.add(f).catch(()=>{})}))});
