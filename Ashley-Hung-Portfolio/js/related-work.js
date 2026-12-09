/* Related interpretations of the same concept, shared by modal and standalone readers. */
(()=>{
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function markup(project,base=''){
  const related=(project.relatedWorks||[]).map(id=>(window.PORTFOLIO_PROJECTS||[]).find(p=>p.id===id&&!p.draft)).filter(Boolean);if(!related.length)return '';
  return '<section class="related-work" aria-label="Related work"><p class="related-work-label">Related work</p>'+related.map(p=>'<a class="related-work-link" data-related-work="'+esc(p.id)+'" href="'+esc(base+'pages/project.html?work='+encodeURIComponent(p.id))+'"><span class="related-work-type">'+(p.category==='fashion'?'Fashion collection · Printed Silk':'Original artwork · Ink & Watercolor')+'</span><span class="related-work-name">'+esc(p.name)+' <span aria-hidden="true">↗</span></span></a>').join('')+'</section>';
 }
 window.PortfolioRelatedWorks={markup};
})();
