/* Avoid overlay controls obscuring the story, video and order targets; retain privacy access. */
(()=>{
 // A single pair of product preview controls, relocated below the artwork on phones.
 const mobile=matchMedia('(max-width:740px)'),samples=document.querySelector('#mobile-samples'),priceSlot=document.querySelector('#mobile-privacy-slot');
 const book=document.querySelector('.hero-book-mock'),phone=document.querySelector('.hero-phone-mock'),cue=document.querySelector('.examples-cue');
 const portable=[book,phone,document.querySelector('.fairy-vk-footer'),document.querySelector('.fairy-vk-consent')].filter(Boolean).map((node,i)=>{const home=document.createComment('mobile control home');node.before(home);return {node,home,target:node===book?samples?.querySelector('[data-sample=book]'):node===phone?samples?.querySelector('[data-sample=video]'):priceSlot}});
 function mobileLayout(){
  if(!samples)return;
  if(mobile.matches){
   samples.hidden=false;
   for(const {node,target} of portable)if(target&&node.parentNode!==target)target.prepend(node);
   if(cue)cue.href='#mobile-samples';
  }else{
   for(const {node,home} of portable)if(node.previousSibling!==home)home.after(node);
   samples.hidden=true;
   if(cue)cue.href='#gift';
  }
 }
 mobileLayout();mobile.addEventListener('change',mobileLayout);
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
  const hero=document.querySelector('#magic');
  document.body.classList.toggle('hero-scrolled-past',Boolean(hero&&hero.getBoundingClientRect().bottom<=4));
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
  if(rect&&!isMobile){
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
