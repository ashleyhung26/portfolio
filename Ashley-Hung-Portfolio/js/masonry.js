/* Each collection has its own native-ratio masonry grid and fixed gutter. */
(()=>{
const root=document.getElementById('works');if(!root||document.body.dataset.page==='fashion')return;
const fullCard=document.body.dataset.page==='design';
const grids=root.classList.contains('artwork-collections')?[...root.querySelectorAll('.collection-grid')]:[root];
for(const grid of grids){
 let pending=0;const measured=new WeakSet();
 function layout(){pending=0;grid.classList.add('masonry-ready');const gap=parseFloat(getComputedStyle(grid).columnGap)||24;const cards=[...grid.children];const sizes=cards.map(card=>{const measuredElement=fullCard?card:card.querySelector('a');return measuredElement?[card,Math.max(1,Math.ceil(measuredElement.getBoundingClientRect().height+gap))]:null;});for(const item of sizes){if(item)item[0].style.setProperty('--rows',String(item[1]));}}
 function schedule(){if(!pending)pending=requestAnimationFrame(layout);}
 const observer='ResizeObserver'in window?new ResizeObserver(schedule):null;
 function observe(){for(const card of grid.children){const target=fullCard?card:card.querySelector('a');if(target&&!measured.has(target)){observer?.observe(target);measured.add(target);}}schedule();}
 grid.addEventListener('load',schedule,true);grid.addEventListener('error',schedule,true);window.addEventListener('resize',schedule,{passive:true});document.addEventListener('portfolio:enter',schedule);new MutationObserver(observe).observe(grid,{childList:true});document.fonts?.ready.then(schedule);observe();
}
})();
