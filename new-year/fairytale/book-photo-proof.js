(() => {
  const base = new URL('.', document.currentScript.src);
  const studio=document.querySelector('.studio');
  if(!studio)return;
  const lang=document.documentElement.lang;
  const labels=lang==='hy'?['Երեխայի օրինակ՝ ԱԲ','Խաղալիքի օրինակ՝ ԱԲ']:lang==='en'?['AI demo portrait','AI demo toy']:['Фото ребёнка · ИИ','Фото игрушки · ИИ'];
  const overlay=document.createElement('div'); overlay.className='book-photo-proof';overlay.setAttribute('aria-hidden','true');
  overlay.innerHTML='<svg aria-hidden="true"><defs><marker id="book-proof-arrow" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto"><path d="M1 1L5 3L1 5" fill="none" style="stroke-dasharray:none;stroke-width:1.3"/></marker></defs><path class="child-link" marker-end="url(#book-proof-arrow)"/><path class="toy-link" marker-end="url(#book-proof-arrow)"/></svg><div class="proof-photo proof-child"><img alt=""><span></span></div><div class="proof-photo proof-toy"><img alt=""><span></span></div>';
  const items=[overlay.querySelector('.proof-child'),overlay.querySelector('.proof-toy')];
  ['proof-child-ugc-face.jpg','proof-rabbit-playroom.jpg'].forEach((file,i)=>{items[i].firstElementChild.src=new URL(file,base);items[i].lastElementChild.textContent=labels[i]});
  studio.append(overlay);
  let timer,armed=true,wasActive=false;
  function hide(){clearTimeout(timer);overlay.classList.remove('is-visible')}
  function layout(detail){
    const main=studio.querySelector('main').getBoundingClientRect(),r=studio.getBoundingClientRect();
    const px=p=>[main.left-r.left+p[0]*main.width,main.top-r.top+p[1]*main.height];
    const top=px(detail.artTop),bottom=px(detail.artBottom),child=px(detail.child),toy=px(detail.toy);
    const size=Math.max(42,Math.min(r.width<740?64:92,Math.max(62,(bottom[1]-top[1])*.21),r.width*.18,(top[1]-r.height*.08-18)*.85,(r.height-bottom[1]-20)*.68));
    const rad=size/2, clampX=x=>Math.max(rad+10,Math.min(r.width-rad-10,x));
    const centers=[[clampX(child[0]+size*.6),Math.max(r.height*.09+rad,top[1]-rad-20)],[clampX(toy[0]-size*.40),Math.min(r.height-rad-25,bottom[1]+rad+21)]];
    overlay.style.setProperty('--proof-size',size+'px');overlay.querySelector('svg').setAttribute('viewBox',`0 0 ${r.width} ${r.height}`);
    [child,toy].forEach((end,i)=>{
      const [x,y]=centers[i]; items[i].style.left=x+'px';items[i].style.top=y+'px';
      const dy=i===0?1:-1; const startY=y+dy*(rad+3);
      overlay.querySelector(i===0?'.child-link':'.toy-link').setAttribute('d',`M ${x} ${startY} C ${x} ${startY+(end[1]-startY)*.5}, ${end[0]} ${startY+(end[1]-startY)*.48}, ${end[0]} ${end[1]}`);
    });
  }
  document.addEventListener('fairytale:reading',e=>{
    const active=Boolean(e.detail.active);
    if(!active&&wasActive){armed=true;hide()}wasActive=active;
  });
  document.addEventListener('fairytale:book-frame',e=>{
    if(!e.detail.first){hide();return}
    layout(e.detail);
    if(armed){armed=false;overlay.classList.add('is-visible');timer=setTimeout(hide,8200)}
  });
  studio.querySelector('main').addEventListener('pointerdown',hide,{passive:true});
})();
