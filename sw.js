const name='gymlog-'+self.registration.scope+'-v5';
const files=['./','./index.html','./style.css?v=5','./model.js','./firebase-config.js','./storage.js','./app.js','./skin.js?v=5','./fonts/IBMPlexSansArabic-Medium.ttf','./fonts/IBMPlexSansArabic-Bold.ttf','./icon.svg','./manifest.webmanifest'];
self.addEventListener('install',event=>event.waitUntil(caches.open(name).then(cache=>cache.addAll(files)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('gymlog-'+self.registration.scope+'-')&&k!==name)await caches.delete(k);
 await self.clients.claim()
})()));
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url);
 if(event.request.method!=='GET'||!(files.some(f=>new URL(f,self.registration.scope).href===url.href)||url.href.startsWith('https://www.gstatic.com/firebasejs/')))return;
 event.respondWith((async()=>{
 const cache=await caches.open(name);
 try{
 const result=await fetch(event.request);
 if(result.ok)await cache.put(event.request,result.clone());
 return result
 }catch{return await cache.match(event.request)||Response.error()}
 })())
});