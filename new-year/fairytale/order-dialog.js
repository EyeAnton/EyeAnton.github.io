(()=> {
 const copy={
 ru:{title:'Заказать сказку',close:'Закрыть',label:'Сообщение для автора',hint:'Выберите удобный способ связи. Текст можно изменить перед отправкой.',subject:'Заказ новогодней сказки',general:'Здравствуйте, Антон! Хочу заказать персональную новогоднюю сказку для ребёнка. Расскажите, пожалуйста, о вариантах и условиях.',video:'Здравствуйте, Антон! Хочу заказать персональную видеосказку для своего ребёнка. Подскажите, пожалуйста, что нужно для заказа?',book:'Здравствуйте, Антон! Хочу заказать персональную печатную сказку для ребёнка. Подскажите, пожалуйста, что нужно для заказа?',email:'Почта'},
 en:{title:'Order a fairy tale',close:'Close',label:'Message to the author',hint:'Choose your preferred contact method. You can edit the message before sending.',subject:'Personalised Christmas fairy tale order',general:'Hi Anton! I would like to order a personalised Christmas fairy tale for my child. Could you tell me about the options and terms?',video:'Hi Anton! I would like to order a personalised fairy tale film for my child. What do you need to get started?',book:'Hi Anton! I would like to order a personalised printed fairy tale for my child. What do you need to get started?',email:'Email'},
 hy:{title:'Պատվիրել հեքիաթ',close:'Փակել',label:'Հաղորդագրություն հեղինակին',hint:'Ընտրեք կապի հարմար եղանակը։ Ուղարկելուց առաջ կարող եք խմբագրել հաղորդագրությունը։',subject:'Ամանորյա հեքիաթի պատվեր',general:'Բարև, Անտոն։ Ցանկանում եմ պատվիրել անհատական ամանորյա հեքիաթ իմ երեխայի համար։ Խնդրում եմ պատմել տարբերակների և պայմանների մասին։',video:'Բարև, Անտոն։ Ցանկանում եմ պատվիրել անհատական տեսահեքիաթ իմ երեխայի համար։ Խնդրում եմ ասել՝ ինչ է անհրաժեշտ պատվերի համար։',book:'Բարև, Անտոն։ Ցանկանում եմ պատվիրել անհատական տպագիր հեքիաթ իմ երեխայի համար։ Խնդրում եմ ասել՝ ինչ է անհրաժեշտ պատվերի համար։',email:'Էլ. փոստ'}
 };
 const t=copy[document.documentElement.lang]||copy.en;
 const dialog=document.createElement('dialog');
 dialog.className='fairy-order-dialog';dialog.setAttribute('aria-labelledby','fairy-order-title');dialog.setAttribute('aria-describedby','fairy-order-hint');
 dialog.innerHTML='<button class="fairy-order-close" type="button" aria-label="'+t.close+'">×</button><h2 id="fairy-order-title">'+t.title+'</h2><p id="fairy-order-hint">'+t.hint+'</p><label for="fairy-order-text">'+t.label+'</label><textarea id="fairy-order-text" rows="5"></textarea><div class="fairy-order-channels"><a data-order-channel="whatsapp" target="_blank" rel="noopener noreferrer">WhatsApp <span aria-hidden="true">↗</span></a><a data-order-channel="telegram" target="_blank" rel="noopener noreferrer">Telegram <span aria-hidden="true">↗</span></a><a data-order-channel="email">'+t.email+' <span aria-hidden="true">↗</span></a></div>';
 document.body.append(dialog);const field=dialog.querySelector('textarea');let opener=null,product='general';
 const update=()=>{const msg=encodeURIComponent(field.value);const links={whatsapp:'https://wa.me/37494114689?text='+msg,telegram:'https://t.me/eyeanton?text='+msg,email:'mailto:leritosha@gmail.com?subject='+encodeURIComponent(t.subject)+'&body='+msg};dialog.querySelectorAll('[data-order-channel]').forEach(a=>{a.href=links[a.dataset.orderChannel];a.dataset.orderProduct=product})};
 field.addEventListener('input',update);
 document.querySelectorAll('[data-order-product]:not([data-order-channel])').forEach(a=>a.addEventListener('click',e=>{
 e.preventDefault();opener=a;product=a.dataset.orderProduct;field.value=t[product]||t.general;update();dialog.showModal();dialog.querySelector('.fairy-order-close').focus({preventScroll:true});
 }));
 // Reveal the book CTA only after the first fully open 3D frame. Position it
 // from projected page bounds, leaving both proof photos and page-turn gestures free.
 const studio=document.querySelector('.studio'),wrap=studio?.querySelector('.book-order-wrap'),main=studio?.querySelector('main');
 if(wrap&&main){
   let active=false,ready=false,timer=0,lastFrame=null;const button=wrap.querySelector('a');
   const measure=()=>{if(!lastFrame)return;const r=studio.getBoundingClientRect(),m=main.getBoundingClientRect();
     const lower=m.top-r.top+lastFrame.artBottom[1]*m.height;
     let y=lower+16;
     const proof=studio.querySelector('.book-photo-proof.is-visible .proof-toy');
     if(proof){const t=proof.getBoundingClientRect(),caption=proof.querySelector('span').getBoundingClientRect();
       const cw=wrap.offsetWidth||Math.min(350,r.width-28),left=r.left+(r.width-cw)/2,right=left+cw;
       if(Math.max(t.left,caption.left)<right && Math.min(t.right,caption.right)>left)y=Math.max(y,Math.max(t.bottom,caption.bottom)-r.top+8);
     }
     const height=wrap.offsetHeight||44;const max=r.height-height-14;
     wrap.style.setProperty('--book-cta-top',Math.max(lower+8,Math.min(y,max))+'px');
   };
   const reset=()=>{clearTimeout(timer);timer=0;ready=false;lastFrame=null;wrap.classList.remove('is-visible');wrap.hidden=true};
   document.addEventListener('fairytale:reading',e=>{const now=Boolean(e.detail.active);if(active&&!now)reset();active=now});
   document.addEventListener('fairytale:book-frame',e=>{if(!active||!e.detail.first)return;lastFrame=e.detail;measure();if(!ready&&!timer){timer=setTimeout(()=>{timer=0;if(!active||!lastFrame)return;ready=true;wrap.hidden=false;measure();requestAnimationFrame(()=>wrap.classList.add('is-visible'));},1000)}});
   const photos=studio.querySelector('.book-photo-proof');if(photos)new MutationObserver(measure).observe(photos,{attributes:true,attributeFilter:['class']});
   new ResizeObserver(measure).observe(main);
 }
 dialog.querySelector('.fairy-order-close').onclick=()=>dialog.close();
 dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
 dialog.addEventListener('close',()=>opener?.focus({preventScroll:true}));
})();
