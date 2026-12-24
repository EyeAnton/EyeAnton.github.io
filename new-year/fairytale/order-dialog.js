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
 dialog.querySelector('.fairy-order-close').onclick=()=>dialog.close();
 dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
 dialog.addEventListener('close',()=>opener?.focus({preventScroll:true}));
})();
