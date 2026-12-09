/* A small accumulating star shower, drawn only while the homepage is visible. */
(()=>{
 'use strict';
 if(document.body.dataset.page!=='home')return;
 const site=document.getElementById('site-content');
 const catalog=site?.querySelector('.catalog-layout');
 if(!site||!catalog)return;
 const cover=document.getElementById('intro');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const canvas=document.createElement('canvas');
 canvas.className='homepage-star-rain';canvas.setAttribute('aria-hidden','true');
 site.append(canvas);
 const ctx=canvas.getContext('2d');if(!ctx){canvas.remove();return;}
 const handles=document.createElement('div');handles.className='star-rain-handles';site.append(handles);
 let width=0,floor=0,heights=[],frame=0,last=0,elapsed=0,credit=0;
 let visible=true,falling=[],landed=[],dragged=null;
 const cell=8;
 const limit=()=>width<650?90:220;
 function support(star){
  const first=Math.max(0,Math.floor((star.x-star.r*.7)/cell));
  const end=Math.min(heights.length-1,Math.floor((star.x+star.r*.7)/cell));
  let height=0;for(let i=first;i<=end;i++)height=Math.max(height,heights[i]||0);
  return {first,end,y:floor-height-star.r};
 }
 function land(star){
  const spot=support(star);star.y=spot.y;
  for(let i=spot.first;i<=spot.end;i++)heights[i]=floor-star.y+star.r*.72;
  landed.push(star);
  if(!star.handle){
   const button=document.createElement('button');button.type='button';button.className='star-rain-handle';
   button.setAttribute('aria-label','Move this fallen star');button.title='Drag to move';
   star.handle=button;handles.append(button);
   button.addEventListener('pointerdown',event=>{
    if(!active()||dragged||event.button!==0)return;
    event.preventDefault();event.stopPropagation();
    const box=site.getBoundingClientRect();
    dragged={star,pointer:event.pointerId,offsetX:event.clientX-box.left-star.x,offsetY:event.clientY-box.top-star.y,lastTime:event.timeStamp,lastX:star.x,lastY:star.y,vx:0,vy:0};
    landed=landed.filter(item=>item!==star);rebuild();draw();
    button.setPointerCapture(event.pointerId);button.classList.add('is-dragging');
   });
   button.addEventListener('pointermove',event=>{
    if(dragged?.star!==star||event.pointerId!==dragged.pointer)return;
    event.preventDefault();const box=site.getBoundingClientRect();
    star.x=Math.max(star.r,Math.min(width-star.r,event.clientX-box.left-dragged.offsetX));
    star.y=Math.max(star.r,Math.min(floor-star.r,event.clientY-box.top-dragged.offsetY));
    const dt=Math.max(.016,((event.timeStamp||0)-(dragged.lastTime||0))/1000);
    dragged.vx=Math.max(-350,Math.min(350,(star.x-dragged.lastX)/dt));
    dragged.vy=Math.max(-300,Math.min(350,(star.y-dragged.lastY)/dt));
    dragged.lastX=star.x;dragged.lastY=star.y;dragged.lastTime=event.timeStamp;draw();
   });
   const release=event=>{
    if(dragged?.star!==star||event.pointerId!==dragged.pointer)return;
    const held=dragged,pointer=held.pointer;dragged=null;button.classList.remove('is-dragging');
    const still=(event.timeStamp||0)-(held.lastTime||0)>120;
    star.vx=still?0:held.vx;star.vy=still?0:held.vy;star.bounces=0;
    button.hidden=true;falling.push(star);
    if(button.hasPointerCapture(pointer))button.releasePointerCapture(pointer);
    rebuild();draw();sync();
   };
   button.addEventListener('pointerup',release);button.addEventListener('pointercancel',release);
   button.addEventListener('lostpointercapture',release);
   button.addEventListener('click',event=>{event.preventDefault();event.stopPropagation();});
   button.addEventListener('keydown',event=>{
    if(!['ArrowLeft','ArrowRight'].includes(event.key))return;
    event.preventDefault();event.stopPropagation();
    star.x=Math.max(star.r,Math.min(width-star.r,star.x+(event.key==='ArrowLeft'?-1:1)*(event.shiftKey?30:10)));
    rebuild();draw();
   });
  }
  star.handle.hidden=false;
 }
 function rebuild(){
  heights=new Array(Math.ceil(width/cell)+1).fill(0);
  const pile=landed;landed=[];
  for(const star of pile)land(star);
 }
 function measure(){
  const oldWidth=width;const box=site.getBoundingClientRect();
  width=Math.max(1,Math.round(box.width));
  floor=Math.max(0,Math.round(catalog.getBoundingClientRect().top-box.top-18));
  const ratio=Math.min(window.devicePixelRatio||1,2);
  canvas.style.width=width+'px';canvas.style.height=(floor+1)+'px';
  canvas.width=Math.ceil(width*ratio);canvas.height=Math.ceil((floor+1)*ratio);
  ctx.setTransform(ratio,0,0,ratio,0,0);
  heights=new Array(Math.ceil(width/cell)+1).fill(0);
  const pile=landed;landed=[];
  for(const star of [...pile,...falling,...(dragged?[dragged.star]:[])]){
   if(oldWidth)star.x*=width/oldWidth;
   star.x=Math.max(star.r,Math.min(width-star.r,star.x));
  }
  for(const star of pile)land(star);
  for(const star of falling)star.y=Math.min(star.y,support(star).y-star.r);
  draw();sync();
 }
 function spawn(){
  const r=6+Math.random()*8;
  falling.push({x:r+Math.random()*Math.max(1,width-2*r),y:-r-4,r,
   vy:25+Math.random()*25,vx:(Math.random()-.5)*16,
   angle:Math.random()*Math.PI,spin:(Math.random()-.5)*1.1,
   outline:Math.random()<.3,bounces:0});
 }
 function paintStar(star){
  ctx.save();ctx.translate(star.x,star.y);ctx.rotate(star.angle);
  ctx.beginPath();
  const points=[];
  for(let i=0;i<10;i++){
   const angle=-Math.PI/2+i*Math.PI/5,r=i%2?star.r*.47:star.r;
   points.push({x:Math.cos(angle)*r,y:Math.sin(angle)*r});
  }
  // Trim each corner and curve around it, including the solid star's tips.
  for(let i=0;i<10;i++){
   const prev=points[(i+9)%10],p=points[i],next=points[(i+1)%10],trim=.2;
   const x=p.x+(prev.x-p.x)*trim,y=p.y+(prev.y-p.y)*trim;
   if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
   ctx.quadraticCurveTo(p.x,p.y,p.x+(next.x-p.x)*trim,p.y+(next.y-p.y)*trim);
  }
  ctx.closePath();ctx.fillStyle='#920000';ctx.strokeStyle='#920000';
  ctx.lineWidth=1.15;ctx.lineJoin='round';
  if(star.outline)ctx.stroke();else ctx.fill();ctx.restore();
 }
 function draw(){
  ctx.clearRect(0,0,width,floor+1);landed.forEach(paintStar);falling.forEach(paintStar);
  if(dragged)paintStar(dragged.star);
  for(const star of [...landed,...(dragged?[dragged.star]:[])]){star.handle.style.left=star.x+'px';star.handle.style.top=star.y+'px';}
 }
 function active(){return visible&&!document.hidden&&!reduced.matches&&
  (!cover||cover.hidden)&&!document.body.classList.contains('reader-open')&&floor>0;}
 function tick(now){
  frame=0;if(!active()){last=0;return;}
  if(last&&now-last<1000/30){frame=requestAnimationFrame(tick);return;}
  const dt=last?Math.min((now-last)/1000,.05):1/30;last=now;elapsed+=dt;
  const count=landed.length+falling.length+(dragged?1:0);
  credit+=dt*(.55+Math.min(elapsed/24,2));
  if(credit>=1&&count<limit()&&falling.length<18){spawn();credit=0;}
  const remaining=[];
  for(const star of falling){
   star.vy+=95*dt;star.x+=star.vx*dt;star.y+=star.vy*dt;star.angle+=star.spin*dt;
   if(star.x<star.r||star.x>width-star.r){star.x=Math.max(star.r,Math.min(width-star.r,star.x));star.vx*=-.5;}
   const spot=support(star);
   if(star.y>=spot.y&&star.vy>0){
    star.y=spot.y;
    if(star.bounces++<1&&star.vy>45){star.vy*=-.22;star.vx*=.4;}
    else{land(star);continue;}
   }
   remaining.push(star);
  }
  falling=remaining;draw();
  if(landed.length<limit()||falling.length)frame=requestAnimationFrame(tick);
 }
 function sync(){
  canvas.hidden=reduced.matches||!!(cover&&!cover.hidden)||document.body.classList.contains('reader-open');
  handles.hidden=canvas.hidden;
  if(!active()){if(frame)cancelAnimationFrame(frame);frame=0;last=0;return;}
  if(!frame&&(landed.length<limit()||falling.length))frame=requestAnimationFrame(tick);
 }
 if('IntersectionObserver'in window)new IntersectionObserver(entries=>{
  visible=entries[0]?.isIntersecting!==false;sync();
 }).observe(canvas);
 if('ResizeObserver'in window){const resize=new ResizeObserver(measure);resize.observe(site);resize.observe(catalog);}
 else window.addEventListener('resize',measure,{passive:true});
 if(cover)new MutationObserver(()=>{measure();sync();}).observe(cover,{attributes:true,attributeFilter:['hidden']});
 new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:['class']});
 document.addEventListener('visibilitychange',sync);
 document.addEventListener('portfolio:enter',measure);
 window.addEventListener('pageshow',measure);
 window.addEventListener('pagehide',()=>{if(frame)cancelAnimationFrame(frame);frame=0;last=0;});
 reduced.addEventListener('change',sync);
 document.fonts?.ready.then(measure);measure();
})();
