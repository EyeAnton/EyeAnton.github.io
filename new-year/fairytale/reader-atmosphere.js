(() => {
  'use strict';
  const base = new URL('.', document.currentScript.src);
  const lang = document.documentElement.lang || 'ru';
  const tr = (ru,en,hy) => lang==='hy' ? hy : lang==='en' ? en : ru;
  const hold = document.querySelector('.hold');
  const studio = document.querySelector('.studio');
  // Lightweight snow, contained in the cover hero. Respect reduced motion.
  if(hold && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const snow=document.createElement('div');snow.className='winter-snow';snow.setAttribute('aria-hidden','true');
    for(let i=0;i<36;i++){
      const flake=document.createElement('i'), size=1.1+Math.random()*2.8,dur=12+Math.random()*14;
      flake.style.cssText=`--x:${Math.random()*100}%;--size:${size}px;--alpha:${.19+Math.random()*.32};--dur:${dur}s;--delay:-${Math.random()*dur}s;--drift:${-28+Math.random()*56}px`;
      snow.append(flake);
    }
    hold.append(snow);
    new IntersectionObserver(([e])=>snow.classList.toggle('paused',!e.isIntersecting)).observe(hold);
  }
  if(studio){
    // Delicate light points around the book, never moving across the illustrations.
    const readingStars=document.createElement('div');
    readingStars.className='reading-stars';readingStars.setAttribute('aria-hidden','true');
    for(let i=0;i<23;i++){
      const star=document.createElement('i'),top=i%2===0, y=top?5+Math.random()*24:68+Math.random()*24;
      star.style.cssText=`--sx:${5+Math.random()*90}%;--sy:${y}%;--ss:${1+Math.random()*1.5}px;--st:${5.5+Math.random()*7}s;--sd:-${Math.random()*12}s`;
      readingStars.append(star);
    }
    studio.prepend(readingStars);
    const control=document.createElement('button');
    control.type='button';control.className='reader-sound';
    control.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/><g class="sound-on"><path d="M16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/></g><g class="sound-off"><path d="m17 9 5 6m0-6-5 6"/></g></svg>';
    studio.append(control);
    let wanted=true,active=false,context,gain,source,loading,unlocked=false,buffer;
    function label(){control.setAttribute('aria-pressed',String(wanted));const t=wanted?tr('Выключить камин','Mute fireplace','Անջատել բուխարու ձայնը'):tr('Включить камин','Unmute fireplace','Միացնել բուխարու ձայնը');control.setAttribute('aria-label',t);control.title=t}
    function adjust(){if(!gain||!context)return;const on=active&&wanted&&!document.hidden;const t=context.currentTime;gain.gain.cancelScheduledValues(t);gain.gain.setTargetAtTime(on ? .65 : 0,t,on ? .55 : .22)}
    async function unlock(){
      if(!wanted||unlocked)return;
      try{
        context ||= new (window.AudioContext||window.webkitAudioContext)();
        await context.resume();
        if(context.state!=='running')return;
        unlocked=true;
        if(!gain){gain=context.createGain();gain.gain.value=0;gain.connect(context.destination)}
        loading ||= fetch(new URL('fireplace-loop.mp3',base)).then(r=>{if(!r.ok)throw Error('fireplace');return r.arrayBuffer()}).then(a=>context.decodeAudioData(a));
        buffer ||= await loading;
        if(!source){source=context.createBufferSource();source.buffer=buffer;source.loop=true;source.connect(gain);source.start()}
        adjust();
      }catch(e){unlocked=false;loading=undefined;console.warn('Fireplace ambience unavailable',e)}
    }
    function update(e){active=Boolean(e.detail.active);adjust();if(active&&wanted&&navigator.userActivation?.hasBeenActive)unlock()}
    document.addEventListener('fairytale:reading',update);
    // Trusted opening tap unlocks browser audio even if the 3D book is still loading.
    studio.addEventListener('pointerdown',()=>unlock(),{capture:true,passive:true});
    studio.addEventListener('click',()=>unlock(),{capture:true,passive:true});
    control.addEventListener('click',()=>{wanted=!wanted;label();if(wanted)unlock();adjust()});
    document.addEventListener('visibilitychange',()=>{adjust();if(document.hidden&&context)context.suspend().catch(()=>{});else if(context&&unlocked)context.resume().then(adjust).catch(()=>{})});
    window.addEventListener('pagehide',()=>{if(context)context.suspend().catch(()=>{})});
    label();
  }
  // Letter opens at reading size, with a second tap to inspect at full resolution.
  document.querySelectorAll('.letter-zoom').forEach(trigger=>{
    const dialog=document.createElement('dialog');dialog.className='letter-viewer';dialog.setAttribute('aria-label',trigger.getAttribute('aria-label'));
    const close=document.createElement('button');close.type='button';close.className='letter-viewer-close';close.textContent='×';close.setAttribute('aria-label',tr('Закрыть','Close','Փակել'));
    const img=document.createElement('img');img.alt=trigger.querySelector('img').alt;
    dialog.append(close,img);document.body.append(dialog);
    trigger.addEventListener('click',()=>{dialog.classList.remove('zoomed');img.src=trigger.dataset.full;dialog.showModal();dialog.scrollTo(0,0);document.documentElement.style.overflow='hidden';close.focus()});
    close.addEventListener('click',()=>dialog.close());
    dialog.addEventListener('click',e=>{if(e.target===dialog){const b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close()}});
    img.addEventListener('click',()=>{dialog.classList.toggle('zoomed');dialog.scrollTo(0,0)});
    dialog.addEventListener('close',()=>{document.documentElement.style.overflow='';trigger.focus({preventScroll:true})});
  });
})();
