
    (()=>{
      if(document.body.dataset.page!=='home')return;
      const hero=document.querySelector('.play-cover'),desk=document.getElementById('pl-desk'),site=document.getElementById('site-content');
      if(!hero||!desk||!site)return;
      const previousScrollRestoration=history.scrollRestoration;
      const objects=[...desk.querySelectorAll('.pl-object')],reduced=matchMedia('(prefers-reduced-motion: reduce)');
      const status=hero.querySelector('.pl-status'),positions=new Map(),pinned=new Set(),suppressed=new WeakSet();
      let drag=null,layer=10,entering=false,hovered=false,focused=false,frame=null,last=0,elapsed=0,cycle=0;
      let order=objects.slice();
      document.documentElement.classList.add('intro-pending');site.inert=true;
      objects.forEach(el=>{const img=new Image();img.onload=()=>{const picture=el.querySelector('.pl-picture');picture.style.backgroundImage='url("'+el.dataset.photo+'")';picture.style.backgroundSize='cover';picture.style.backgroundPosition='50% 35%';picture.style.filter='none';};img.src=el.dataset.photo;});
      function constrain(el,x,y){return {x:Math.max(12,Math.min(desk.clientWidth-el.offsetWidth-12,x)),y:Math.max(30,Math.min(desk.clientHeight-el.offsetHeight-30,y))};}
      function place(el,x,y,r){const p=constrain(el,x,y);positions.set(el,{...p,r});el.style.setProperty('--x',p.x+'px');el.style.setProperty('--y',p.y+'px');el.style.setProperty('--r',r+'deg');}
      function row(){objects.forEach((el,i)=>{el.style.setProperty('--origin-x',((desk.clientWidth-el.offsetWidth)/2)+'px');el.style.setProperty('--origin-y',((desk.clientHeight-el.offsetHeight)/2)+'px');el.style.setProperty('--arrival-index',String(i));});const rotations=[-10,6,-4,9,-7],offsets=[16.8,-9.6,8,-12.8,17.6];order.forEach((el,i)=>{if(pinned.has(el))return;const span=Math.max(0,(desk.clientWidth*.92-el.offsetWidth-31.28)*.96);const start=(desk.clientWidth-el.offsetWidth-span)/2;place(el,start+span*i/(objects.length-1),(desk.clientHeight-el.offsetHeight)*.48+offsets[i],rotations[i]);el.style.zIndex=String(10+i);});}
      function reset(){if(drag)return;pinned.clear();order=objects.slice();cycle=0;objects.forEach(el=>{el.classList.remove('is-flipped');el.setAttribute('aria-pressed','false');el.style.setProperty('--float-y','0px');el.style.setProperty('--float-r','0deg');});row();status.textContent='Back in a row. Drag any photo to make it yours.';}
      function canAnimate(){return !hero.hidden&&!document.body.classList.contains('star-transition-running')&&!reduced.matches&&!document.hidden&&!entering&&!drag&&!hovered&&!focused;}
      function schedule(){if(frame===null&&canAnimate()){last=0;frame=requestAnimationFrame(tick);}}
      function tick(now){frame=null;if(!canAnimate()){last=0;return;}const delta=last?Math.min(now-last,50):0;last=now;elapsed+=delta;cycle+=delta;
        objects.forEach((el,i)=>{if(pinned.has(el))return;el.style.setProperty('--float-y',(Math.sin(elapsed/1900+i*1.35)*7).toFixed(2)+'px');el.style.setProperty('--float-r',(Math.sin(elapsed/2600+i)*1.3).toFixed(2)+'deg');});
        if(cycle>9000){cycle=0;const free=order.filter(el=>!pinned.has(el));if(free.length>1){free.push(free.shift());let at=0;order=order.map(el=>pinned.has(el)?el:free[at++]);row();}}
        frame=requestAnimationFrame(tick);
      }
      objects.forEach(el=>{
        el.addEventListener('pointerenter',()=>{hovered=true;});el.addEventListener('pointerleave',()=>{hovered=false;schedule();});
        el.addEventListener('pointerdown',e=>{if(entering||!e.isPrimary||e.button!==0)return;suppressed.delete(el);const p=positions.get(el);drag={el,id:e.pointerId,x:e.clientX,y:e.clientY,origin:{...p},moved:false};el.style.animation='none';el.style.setProperty('--float-y','0px');el.style.setProperty('--float-r','0deg');el.style.zIndex=String(++layer+20);el.setPointerCapture(e.pointerId);el.classList.add('is-dragging');});
        el.addEventListener('pointermove',e=>{if(!drag||drag.el!==el||drag.id!==e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.hypot(dx,dy)>5)drag.moved=true;place(el,drag.origin.x+dx,drag.origin.y+dy,drag.origin.r+Math.max(-5,Math.min(5,dx*.015)));});
        function release(e,cancelled=false){if(!drag||drag.el!==el||drag.id!==e.pointerId)return;const previous=drag;drag=null;el.classList.remove('is-dragging');if(el.hasPointerCapture(e.pointerId))el.releasePointerCapture(e.pointerId);if(previous.moved||cancelled)suppressed.add(el);if(cancelled)place(el,previous.origin.x,previous.origin.y,previous.origin.r);else if(previous.moved){pinned.add(el);status.textContent='This photo will stay where you put it.';}cycle=0;schedule();}
        el.addEventListener('pointerup',e=>release(e));el.addEventListener('pointercancel',e=>release(e,true));el.addEventListener('lostpointercapture',e=>{if(drag)release(e,true);});
        el.addEventListener('click',()=>{if(suppressed.has(el)){suppressed.delete(el);return;}const flip=el.classList.toggle('is-flipped');el.setAttribute('aria-pressed',String(flip));el.style.zIndex=String(++layer+20);status.textContent=flip?'A different side of Ashley.':'Back to the picture.';});
      });
      hero.addEventListener('focusin',()=>{focused=true;});hero.addEventListener('focusout',e=>{focused=hero.contains(e.relatedTarget);schedule();});
      hero.querySelector('.pl-portal').addEventListener('click',e=>{e.preventDefault();if(entering)return;entering=true;try{sessionStorage.setItem('ashley-entered','yes')}catch{};if(frame!==null){cancelAnimationFrame(frame);frame=null;}hero.classList.add('is-leaving');const finish=()=>{hero.hidden=true;site.inert=false;history.scrollRestoration=previousScrollRestoration;document.documentElement.classList.remove('intro-pending');window.scrollTo({top:0,left:0,behavior:'instant'});document.getElementById('selected-title').focus({preventScroll:true});document.dispatchEvent(new Event('portfolio:enter'));};if(reduced.matches)finish();else setTimeout(finish,430);});
      window.addEventListener('resize',()=>{if(drag)return;objects.forEach(el=>{if(pinned.has(el)){const p=positions.get(el);place(el,p.x,p.y,p.r);}});row();});
      window.addEventListener('keydown',e=>{if(e.key==='Escape'&&drag){const d=drag;drag=null;d.el.classList.remove('is-dragging');suppressed.add(d.el);if(d.el.hasPointerCapture(d.id))d.el.releasePointerCapture(d.id);place(d.el,d.origin.x,d.origin.y,d.origin.r);schedule();}});
      document.addEventListener('visibilitychange',()=>{last=0;schedule();});
      reduced.addEventListener('change',()=>{schedule();});
      function shouldSkipCover(type,hasWork,entered){if(hasWork)return true;if(type==='reload')return false;return type==='back_forward'||!!entered;}
      const navigationType=document.body.dataset.previewNavigationType||performance.getEntriesByType('navigation')[0]?.type||'navigate';
      const hasWork=new URLSearchParams(document.body.dataset.previewSearch||location.search).has('work');
      const entered=(()=>{try{return sessionStorage.getItem('ashley-entered')}catch{return null}})();
      const saved=shouldSkipCover(navigationType,hasWork,entered);if(saved){hero.hidden=true;site.inert=false;document.documentElement.classList.remove('intro-pending');return;}hero.hidden=false;
      history.scrollRestoration='manual';
      const showCoverTop=()=>{if(!hero.hidden)window.scrollTo({top:0,left:0,behavior:'instant'});};
      if(navigationType==='reload'&&location.hash){const url=new URL(location.href);url.hash='';history.replaceState(history.state,'',url);}
      showCoverTop();window.addEventListener('pageshow',showCoverTop);
      reset();
      requestAnimationFrame(()=>requestAnimationFrame(()=>{
        if(entering)return;
        hero.classList.remove('pl-loading');
        if(!reduced.matches){hero.classList.add('pl-arriving');setTimeout(()=>hero.classList.remove('pl-arriving'),1300);}
        schedule();
      }));
    })();
  