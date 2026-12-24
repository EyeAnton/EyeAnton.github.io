const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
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
  function show(){ $('#format').dataset.size=size;$('#motion-result').textContent=labels[chosen]+' · '+names[size]+' preview'; }
  function play(){const start=times[chosen];const run=()=>{clip.currentTime=start;end=start+4;running=true;clip.play().catch(()=>$('#motion-result').textContent='Tap Play to start the preview.');};if(clip.readyState>=1)run();else clip.addEventListener('loadedmetadata',run,{once:true});}
  clip.addEventListener('timeupdate',()=>{if(running&&clip.currentTime>=end){clip.pause();running=false;}});
  all('button[data-hook]').forEach(b=>b.onclick=()=>{chosen=+b.dataset.hook;press('button[data-hook]',b);show();play()});
  all('button[data-size]').forEach(b=>b.onclick=()=>{size=b.dataset.size;press('button[data-size]',b);show()});
  $('#play').onclick=play;
  $('#guides').onclick=()=>{const b=$('#guides');const on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',on);b.textContent=on?'Guides on':'Guides off';$('#safe').hidden=!on};
}
if(document.body.dataset.role==='workflow'){
 let character=false,locationOk=false,frame=false;
 const update=(message)=>{ for(const [id,v] of Object.entries({character,location:locationOk,frame}))$('#'+id).setAttribute('aria-pressed',v);
   $('#frame').disabled=!(character&&locationOk);$('#run').disabled=!frame;
   $('#gate').textContent=message||(frame?'Ready for simulated video run.':character&&locationOk?'References approved. Review the first frame.':'Waiting for character and location approval.');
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
 function update(){const img=$('#asset');img.src='../media/'+files[index]+'.webp';img.alt=names[index];img.style.width=zoom==='ui'?'64px':'';img.style.height=zoom==='ui'?'64px':'';$('#asset-note').textContent=names[index]+' · '+(zoom==='ui'?'64 px UI view':'presentation view');$('#inspect').textContent=notes[index]}
 all('[data-asset]').forEach(b=>b.onclick=()=>{index=+b.dataset.asset;press('[data-asset]',b);update()});
 all('[data-zoom]').forEach(b=>b.onclick=()=>{zoom=b.dataset.zoom;press('[data-zoom]',b);update()});
}

if(document.body.classList.contains('game-lab-home')){
  const flow=document.querySelector('.workflow-preview');
  const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  flow?.querySelectorAll('.workflow-languages li').forEach((li,i)=>li.style.setProperty('--i',i));
  if(flow&&!reduce&&'IntersectionObserver'in window){
    const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){flow.classList.add('flow-animate');observer.disconnect()}},{threshold:.3});
    observer.observe(flow);
  }
  document.querySelectorAll('.workflow-preview video,.motion-preview-video').forEach(video=>{
    video.muted=true;
    if(reduce)video.removeAttribute('autoplay');
    if('IntersectionObserver'in window){
      const observer=new IntersectionObserver(entries=>{for(const e of entries){if(e.isIntersecting&&!reduce)video.play().catch(()=>{});else video.pause()}},{threshold:.15});observer.observe(video);
    }
  });
}
