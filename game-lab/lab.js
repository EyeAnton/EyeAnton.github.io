const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const roleT=s=>window.roleText?window.roleText(s):s;
const press=(s,el)=>all(s).forEach(x=>x.setAttribute('aria-pressed', x===el));
const referralDialog=$('#referral-dialog');
const referralTrigger=$('[data-open-referral]');
if(referralDialog && referralTrigger && typeof referralDialog.showModal==='function'){
  referralTrigger.addEventListener('click',event=>{
    event.preventDefault();
    if(referralDialog.open)return;
    $('#referral-dialog-text').replaceChildren(...[...$('#ref').childNodes].map(node=>node.cloneNode(true)));
    referralDialog.querySelector('.copy-status').textContent='';
    referralDialog.showModal();
  });
  referralDialog.querySelector('[data-close-referral]').onclick=()=>referralDialog.close();
  referralDialog.addEventListener('click',event=>{if(event.target===referralDialog)referralDialog.close()});
  referralDialog.addEventListener('close',()=>referralTrigger.focus({preventScroll:true}));
}
all('[data-copy]').forEach(b=>b.addEventListener('click',async()=>{
  const target=document.getElementById(b.dataset.target);
  if(!target)return;
  const content=target.innerText.trim()+(target.querySelector('[data-share-link]')?'':'\n'+new URL(location.pathname,location.origin).href);
  const status=b.parentElement.querySelector('.copy-status');
  let done=false;
  try{await navigator.clipboard.writeText(content);done=true}
  catch{
    const t=document.createElement('textarea');t.value=content;t.style.cssText='position:absolute;opacity:0;pointer-events:none';
    b.parentNode.append(t);t.select();
    try{done=document.execCommand('copy')}catch{}
    finally{t.remove();b.focus({preventScroll:true})}
  }
  if(status)status.textContent=document.documentElement.lang==='en'?(done?' Copied.':' Could not copy. Select the text and copy it manually.'):(done?' Скопировано.':' Не удалось скопировать. Выделите текст и скопируйте его вручную.');
}));
if(document.body.dataset.role==='motion'){
  let chosen=0, size='wide';
  const labels=['Opening','Character','Atmosphere'], times=[0,8.6,14], names={wide:'16:9',feed:'4:5',reels:'9:16'};
  const clip=$('#creative'); let end=0, running=false;
  function show(){ $('#format').dataset.size=size;$('#motion-result').textContent=roleT(labels[chosen])+' · '+names[size]+(document.documentElement.lang==='ru'?'':' preview'); }
  function play(){const start=times[chosen];const run=()=>{clip.currentTime=start;end=start+4;running=true;clip.play().catch(()=>$('#motion-result').textContent=roleT('Tap Play to start the preview.'));};if(clip.readyState>=1)run();else clip.addEventListener('loadedmetadata',run,{once:true});}
  clip.addEventListener('timeupdate',()=>{if(running&&clip.currentTime>=end){clip.pause();running=false;}});
  all('button[data-hook]').forEach(b=>b.onclick=()=>{chosen=+b.dataset.hook;press('button[data-hook]',b);show();play()});
  all('button[data-size]').forEach(b=>b.onclick=()=>{size=b.dataset.size;press('button[data-size]',b);show()});
  $('#play').onclick=play;
  $('#guides').onclick=()=>{const b=$('#guides');const on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',on);b.textContent=roleT(on?'Guides on':'Guides off');$('#safe').hidden=!on};
}
if(document.body.dataset.role==='workflow'){
 let character=false,locationOk=false,frame=false;
 const update=(message)=>{ for(const [id,v] of Object.entries({character,location:locationOk,frame}))$('#'+id).setAttribute('aria-pressed',v);
   $('#frame').disabled=!(character&&locationOk);$('#run').disabled=!frame;
   $('#gate').textContent=roleT(message||(frame?'Ready for simulated video run.':character&&locationOk?'References approved. Review the first frame.':'Waiting for character and location approval.'));
 };
 $('#character').onclick=()=>{character=true;update()};
 $('#location').onclick=()=>{locationOk=true;update()};
 $('#frame').onclick=()=>{frame=true;update()};
 $('#run').onclick=()=>update('Simulated job queued. No model call or charge.');
 $('#revise').onclick=()=>{character=false;frame=false;update('Character changed. First-frame approval reset.')};
 const controls=['hooks','placements','languages'];
 function calc(){const [h,p,l]=controls.map(id=>{const n=+$('#'+id).value;$('#'+id+'-val').value=n;return n;});$('#count').textContent=h*p*l;$('#local').textContent=h*p}
 controls.forEach(id=>$('#'+id).oninput=calc);calc();update();
}
if(document.body.dataset.role==='ai-art'){
 const files=['sep__glass_heart_3d','sep__crown_ai_3d','sep__panda_with_heart_ai_3d'], names=['Glass heart','Crown','Panda'], notes=['Check if the contour survives the refractive highlights.','Check if the crown points remain distinct at small size.','Check if the face and heart stay readable at small size.'];
 let index=0, zoom='big';
 function update(){const img=$('#asset');img.src='../media/'+files[index]+'.webp';img.alt=roleT(names[index]);img.style.width=zoom==='ui'?'64px':'';img.style.height=zoom==='ui'?'64px':'';$('#asset-note').textContent=roleT(names[index])+' · '+roleT(zoom==='ui'?'64 px UI view':'presentation view');$('#inspect').textContent=roleT(notes[index])}
 all('[data-asset]').forEach(b=>b.onclick=()=>{index=+b.dataset.asset;press('[data-asset]',b);update()});
 all('[data-zoom]').forEach(b=>b.onclick=()=>{zoom=b.dataset.zoom;press('[data-zoom]',b);update()});
}

if(document.body.classList.contains('game-lab-home')){
  const flow=document.querySelector('.workflow-preview');
  const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  flow?.querySelectorAll('.workflow-languages li').forEach((li,i)=>li.style.setProperty('--i',i));
  if(flow&&!reduce&&'IntersectionObserver'in window){
    flow.classList.add('flow-await'); const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){flow.classList.remove('flow-await');flow.classList.add('flow-animate');observer.disconnect()}},{threshold:.3});
    observer.observe(flow);
  }
  document.querySelectorAll('.workflow-preview video').forEach(video=>{
    video.muted=true;
    if(reduce)video.removeAttribute('autoplay');
    if('IntersectionObserver'in window){
      const observer=new IntersectionObserver(entries=>{for(const e of entries){if(e.isIntersecting&&!reduce)video.play().catch(()=>{});else video.pause()}},{threshold:.15});observer.observe(video);
    }
  });
}

