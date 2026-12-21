(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(any-pointer: fine)');
  if (reduced.matches || !fine.matches) return;
  const canvas = document.createElement('canvas');
  canvas.className = 'cursor-garland';
  canvas.setAttribute('aria-hidden', 'true');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  document.body.append(canvas);
  const bulbs = [], colors = ['#ffd48b','#8abcff','#f08d85','#a0eac6','#d0b1ff'];
  const step = 20, life = 1050;
  let last = null, anim = 0, count = 0, w, h;
  function size() {
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    w = innerWidth; h = innerHeight;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    bulbs.length = 0; last = null;
  }
  function paint(now) {
    anim = 0;
    ctx.clearRect(0, 0, w, h);
    while (bulbs.length && now - bulbs[0].t > life) bulbs.shift();
    if (reduced.matches || !fine.matches) {bulbs.length = 0; last = null; return;}
    let prev = null;
    for (const p of bulbs) {
      const fade = Math.max(0, 1 - (now - p.t) / life);
      if (prev && p.join) {
        ctx.globalAlpha = fade * .48;
        ctx.strokeStyle = '#7795a0'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(prev.x, prev.y);
        ctx.quadraticCurveTo((prev.x + p.x) / 2, (prev.y + p.y) / 2 + 3, p.x, p.y);
        ctx.stroke();
      }
      ctx.globalAlpha = fade * .8;
      ctx.fillStyle = '#97b0ad'; ctx.fillRect(p.x-1.35,p.y-1.5,2.7,3);
      const glow = ctx.createRadialGradient(p.x,p.y+4,0,p.x,p.y+4,9);
      glow.addColorStop(0,p.color); glow.addColorStop(1,p.color+'00');
      ctx.globalAlpha = fade * .5; ctx.fillStyle = glow; ctx.fillRect(p.x-9,p.y-5,18,18);
      ctx.globalAlpha = fade; ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.ellipse(p.x,p.y+4,2.5,3.5,0,0,2*Math.PI); ctx.fill();
      prev = p;
    }
    ctx.globalAlpha = 1;
    if (bulbs.length) anim = requestAnimationFrame(paint);
  }
  function move(e) {
    if (e.pointerType !== 'mouse' || reduced.matches || !fine.matches || document.documentElement.classList.contains('nv-lock') || document.querySelector('.fc.open')) {last = null; return;}
    const now = performance.now(), x = e.clientX + 7, y = e.clientY + 9;
    if (last && now - last.t < 160 && Math.hypot(x - last.x, y - last.y) < step) return;
    const connect = !!last && now - last.t < 160 && Math.hypot(x - last.x, y - last.y) < 62;
    last = {x,y,t:now,join:connect,color:colors[count++ % colors.length]};
    bulbs.push(last);
    if (bulbs.length > 40) bulbs.shift();
    if (!anim) anim = requestAnimationFrame(paint);
  }
  size();
  window.addEventListener('resize', size, {passive:true});
  window.addEventListener('pointermove', move, {passive:true});
  document.addEventListener('pointerleave', () => {last = null;}, {passive:true});
})();
