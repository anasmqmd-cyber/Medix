const C='medix-shell-v3',F=['./','index.html','style.css','app.js?v=3','config.js','demo.js','peds.js','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png','https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.57.4/dist/umd/supabase.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(F.map(u=>c.add(new Request(u,{cache:'reload'})).catch(()=>0)))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>(x.startsWith('medvault-')||x.startsWith('medix-'))&&x!==C).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.hostname.endsWith('supabase.co'))return;
e.respondWith(caches.open(C).then(async c=>{const hit=await c.match(e.request,{ignoreSearch:true});
const net=fetch(e.request).then(r=>{if(r&&r.ok)c.put(e.request,r.clone());return r});
try{return await(hit?Promise.race([net,new Promise(r=>setTimeout(()=>r(hit),4000))]):net)}catch(x){return hit||Response.error()}}))});
