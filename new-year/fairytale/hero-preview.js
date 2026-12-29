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
  const close=document.createElement('button');close.type='button';close.className='hero-preview-close';close.setAttribute('aria-label',t.close);close.innerHTML=closeIcon;close.onclick=()=>d.close();const content=document.createElement("div");content.className="hero-preview-scroll";d.content=content;d.append(close,content);
  let scroll=0;d.addEventListener('close',()=>{window.scrollTo({top:scroll,behavior:'instant'});link.focus({preventScroll:true})});
  d.openAtCurrent=()=>{scroll=scrollY;d.showModal();d.content.scrollTop=0;close.focus({preventScroll:true})};
  d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}});
  document.body.append(d);return d;
 }
 // The overlay uses losslessly laid-out page art rendered from the exact locale PDF.
 // Main 3D book remains in its original DOM and keeps independent page-turn behavior.
 const book=makeDialog('book',t.book,bookLink),wrap=document.createElement('div');wrap.className='hero-preview-book';
 wrap.innerHTML='<img class="hero-book-cover" src="'+bookLink.querySelector('img').getAttribute('src')+'" srcset="'+(bookLink.querySelector('img').getAttribute('srcset')||'')+'" alt="" width="454" height="454"><div class="hero-book-spread" hidden><img class="hero-spread-img" alt="" width="1200" height="600"><div class="hero-page-turn" hidden aria-hidden="true"></div><button type="button" class="hero-page-corner prev" aria-label="'+t.prev+'"></button><button type="button" class="hero-page-corner next" aria-label="'+t.next+'"></button></div><div class="hero-book-status" role="status"></div>';
 book.content.append(wrap);
 const cover=wrap.querySelector('.hero-book-cover'),spread=wrap.querySelector('.hero-book-spread'),page=wrap.querySelector('.hero-spread-img'),turn=wrap.querySelector('.hero-page-turn'),prev=wrap.querySelector('.prev'),next=wrap.querySelector('.next'),status=wrap.querySelector('.hero-book-status');
 const regularDir=new URL('./overlay-book/',location.href),retinaDir=new URL('./overlay-book-2x/',location.href);
 const useRetina=()=>Math.min(850,Math.max(0,innerWidth-46),Math.max(0,(innerHeight-116)*2))*Math.max(1,devicePixelRatio)>1200;
 const url=n=>new URL(String(n).padStart(2,'0')+'.webp?v=threshold20261229',useRetina()?retinaDir:regularDir).href;
 let pageIndex=0,busy=false,generation=0,drag=null;
 const cache=new Map();
 function load(n){
  const key=url(n);
  if(!cache.has(key)){
   const image=new Image();image.src=key;
   const promise=image.decode().then(()=>image).catch(e=>{cache.delete(key);throw e});cache.set(key,promise);
  }
  return cache.get(key);
 }
 const visibleSpread=()=>{const a=spread.getBoundingClientRect(),b=book.content.getBoundingClientRect();return a.height>0&&(Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top))/a.height>=.5};
 const settle=(n)=>{if(book.open&&!document.hidden&&visibleSpread())fire('fairytale:overlay-book-frame',{first:n===1,spread:n})};
 new IntersectionObserver(es=>{if(!book.open||busy||!pageIndex)return;if(es.some(e=>e.intersectionRatio>=.5))settle(pageIndex);else fire('fairytale:overlay-book-frame',{spread:0})},{root:book.content,threshold:.5}).observe(spread);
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
 // Compact offer cards are derived from the existing language-specific product tariff.
 function addTariff(dialog,product,focusTarget){
  const source=document.querySelector('[data-fairytale-product="'+product+'"]');if(!source)return;
  const card=document.createElement('article');card.className='hero-overlay-tariff';
  const price=source.querySelector('.offer-price').cloneNode(true);
  if(lang==='en'){
   const local=source.querySelector('.local-alt-price');if(local){price.querySelector('.price-line').textContent=local.textContent;price.querySelector('.local-alt-price')?.remove()}
  }
  const details=source.querySelector('.offer-details'),heading=details.querySelector('h3').cloneNode(true),list=details.querySelector('ul').cloneNode(true);
  const originalCTA=details.querySelector('[data-order-product]');
  const order=document.createElement('button');order.className='order-cta hero-tariff-order';order.type='button';order.dataset.orderProduct=product;order.setAttribute('aria-haspopup','dialog');order.textContent=originalCTA.textContent.replace('↗','').trim();
  order.addEventListener('click',()=>{
   dialog.addEventListener('close',()=>window.fairytaleOpenOrder?.(product,focusTarget),{once:true});
   dialog.close();
  });
  const terms=document.createElement('p');terms.className='hero-tariff-terms';
  const sentences=(document.querySelector('.order-terms')?.textContent||'').split(/(?<=[.։])\s+/).filter(Boolean);
  // Exact existing two-day digital/prepayment condition and print/delivery note for the book.
  terms.textContent=(product==='book'?[sentences[1],sentences.at(-1)]:[sentences[0],sentences[3]]).filter(Boolean).join(' ');
  card.append(price,heading,list,terms,order);dialog.content.append(card);
  const observer=new IntersectionObserver(entries=>{
   if(dialog.open&&!document.hidden&&entries.some(e=>e.isIntersecting&&e.intersectionRatio>=.5))fire('fairytale:overlay-price-view',{product});
  },{root:dialog.content,threshold:.5});
  observer.observe(price);
  document.addEventListener('visibilitychange',()=>{if(dialog.open&&!document.hidden){observer.unobserve(price);observer.observe(price)}});
 }
 addTariff(book,'book',bookLink);
 // Physically move the exact existing player and sound button; all media/analytics listeners stay attached.
 const movie=makeDialog('movie',t.movie,movieLink),layout=document.createElement('div');layout.className='hero-video-layout';
 const refs=document.createElement('div');refs.className='hero-video-refs';
 const media=document.createElement('div');media.className='hero-overlay-media';
 [...document.querySelectorAll('#movie-full .movie-ref img')].forEach((source,i)=>{
  const ref=document.createElement('div');ref.className='hero-overlay-ref';
  const disc=document.createElement('div');disc.className='hero-photo-disc';
  const photo=source.cloneNode();photo.dataset.heroRef=photo.getAttribute('src');photo.removeAttribute('src');photo.loading='eager';disc.append(photo);
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 116 116');svg.setAttribute('aria-hidden','true');
  const id='hero-photo-ring-'+i;
  // Two complementary semicircles make a full circular label while keeping the bottom text upright.
  svg.innerHTML='<defs><path id="'+id+'-top" d="M 8 58 A 50 50 0 0 1 108 58"/><path id="'+id+'-bottom" d="M 8 58 A 50 50 0 0 0 108 58"/></defs><text><textPath href="#'+id+'-top" startOffset="50%" text-anchor="middle" textLength="142" lengthAdjust="spacing"></textPath></text><text><textPath href="#'+id+'-bottom" startOffset="50%" text-anchor="middle" textLength="142" lengthAdjust="spacing"></textPath></text><circle cx="8" cy="58" r="1.4"/><circle cx="108" cy="58" r="1.4"/>';
  svg.querySelectorAll('textPath').forEach(path=>{path.textContent=t.photo;if(lang==='hy')path.setAttribute('textLength','124')});disc.append(svg);
  const arrow=document.createElement('i');arrow.className='hero-overlay-arrow';arrow.setAttribute('aria-hidden','true');ref.append(disc,arrow);refs.append(ref);
 });
 layout.append(refs,media);movie.content.append(layout);addTariff(movie,'video',movieLink);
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
