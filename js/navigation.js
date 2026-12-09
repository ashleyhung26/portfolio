/* Native pages have native history. Track only in-site depth so a fresh tab's
   back control has a useful homepage fallback instead of leaving the site. */
(()=>{
 const preview='previewUrl'in document.body.dataset,base=document.body.dataset.page==='home'?'':'../';
 const current=()=>location.href;const store={get(){try{return JSON.parse(sessionStorage.getItem('ashley-pending-navigation'))}catch{return null}},set(v){try{sessionStorage.setItem('ashley-pending-navigation',JSON.stringify(v))}catch{}}};
 if(!preview){const pending=store.get();const previous=history.state||{};const isIncoming=pending?.to===current();const depth=previous.ashleyNavDepth??(isIncoming?pending.depth:0);try{history.replaceState({...previous,ashleySite:true,ashleyNavDepth:depth},'',current())}catch{}if(isIncoming)store.set(null);}
 function back(fallback){if(preview){parent.postMessage({type:'ashley-preview-back'},'*');return;}if((history.state?.ashleyNavDepth||0)>0||(history.state?.ashleyReaderDepth||0)>0)history.back();else location.href=fallback||base+'index.html';}
 document.addEventListener('click',e=>{
  if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  const control=e.target.closest('[data-history-back],.detail-head .text-link');if(control){e.preventDefault();if(document.body.classList.contains('standalone-artwork')){const work=new URLSearchParams(document.body.dataset.previewSearch||location.search).get('work');const project=(window.PORTFOLIO_PROJECTS||[]).find(p=>p.id===work);const hash=project?.collection?'#collection-'+project.collection:work?'#'+encodeURIComponent(work):'';if(preview)parent.postMessage({type:'ashley-preview',page:'artwork',search:'',hash},'*');else location.href='artwork.html'+hash;return;}back(control.getAttribute('href'));return;}
  if(preview)return;const link=e.target.closest('a[href]');if(!link||link.closest('#works')||link.target==='_blank'||link.hasAttribute('download'))return;
  const raw=link.getAttribute('href');if(!raw||raw.startsWith('#')||/^(mailto:|tel:)/.test(raw))return;
  let to;try{to=new URL(link.href,location.href)}catch{return;}const here=new URL(location.href);if(to.origin!==here.origin||!to.pathname.endsWith('.html')||to.href===here.href)return;
  const root=new URL(base||'./',location.href);if(!to.pathname.startsWith(root.pathname))return;
  const state=history.state||{};try{history.replaceState({...state,ashleyScrollY:window.scrollY||0},'',current())}catch{}
  store.set({to:to.href,depth:(state.ashleyNavDepth||0)+1});
 });
})();
