/* Service worker: abre rápido e mantém a tela principal mesmo sem sinal. Dados sempre vêm do banco (nunca em cache). */
const V='ls-v1',SHELL=['./','icons/icon-192.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);
 if(r.method!=='GET'||u.hostname.endsWith('supabase.co'))return; // banco: sempre online
 const same=u.origin===location.origin;
 if(r.mode==='navigate'||same){ // rede primeiro, cache se estiver sem sinal
  e.respondWith(fetch(r).then(res=>{const c=res.clone();caches.open(V).then(x=>x.put(r,c));return res}).catch(()=>caches.match(r).then(m=>m||caches.match('./'))));
 }else if(/cdn\.jsdelivr|cdnjs|fonts\.g/.test(u.hostname)){ // bibliotecas e fontes: cache primeiro
  e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{const c=res.clone();caches.open(V).then(x=>x.put(r,c));return res})));
 }
});
