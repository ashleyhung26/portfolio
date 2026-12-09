/* Shared detail-gallery autoplay; each mount owns and disposes its timer. */
(()=>{
 window.PortfolioGalleryAutoplay=function(root,{count,advance}){
  if(count<2)return {reset(){},destroy(){}};
  let timer=0,destroyed=false,drag=false;
  let paused=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  const listeners=[],button=document.createElement('button');
  button.type='button';button.className='gallery-autoplay-toggle';root.append(button);
  function label(){button.textContent=paused?'Play':'Pause';button.setAttribute('aria-label',paused?'Play automatic slideshow':'Pause automatic slideshow');button.setAttribute('aria-pressed',String(!paused));}
  function stop(){clearTimeout(timer);timer=0;}
  function reset(){stop();if(destroyed||paused||drag||document.hidden)return;timer=setTimeout(()=>{if(!root.isConnected||root.closest('[hidden]')){stop();return;}advance();reset();},4000);}
  function on(target,type,fn,options){target.addEventListener(type,fn,options);listeners.push(()=>target.removeEventListener(type,fn,options));}
  on(button,'click',e=>{e.stopPropagation();paused=!paused;label();reset();});
  on(root,'pointerleave',()=>{drag=false;reset();});
  on(root,'pointerdown',()=>{drag=true;reset();});
  on(root,'pointerup',()=>{drag=false;reset();});on(root,'pointercancel',()=>{drag=false;reset();});
  on(root,'wheel',reset,{passive:true});on(root,'scroll',reset,{passive:true,capture:true});
  on(document,'visibilitychange',reset);
  const controller={reset,destroy(){if(destroyed)return;destroyed=true;stop();listeners.forEach(off=>off());button.remove();}};
  on(window,'pagehide',()=>{stop();});on(window,'pageshow',reset);
  label();reset();return controller;
 };
})();
/* One main image, explicit controls, and four portrait thumbnails for Family Members. */
(()=>{
 const activeHosts=new WeakMap(),boundHosts=new WeakSet();
 function mount(root,options={}){
  if(!root)return null;if(root.artworkSlideshow)return root.artworkSlideshow;
  let slides=[...root.children].filter(el=>el.tagName==='FIGURE');
  const family=options.key==='artwork10';
  // The composite stays on the work card; the detail viewer shows four individual portraits.
  if(family&&slides.length===5){slides.shift().remove();}
  if(!slides.length)return null;
  const sources=slides.map(slide=>{const img=slide.querySelector('img');return {src:img?.getAttribute('src'),alt:img?.alt||options.label||'Artwork',width:img?.getAttribute('width'),height:img?.getAttribute('height')}});
  const host=root.closest('.reader-panel')||root.closest('main')||root,main=slides[0],image=main.querySelector('img');
  root.classList.add('artwork-slideshow');if(family)root.classList.add('family-gallery');root.setAttribute('role','region');root.setAttribute('aria-label',(options.label||'Artwork')+' images');
  const stage=document.createElement('div');stage.className='artwork-slide-stage';root.prepend(stage);
  slides.forEach((slide,i)=>{slide.classList.remove('reveal');if(i)slide.remove();});main.hidden=false;main.classList.add('artwork-slide');stage.append(main);
  let index=0,status=null,autoplay=null;const thumbs=[];
  const controller={root,slides,go,destroy(){autoplay?.destroy();activeHosts.delete(host);},next(delta){go(index+delta)},get index(){return index}};root.artworkSlideshow=controller;activeHosts.set(host,controller);
  function button(label,step){const b=document.createElement('button');b.type='button';b.className='artwork-slide-arrow';b.setAttribute('aria-label',label);b.textContent=step<0?'◀':'▶';b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();controller.next(step)});return b;}
  if(slides.length>1){
   const controls=document.createElement('div');controls.className=family?'artwork-thumbnail-controls':'artwork-slide-controls';controls.setAttribute('role','group');controls.setAttribute('aria-label','Choose artwork image');if(!family)controls.append(button('Previous image',-1));
   if(family){sources.forEach((source,i)=>{const thumb=document.createElement('button');thumb.type='button';thumb.className='artwork-thumbnail';thumb.setAttribute('aria-label','View portrait '+(i+1));const img=document.createElement('img');img.src=source.src;img.alt='';img.loading='eager';img.draggable=false;img.addEventListener('load',()=>{if(img.naturalWidth&&img.naturalHeight)thumb.style.aspectRatio=img.naturalWidth+' / '+img.naturalHeight;});thumb.append(img);thumb.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();go(i)});controls.append(thumb);thumbs.push(thumb)});}
   else{status=document.createElement('output');status.className='artwork-slide-status';status.setAttribute('aria-live','polite');controls.append(status);}
   if(!family)controls.append(button('Next image',1));root.append(controls);if(family){let drag=null,blockClick=false;controls.addEventListener('pointerdown',e=>{if(e.button!==0)return;drag={x:e.clientX,left:controls.scrollLeft,mouse:e.pointerType==='mouse'};blockClick=false;});controls.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x;if(Math.abs(dx)>6){blockClick=true;if(drag.mouse){controls.scrollLeft=drag.left-dx;e.preventDefault();}}});const end=()=>{drag=null};controls.addEventListener('pointerup',e=>{if(drag){const dx=e.clientX-drag.x;if(Math.abs(dx)>45&&controls.scrollWidth<=controls.clientWidth+1)controller.next(dx<0?1:-1);}end();});controls.addEventListener('pointerleave',end);controls.addEventListener('pointercancel',end);controls.addEventListener('click',e=>{if(blockClick){e.preventDefault();e.stopImmediatePropagation();blockClick=false}},true);}

  }
  function go(next){autoplay?.reset();index=((Number(next)%sources.length)+sources.length)%sources.length;const source=sources[index];if(image){image.loading='eager';image.removeAttribute('srcset');if(source.width)image.setAttribute('width',source.width);if(source.height)image.setAttribute('height',source.height);image.alt=source.alt;image.src=source.src;image.draggable=false;}main.setAttribute('aria-label','Image '+(index+1)+' of '+sources.length);root.dataset.slideIndex=String(index);thumbs.forEach((thumb,i)=>thumb.setAttribute('aria-pressed',String(i===index)));if(status)status.textContent=String(index+1).padStart(2,'0')+' / '+String(sources.length).padStart(2,'0');}
  if(!host.classList.contains('reader-panel')&&!boundHosts.has(host)){host.addEventListener('keydown',e=>{const current=activeHosts.get(host);if(e.defaultPrevented||!current?.root.isConnected||current.slides.length<2||e.altKey||e.ctrlKey||e.metaKey||e.target.closest('input,textarea,select,[contenteditable="true"]'))return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();current.next(e.key==='ArrowRight'?1:-1)}});boundHosts.add(host);}
  let start=null;
  stage.addEventListener('pointerdown',e=>{if(e.button!==0||slides.length<2)return;start={id:e.pointerId,x:e.clientX,y:e.clientY}});
  stage.addEventListener('pointerup',e=>{if(!start||e.pointerId!==start.id)return;const dx=e.clientX-start.x,dy=e.clientY-start.y;start=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)){e.preventDefault();controller.next(dx<0?1:-1)}});stage.addEventListener('pointercancel',()=>{start=null});
  go(0);autoplay=window.PortfolioGalleryAutoplay(root,{count:sources.length,advance:()=>go(index+1)});return controller;
 }
 window.PortfolioArtworkSlideshow={mount};
})();