// Play one portfolio clip at a time, with touch/drag and keyboard navigation.
if(document.body.classList.contains('game-lab-home')){
 const carousel=document.querySelector('.motion-carousel');
 if(carousel){
  const slides=[...carousel.querySelectorAll('.motion-slide')], dots=[...carousel.querySelectorAll('[data-motion-index]')];
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let current=0, visible=false, interval=0, cleanup=0, down=null;
  const stop=()=>clearInterval(interval);
  const sync=()=>slides.forEach((s,i)=>{const v=s.querySelector('video');v.muted=true;if(visible&&!reduce&&i===current)v.play().catch(()=>{});else v.pause()});
  const schedule=()=>{stop();if(visible&&!reduce&&!document.hidden)interval=setInterval(()=>go(current+1,1),5200)};
  function go(index,dir){
   const next=(index+slides.length)%slides.length;if(next===current)return;
   clearTimeout(cleanup);slides.forEach(s=>s.classList.remove('is-entering','is-leaving'));
   const old=slides[current],incoming=slides[next];
   old.style.setProperty('--slide-direction',dir);incoming.style.setProperty('--slide-direction',dir);
   old.classList.remove('is-current');if(!reduce)old.classList.add('is-leaving');
   incoming.classList.add('is-current');if(!reduce)incoming.classList.add('is-entering');
   old.setAttribute('aria-hidden','true');incoming.setAttribute('aria-hidden','false');current=next;
   dots.forEach((dot,i)=>dot.setAttribute('aria-pressed',String(i===current)));
   sync();schedule();
   cleanup=setTimeout(()=>{old.classList.remove('is-leaving');incoming.classList.remove('is-entering')},700)
  }
  dots.forEach((d,i)=>d.addEventListener('click',()=>go(i,i>current?1:-1)));
  carousel.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;down={x:e.clientX,y:e.clientY,id:e.pointerId};if(e.pointerType==='mouse')carousel.setPointerCapture(e.pointerId)});
  carousel.addEventListener('pointerup',e=>{if(!down||down.id!==e.pointerId)return;let dx=e.clientX-down.x,dy=e.clientY-down.y;down=null;if(Math.abs(dx)>30&&Math.abs(dx)>Math.abs(dy)*1.2)go(current+(dx<0?1:-1),dx<0?1:-1)});
  carousel.addEventListener('pointercancel',()=>down=null);
  carousel.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();let dir=e.key==='ArrowRight'?1:-1;go(current+dir,dir)}});
  if('IntersectionObserver'in window)new IntersectionObserver(entries=>{visible=entries.some(e=>e.isIntersecting);sync();schedule()},{threshold:.35}).observe(carousel);else{visible=true;sync();schedule()}
  document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();slides.forEach(s=>s.querySelector('video').pause())}else{sync();schedule()}});
 }
}

{const d=document.getElementById('stats-dialog'),t=document.querySelector('[data-open-stats]');
if(d&&t&&typeof d.showModal==='function'){t.addEventListener('click',()=>{if(!d.open)d.showModal()});
d.querySelector('[data-close-stats]').onclick=()=>d.close();
d.addEventListener('click',e=>{if(e.target===d)d.close()});}}
