window.Novel.mount(document,{lang:document.documentElement.lang==='ru'?'ru':'en'});
document.querySelectorAll('[data-novel]').forEach(button=>button.addEventListener('click',()=>{
  if(window.Novel.start(button.dataset.novel)) return;
  const end=Date.now()+2500;
  const waiting=setInterval(()=>{
    if(window.Novel.start(button.dataset.novel)){clearInterval(waiting);return;}
    if(Date.now()>end){clearInterval(waiting);location.href='/project.html?id=emotions-club#play';}
  },100);
}));
