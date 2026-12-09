/* Creative interactions stay optional: every work still has a normal page link. */
(()=>{
'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const projects=window.PORTFOLIO_PROJECTS||[],page=document.body.dataset.page,base=page==='home'?'':'../';
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
const esc=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const memory={get(k){try{return JSON.parse(sessionStorage.getItem('ashley-'+k))}catch{return null}},set(k,v){try{sessionStorage.setItem('ashley-'+k,JSON.stringify(v))}catch{}}};
const menu=$('.menu-toggle'),nav=$('.nav');
if(menu){new MutationObserver(()=>menu.setAttribute('aria-label',menu.getAttribute('aria-expanded')==='true'?'Close navigation menu':'Open navigation menu')).observe(menu,{attributes:true,attributeFilter:['aria-expanded']});nav?.addEventListener('click',e=>{if(e.target===nav)menu.click()});}
const grid=$('#works'),cache=new Map();
function requestImage(src){if(!cache.has(src))cache.set(src,new Promise(resolve=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=()=>resolve(null);image.src=base+src}));return cache.get(src)}
function saveReturn(id){memory.set('return',{url:location.href,id,y:scrollY,page});}
let preview=null,active=null,index=0,opener=null,token=0;
function makeQuickView(){
 if(preview)return;
 preview=document.createElement('dialog');preview.className='quick-dialog';preview.setAttribute('aria-labelledby','quick-name');preview.innerHTML=`<div class="quick-inner"><div class="quick-bar"><span class="image-count-label" id="quick-count" aria-live="polite"></span><button type="button" class="quick-close">Close ×</button></div><div class="quick-stage-wrap"><button type="button" data-quick-step="-1" aria-label="Previous project image">←</button><div class="quick-stage" role="group" aria-label="Project image"></div><button type="button" data-quick-step="1" aria-label="Next project image">→</button></div><div><div class="quick-dots" aria-label="Choose project image"></div><div class="quick-bottom"><div><h2 class="quick-name" id="quick-name"></h2><p class="quick-meta"></p></div><a class="quick-detail">View project ↗</a></div></div></div>`;document.body.append(preview);
 $('.quick-close',preview).addEventListener('click',()=>preview.close());
 preview.addEventListener('close',()=>{token++;document.body.style.overflow='';opener?.focus()});
 preview.addEventListener('click',e=>{if(e.target===preview){const box=preview.getBoundingClientRect();if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)preview.close()}});
 $$('[data-quick-step]',preview).forEach(button=>button.addEventListener('click',()=>draw(index+Number(button.dataset.quickStep))));
 preview.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();draw(index+1)}if(e.key==='ArrowLeft'){e.preventDefault();draw(index-1)}});
 let start=null;const stage=$('.quick-stage',preview);
 stage.addEventListener('pointerdown',e=>{if(e.button!==0)return;start={x:e.clientX,y:e.clientY,id:e.pointerId};stage.setPointerCapture(e.pointerId)});
 stage.addEventListener('pointerup',e=>{if(!start||start.id!==e.pointerId)return;const dx=e.clientX-start.x,dy=e.clientY-start.y;start=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy))draw(index+(dx<0?1:-1))});stage.addEventListener('pointercancel',()=>start=null);
 $('.quick-detail',preview).addEventListener('click',()=>saveReturn(active.id));
}
async function draw(next){
 const p=active;if(!p)return;const ticket=++token;index=(next+p.images.length)%p.images.length;const n=index,stage=$('.quick-stage',preview);
 $('#quick-count',preview).textContent=String(n+1).padStart(2,'0')+' / '+String(p.images.length).padStart(2,'0');
 $$('[data-quick-step]',preview).forEach(b=>b.disabled=p.images.length<2);
 $$('.quick-dots button',preview).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)));
 stage.setAttribute('aria-busy','true');stage.innerHTML='<span class="quick-loader">Loading…</span>';
 const image=await requestImage(p.images[n]);if(ticket!==token||!preview.open)return;
 stage.innerHTML='';if(image){const node=image.cloneNode();node.alt=p.name+' — image '+(n+1);node.draggable=false;node.className='quick-enter';stage.append(node)}else{const fallback=document.createElement('div');fallback.className='image-missing';fallback.dataset.number=String(n+1).padStart(2,'0');fallback.innerHTML='<b>'+esc(p.name)+'</b><small>'+esc(p.images[n])+'</small>';stage.append(fallback)}stage.setAttribute('aria-busy','false');
}
function openProject(p,button){makeQuickView();active=p;opener=button;$('.quick-name',preview).textContent=p.name;$('.quick-meta',preview).textContent=p.medium+' / '+p.year;$('.quick-detail',preview).href=base+'pages/project.html?work='+encodeURIComponent(p.id);const dots=$('.quick-dots',preview);dots.innerHTML=p.images.map((_,i)=>`<button type="button" aria-label="Image ${i+1}" aria-pressed="false" data-image="${i}"></button>`).join('');$$('button',dots).forEach(b=>b.addEventListener('click',()=>draw(Number(b.dataset.image))));preview.showModal();document.body.style.overflow='hidden';$('.quick-close',preview).focus();draw(0);}
function enhanceCards(){if(!grid)return;$$('.work',grid).forEach(card=>{
 if(card.dataset.interactive)return;card.dataset.interactive='true';const p=projects.find(p=>p.id===card.id);if(!p)return;
 $('a',card)?.addEventListener('click',()=>saveReturn(p.id));
 if(['fashion','design'].includes(page)||p.images.length<2||!matchMedia('(hover:hover) and (pointer:fine)').matches)return;
 const visual=$('.work-visual',card),track=document.createElement('span');track.className='preview-track';track.setAttribute('aria-hidden','true');track.innerHTML=p.images.map((_,i)=>'<i'+(i===0?' class="current"':'')+'></i>').join('');visual.append(track);let current=-1,epoch=0;
 visual.addEventListener('pointermove',async e=>{if(e.pointerType==='touch'||!$('img:not(.scrub-preview)',visual))return;const rect=visual.getBoundingClientRect(),n=Math.min(p.images.length-1,Math.max(0,Math.floor((e.clientX-rect.left)/rect.width*p.images.length)));if(n===current)return;current=n;const generation=++epoch;$$('i',track).forEach((el,i)=>el.classList.toggle('current',i===n));$('.scrub-preview',visual)?.remove();if(n===0)return;const image=await requestImage(p.images[n]);if(!image||generation!==epoch)return;const next=image.cloneNode();next.className='scrub-preview';next.alt='';next.setAttribute('aria-hidden','true');visual.append(next)});
 visual.addEventListener('pointerleave',()=>{current=-1;epoch++;$('.scrub-preview',visual)?.remove();$$('i',track).forEach((el,i)=>el.classList.toggle('current',i===0))});
 });}
