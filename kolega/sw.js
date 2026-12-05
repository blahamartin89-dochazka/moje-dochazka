const CACHE='moje-dochazka-kolega-2026-12-02.48';
const ASSETS=['./','index.html','manifest.json','config.js'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).catch(()=>{}))});
self.addEventListener('message',e=>{const d=e.data;if(d==='SKIP_WAITING'||(d&&d.type==='SKIP_WAITING'))self.skipWaiting()});
function askReload(){setTimeout(async()=>{const cs=await self.clients.matchAll({type:'window',includeUncontrolled:true});for(const c of cs){if(!/\/kolega(\/|$)/.test(new URL(c.url).pathname))continue;await new Promise(resolve=>{let done=false;const finish=()=>{if(!done){done=true;resolve()}};const go=()=>{clearTimeout(timer);c.navigate(c.url).catch(()=>{}).then(finish)};const timer=setTimeout(go,900);try{const ch=new MessageChannel();ch.port1.onmessage=ev=>{if(ev.data==='hold'){clearTimeout(timer);finish();return}go()};c.postMessage({type:'sw-update'},[ch.port2])}catch(err){go()}})}})}
self.addEventListener('activate',e=>{e.waitUntil((async()=>{const ks=await caches.keys();await Promise.all(ks.filter(k=>k.startsWith('moje-dochazka-kolega-')&&k!==CACHE).map(k=>caches.delete(k)));await self.clients.claim();askReload()})())});
function net(url){return fetch(url,{cache:'no-store',credentials:'same-origin',redirect:'follow'})}
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;
 const u=new URL(r.url);if(u.origin!==location.origin)return;
 if(!/\/kolega(\/|$)/.test(u.pathname))return;
 if(r.mode==='navigate'||u.pathname.endsWith('/config.js')){
  const key=r.mode==='navigate'?'index.html':'config.js';
  e.respondWith(net(r.url).then(res=>{if(res&&res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put(key,cp)).catch(()=>{})}return res}).catch(()=>caches.open(CACHE).then(c=>c.match(key)).then(m=>m||Response.error())));
  return;
 }
 e.respondWith(caches.match(r,{ignoreSearch:true}).then(m=>m||fetch(r)));
});
