// Garde l'appli hors ligne. Changer V à chaque mise à jour, sinon les téléphones gardent l'ancienne version.
// Les voix ne passent pas par ici : l'appli les range elle-même dans IndexedDB, thème par thème.
const V='gram-17',F=['./','index.html','fil.css','plus.css','content.js','formes.js','mots.js','fiches.js','voix.js','dessins.js','socle.js','choix.js','termes.js','cartes.js','exercices.js','ecrans.js','jours.js','gants.js','boxeurs.js','carriere.js','villes.js','exos.js','camp1.js','camp2.js','camp3.js','camp4.js','camp5.js','camp6.js','camp7.js','camp8.js','camp9.js','camp10.js','camp11.js','camp12.js','suivi.js','apprendre.js','seances.js','guide.js','depart.js','archivo.woff2','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  const vieux=(await caches.keys()).filter(k=>k.startsWith('gram-')&&k!==V);
  await Promise.all(vieux.map(k=>caches.delete(k)));await self.clients.claim();
  // mise à jour depuis une ancienne version : on recharge la page ouverte pour montrer la nouvelle
  if(vieux.length)for(const c of await self.clients.matchAll({type:'window'}))if(c.url.startsWith(self.registration.scope))c.navigate(c.url).catch(()=>{});
})()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.includes('/audio/'))return;
  e.respondWith(caches.open(V).then(async c=>{const r=await c.match(e.request,{ignoreSearch:true});if(r)return r;const n=await fetch(e.request);if(n.ok)c.put(e.request,n.clone());return n}))});
// L'appli de prépa, sur la même adresse, vide les autres réserves quand elle se met à jour : on recomplète à chaque ouverture.
self.addEventListener('message',e=>{if(e.data==='fill')e.waitUntil(caches.open(V).then(async c=>{for(const f of F)if(!await c.match(f))await c.add(f).catch(()=>{})}))});