if(grid){
 new MutationObserver(enhanceCards).observe(grid,{childList:true});enhanceCards();
 const restore=memory.get('restore'),back=memory.get('return');if(restore&&back?.page===page){memory.set('restore',false);const target=document.getElementById(back.id);const settle=()=>target?.scrollIntoView({block:'center',behavior:'instant'});requestAnimationFrame(()=>requestAnimationFrame(settle));const imgs=target?$$('img',target):[];Promise.all(imgs.map(img=>img.complete?Promise.resolve():new Promise(done=>{img.addEventListener('load',done,{once:true});img.addEventListener('error',done,{once:true})}))).then(settle);}
}
const gallery=$('.detail-gallery');if(gallery&&!document.body.classList.contains('standalone-artwork')&&!document.body.classList.contains('standalone-fashion')){
 const back=memory.get('return'),backLink=$('.detail-head .text-link');if(back&&backLink){backLink.textContent='← Back to works';backLink.href=back.url;backLink.addEventListener('click',()=>memory.set('restore',true));}
 const imageNav=document.createElement('nav');imageNav.className='image-nav';imageNav.setAttribute('aria-label','Project images');imageNav.innerHTML='<a class="image-nav-back" href="#project-detail">↑ Overview</a>';
 const figures=$$('.gallery-image',gallery);figures.forEach((figure,i)=>{figure.id='image-'+(i+1);const a=document.createElement('a');a.href='#'+figure.id;a.textContent=String(i+1).padStart(2,'0');a.setAttribute('aria-label','Go to image '+(i+1));a.setAttribute('aria-current',String(i===0));imageNav.append(a)});gallery.before(imageNav);
 if('IntersectionObserver'in window){const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(!e.isIntersecting)return;$$('a:not(.image-nav-back)',imageNav).forEach(a=>a.setAttribute('aria-current',String(a.getAttribute('href')==='#'+e.target.id)))}),{rootMargin:'-10% 0px -55% 0px',threshold:0});figures.forEach(f=>observer.observe(f));}
}
})();
