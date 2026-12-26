// Extend each case's real, keyboard-accessible primary link to the card's passive
// surface. Do not wrap interactive content in another anchor or intercept controls.
(() => {
 const interactive = 'a,button,video,audio,input,select,textarea,summary,details,iframe,[contenteditable],[role="button"],[role="link"],[data-card-control]';
 for (const card of document.querySelectorAll('[data-case-card]')) {
   const link = card.querySelector('a.card-primary-link');
   if (!link) continue;
   let pointerStart, moved = false;
   card.addEventListener('pointerdown', event => {
     pointerStart = { id:event.pointerId, x:event.clientX, y:event.clientY };
     moved = false;
   }, {passive:true});
   card.addEventListener('pointermove', event => {
     if (pointerStart?.id === event.pointerId && Math.hypot(event.clientX-pointerStart.x,event.clientY-pointerStart.y)>9) moved = true;
   }, {passive:true});
   card.addEventListener('pointercancel', () => { moved = true; pointerStart = null; }, {passive:true});
   card.addEventListener('click', event => {
     if (event.defaultPrevented || event.button !== 0 || moved ||
         event.target.closest(interactive) || window.getSelection()?.type === 'Range') return;
     if (event.metaKey || event.ctrlKey) {
       window.open(link.href,'_blank','noopener,noreferrer');
       return;
     }
     if (event.shiftKey || event.altKey) return;
     link.click();
   });
 }
})();
