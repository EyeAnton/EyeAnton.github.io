(()=>{
 const bookLink=document.querySelector('.hero-book-mock'),movieLink=document.querySelector('.hero-phone-mock');
 if(!bookLink||!movieLink)return;
 const lang=document.documentElement.lang;
 const t=({
 ru:{book:'Печатная сказка',movie:'Видеосказка',close:'Закрыть',prev:'Предыдущий разворот',next:'Следующий разворот',loading:'Открываем книгу…',error:'Не удалось открыть разворот. Попробуйте ещё раз.',photo:'Персонаж по вашему фото'},
 en:{book:'Printed fairy tale',movie:'Fairy tale film',close:'Close',prev:'Previous spread',next:'Next spread',loading:'Opening the book…',error:'Could not open this spread. Please try again.',photo:'Character from your photo'},
 hy:{book:'Տպագիր հեքիաթ',movie:'Տեսահեքիաթ',close:'Փակել',prev:'Նախորդ բացվածքը',next:'Հաջորդ բացվածքը',loading:'Բացում ենք գիրքը…',error:'Չհաջողվեց բացել էջը։ Փորձեք կրկին։',photo:'Հերոս՝ ձեր լուսանկարից'}
 })[lang]||{book:'Printed fairy tale',movie:'Fairy tale film',close:'Close',prev:'Previous spread',next:'Next spread',loading:'Opening the book…',error:'Could not open this spread. Please try again.',photo:'Character from your photo'};
 const closeIcon='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const fire=(name,detail={})=>document.dispatchEvent(new CustomEvent(name,{detail}));
 function makeDialog(kind,label,link){
  const d=document.createElement('dialog');d.className='hero-preview-dialog hero-'+kind+'-dialog';d.setAttribute('aria-label',label);
  const close=document.createElement('button');close.type='button';close.className='hero-preview-close';close.setAttribute('aria-label',t.close);close.innerHTML=closeIcon;close.onclick=()=>d.close();d.append(close);
  let scroll=0;d.addEventListener('close',()=>{window.scrollTo({top:scroll,behavior:'instant'});link.focus({preventScroll:true})});
  d.openAtCurrent=()=>{scroll=scrollY;d.showModal();close.focus({preventScroll:true})};
  d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}});
  document.body.append(d);return d;
 }
 // The overlay uses losslessly laid-out page art rendered from the exact locale PDF.
 // Main 3D book remains in its original DOM and keeps independent page-turn behavior.
 const book=makeDialog('book',t.book,bookLink),wrap=document.createElement('div');wrap.className='hero-preview-book';
 wrap.innerHTML='<img class="hero-book-cover" src="'+bookLink.querySelector('img').getAttribute('src')+'" alt="" width="454" height="454"><div class="hero-book-spread" hidden><img class="hero-spread-img" alt="" width="1200" height="600"><div class="hero-page-turn" hidden aria-hidden="true"></div><button type="button" class="hero-page-corner prev" aria-label="'+t.prev+'"></button><button type="button" class="hero-page-corner next" aria-label="'+t.next+'"></button></div><div class="hero-book-status" role="status"></div>';
 book.append(wrap);
 const cover=wrap.querySelector('.hero-book-cover'),spread=wrap.querySelector('.hero-book-spread'),page=wrap.querySelector('.hero-spread-img'),turn=wrap.querySelector('.hero-page-turn'),prev=wrap.querySelector('.prev'),next=wrap.querySelector('.next'),status=wrap.querySelector('.hero-book-status');
 const dir=new URL('./overlay-book/',location.href),url=n=>new URL(String(n).padStart(2,'0')+'.webp',dir).href;
 let pageIndex=0,busy=false,generation=0,drag=null;
 const cache=new Map();
 function load(n){
  if(!cache.has(n)){
   const image=new Image();image.src=url(n);
   const promise=image.decode().then(()=>image).catch(e=>{cache.delete(n);throw e});cache.set(n,promise);
  }
  return cache.get(n);
 }
 const settle=(n)=>{if(book.open&&!document.hidden)fire('fairytale:overlay-book-frame',{first:n===1,spread:n})};
 const buttons=()=>{prev.hidden=pageIndex<=1;next.hidden=pageIndex>=10};
 async function show(n,initial=false){
  if(busy||n<1||n>10)return;busy=true;const token=generation;
  status.textContent=initial?t.loading:'';
  try{
   const image=await load(n);
   if(!book.open||token!==generation)return;
   if(!initial){
    fire('fairytale:overlay-book-frame',{spread:0});
    if(!reduced.matches){turn.className='hero-page-turn '+(n>pageIndex?'forward':'backward');turn.style.backgroundImage='url("'+url(pageIndex)+'")';turn.hidden=false;}
   }else if(!reduced.matches){cover.classList.add('hero-cover-opening');await new Promise(r=>setTimeout(r,430));if(!book.open||token!==generation)return;}
   page.src=image.src;pageIndex=n;cover.hidden=true;spread.hidden=false;buttons();status.textContent='';
   if(!initial&&!reduced.matches)await new Promise(r=>setTimeout(r,430));
   if(!book.open||token!==generation)return;
   turn.hidden=true;busy=false;settle(n);
   if(n<10)load(n+1).catch(()=>{}); // Only the next spread is preloaded, never the whole book.
  }catch{if(book.open&&token===generation){status.textContent=t.error;busy=false;}}
 }
 bookLink.addEventListener('click',e=>{
  e.preventDefault();if(book.open)return;generation++;busy=false;pageIndex=0;cover.hidden=false;cover.classList.remove('hero-cover-opening');spread.hidden=true;turn.hidden=true;status.textContent=t.loading;book.openAtCurrent();fire('fairytale:overlay-book-reading',{active:true});show(1,true);
 });
 book.addEventListener('close',()=>{generation++;busy=false;drag=null;fire('fairytale:overlay-book-reading',{active:false});status.textContent=''});
 prev.addEventListener('click',()=>show(pageIndex-1));next.addEventListener('click',()=>show(pageIndex+1));cover.addEventListener('click',()=>show(1,true));
 book.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();show(pageIndex+(e.key==='ArrowRight'?1:-1))}});
 spread.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;drag={x:e.clientX,id:e.pointerId};spread.setPointerCapture(e.pointerId)});
 spread.addEventListener('pointerup',e=>{if(!drag)return;const delta=e.clientX-drag.x;drag=null;if(Math.abs(delta)>45)show(pageIndex+(delta<0?1:-1))});spread.addEventListener('pointercancel',()=>drag=null);
 document.addEventListener('visibilitychange',()=>{if(book.open&&!busy&&!document.hidden&&pageIndex)settle(pageIndex)});
 // Physically move the exact existing player and sound button; all media/analytics listeners stay attached.
 const movie=makeDialog('movie',t.movie,movieLink),layout=document.createElement('div');layout.className='hero-video-layout';
 const refs=document.createElement('div');refs.className='hero-video-refs';
 const media=document.createElement('div');media.className='hero-overlay-media';
 [...document.querySelectorAll('#movie-full .movie-ref img')].forEach((source,i)=>{
  const ref=document.createElement('div');ref.className='hero-overlay-ref';
  const disc=document.createElement('div');disc.className='hero-photo-disc';
  const photo=source.cloneNode();photo.dataset.heroRef=photo.getAttribute('src');photo.removeAttribute('src');photo.loading='eager';disc.append(photo);
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 116 116');svg.setAttribute('aria-hidden','true');
  const id='hero-photo-arc-'+i;
  svg.innerHTML='<path id="'+id+'" d="M 7 54 Q 58 139 109 54" fill="none"/><text><textPath href="#'+id+'" startOffset="50%" text-anchor="middle"></textPath></text>';
  svg.querySelector('textPath').textContent=t.photo;disc.append(svg);
  const arrow=document.createElement('i');arrow.className='hero-overlay-arrow';arrow.setAttribute('aria-hidden','true');ref.append(disc,arrow);refs.append(ref);
 });
 layout.append(refs,media);movie.append(layout);
 const screen=document.querySelector('#movie-full .movie-screen'),sound=document.querySelector('#movie-full .movie-audio'),video=screen?.querySelector('video');
 if(screen&&sound&&video){
  const screenMarker=document.createComment('hero player home'),soundMarker=document.createComment('hero audio home');
  screen.before(screenMarker);sound.before(soundMarker);
  movieLink.addEventListener('click',e=>{
   e.preventDefault();if(movie.open)return;
   refs.querySelectorAll("img[data-hero-ref]").forEach(img=>{if(!img.getAttribute("src"))img.src=img.dataset.heroRef});
   media.append(screen,sound);video.muted=true;
   movie.openAtCurrent();
   if(!video.poster)video.poster=video.dataset.poster;
   if(!video.getAttribute('src'))video.src=video.dataset.src;
   fire('fairytale:overlay-video-visible');
   video.play().catch(()=>{});
  });
  movie.addEventListener('close',()=>{video.pause();video.muted=true;screenMarker.after(screen);soundMarker.after(sound)});
 }
})();
