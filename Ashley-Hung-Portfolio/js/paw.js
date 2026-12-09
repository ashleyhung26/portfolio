/* Discreet rabbit footprints, only on fine pointers with motion enabled. */
(()=>{
const enabled=matchMedia('(hover:hover) and (pointer:fine)'),motion=matchMedia('(prefers-reduced-motion:reduce)');
let last=null,left=false;const marks=[];
function clear(){for(const mark of marks)mark.remove();marks.length=0;last=null}
document.addEventListener('pointermove',e=>{
 if(document.body.classList.contains('star-transition-running')||!enabled.matches||motion.matches||e.pointerType==='touch'||document.querySelector('dialog[open]'))return;
 if(!last){last={x:e.clientX,y:e.clientY};return}
 const dx=e.clientX-last.x,dy=e.clientY-last.y,distance=Math.hypot(dx,dy);if(distance<42)return;
 if(distance>220){last={x:e.clientX,y:e.clientY};return}
 const nx=-dy/distance,ny=dx/distance;left=!left;const side=left?5:-5,mark=document.createElement('span');mark.className='paw-trail';mark.setAttribute('aria-hidden','true');mark.style.left=(last.x+nx*side)+'px';mark.style.top=(last.y+ny*side)+'px';mark.style.setProperty('--angle',(Math.atan2(dy,dx)*180/Math.PI+90+(left?-8:8))+'deg');document.body.append(mark);marks.push(mark);if(marks.length>6)marks.shift().remove();mark.addEventListener('animationend',()=>{mark.remove();const i=marks.indexOf(mark);if(i>=0)marks.splice(i,1)},{once:true});last={x:e.clientX,y:e.clientY};
},{passive:true});
document.addEventListener('pointerout',e=>{if(!e.relatedTarget)last=null});document.addEventListener('visibilitychange',clear);enabled.addEventListener('change',clear);motion.addEventListener('change',clear);
})();
