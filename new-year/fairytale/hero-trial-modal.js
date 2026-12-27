(() => {
 const open=document.querySelector('.hero-trial-open'),dialog=document.querySelector('#hero-trial-dialog'),frame=dialog?.querySelector('iframe');
 if(!open||!dialog||!frame)return;
 const widget='https://eyeframe-fairy-preview-7261.leritosha.workers.dev/try/widget';
 open.addEventListener('click',()=>{if(!frame.hasAttribute('src'))frame.src=widget;if(!dialog.open)dialog.showModal();});
 dialog.querySelector('.hero-trial-close').addEventListener('click',()=>dialog.close());
 dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
 dialog.addEventListener('close',()=>open.focus({preventScroll:true}));
})();
