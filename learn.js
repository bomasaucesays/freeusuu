(()=>{
 function ensureListen(){
  const body=document.querySelector('#body');if(!body||!document.querySelector('#go'))return;
  const q=lessons[li]?.tasks[idx];if(!q)return;
  const keys=[q.sentence,q.entity,q.question,q.solution,...(q.entities||[]),...(q.script||[]).map(r=>r.line)];
  const existing=new Set([...body.querySelectorAll('[data-sound]')].map(b=>b.dataset.sound));
  for(const key of keys){const src=D[key]?.a;if(!src||existing.has(src))continue;
   existing.add(src);const b=document.createElement('button');b.type='button';b.className='play';b.dataset.sound=src;
   b.textContent=(document.documentElement.lang==='nl'?'▶ Luister':'▶ Listen')+(keys.filter(Boolean).length>1&&D[key].ru?' · '+plain(D[key].ru):'');body.prepend(b);
  }
 }
 new MutationObserver(ensureListen).observe(app,{childList:true,subtree:true});ensureListen();
 function advanceLetter(e){
  const field=e.target;if(!field.matches('#body input.gap')||e.isComposing)return;
  const q=lessons[li].tasks[idx],key=q.sentence||q.entity;
  const lines=q.kind==='review_34'?q.script.map(r=>raw(r.line,'ru')):[raw(key,'ru')];
  const expected=lines.flatMap(line=>[...line.matchAll(gaps)].map(m=>m[1].split('|').map(v=>plain(v).trim()).filter(Boolean)));
  const fields=[...document.querySelectorAll('#body input.gap')],i=fields.indexOf(field);
  const letters=v=>[...v.normalize('NFC').replace(/[\u0300-\u036f]/g,'')].length;
  const single=expected[i]?.length&&expected[i].some(v=>letters(v)===1);
  if(single&&letters(field.value)===1&&fields[i+1]){activeField=fields[i+1];activeField.focus();activeField.select()}
 }
 document.addEventListener('input',advanceLetter);
 document.addEventListener('compositionend',advanceLetter);
 document.addEventListener('click',e=>{
  const button=e.target.closest('[data-sound]');if(!button)return;
  e.preventDefault();e.stopImmediatePropagation();
  const url=new URL(button.dataset.sound,document.baseURI).href;
  if(audio.src===url&&!audio.paused)return;
  stop();audio.src=url;
  const label=button.textContent;button.textContent=document.documentElement.lang==='nl'?'Even laden…':'Loading…';
  audio.play().then(()=>{button.textContent=label}).catch(()=>{button.textContent='Audio niet beschikbaar'});
 },true);
 const base=new URL('.',document.currentScript.src),nl=document.documentElement.lang==='nl',t=(a,b)=>nl?a:b;
 const icons={
  home:'M3 9l9-7 9 7v12h-6v-8H9v8H3Z',
  tips:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  progress:'M4 20v-6h3v6zM11 20V9h3v11zM18 20V4h3v16z',
  sound:'M3 9h4l6-5v16l-6-5H3zM16 8q4 4 0 8M19 5q7 7 0 14',
  mute:'M3 9h4l6-5v16l-6-5H3zM17 9l5 6m0-6-5 6'
 };
 const icon=k=>'<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[k]+'"/></svg>';
 const header=$('header'),brand=document.createElement('button'),course=$('#courses'),label=$('header h3').parentNode,lang=$('.studio'),counter=$('#count');
 brand.innerHTML='<img alt="Freeusuu" src="'+new URL('freeusuu.png',base)+'">';brand.title=t('Freeusuu · onafhankelijke oefensite','Freeusuu · independent practice site');
 brand.className='logo';brand.type='button';brand.style.padding='0';brand.title=t('Naar hoofdmenu','Back to main menu');brand.setAttribute('aria-label',brand.title);brand.onclick=()=>$('#home').click();
 const nav=document.createElement('nav'),actions=document.createElement('div');actions.className='actions';
 $('#home').textContent=t('Leren','Learn');
 for(const k of ['home','tips','progress']){let el=$('#'+k);el.insertAdjacentHTML('afterbegin',icon(k));nav.append(el)}
 const switches=document.createElement('nav');switches.className='flags';switches.setAttribute('aria-label',t('Cursustalen','Course languages'));
 header.after(switches);
 const flag=id=>{
  const img=document.createElement('img');img.className='flag';img.alt='';
  img.src=new URL('flags/'+({ar:'sa',ko:'kr',zh:'cn',ja:'jp',en:'gb'}[id]||id)+'.svg',base);return img
 };
 course.replaceChildren(label);course.title=t('Taal wijzigen','Change language');
 label.querySelector('.small').textContent='Change language';
 course.insertAdjacentHTML('beforeend','<span aria-hidden="true">⌄</span>');
 for(const link of document.querySelectorAll('#catalog a')){
  const m=new URL(link.href).pathname.match(/^[/]freeusuu(?:-([a-z]{2}))?[/](?:index|en)[.]html$/);
  if(!m){link.remove();continue}
  const id=m[1]||'ru',current=link.textContent.startsWith('✓'),name=link.textContent.replace(/^✓ +/,'');
  link.textContent=name;link.prepend(flag(id));
  const shortcut=link.cloneNode(false);shortcut.title=name;shortcut.setAttribute('aria-label',name);shortcut.append(flag(id));switches.append(shortcut);
  if(current){
   shortcut.setAttribute('aria-current','page');link.setAttribute('aria-current','page');
   label.querySelector('h3').textContent=name;course.prepend(flag(id))
  }
 }
 lang.textContent=nl?'EN':'NL';lang.title=nl?'English':'Nederlands';
 const toggle=document.createElement('button');toggle.id='sound';
 let muted=false;try{muted=localStorage.getItem('freeusuu-mute')==='1'}catch{}
 const fx=['wrong','right'].map(k=>new Audio(new URL(k+'.mp3',base)));
 function reflect(){toggle.innerHTML=icon(muted?'mute':'sound');toggle.title=t('Antwoordgeluiden','Answer sounds');toggle.setAttribute('aria-label',toggle.title);toggle.setAttribute('aria-pressed',String(!muted))}
 toggle.onclick=()=>{muted=!muted;reflect();fx.forEach(a=>a.pause());try{localStorage.setItem('freeusuu-mute',muted?'1':'0')}catch{}};
 reflect();actions.append(course,lang,toggle);header.replaceChildren(brand,nav,actions);counter.hidden=true;header.after(counter);
 const theme=document.createElement('button');theme.id='theme';
 icons.dark='M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z';
 icons.light='M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M4 20l1.5-1.5m13-13L20 4';
 function applyTheme(mode){
  document.documentElement.dataset.theme=mode;
  let dark=mode==='dark';
  theme.innerHTML=icon(dark?'light':'dark');
  theme.title=dark?t('Lichte modus','Light mode'):t('Donkere modus','Dark mode');
  theme.setAttribute('aria-label',theme.title)
 }
 theme.onclick=()=>{const mode=document.documentElement.dataset.theme==='dark'?'light':'dark';applyTheme(mode);try{localStorage.setItem('freeusuu-theme',mode)}catch{}};
 function syncTheme(){let mode;try{mode=localStorage.getItem('freeusuu-theme')}catch{}applyTheme(mode==='dark'?'dark':'light')}
 syncTheme();actions.append(theme);window.addEventListener('pageshow',syncTheme);window.addEventListener('storage',syncTheme);
 const note=document.createElement('small');note.className='independent';note.textContent=t('Freeusuu · onafhankelijke oefensite','Freeusuu · independent practice site');app.after(note);
 if(testing)return;
 document.addEventListener('click',e=>{
  if(!e.target.closest('#go')||muted)return;
  const msg=$('#msg');if(!msg||msg.className)return;
  setTimeout(()=>{
 function ensureListen(){
  const body=document.querySelector('#body');if(!body||!document.querySelector('#go'))return;
  const q=lessons[li]?.tasks[idx];if(!q)return;
  const keys=[q.sentence,q.entity,q.question,q.solution];
  for(const key of keys){const src=D[key]?.a;if(!src||[...body.querySelectorAll('[data-sound]')].some(b=>b.dataset.sound===src))continue;
   const b=document.createElement('button');b.type='button';b.className='play';b.dataset.sound=src;b.textContent=document.documentElement.lang==='nl'?'▶ Luister':'▶ Listen';body.prepend(b);break;
  }
 }
 new MutationObserver(ensureListen).observe(app,{childList:true,subtree:true});ensureListen();
 document.addEventListener('input',e=>{
  const field=e.target;if(!field.matches('#body input.gap')||e.isComposing)return;
  const q=lessons[li].tasks[idx],key=q.sentence||q.entity;
  const lines=q.kind==='review_34'?q.script.map(r=>raw(r.line,'ru')):[raw(key,'ru')];
  const expected=lines.flatMap(line=>[...line.matchAll(gaps)].map(m=>m[1].split('|').map(plain)));
  const fields=[...document.querySelectorAll('#body input.gap')],i=fields.indexOf(field);
  const letters=v=>[...v.normalize('NFC').replace(/[\u0300-\u036f]/g,'')].length;
  const single=expected[i]?.length&&expected[i].some(v=>letters(v)===1);
  if(single&&letters(field.value)===1&&fields[i+1]){activeField=fields[i+1];activeField.focus();activeField.select()}
 });
 document.addEventListener('click',e=>{
  const button=e.target.closest('[data-sound]');if(!button)return;
  e.preventDefault();e.stopImmediatePropagation();
  const url=new URL(button.dataset.sound,document.baseURI).href;
  if(audio.src===url&&!audio.paused)return;
  stop();audio.src=url;
  const label=button.textContent;button.textContent=document.documentElement.lang==='nl'?'Even laden…':'Loading…';
  audio.play().then(()=>{
 function ensureListen(){
  const body=document.querySelector('#body');if(!body||!document.querySelector('#go'))return;
  const q=lessons[li]?.tasks[idx];if(!q)return;
  const keys=[q.sentence,q.entity,q.question,q.solution];
  for(const key of keys){const src=D[key]?.a;if(!src||[...body.querySelectorAll('[data-sound]')].some(b=>b.dataset.sound===src))continue;
   const b=document.createElement('button');b.type='button';b.className='play';b.dataset.sound=src;b.textContent=document.documentElement.lang==='nl'?'▶ Luister':'▶ Listen';body.prepend(b);break;
  }
 }
 new MutationObserver(ensureListen).observe(app,{childList:true,subtree:true});ensureListen();
 document.addEventListener('input',e=>{
  const field=e.target;if(!field.matches('#body input.gap')||e.isComposing)return;
  const q=lessons[li].tasks[idx],key=q.sentence||q.entity;
  const lines=q.kind==='review_34'?q.script.map(r=>raw(r.line,'ru')):[raw(key,'ru')];
  const expected=lines.flatMap(line=>[...line.matchAll(gaps)].map(m=>m[1].split('|').map(plain)));
  const fields=[...document.querySelectorAll('#body input.gap')],i=fields.indexOf(field);
  const letters=v=>[...v.normalize('NFC').replace(/[\u0300-\u036f]/g,'')].length;
  const single=expected[i]?.length&&expected[i].some(v=>letters(v)===1);
  if(single&&letters(field.value)===1&&fields[i+1]){activeField=fields[i+1];activeField.focus();activeField.select()}
 });button.textContent=label}).catch(()=>{
 function ensureListen(){
  const body=document.querySelector('#body');if(!body||!document.querySelector('#go'))return;
  const q=lessons[li]?.tasks[idx];if(!q)return;
  const keys=[q.sentence,q.entity,q.question,q.solution];
  for(const key of keys){const src=D[key]?.a;if(!src||[...body.querySelectorAll('[data-sound]')].some(b=>b.dataset.sound===src))continue;
   const b=document.createElement('button');b.type='button';b.className='play';b.dataset.sound=src;b.textContent=document.documentElement.lang==='nl'?'▶ Luister':'▶ Listen';body.prepend(b);break;
  }
 }
 new MutationObserver(ensureListen).observe(app,{childList:true,subtree:true});ensureListen();
 document.addEventListener('input',e=>{
  const field=e.target;if(!field.matches('#body input.gap')||e.isComposing)return;
  const q=lessons[li].tasks[idx],key=q.sentence||q.entity;
  const lines=q.kind==='review_34'?q.script.map(r=>raw(r.line,'ru')):[raw(key,'ru')];
  const expected=lines.flatMap(line=>[...line.matchAll(gaps)].map(m=>m[1].split('|').map(plain)));
  const fields=[...document.querySelectorAll('#body input.gap')],i=fields.indexOf(field);
  const letters=v=>[...v.normalize('NFC').replace(/[\u0300-\u036f]/g,'')].length;
  const single=expected[i]?.length&&expected[i].some(v=>letters(v)===1);
  if(single&&letters(field.value)===1&&fields[i+1]){activeField=fields[i+1];activeField.focus();activeField.select()}
 });button.textContent=document.documentElement.lang==='nl'?'Opnieuw proberen':'Try again'});
 },true);if(!['good','bad'].includes(msg.className))return;fx.forEach(a=>a.pause());const a=fx[+(msg.className==='good')];a.currentTime=0;a.volume=.55;a.play().catch(()=>{
 function ensureListen(){
  const body=document.querySelector('#body');if(!body||!document.querySelector('#go'))return;
  const q=lessons[li]?.tasks[idx];if(!q)return;
  const keys=[q.sentence,q.entity,q.question,q.solution];
  for(const key of keys){const src=D[key]?.a;if(!src||[...body.querySelectorAll('[data-sound]')].some(b=>b.dataset.sound===src))continue;
   const b=document.createElement('button');b.type='button';b.className='play';b.dataset.sound=src;b.textContent=document.documentElement.lang==='nl'?'▶ Luister':'▶ Listen';body.prepend(b);break;
  }
 }
 new MutationObserver(ensureListen).observe(app,{childList:true,subtree:true});ensureListen();
 document.addEventListener('input',e=>{
  const field=e.target;if(!field.matches('#body input.gap')||e.isComposing)return;
  const q=lessons[li].tasks[idx],key=q.sentence||q.entity;
  const lines=q.kind==='review_34'?q.script.map(r=>raw(r.line,'ru')):[raw(key,'ru')];
  const expected=lines.flatMap(line=>[...line.matchAll(gaps)].map(m=>m[1].split('|').map(plain)));
  const fields=[...document.querySelectorAll('#body input.gap')],i=fields.indexOf(field);
  const letters=v=>[...v.normalize('NFC').replace(/[\u0300-\u036f]/g,'')].length;
  const single=expected[i]?.length&&expected[i].some(v=>letters(v)===1);
  if(single&&letters(field.value)===1&&fields[i+1]){activeField=fields[i+1];activeField.focus();activeField.select()}
 });
 document.addEventListener('click',e=>{
  const button=e.target.closest('[data-sound]');if(!button)return;
  e.preventDefault();e.stopImmediatePropagation();
  const url=new URL(button.dataset.sound,document.baseURI).href;
  if(audio.src===url&&!audio.paused)return;
  stop();audio.src=url;
  const label=button.textContent;button.textContent=document.documentElement.lang==='nl'?'Even laden…':'Loading…';
  audio.play().then(()=>{
 function ensureListen(){
  const body=document.querySelector('#body');if(!body||!document.querySelector('#go'))return;
  const q=lessons[li]?.tasks[idx];if(!q)return;
  const keys=[q.sentence,q.entity,q.question,q.solution];
  for(const key of keys){const src=D[key]?.a;if(!src||[...body.querySelectorAll('[data-sound]')].some(b=>b.dataset.sound===src))continue;
   const b=document.createElement('button');b.type='button';b.className='play';b.dataset.sound=src;b.textContent=document.documentElement.lang==='nl'?'▶ Luister':'▶ Listen';body.prepend(b);break;
  }
 }
 new MutationObserver(ensureListen).observe(app,{childList:true,subtree:true});ensureListen();
 document.addEventListener('input',e=>{
  const field=e.target;if(!field.matches('#body input.gap')||e.isComposing)return;
  const q=lessons[li].tasks[idx],key=q.sentence||q.entity;
  const lines=q.kind==='review_34'?q.script.map(r=>raw(r.line,'ru')):[raw(key,'ru')];
  const expected=lines.flatMap(line=>[...line.matchAll(gaps)].map(m=>m[1].split('|').map(plain)));
  const fields=[...document.querySelectorAll('#body input.gap')],i=fields.indexOf(field);
  const letters=v=>[...v.normalize('NFC').replace(/[\u0300-\u036f]/g,'')].length;
  const single=expected[i]?.length&&expected[i].some(v=>letters(v)===1);
  if(single&&letters(field.value)===1&&fields[i+1]){activeField=fields[i+1];activeField.focus();activeField.select()}
 });button.textContent=label}).catch(()=>{
 function ensureListen(){
  const body=document.querySelector('#body');if(!body||!document.querySelector('#go'))return;
  const q=lessons[li]?.tasks[idx];if(!q)return;
  const keys=[q.sentence,q.entity,q.question,q.solution];
  for(const key of keys){const src=D[key]?.a;if(!src||[...body.querySelectorAll('[data-sound]')].some(b=>b.dataset.sound===src))continue;
   const b=document.createElement('button');b.type='button';b.className='play';b.dataset.sound=src;b.textContent=document.documentElement.lang==='nl'?'▶ Luister':'▶ Listen';body.prepend(b);break;
  }
 }
 new MutationObserver(ensureListen).observe(app,{childList:true,subtree:true});ensureListen();
 document.addEventListener('input',e=>{
  const field=e.target;if(!field.matches('#body input.gap')||e.isComposing)return;
  const q=lessons[li].tasks[idx],key=q.sentence||q.entity;
  const lines=q.kind==='review_34'?q.script.map(r=>raw(r.line,'ru')):[raw(key,'ru')];
  const expected=lines.flatMap(line=>[...line.matchAll(gaps)].map(m=>m[1].split('|').map(plain)));
  const fields=[...document.querySelectorAll('#body input.gap')],i=fields.indexOf(field);
  const letters=v=>[...v.normalize('NFC').replace(/[\u0300-\u036f]/g,'')].length;
  const single=expected[i]?.length&&expected[i].some(v=>letters(v)===1);
  if(single&&letters(field.value)===1&&fields[i+1]){activeField=fields[i+1];activeField.focus();activeField.select()}
 });button.textContent=document.documentElement.lang==='nl'?'Opnieuw proberen':'Try again'});
 },true);})})
 },true);
 function splitLesson(){
  const body=$('#body'),panel=body?.closest('.panel');
  if(!panel||panel.closest('.lesson-columns'))return;
  const items=Array.from(body.children);
  const first=items.findIndex(el=>el.matches('.opts,.stack,.slots,button:not(.play)')||el.querySelector('input,textarea'));
  const box=document.createElement('div'),right=document.createElement('section');
  box.className='lesson-columns';right.className='responses';
  panel.before(box);box.append(panel,right);
  if(first>=0){
   for(const el of items.slice(0,first))panel.insertBefore(el,body);
   right.append(body)
  }
  right.append($('#msg'),$('footer'));
 }
 new MutationObserver(splitLesson).observe(app,{childList:true});splitLesson();
 function refresh(){
  $('#home').classList.toggle('chosen',!tips);const side=$('aside');if(!side||side.querySelector('.summary'))return;
  const n=lessons.filter((l,i)=>saved[i]?.finished).length;
  const summary=document.createElement('div');summary.className='summary';
  const name=$('h3').textContent.split(' · ')[0];
  summary.innerHTML='<strong>'+esc(name)+'</strong><span>'+Math.round(n*100/lessons.length)+'%</span><progress max="'+lessons.length+'" value="'+n+'"></progress>';
  counter.textContent=counter.textContent.replace(/^.*·\s*/,'');const copy=counter.cloneNode(true);copy.hidden=false;copy.removeAttribute("id");copy.style.gridColumn="1/-1";summary.append(copy);side.prepend(summary);
 }
 new MutationObserver(refresh).observe(app,{childList:true,subtree:true});refresh()
})();










