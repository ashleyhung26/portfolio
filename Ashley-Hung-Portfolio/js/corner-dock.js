/* Quiet, persistent social links and two clocks. Intl handles LA daylight saving. */
(()=>{
 if(document.querySelector('.corner-dock'))return;
 const icons={linkedin:'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M7.5 10v7M7.5 7v.1M11 17v-7m0 3a3 3 0 0 1 6 0v4"/>',instagram:'<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/>',sun:'<circle cx="12" cy="12" r="3.5"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',moon:'<path d="M20.5 13.2A8.5 8.5 0 0 1 10.8 3.5a8.5 8.5 0 1 0 9.7 9.7Z"/>'};
 const svg=(name,cls='')=>'<svg class="'+cls+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+icons[name]+'</svg>';
 const cities=[{label:'LA',name:'Los Angeles',zone:'America/Los_Angeles'},{label:'TAIPEI',name:'Taipei',zone:'Asia/Taipei'}];
 function clockDisplay(now,zone){
  const parts=new Intl.DateTimeFormat('en-US',{timeZone:zone,hourCycle:'h23',hour:'2-digit',minute:'2-digit',weekday:'short'}).formatToParts(now);
  const part=type=>parts.find(p=>p.type===type)?.value||'';
  return {hour:part('hour'),minute:part('minute'),day:part('weekday').toUpperCase(),daytime:Number(part('hour'))>=6&&Number(part('hour'))<18};
 }
 const dock=document.createElement('aside');dock.className='corner-dock';dock.hidden=true;dock.setAttribute('aria-label','Find Ashley and local times');
 dock.innerHTML='<nav class="corner-socials" aria-label="Social profiles"><a href="https://www.linkedin.com/in/ashleyhung026/" target="_blank" rel="noopener noreferrer" aria-label="Ashley on LinkedIn (opens in a new tab)" title="LinkedIn">'+svg('linkedin')+'</a><a href="https://www.instagram.com/_ashleyhung/" target="_blank" rel="noopener noreferrer" aria-label="Ashley on Instagram (opens in a new tab)" title="Instagram">'+svg('instagram')+'</a></nav><div class="corner-clocks" aria-label="LA and Taipei local time">'+cities.map((city,i)=>'<div class="corner-ticket" data-clock="'+i+'"><div class="corner-ticket-top"><span class="corner-city">'+city.label+'</span><span class="corner-sky"></span></div><time class="corner-time"><span class="corner-hour">--</span><span class="corner-colon">:</span><span class="corner-minute">--</span></time><span class="corner-day"></span></div>').join('')+'</div>';
 document.body.append(dock);
 const clocks=cities.map((city,i)=>{const el=dock.querySelector('[data-clock="'+i+'"]');return {city,el,hour:el.querySelector('.corner-hour'),minute:el.querySelector('.corner-minute'),day:el.querySelector('.corner-day'),sky:el.querySelector('.corner-sky'),time:el.querySelector('time'),previousSky:null};});
 let timer=0;
 function update(){
  clearTimeout(timer);timer=0;if(document.hidden)return;
  const now=new Date();
  for(const clock of clocks){const value=clockDisplay(now,clock.city.zone);clock.hour.textContent=value.hour;clock.minute.textContent=value.minute;clock.day.textContent=value.day;clock.time.dateTime=now.toISOString();clock.time.setAttribute('aria-label',clock.city.name+' local time '+value.hour+':'+value.minute);clock.el.title=new Intl.DateTimeFormat('en-US',{timeZone:clock.city.zone,dateStyle:'full',timeStyle:'short'}).format(now);if(clock.previousSky!==value.daytime){clock.sky.innerHTML=svg(value.daytime?'sun':'moon');clock.previousSky=value.daytime;}}
  timer=setTimeout(update,60000-(Date.now()%60000)+40);
 }

 // Stay fixed while reading, then dock above the Contact section's boundary.
 const cover=document.querySelector('.play-cover'),contact=document.querySelector('footer.contact');
 let positionFrame=0;
 function syncVisibility(){
  positionFrame=0;const onCover=!!cover&&!cover.hidden;const inReader=document.body.classList.contains('reader-open');dock.hidden=onCover;
  const offset=!onCover&&!inReader&&contact?Math.min(0,contact.getBoundingClientRect().top-window.innerHeight):0;
  dock.style.transform=offset<0?'translate3d(0,'+offset+'px,0)':'';
 }
 function schedulePosition(){if(!positionFrame)positionFrame=requestAnimationFrame(syncVisibility);}
 window.addEventListener('scroll',schedulePosition,{passive:true});window.addEventListener('resize',schedulePosition,{passive:true});
 const footerObserver=typeof IntersectionObserver==='function'&&contact?new IntersectionObserver(schedulePosition,{threshold:0}):null;footerObserver?.observe(contact);
 if(typeof MutationObserver==='function'){const stateObserver=new MutationObserver(schedulePosition);stateObserver.observe(document.body,{attributes:true,attributeFilter:['class']});if(cover)stateObserver.observe(cover,{attributes:true,attributeFilter:['hidden']});}
 document.addEventListener('portfolio:enter',schedulePosition);window.addEventListener('pageshow',schedulePosition);window.addEventListener('pagehide',()=>{if(positionFrame)cancelAnimationFrame(positionFrame);positionFrame=0;});syncVisibility();
 document.addEventListener('visibilitychange',update);window.addEventListener('pageshow',update);window.addEventListener('pagehide',()=>{clearTimeout(timer);timer=0;});update();
})();
