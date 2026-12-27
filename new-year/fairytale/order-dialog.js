(()=> {
 const copy={
 ru:{title:'Заказать сказку',close:'Закрыть',price:'от 2 500 ₽',hint:'Оформите заказ — и Антон начнёт делать для Вас персональную сказку!',telegramAction:'Заказать в Telegram',waAction:'Написать в WhatsApp',emailAction:'Написать на почту',subject:'Заказ новогодней сказки',general:'Здравствуйте, Антон!\nХочу заказать персональную новогоднюю сказку для ребёнка.\nРасскажите, пожалуйста, о вариантах и условиях.',video:'Здравствуйте, Антон!\nХочу заказать персональную новогоднюю видеосказку для ребёнка.\nРасскажите, пожалуйста, об условиях.',book:'Здравствуйте, Антон!\nХочу заказать персональную печатную сказку для ребёнка.\nРасскажите, пожалуйста, об условиях.',email:'Почта',channels:'Способы связи'},
 en:{title:'Order a fairy tale',close:'Close',price:'From 10,990 AMD',hint:'Place your order and Anton will start creating a personalised fairy tale for you!',telegramAction:'Order via Telegram',waAction:'Message on WhatsApp',emailAction:'Send an email',subject:'Personalised Christmas fairy tale order',general:'Hi Anton!\nI’d like to order a personalised Christmas fairy tale for my child.\nCould you tell me about the options and terms?',video:'Hi Anton!\nI’d like to order a personalised Christmas fairy tale film for my child.\nCould you tell me about the terms?',book:'Hi Anton!\nI’d like to order a personalised printed fairy tale for my child.\nCould you tell me about the terms?',email:'Email',channels:'Contact methods'},
 hy:{title:'Պատվիրել հեքիաթ',close:'Փակել',price:'սկսած 10 990 ֏',hint:'Ձևակերպեք պատվերը, և Անտոնը կսկսի ստեղծել Ձեր անհատական հեքիաթը։',telegramAction:'Պատվիրել Telegram-ով',waAction:'Գրել WhatsApp-ով',emailAction:'Գրել էլ. փոստով',subject:'Ամանորյա հեքիաթի պատվեր',general:'Բարև, Անտոն։\nՑանկանում եմ պատվիրել անհատական ամանորյա հեքիաթ իմ երեխայի համար։\nԽնդրում եմ պատմել տարբերակների և պայմանների մասին։',video:'Բարև, Անտոն։\nՑանկանում եմ պատվիրել անհատական ամանորյա տեսահեքիաթ իմ երեխայի համար։\nԽնդրում եմ պատմել պայմանների մասին։',book:'Բարև, Անտոն։\nՑանկանում եմ պատվիրել անհատական տպագիր հեքիաթ իմ երեխայի համար։\nԽնդրում եմ պատմել պայմանների մասին։',email:'Էլ. փոստ',channels:'Կապի եղանակներ'}
 };
 const promoCopy={
  ru:{title:'Подарок и скидка 15%',body:'Пригласите 5 друзей в наш бот. Когда каждый впервые запустит его по вашей ссылке, вы получите подарок и скидку на одну персональную сказку.',action:'Получить в Telegram',preview:'Скоро · предпросмотр',coupon:'Купон передадим в Telegram для проверки. Итоговую цену подтвердит Антон.'},
  en:{title:'A gift and 15% off',body:'Invite 5 friends to our bot. When each starts it for the first time via your link, you receive a gift and 15% off one personalised fairy tale.',action:'Get it in Telegram',preview:'Coming soon · preview',coupon:'Your coupon will be verified in Telegram. Anton will confirm the final price.'},
  hy:{title:'Նվեր և 15% զեղչ',body:'Հրավիրեք 5 ընկերոջ մեր բոտ։ Երբ նրանք առաջին անգամ գործարկեն այն ձեր հղումով, կստանաք նվեր և 15% զեղչ մեկ անհատական հեքիաթի համար։',action:'Ստանալ Telegram-ում',preview:'Շուտով · նախադիտում',coupon:'Կտրոնը կստուգվի Telegram-ում։ Վերջնական գինը կհաստատի Անտոնը։'}
 };
 // Static preview is deliberately separate from enablement; no client price calculation.
 const promoEnabled=document.documentElement.dataset.fairyDiscountEnabled==='1';
 const promoPreview=document.documentElement.dataset.fairyDiscountPreview==='1';
 const fragment=/^#discount=([a-f0-9]{48})$/.exec(location.hash);
 const voucher=promoEnabled&&fragment?fragment[1]:null;
 if(fragment)history.replaceState(history.state,'',location.pathname+location.search);
 const lang=['ru','en','hy'].includes(document.documentElement.lang)?document.documentElement.lang:'en',t=copy[lang];
 // Only static, known campaign-source categories may enter the bot start context.
 // Never forward click IDs, URL values, contact details or the editable message.
 const sources=new Map([['vk','vk'],['listam','listam'],['telegram','tg'],['telega_krasnodar','tg'],['whatsapp','wa'],['instagram','ig'],['direct','direct'],['ref','ref'],['share','ref'],['flyer','ref'],['erevanmoms','ref'],['specialists','ref'],['yandexuslugi','ref'],['avito','ref'],['yarmarka','ref'],['reddit','ref'],['fb_group','ref'],['stories','ref'],['facebook','ref'],['threads','ref'],['meta','ref']]);
 const privacy=navigator.globalPrivacyControl===true||[navigator.doNotTrack,window.doNotTrack,navigator.msDoNotTrack].some(x=>x==='1'||x===1||x==='yes');
 const tags=new URL(location.href).searchParams.getAll('utm_source'),source=!privacy&&tags.length===1?sources.get(tags[0])||'':'';
 const sourceSuffix=source?'_'+source:'';
 const icons={
  whatsapp:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M12.04 2a9.9 9.9 0 0 0-8.56 14.89L2 22l5.25-1.38A9.99 9.99 0 1 0 12.04 2Zm0 18.18a8.15 8.15 0 0 1-4.15-1.14l-.3-.18-3.12.82.83-3.04-.2-.31a8.12 8.12 0 1 1 6.94 3.85Zm4.46-6.08c-.24-.12-1.44-.71-1.67-.79-.22-.08-.39-.12-.55.12-.16.24-.63.79-.77.95-.14.16-.28.18-.52.06-.25-.12-1.04-.38-1.98-1.23-.73-.65-1.22-1.46-1.36-1.71-.14-.24-.01-.37.11-.49.11-.11.24-.28.36-.42.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.42-.06-.12-.55-1.32-.75-1.81-.2-.47-.4-.41-.55-.42h-.47c-.16 0-.42.06-.65.3-.22.24-.85.83-.85 2.02s.87 2.34.99 2.5c.12.16 1.71 2.61 4.14 3.66.58.25 1.03.4 1.38.51.58.18 1.1.15 1.51.09.46-.07 1.44-.59 1.65-1.17.2-.58.2-1.07.14-1.17-.06-.1-.22-.16-.47-.28Z"/></svg>',
  telegram:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M20.9 3.4c-.3-.3-.77-.34-1.19-.16L3.04 9.69c-.99.39-.98.94-.2 1.18l4.28 1.34 9.93-6.27c.47-.29.9-.13.54.2l-8.05 7.27-.31 4.43c.45 0 .65-.21.9-.45l2.06-2 4.29 3.17c.79.44 1.36.21 1.56-.73l2.83-13.35c.09-.45.05-.84-.27-1.08Z"/></svg>',
  email:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" d="M3.5 6.5h17v11h-17zM4 7l8 6 8-6"/></svg>',
  close:'<svg viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" d="m5 5 10 10M15 5 5 15"/></svg>'
 };
 const dialog=document.createElement('dialog');
 dialog.className='fairy-order-dialog telegram-first';dialog.setAttribute('aria-labelledby','fairy-order-title');dialog.setAttribute('aria-describedby','fairy-order-price fairy-order-hint');
 const channel=(key,label,contact,external=true)=>'<a class="fairy-channel-'+key+'" data-order-channel="'+key+'"'+(external?' target="_blank" rel="noopener noreferrer"':'')+'><span class="fairy-order-icon fairy-order-icon--'+key+'">'+icons[key]+'</span><span class="fairy-order-contact"><strong>'+label+'</strong><span dir="ltr">'+contact+'</span></span></a>';
 dialog.innerHTML='<button class="fairy-order-close" type="button" aria-label="'+t.close+'">'+icons.close+'</button><h2 id="fairy-order-title">'+t.title+'</h2><p id="fairy-order-price">'+t.price+'</p><p id="fairy-order-hint">'+t.hint+'</p><div class="fairy-order-channels" role="group" aria-label="'+t.channels+'">'+channel('telegram',t.telegramAction,'@EyeFrameFairytaleBot')+channel('whatsapp',t.waAction,'+374 94 114 689')+channel('email',t.emailAction,'eyeantonstudio@gmail.com',false)+'</div>';
 if(promoEnabled||promoPreview){
  const p=promoCopy[lang],box=document.createElement('aside');box.className='fairy-discount-nudge';
  const text=document.createElement('div');const head=document.createElement('strong');head.textContent=p.title;const desc=document.createElement('p');desc.textContent=p.body;text.append(head,desc);
  const action=document.createElement(promoEnabled?'a':'span');action.className='fairy-discount-action';action.textContent=promoEnabled?p.action:p.preview;
  if(promoEnabled){action.href='https://t.me/StickyMakerBot?start=ny_discount';action.target='_blank';action.rel='noopener noreferrer'}
  const gift=document.createElement('span');gift.className='fairy-discount-gift';gift.textContent='🎁';gift.setAttribute('aria-hidden','true');
  box.append(gift,text,action);dialog.append(box);
  if(voucher){const notice=document.createElement('p');notice.className='fairy-discount-coupon';notice.textContent=p.coupon;dialog.append(notice)}
 }
 const triggers=document.querySelectorAll('[data-order-product][aria-haspopup="dialog"]');
 document.body.append(dialog);const advertisedPrice=document.querySelector('.hero-price')?.textContent?.trim();if(advertisedPrice)dialog.querySelector('#fairy-order-price').textContent=advertisedPrice;let opener=null,product='general';
 const update=()=>{const msg=encodeURIComponent(t[product]||t.general);const links={whatsapp:'https://wa.me/37494114689?text='+msg,telegram:'https://t.me/EyeFrameFairytaleBot?start='+(voucher?'d_'+voucher:'ft_'+lang+'_'+product+sourceSuffix),email:'mailto:eyeantonstudio@gmail.com?subject='+encodeURIComponent(t.subject)+'&body='+msg};dialog.querySelectorAll('[data-order-channel]').forEach(a=>{a.href=links[a.dataset.orderChannel];a.dataset.orderProduct=product})};
 const openOrder=(kind,focusTarget)=>{
 if(dialog.open)return;
 opener=focusTarget;product=['general','video','book'].includes(kind)?kind:'general';update();dialog.showModal();dialog.querySelector('.fairy-order-close').focus({preventScroll:true});
 };
 triggers.forEach(a=>a.addEventListener('click',e=>{e.preventDefault();openOrder(a.dataset.orderProduct,a)}));
 // Existing product previews call this only after closing their top-layer dialog.
 window.fairytaleOpenOrder=(kind,focusTarget)=>{if(['video','book','general'].includes(kind))openOrder(kind,focusTarget)};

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
