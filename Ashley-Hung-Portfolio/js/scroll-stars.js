/* Direct scroll coupling: 1000px of scrolling = 350 degrees.
   The star path rotates independently of its readable text label. */
(()=>{
 const nav=document.querySelector('body[data-page="home"] .star-navigation');if(!nav)return;
 const motion=matchMedia('(prefers-reduced-motion:reduce)');let frame=0,visible=true;
 function paint(){frame=0;const angle=motion.matches?0:Math.max(0,window.scrollY||0)*.35;nav.style.setProperty('--scroll-star-angle',angle+'deg');}
 function schedule(){if(visible&&!motion.matches&&!frame)frame=requestAnimationFrame(paint);}
 if('IntersectionObserver'in window)new IntersectionObserver(entries=>{visible=entries[0]?.isIntersecting!==false;if(visible)paint();}).observe(nav);
 window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('pageshow',paint);
 document.addEventListener('portfolio:enter',paint);
 motion.addEventListener('change',()=>{if(frame){cancelAnimationFrame(frame);frame=0}paint()});paint();
})();
