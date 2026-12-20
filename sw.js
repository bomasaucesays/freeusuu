const root='/freeusuu/',shell='freeusuu-shell-4',core='freeusuu-courses-1';
const common='index.html en.html catalog.js learn.css?v=5 learn.js?v=8 install.js manifest.webmanifest app-192.png app-512.png freeusuu.png icon.svg?v=busuu1 right.mp3 wrong.mp3 data.js course.js course-en.js recovered/ru.js'.split(' ').concat('ru nl pl tr sa kr cn jp pt it fr de es gb'.split(' ').map(x=>'flags/'+x+'.svg'));
self.addEventListener('install',e=>e.waitUntil((async()=>{await (await caches.open(shell)).addAll(common.map(x=>root+x));await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
 const req=e.request,u=new URL(req.url);
 if(req.method!=='GET'||u.origin!==location.origin||!/^\/freeusuu(?:-[a-z]{2})?\//.test(u.pathname))return;
 e.respondWith((async()=>{
 const media=/\/(?:m|recovered)\/.*\.(mp3|mp4|jpg|webp|png|ogg|jpeg|m4a)$/i.test(u.pathname);
 const key=u.pathname===root?root+'index.html':u.pathname+(req.mode==='navigate'?'':u.search);
 const hit=media?await caches.match(key):await (await caches.open(shell)).match(key)||await (await caches.open(core)).match(key);
 if(hit&&req.headers.has('range')){
  const m=/^bytes=(\d+)-(\d*)$/.exec(req.headers.get('range'));
  if(m){const b=await hit.blob(),a=Number(m[1]),z=Math.min(b.size-1,m[2]?Number(m[2]):b.size-1);
   if(a>z)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+b.size}});
   return new Response(b.slice(a,z+1),{status:206,headers:{'Content-Type':b.type,'Content-Length':String(z-a+1),'Content-Range':'bytes '+a+'-'+z+'/'+b.size,'Accept-Ranges':'bytes'}})}
 }
 if(hit)return hit;
 try{return await fetch(req)}catch{
 if(req.mode==='navigate')return new Response('<meta name="viewport" content="width=device-width"><p>Open deze taal eerst online. / Open this course online first.</p><a href="/freeusuu/">Freeusuu</a>',{headers:{'Content-Type':'text/html;charset=utf-8'}});
 return Response.error()}
 })())
})


