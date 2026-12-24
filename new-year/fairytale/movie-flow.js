(()=>{const section=document.querySelector('#movie-full'),v=section?.querySelector('video'),btn=section?.querySelector('.movie-sound');if(v&&btn){
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');let resume=true,visible=false,armed=false;
 const sync=()=>{btn.setAttribute('aria-pressed',String(!v.muted));btn.querySelector('span').textContent=v.muted?btn.dataset.on:btn.dataset.off};
 const init=()=>{if(!v.poster)v.poster=v.dataset.poster;if(!v.getAttribute('src'))v.src=v.dataset.src};
 section.classList.add("js-movie");new IntersectionObserver(es=>{const active=es.some(e=>e.isIntersecting);if(active)section.classList.add("movie-visible");document.body.classList.toggle("movie-viewing",active)},{threshold:.12}).observe(section);v.muted=true;sync();v.addEventListener('volumechange',sync);
 new IntersectionObserver(es=>{visible=es.some(e=>e.isIntersecting);if(!visible){v.pause();v.muted=true;armed=false;sync();return}
 init();if(!reduce.matches&&resume)v.play().catch(()=>{});},{threshold:.35}).observe(v);
 v.addEventListener('play',()=>{resume=true});
 v.addEventListener('pause',()=>{if(visible&&armed)resume=false});
 btn.addEventListener('click',()=>{init();v.muted=!v.muted;armed=true;resume=true;if(!v.muted)v.play().catch(()=>{});sync()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){v.pause();v.muted=true;armed=false;sync()}else if(visible&&!reduce.matches&&resume)v.play().catch(()=>{})});
 }
 const label={ru:'Наверх',en:'Back to top',hy:'Վերև'}[document.documentElement.lang]||'Back to top';
 const top=document.createElement('button');top.className='fairy-to-top';top.type='button';top.hidden=true;top.title=label;top.setAttribute('aria-label',label);top.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';document.body.append(top);
 top.onclick=()=>scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});const show=()=>top.hidden=scrollY<innerHeight*.8;addEventListener('scroll',show,{passive:true});show();
})();
