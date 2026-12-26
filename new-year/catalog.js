(() => {
const l = {
ru: ['Новогодняя коллекция','Поздравление от любимого героя','Семь образов для новогодних видео. Выберите героя и посмотрите пример с озвучкой.','Выбрать персонажа','Сделать бесплатно','Смотреть пример','Выбрать','Только пример · для взрослых','NY2027 · короткое поздравление Деда Мороза','250 ⭐ за одно, 899 ⭐ за пять. В комплекте можно указать пять имён. Доступность и оплата проверяются в Telegram.','Открыть NY2027 в Telegram','Заказать поздравление','Персонаж','Ещё не выбрал(а)','Заказать в боте','Написать в Telegram','Написать в WhatsApp','В личном чате откроется черновик. Отправить его сможете сами.','Закрыть','Индивидуальное поздравление в боте — 249 ⭐. Актуальный ассортимент и доступность проверяются в Telegram.','Дед Мороз','Снегурочка','Санта','Снеговик','Барашек','Медвежонок','Злой Санта'],
en: ['Holiday collection','A greeting from your favourite character','Explore seven holiday characters and watch a sample with sound.','Choose a character','Make a free card','Watch sample','Choose','Sample only · for adults','NY2027 · a short Father Frost greeting','250 ⭐ for one, 899 ⭐ for five. Add five names to a bundle. Check availability and pay in Telegram.','Open NY2027 in Telegram','Order a greeting','Character','Still deciding','Order in the bot','Message on Telegram','Message on WhatsApp','Your chat opens with a draft. You send it yourself.','Close','In English, you can create a personalised Father Frost greeting in Telegram. Other characters are samples; contact me directly for a custom story. The bot confirms availability and price before any paid order.','Father Frost','Snow Maiden','Classic Santa','Snowman','Lamb','Bear Cub','Grumpy Santa'],
ka: ['საახალწლო კოლექცია','მილოცვა საყვარელი პერსონაჟისგან','გაიცანით შვიდი პერსონაჟი და ნახეთ გახმოვანებული ნიმუშები.','აირჩიეთ პერსონაჟი','შექმენით უფასო ბარათი','ნახეთ ნიმუში','არჩევა','მხოლოდ ნიმუში · მოზრდილებისთვის','NY2027 · თოვლის ბაბუის მოკლე მილოცვა','250 ⭐ ერთი ვიდეო, 899 ⭐ ხუთი ვიდეო. ნაკრებში შეგიძლიათ მიუთითოთ ხუთი სახელი. ხელმისაწვდომობა და გადახდა Telegram-შია.','გახსენით NY2027 Telegram-ში','შეუკვეთეთ მილოცვა','პერსონაჟი','ჯერ არ ამირჩევია','შეკვეთა ბოტში','მოგვწერეთ Telegram-ში','მოგვწერეთ WhatsApp-ში','ჩატში გაიხსნება შეტყობინების მონახაზი. გაგზავნეთ თავად.','დახურვა','ქართულ ბოტში შეკვეთა ხელმისაწვდომია თოვლის ბაბუისთვის, მიმღების სახელით. სხვა ვიდეოები ნიმუშებია. ინდივიდუალური სიუჟეტისთვის მოგვწერეთ.','თოვლის ბაბუა','თოვლის ქალიშვილი','კლასიკური სანტა','თოვლის კაცი','ბატკანი','ბელი','ბრაზიანი სანტა'],
hy: ['Ամանորյա հավաքածու','Շնորհավորանք սիրելի հերոսից','Ծանոթացեք յոթ հերոսների հետ և դիտեք հնչյունավորված օրինակները։','Ընտրեք հերոսին','Ստեղծեք անվճար բացիկ','Դիտել օրինակը','Ընտրել','Միայն օրինակ · մեծահասակների համար','NY2027 · կարճ շնորհավորանք Ձմեռ պապից','Մեկը՝ 250 ⭐, հինգը՝ 899 ⭐։ Փաթեթում կարելի է նշել հինգ անուն։ Առկայությունը և վճարումը ստուգեք Telegram-ում։','Բացել NY2027-ը Telegram-ում','Պատվիրել շնորհավորանք','Հերոս','Դեռ չեմ ընտրել','Պատվիրել բոտում','Գրել Telegram-ում','Գրել WhatsApp-ում','Զրուցարանում կբացվի հաղորդագրության սևագիր։ Ուղարկեք ինքներդ։','Փակել','Հայերեն բոտում կարելի է պատվիրել Ձմեռ պապի շնորհավորանքը՝ ստացողի անունով։ Մյուս տեսանյութերն օրինակներ են։ Անհատական սյուժեի համար գրեք մեզ։','Ձմեռ պապ','Ձյունանուշ','Դասական Սանտա','Ձնեմարդ','Գառնուկ','Արջուկ','Զայրացած Սանտա']
};
const keys = ['tag','title','lead','pick','free','preview','choose','sample','promo','deal','promoButton','request','hero','undecided','bot','tg','wa','detail','close','notice'];
const names = ['Father_Frost_Exact','Snow_Maiden_Exact','Red_Santa','Snowman','Lamb','Bear_Cub','Zloy_Santa_Real'];
const params = new URLSearchParams(location.search);
const requested=params.get('lang');
const lang=Object.hasOwn(l, requested)?requested:'ru', strings=l[lang], txt=Object.fromEntries(keys.map((k,i)=>[k,strings[i]]));
const role=i=>strings[20+i];
const $=(s)=>document.querySelector(s);
document.documentElement.lang=lang;
document.title=txt.title+' · EyeFrame';
for(const el of document.querySelectorAll('[data-t]')) el.textContent=txt[el.dataset.t];
for(const a of document.querySelectorAll('.langs a')) {
 const next=new URLSearchParams(params);next.set('lang',a.lang);a.href='?'+next;
 if(a.lang===lang) a.setAttribute('aria-current','page');
}
const free=$('#free');
const localizedCreate={en:'Create a free Santa greeting in Telegram',ka:'სცადეთ უფასო მილოცვა Telegram-ში',hy:'Փորձել անվճար շնորհավորանք Telegram-ում'};
const localizedFreeNotice={en:'Free personalised greetings depend on availability in the bot.',ka:'უფასო მილოცვების ხელმისაწვდომობა მოწმდება ბოტში.',hy:'Անվճար շնորհավորանքների առկայությունը ստուգվում է բոտում։'};
const footer={en:'Anton Egorov · EyeFrame',ka:'ანტონ ეგოროვი · EyeFrame',hy:'Անտոն Եգորով · EyeFrame'};
if(lang!=='ru'){
 free.textContent=localizedCreate[lang];
 $('#freeNotice').textContent=localizedFreeNotice[lang];
 $('#freeNotice').hidden=false;
 document.querySelector('[data-t="footer"]').textContent=footer[lang];
}
$('#buyNotice').textContent=txt.notice;
const url=(mode)=>'https://t.me/StickyMakerBot?start=ny_lang_'+lang+'_'+mode;
$('#promo').href=url('ny2027');
if(lang!=='ru') free.href=url('newyear');
const dialog=$('#preview-dialog'), video=$('#preview-video'), select=$('#character');
const tg=$('#tg'), wa=$('#wa'), bot=$('#bot');
const contactBase=[tg.href,wa.href];
function contact() {
 const i=select.value===''?null:Number(select.value), hero=i===null?'':role(i);
 const intro={ru:'Здравствуйте! Хочу заказать новогоднее видеопоздравление EyeFrame.',en:'Hello! I’d like to order an EyeFrame holiday video greeting.',ka:'გამარჯობა! მსურს EyeFrame-ის საახალწლო ვიდეომილოცვის შეკვეთა.',hy:'Բարև։ Ցանկանում եմ պատվիրել EyeFrame-ի ամանորյա տեսաշնորհավորանք։'}[lang];
 for(const [idx,a] of [tg,wa].entries()){
  const message=new URL(contactBase[idx]);message.searchParams.set('text',intro+(hero?' '+txt.hero+': '+hero+'.':'')+(idx===1?{ru:'\nВ двух словах о заказе: ',en:'\nA few details: ',ka:'\nშეკვეთის დეტალები: ',hy:'\nՊատվերի մանրամասները՝ '}[lang]:''));a.href=message.href;
 }
 const available=lang==='ru'?[0,1,4,5]:[0];
 bot.hidden=i!==null&&!available.includes(i);
 bot.href=url('newyear');
}
for(const [i,card] of [...document.querySelectorAll('.grid article')].entries()){
 card.querySelector('img').alt=role(i);
 if(lang==='en')card.querySelector('img').src='media/'+names[i]+'_EN.webp'; card.querySelector('h3').textContent=role(i);
 const b=card.querySelector('.preview'); b.textContent=txt.preview;
 b.setAttribute('aria-label',txt.preview+': '+role(i));
 b.addEventListener('click',()=>{
  const asset='media/'+names[i]+'_'+(lang==='ka'?'GE':lang.toUpperCase())+'.mp4';
  if(typeof dialog.showModal!=='function'){location.href=asset;return;}
  $('#preview-title').textContent=role(i);video.poster=card.querySelector('img').src;video.src=asset;
  dialog.showModal();video.play().catch(()=>{});
 });
 const choose=card.querySelector('.choose');
 if(choose){choose.textContent=txt.choose;choose.setAttribute('aria-label',txt.choose+': '+role(i));if((lang==='ru'&&[2,3].includes(i))||(lang!=='ru'&&i!==0)){choose.textContent={ru:'Обсудить свой заказ',en:'Ask about a custom greeting',ka:'ინდივიდუალური შეკვეთა',hy:'Անհատական պատվեր'}[lang];choose.setAttribute('aria-label',choose.textContent+': '+role(i));}
 choose.addEventListener('click',()=>{select.value=String(i);contact();select.focus({preventScroll:true});});}
 else card.querySelector('.sample').textContent=txt.sample;
}
for(const opt of select.options)if(opt.value!=='')opt.textContent=role(Number(opt.value));
select.addEventListener('change',contact);contact();
dialog.addEventListener('close',()=>{video.pause();video.removeAttribute('src');video.load();});
})();
