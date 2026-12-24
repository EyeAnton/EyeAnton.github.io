/* Avoid overlay controls obscuring the story, video and order targets; retain privacy access. */
(()=>{
 // Small local silent loop: no download/play when reduced motion, save-data, or the tab is hidden.
 const preview=document.querySelector('.hero-phone-loop');
 if(preview){
  const motion=matchMedia('(prefers-reduced-motion: reduce)');let visible=false;
  const update=()=>{
   const allowed=visible&&!document.hidden&&!motion.matches&&!navigator.connection?.saveData;
   preview.muted=true;preview.autoplay=allowed;
   if(!allowed){preview.pause();if(motion.matches||navigator.connection?.saveData){preview.removeAttribute('src');preview.load()}return;}
   if(!preview.getAttribute('src'))preview.src=preview.dataset.heroSrc;
   preview.play().catch(()=>{});
  };
  if(window.IntersectionObserver)new IntersectionObserver(es=>{visible=es.some(e=>e.isIntersecting&&e.intersectionRatio>=.25);update()},{threshold:.25}).observe(preview);
  document.addEventListener('visibilitychange',update);motion.addEventListener('change',update);navigator.connection?.addEventListener?.('change',update);
 }
 const blockedTargets='[data-order-product][aria-haspopup="dialog"],.unwrap,.movie-screen,.movie-sound,.hero-demos,.book-photo-proof.is-visible,.order-terms';
 const isVisible=e=>e&&e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden'&&getComputedStyle(e).opacity!=='0';
 const overlaps=(a,b)=>a.left<b.right+6&&a.right>b.left-6&&a.top<b.bottom+6&&a.bottom>b.top-6;
 let scheduled=false;
 function refresh(){
  scheduled=false;
  const targets=[...document.querySelectorAll(blockedTargets)].filter(isVisible).map(e=>e.getBoundingClientRect()).filter(r=>r.width&&r.height&&r.bottom>0&&r.top<innerHeight);
  const reading=document.querySelector('.studio')?.classList.contains('is-reading');
  const isMobile=innerWidth<=740;
  for(const control of document.querySelectorAll('.fairy-to-top,.fc-launch')){
   // Keep a focused control usable, then recalculate on focusout.
   const r=control.getBoundingClientRect(),active=control===document.activeElement||control.contains(document.activeElement);
   control.classList.toggle('ux-obstructed',!active&&((reading&&isMobile)||targets.some(t=>overlaps(t,r))));
  }
  const footer=document.querySelector('.fairy-vk-footer'),notice=document.querySelector('.fairy-vk-consent');
  const rect=footer?.querySelector('button')?.getBoundingClientRect();
  if(rect){
   const bottomRect={left:12,right:12+rect.width,top:innerHeight-12-rect.height,bottom:innerHeight-12};
   const move=Boolean(reading&&isMobile||targets.some(t=>overlaps(t,bottomRect)));
   footer.classList.toggle('ux-privacy-top',move);
   notice?.classList.toggle('ux-privacy-top',move);
  }
 }
 function queue(){if(!scheduled){scheduled=true;requestAnimationFrame(refresh)}}
 addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue,{passive:true});document.addEventListener('fairytale:reading',queue);document.addEventListener('focusin',queue);document.addEventListener('focusout',queue);
 new MutationObserver(queue).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});
 queue();
})();
