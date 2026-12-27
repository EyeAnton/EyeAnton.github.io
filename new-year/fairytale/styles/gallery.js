/* Compact, strictly opt-in style examples. No metrics, no external requests.
   Set motion:true for a clip only after a playable local MP4 is available.
   Loading this script alone is safe: no section is mounted unless real artwork loads. */
(() => {
  const assetRoot = new URL('./', document.currentScript.src);
  const asset = name => new URL(name, assetRoot).href;
  const manifest = {
    books: [
      { id:'castle', cover:'castle-cover.webp', spread:'castle-spread.webp', preview:'castle-preview.webp' },
      { id:'space', cover:'space-cover.webp', spread:'space-spread.webp', preview:'space-preview.webp' },
      { id:'family', cover:'family-cover.webp', spread:'family-spread.webp', preview:'family-preview.webp' }
    ],
    films: [
      { id:'rescue', poster:'rescue-poster.webp', thumb:'rescue-thumb.webp', video:'rescue.mp4', motion:false },
      { id:'family-film', poster:'family-film-poster.webp', thumb:'family-film-thumb.webp', video:'family-film.mp4', motion:false }
    ]
  };
  const locales = {
    ru: {
      title:'Любой сюжет', subtitle:'От приключения до семейной истории. Выберите настроение своей сказки.',
      books:'Примеры оформления', films:'Примеры анимации', posters:'Варианты стиля мультфильма', photo:'Пример оформления', clip:'Пример анимации', sketch:'Пример стиля, не видео', browse:'Смотреть готовую книгу', orderBook:'Хочу такую книгу', orderFilm:'Хочу такую видеосказку', close:'Закрыть',
      names:{"castle": "Волшебная классика 2D", "space": "Кинематографичная 3D-стиль", "family": "Яркие семейные приключения 2D", "rescue": "Команда спасателей · 3D", "family-film": "Семейный пикник · 2D"},titles:{"castle": "Мила и замок поющих цветов", "space": "Никита и игрушки-космонавты", "family": "Большое маленькое приключение Бени"},stories:{"castle": "Мила и серебристый лисёнок находят замок, где цветы умеют петь.", "space": "Никита, мишка и робот отправляются на далёкую планету.", "family": "Беня с семьёй строит уютный форт и превращает обычный день в приключение."}
    },
    en: {
      title:'Any story', subtitle:'From a grand adventure to a family story. Choose the mood for your fairy tale.',
      books:'Illustration samples',films:'Animation samples',posters:'Film style concepts',photo:'Illustration sample',clip:'Animation sample',sketch:'Style sample, not a video',browse:'Browse the finished book',orderBook:'I want a personalised book',orderFilm:'I want a personalised film',close:'Close',
      names:{"castle": "Classic magical 2D", "space": "Cinematic 3D style", "family": "Bright 2D family adventures", "rescue": "Rescue team · 3D", "family-film": "Family picnic · 2D"},titles:{"castle": "Mila and the castle of singing flowers", "space": "Nikita and the toy astronauts", "family": "Benny’s big little adventure"},stories:{"castle": "Mila and a little silver fox discover a castle where flowers can sing.", "space": "Nikita, his teddy and robot travel to a distant planet.", "family": "Benny and his family build a den and turn an ordinary day into an adventure."}
    },
    hy: {
      title:'Ցանկացած սյուժե',subtitle:'Արկածից մինչև ընտանեկան պատմություն։ Ընտրեք ձեր հեքիաթի տրամադրությունը։',
      books:'Ձևավորման օրինակներ',films:'Անիմացիայի օրինակներ',posters:'Մուլտֆիլմի ոճի տարբերակներ',photo:'Ձևավորման օրինակ',clip:'Անիմացիայի օրինակ',sketch:'Ոճի օրինակ, ոչ տեսանյութ',browse:'Թերթել պատրաստի գիրքը',orderBook:'Ուզում եմ անհատական գիրք',orderFilm:'Ուզում եմ անհատական տեսահեքիաթ',close:'Փակել',
      names:{"castle": "Դասական կախարդական 2D", "space": "Կինեմատոգրաֆիկ 3D ոճ", "family": "Վառ ընտանեկան 2D արկածներ", "rescue": "Փրկարարների թիմ · 3D", "family-film": "Ընտանեկան խնջույք · 2D"},titles:{"castle": "Միլան և երգող ծաղիկների ամրոցը", "space": "Նիկիտան և խաղալիք տիեզերագնացները", "family": "Բենիի մեծ փոքրիկ արկածը"},stories:{"castle": "Միլան և արծաթագույն աղվեսիկը հայտնաբերում են ամրոց, որտեղ ծաղիկները երգում են։", "space": "Նիկիտան, արջուկն ու ռոբոտը մեկնում են հեռավոր մոլորակ։", "family": "Բենին ընտանիքի հետ կառուցում է տնակ և սովորական օրը դարձնում արկած։"}
    }
  };
  const t = locales[document.documentElement.lang] || locales.en;
  const el = (tag, cls, copy) => {
    const node = document.createElement(tag);
    if(cls) node.className = cls;
    if(copy) node.textContent = copy;
    return node;
  };
  const image = (file, alt, cls) => {
    const img = el('img', cls);
    img.src=asset(file); img.alt=alt; img.decoding='async'; img.loading='lazy';
    return img;
  };
  const verifyImage = file => new Promise(resolve => {
    const img = new Image();
    img.onload=()=>resolve(true);img.onerror=()=>resolve(false);
    img.src=asset(file);
  });
  async function init() {
    const gift = document.querySelector('#gift');
    if (!gift || document.querySelector('#story-styles')) return;
    // Load images only after the visitor approaches the top of the examples.
    // A missing asset omits its card, preventing broken placeholders.
    const [books,films] = await Promise.all([
      Promise.all(manifest.books.map(async item => (await verifyImage(item.preview)) ? item : null)).then(x=>x.filter(Boolean)),
      Promise.all(manifest.films.map(async item => await verifyImage(item.thumb) ? item : null)).then(x=>x.filter(Boolean))
    ]);
    if (!books.length && !films.length) return;
    const section = el('section','style-gallery');section.id='story-styles';section.setAttribute('aria-labelledby','style-gallery-title');
    const inner=el('div','style-gallery-inner'), head=el('div','style-gallery-heading');
    const h=el('h2','',t.title);h.id='style-gallery-title';
    head.append(h,el('p','',t.subtitle));
    const nav=el('div','style-gallery-tabs');nav.setAttribute('role','group');
    const cards=el('div','style-gallery-cards');
    const footer=el('div','style-gallery-footer');
    const order=el('button','style-gallery-order');order.type='button';order.setAttribute('aria-haspopup','dialog');
    const browse=el('a','style-gallery-browse',t.browse);browse.href='#pages';
    footer.append(order,browse);
    inner.append(head,nav,cards,footer);section.append(inner);
    const tabs = {};
    let current='books';
    function stop() { cards.querySelectorAll('video').forEach(v=>v.pause()); }
    const modal=el('dialog','style-gallery-dialog'); modal.setAttribute('aria-label',t.books);
    const close=el('button','style-gallery-close',t.close); close.type='button';
    const modalImages=el('div','style-gallery-modal-images');
    const modalTitle=el('h3','style-gallery-modal-title'),modalStory=el('p','style-gallery-modal-story');
    modal.append(close,modalTitle,modalStory,modalImages);document.body.append(modal);
    close.addEventListener('click',()=>modal.close());
    modal.addEventListener('click',e=>{if(e.target===modal)modal.close()});
    function bookCard(item) {
      const btn=el('button','style-gallery-card');btn.type='button';btn.setAttribute('aria-haspopup','dialog');
      const art=el('span','style-gallery-book-art');
      art.append(image(item.preview,t.names[item.id]));
      btn.append(art,el('span','style-gallery-name',t.names[item.id]),el('span','style-gallery-kind',t.titles[item.id]));
      btn.addEventListener('click',()=>{
        modal.setAttribute('aria-label',t.names[item.id]);modalTitle.textContent=t.titles[item.id];modalStory.textContent=t.stories[item.id];const full=[image(item.cover,t.names[item.id]),image(item.spread,t.names[item.id])]; full.forEach(i=>{i.loading='eager';i.decoding='sync'});modalImages.replaceChildren(...full);modal.showModal();close.focus();
      });
      return btn;
    }
    function filmCard(item) {
      const article=el('article','style-gallery-card style-gallery-film');
      const art=el('div','style-gallery-film-art');
      if(item.motion) {
        const video=el('video','style-gallery-video');video.poster=asset(item.poster);video.src=asset(item.video);
        video.controls=true;video.muted=true;video.playsInline=true;video.loop=true;video.preload='none';
        video.setAttribute('aria-label',t.names[item.id]);
        const kind=el('span','style-gallery-kind',t.clip);
        video.addEventListener('error',()=>{art.replaceChildren(image(item.poster,t.names[item.id]));kind.textContent=t.sketch},{once:true});
        video.addEventListener('play',()=>cards.querySelectorAll('video').forEach(v=>{if(v!==video)v.pause()}));
        art.append(video);article.append(art,el('span','style-gallery-name',t.names[item.id]),kind);
      }else{
        art.append(image(item.thumb,t.names[item.id]));
        article.append(art,el('span','style-gallery-name',t.names[item.id]),el('span','style-gallery-kind',t.sketch));
      }
      return article;
    }
    const select = mode => {
      stop();current=mode;
      for(const [key,btn] of Object.entries(tabs)) btn.setAttribute('aria-pressed',String(key===mode));
      cards.dataset.mode=mode;
      cards.replaceChildren(...(mode==='books'?books.map(bookCard):films.map(filmCard)));
      order.textContent=mode==='books'?t.orderBook:t.orderFilm;
      order.dataset.orderProduct=mode==='books'?'book':'video';
      browse.hidden=mode!=='books';
      cards.scrollLeft=0;
    };
    const addTab=(id,label)=>{
      const btn=el('button','style-gallery-tab',label);btn.type='button';btn.setAttribute('aria-pressed','false');
      tabs[id]=btn;btn.addEventListener('click',()=>select(id));nav.append(btn);
    };
    if(books.length)addTab('books',t.books);
    if(films.length)addTab('films',films.some(x=>x.motion)?t.films:t.posters);
    // Invoke the existing product trigger, preserving its tested order route.
    order.addEventListener('click',()=>{
      const mode=current==='books'?'book':'video';
      if(window.fairytaleOpenOrder)window.fairytaleOpenOrder(mode,order);else location.hash='video-offer';
    });
    gift.before(section);select(books.length?'books':'films');
    // The hero's existing example cue leads to the early compact style choice.
    const cue=document.querySelector('#magic .cue');
    const updateCue=()=>{if(cue&&innerWidth>740)cue.href='#story-styles'};
    updateCue();window.addEventListener('resize',()=>requestAnimationFrame(updateCue),{passive:true});
    if('IntersectionObserver' in window) new IntersectionObserver(entries=>{if(entries.some(e=>!e.isIntersecting))stop()},{threshold:.05}).observe(section);
  }
  const stage = document.querySelector('#magic');
  if(!stage)return;
  // Script loads with defer. Begin fetching local examples at the end of hero.
  if('IntersectionObserver' in window) {
    const marker=document.querySelector('#mobile-samples')||document.querySelector('#gift');
    // #mobile-samples is hidden on desktop; the gift is the cross-platform marker.
    const target=document.querySelector('#gift')||marker;
    if(target){
      const observer=new IntersectionObserver(entries=>{
        if(entries.some(e=>e.isIntersecting)){observer.disconnect();init()}
      },{rootMargin:'0px 0px 650px 0px'});
      observer.observe(target); return;
    }
  }
  init();
})();
