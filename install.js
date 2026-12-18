(()=>{
if(location.search==='?test')return;
const root='/freeusuu/',code=document.baseURI.match(/\/freeusuu-([a-z]{2})\//)?.[1]||'ru',nl=document.documentElement.lang==='nl',t=(a,b)=>nl?a:b;
const page=(id,en)=>root+(id==='ru'?(en?'en':'index'):(id==='en'&&!en?'english':id)+(en?'-en':''))+'.html';
let promptEvent,stop=false,running=false;
const box=document.createElement('dialog'),entry=document.createElement('button');
entry.id='offline';entry.textContent=t('↓ App & offline','↓ App & offline');
box.id='offlineBox';
box.innerHTML='<button style="float:right" id="hideOffline" aria-label="'+t('Sluiten','Close')+'">×</button><h2>Freeusuu</h2><button class="primary" id="installApp">'+t('App installeren','Install app')+'</button><p id="how"></p><hr><h3>'+courseDirectory[code][nl?0:1]+'</h3><p id="ready" role="status"></p><progress style="width:100%" hidden></progress><button id="downloadMedia" disabled>'+t('Alle media downloaden','Download all media')+'</button><button id="clearMedia" hidden>'+t('Media wissen','Remove media')+'</button><p>'+t('Houd de app open tijdens het downloaden. Je kunt later hervatten. Je voortgang blijft op dit apparaat.','Keep the app open while downloading. You can resume later. Progress stays on this device.')+'</p>';
document.body.append(box);
const el=s=>box.querySelector(s),install=el('#installApp'),info=el('#how'),status=el('#ready'),bar=el('progress'),dl=el('#downloadMedia'),clear=el('#clearMedia');
entry.onclick=()=>box.showModal();el('#hideOffline').onclick=()=>box.close();
const help=t('Open in Chrome of Edge het menu ⋮ of … en kies ‘App installeren’ of ‘Toevoegen aan startscherm’.','In Chrome or Edge, open ⋮ or … and choose Install app or Add to Home screen.');
info.textContent=help;
function installed(){install.hidden=true;info.textContent=t('De app is geïnstalleerd.','App installed.')}
if(matchMedia('(display-mode: standalone)').matches)installed();
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptEvent=e;install.hidden=false});
window.addEventListener('appinstalled',installed);
install.onclick=async()=>{if(promptEvent){await promptEvent.prompt();promptEvent=null}else info.textContent=help+' '+t('Op Android staat deze optie in het browsermenu rechtsboven. Op de pc kan ook een installatiepictogram in de adresbalk staan.','On Android, use the top-right browser menu. On desktop, look for the install icon in the address bar.')};
const style=document.createElement('style');style.textContent='#offlineBox{width:min(440px,92vw);padding:22px;border-radius:20px;max-height:88dvh;overflow:auto}#offlineBox p{font-size:14px;margin:12px 0}#offlineBox button{margin:6px 5px 0 0}#offlineBox hr{border:0;border-top:1px solid #8797ad55;margin:20px 0}#offline{font-size:14px;white-space:nowrap}html[data-theme=dark] #offlineBox{background:#15263a;color:white}header nav{overflow-x:auto;min-width:0}header nav button{flex:none}';document.head.append(style);
function attach(){
 if(!document.querySelector('nav.flags'))return;
 document.querySelector('header nav').append(entry);
 for(const a of document.querySelectorAll('nav.flags a,#catalog a'))a.href=page(new URL(a.href).pathname.match(/freeusuu-(\w\w)\//)?.[1]||'ru',!nl);
 document.querySelector('.studio').href=page(code,nl);watch.disconnect();
}
const watch=new MutationObserver(attach);watch.observe(document.body,{childList:true,subtree:true});attach();
const mediaName='freeusuu-media-'+code;
async function setup(){
 status.textContent=t('Lessen voorbereiden…','Preparing lessons…');
 await navigator.serviceWorker.register(root+'sw.js',{scope:root});
 await navigator.serviceWorker.ready;
 if(code!=='ru'){
 const cache=await caches.open('freeusuu-courses-1');
 const urls=[page(code,false),page(code,true),root+'recovered/'+code+'.js',...['data.js','course.js','course-en.js','icon.svg?v=busuu1'].map(f=>new URL(f,document.baseURI).href)];
 const missing=[];for(const url of urls)if(!await cache.match(url))missing.push(url);
 if(missing.length)await cache.addAll(missing);
 }
 const urls=new Set();
 function find(v){if(typeof v==='string'&&/^(m\/|\.\.\/freeusuu\/recovered\/)[a-f0-9/]+\.(mp3|mp4|jpg|webp|png|ogg|jpeg|m4a)$/i.test(v))urls.add(new URL(v,document.baseURI).href);else if(v&&typeof v==='object')Object.values(v).forEach(find)}
 find(lessons);find(D);
 const cache=await caches.open(mediaName);
 async function refresh(){
 const have=new Set((await cache.keys()).map(x=>x.url));
 const todo=[...urls].filter(x=>!have.has(x));
 bar.max=urls.size;bar.value=urls.size-todo.length;bar.hidden=false;
 status.textContent=t('Lessen offline beschikbaar. Media opgeslagen','Lessons available offline. Media saved')+' '+bar.value+' / '+bar.max;
 dl.disabled=false;dl.hidden=!todo.length;clear.hidden=!have.size;
 dl.textContent=have.size?t('Download hervatten','Resume download'):t('Alle media downloaden','Download all media');
 return todo}
 clear.onclick=async()=>{if(running||!confirm(t('Alleen de gedownloade media van deze taal wissen?','Remove downloaded media for this course only?')))return;clear.disabled=true;dl.disabled=true;for(const k of await cache.keys())await cache.delete(k);clear.disabled=false;await refresh()};
 dl.onclick=async()=>{
 if(running){stop=true;return}
 running=true;stop=false;clear.hidden=true;
 try{
 navigator.storage?.persist?.().catch(()=>{});
 const todo=(await refresh()).reverse();clear.hidden=true;dl.textContent=t('Pauzeren','Pause');
 let error=false;
 async function worker(){while(todo.length&&!stop){
 const url=todo.pop();
 try{const res=await fetch(url,{signal:AbortSignal.timeout(60000)});if(!res.ok||res.status===206||!/^audio|^image|^video|^application\/octet-stream/.test(res.headers.get('Content-Type')))throw Error();await cache.put(url,res);bar.value++;status.textContent=t('Media opslaan','Saving media')+' '+bar.value+' / '+bar.max}
 catch{error=true;stop=true}
 }}
 await Promise.all(Array.from({length:5},worker));await refresh();
 if(error)status.textContent+=t(' • Controleer je verbinding en vrije ruimte.',' • Check your connection and free space.');
 }finally{running=false}
 };
 await refresh();
}
setup().catch(()=>{status.textContent=t('Offline opslaan lukt niet. Controleer je verbinding en browseropslag en herlaad de pagina.','Unable to save offline. Check your connection and browser storage, then reload.')})
})();


