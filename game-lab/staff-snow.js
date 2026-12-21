(() => {
  const hero = document.querySelector('.hero-profile');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(pointer: fine)');
  if (!hero || reduce.matches || !fine.matches) return;
  const canvas = document.createElement('canvas');
  canvas.className = 'staff-snow';
  canvas.setAttribute('aria-hidden', 'true');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  hero.prepend(canvas);
  hero.classList.add('staff-enabled');
  let flakes = [], frame = 0, w = 1, h = 1, previous = null;
  const life = 1150, cap = 22;
  function resize() {
    w = hero.clientWidth; h = hero.clientHeight;
    const ratio = Math.min(1.5,devicePixelRatio || 1);
    canvas.width = Math.round(w * ratio); canvas.height = Math.round(h * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    flakes = []; previous = null;
  }
  new ResizeObserver(resize).observe(hero);
  resize();
  function draw(now) {
    frame = 0; ctx.clearRect(0,0,w,h);
    if (reduce.matches) {flakes = []; return;}
    flakes = flakes.filter(f => now - f.time < life);
    for (const f of flakes) {
      const seconds = (now-f.time)/1000, phase = seconds * 1000/life, a=1-phase;
      ctx.save();
      ctx.translate(f.x + f.side * seconds + Math.sin(seconds*3+f.spin)*3, f.y + 16*seconds + 28*seconds*seconds);
      ctx.rotate(f.spin + seconds*f.rot);
      ctx.globalAlpha = a * .74;
      ctx.filter = phase > .34 ? 'blur(' + ((phase-.34)*3).toFixed(2) + 'px)' : 'none';
      ctx.strokeStyle = f.ice; ctx.lineWidth = .8; ctx.lineCap = 'round';
      ctx.beginPath();
      for(let k=0;k<6;k++){
        const angle=k*Math.PI/3, dx=Math.cos(angle), dy=Math.sin(angle);
        ctx.moveTo(0,0);ctx.lineTo(dx*f.r,dy*f.r);
        if(f.r>3.4){
          const tip=f.r*.64;
          ctx.moveTo(dx*tip,dy*tip);ctx.lineTo(dx*tip+Math.cos(angle-1.05)*1.4,dy*tip+Math.sin(angle-1.05)*1.4);
          ctx.moveTo(dx*tip,dy*tip);ctx.lineTo(dx*tip+Math.cos(angle+1.05)*1.4,dy*tip+Math.sin(angle+1.05)*1.4);
        }
      }
      ctx.stroke();ctx.restore();
    }
    if(flakes.length) frame=requestAnimationFrame(draw);
  }
  hero.addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse'||reduce.matches||e.target.closest('a,button,input')){previous=null;return;}
    const b=hero.getBoundingClientRect(), now=performance.now();
    const x=e.clientX-b.left, y=e.clientY-b.top;
    if(previous && (now-previous.time<31 || Math.hypot(x-previous.x,y-previous.y)<13))return;
    previous={x,y,time:now};
    flakes.push({x,y,time:now,r:2.8+Math.random()*2,side:(Math.random()-.5)*40,rot:(Math.random()-.5)*2,
      spin:Math.random()*Math.PI,ice:Math.random()<.55?'#effbff':'#bbdfff'});
    if(flakes.length>cap)flakes.shift();
    if(!frame)frame=requestAnimationFrame(draw);
  },{passive:true});
  hero.addEventListener('pointerleave',()=>{previous=null;},{passive:true});
})();
