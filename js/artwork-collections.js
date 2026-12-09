(()=>{
 if(!['artwork','design'].includes(document.body.dataset.page))return;
 const nav=document.querySelector('.art-series-nav');if(!nav)return;
 const links=[...nav.querySelectorAll('a')],sections=links.map(a=>document.querySelector(a.getAttribute('href'))).filter(Boolean);let frame=0,active='';
 function anchorY(target){
  const heading=target.querySelector('.collection-intro h2')||target;
  const sidebar=document.querySelector('.catalog-layout>.page-intro');
  const title=sidebar?.querySelector('h1');
  let top=22;
  if(sidebar&&title){const style=getComputedStyle(sidebar);if(style.position==='sticky'){const stickyTop=parseFloat(style.top)||0;const titleInset=title.getBoundingClientRect().top-sidebar.getBoundingClientRect().top;top=stickyTop+titleInset;}}
  return Math.max(0,window.scrollY+heading.getBoundingClientRect().top-top);
 }
 function update(){frame=0;const line=window.innerHeight*.3;let current=sections[0];for(const section of sections){if(section.getBoundingClientRect().top<=line)current=section;}if(!current||active===current.id)return;active=current.id;for(const link of links){if(link.getAttribute('href')==='#'+active)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');}}
 nav.addEventListener('click',e=>{
  const link=e.target.closest('a[href^="#"]');if(!link||!nav.contains(link)||e.button>0)return;
  e.preventDefault();
  const id=decodeURIComponent(link.getAttribute('href').slice(1)),target=document.getElementById(id);if(!target)return;
  const targetY=anchorY(target);
  if('previewUrl'in document.body.dataset)parent.postMessage({type:'ashley-preview-anchor',hash:'#'+id,scrollY:window.scrollY,targetY},'*');else{try{const url=new URL(location.href);url.hash=id;history.pushState({...history.state,ashleyCollection:id},'',url)}catch{}}
  window.scrollTo({top:targetY,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
  for(const item of links){if(item===link)item.setAttribute('aria-current','location');else item.removeAttribute('aria-current');}
 });


 // srcdoc previews have no native fragment scroll. Restore only after layout settles.
 function restoreAnchor(hash){
  let target;try{target=document.getElementById(decodeURIComponent(String(hash||'').replace(/^#/,'')))}catch{}if(!target)return;
  let live=true,frame=0;const apply=()=>{frame=0;if(live)window.scrollTo({top:anchorY(target),behavior:'instant'})};
  const settle=()=>{if(live&&!frame)frame=requestAnimationFrame(apply)};
  const observer=typeof ResizeObserver==='function'?new ResizeObserver(settle):null;const works=document.getElementById('works');if(works)observer?.observe(works);
  const stop=()=>{live=false;observer?.disconnect();document.removeEventListener('load',settle,true);for(const e of ['wheel','touchstart','pointerdown','keydown'])document.removeEventListener(e,stop);};
  document.addEventListener('load',settle,true);for(const e of ['wheel','touchstart','pointerdown','keydown'])document.addEventListener(e,stop,{once:true,passive:true});
  document.fonts?.ready.then(settle);requestAnimationFrame(()=>requestAnimationFrame(settle));setTimeout(stop,3000);
 }
 window.PortfolioArtworkAnchor=restoreAnchor;
 const initialHash=document.body.dataset.previewHash||location.hash;
 const search=document.body.dataset.previewSearch||location.search;
 if(initialHash&&!new URLSearchParams(search).has('work'))restoreAnchor(initialHash);
 function schedule(){if(!frame)frame=requestAnimationFrame(update)}
 window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule,{passive:true});document.fonts?.ready.then(schedule);update();
})();
