/* Fairytale ad funnel: dedicated page allowlist; reuse the approved public portfolio Umami ID.
   No forms, names, click destination addresses, raw referrers, hashes or arbitrary query values. */
(()=>{
 "use strict";
 const website="c7016449-23fb-422e-8d42-2d091fd1db03", domain="eyeanton.github.io", root="/new-year/fairytale/";
 const paths=new Map([[root,"Fairytale RU"],[root+"en/","Fairytale EN"],[root+"hy/","Fairytale HY"]]);
 const tags=new Map([
  ["utm_source",["listam","erevanmoms","specialists","yandexuslugi","vk","avito","yarmarka","telega_krasnodar","reddit","fb_group","stories","share","flyer","telegram","whatsapp","instagram","facebook","threads","meta","qa"]],
  ["utm_medium",["post","story","card","flyer","preview","cpc","paid_social","social","messenger","referral","email","test"]],
  ["utm_campaign",["fairytales-dec22","fairytales-dec24","fairytales-qa"]],
  ["utm_content",["book-am-square","book-am-square-hy","book-ru-square","book-ru-4x3","book-ru-story","book-ru-a6","og","book-vk-9x16","book-vk-4x5","movie-vk-9x16","movie-vk-4x5","proof-ru","proof-hy","test"]]
 ]);
 const events=new Set(["fairytale_landing","fairytale_gift_open","fairytale_book_nav","fairytale_book_open","fairytale_book_first_spread","fairytale_book_halfway","fairytale_book_complete","fairytale_video_nav","fairytale_video_visible","fairytale_video_started","fairytale_video_25","fairytale_video_50","fairytale_video_75","fairytale_video_complete","fairytale_sound_on","fairytale_examples_view","fairytale_prices_view","fairytale_book_price_view","fairytale_video_price_view","fairytale_order_video_intent","fairytale_order_book_intent","fairytale_order_general_intent","fairytale_order_video_contact","fairytale_order_book_contact","fairytale_order_general_contact","fairytale_order_video_email","fairytale_order_book_email","fairytale_order_general_email","fairytale_order_general_telegram","fairytale_order_general_whatsapp","fairytale_order_video_telegram","fairytale_order_book_telegram","fairytale_order_video_whatsapp","fairytale_order_book_whatsapp","fairytale_contact_telegram","fairytale_contact_whatsapp","fairytale_contact_email","fairytale_contact_vk","fairytale_order_general_vk","fairytale_order_video_vk","fairytale_order_book_vk","fairytale_letter_open","fairytale_author_chat_open","fairytale_language_en","fairytale_language_hy","fairytale_language_ru"]);
 const privacy=()=>navigator.globalPrivacyControl===true||[navigator.doNotTrack,window.doNotTrack,navigator.msDoNotTrack].some(x=>x==="1"||x===1||x==="yes");
 function safePage(){
  const url=new URL(location.href);if(url.origin!=="https://"+domain||!paths.has(url.pathname)||url.searchParams.has("edit")||privacy())return null;
  const clean=new URL(url.pathname,url.origin);
  for(const [k,values] of tags){const a=url.searchParams.getAll(k);if(a.length===1&&values.includes(a[0]))clean.searchParams.set(k,a[0]);}
  return {url:clean.toString(),title:paths.get(url.pathname)};
 }
 const page=safePage();if(!page)return;window.fairytaleVkInit?.(page.url);if(window.umami||window.fairytaleBeforeAnalytics)return;
 window.fairytaleBeforeAnalytics=(type,payload)=>{
  const current=safePage();
  if(!current||type!=="event"||!payload||(payload.name!=null&&!events.has(payload.name)))return false;
  const safe={website,hostname:domain,url:current.url,title:current.title,referrer:""};
  if(payload.name)safe.name=payload.name;
  return safe;
 };
 // Preserve only the verified shared campaign tags across the language selector.
 const safeTags=new URL(page.url).searchParams;
 document.querySelectorAll(".lang-select a[href]").forEach(a=>{
  const dest=new URL(a.href,location.origin);
  if(dest.origin!==location.origin||!paths.has(dest.pathname))return;
  safeTags.forEach((v,k)=>dest.searchParams.set(k,v));a.href=dest.toString();
 });
 const seen=new Set(),pending=new Set();
 function track(name){
  if(!safePage()||!events.has(name))return;window.fairytaleVkGoal?.(name);if(seen.has(name))return;
  seen.add(name);if(window.umami?.track)window.umami.track(name);else pending.add(name);
 }
 const script=document.createElement("script");script.src="https://cloud.umami.is/script.js";script.async=true;script.referrerPolicy="no-referrer";
 Object.assign(script.dataset,{websiteId:website,hostUrl:"https://gateway.umami.is",domains:domain,autoTrack:"false",doNotTrack:"true",excludeHash:"true",fetchCredentials:"omit",beforeSend:"fairytaleBeforeAnalytics"});
 script.addEventListener("load",()=>{if(!window.umami?.track)return;window.umami.track();for(const e of pending)window.umami.track(e);pending.clear();},{once:true});document.head.append(script);
 track("fairytale_landing");
 function observe(selector,name){
  const el=document.querySelector(selector);if(!el||!window.IntersectionObserver)return;
  const observer=new IntersectionObserver(entries=>{if(document.hidden)return;if(entries.some(e=>e.isIntersecting&&e.intersectionRatio>=.5)){track(name);observer.disconnect()}},{threshold:.5});
  observer.observe(el);document.addEventListener("visibilitychange",()=>{if(!document.hidden&&!seen.has(name)){observer.unobserve(el);observer.observe(el)}});
 }
 observe("#movie-full-title","fairytale_video_visible");observe("#film h2","fairytale_examples_view");observe("#video-offer .offer-price","fairytale_prices_view");
 observe('[data-fairytale-product="video"] .offer-price',"fairytale_video_price_view");
 observe('[data-fairytale-product="book"] .offer-price',"fairytale_book_price_view");
 // Count only distinct rendered, settled, visible spreads, not taps or a jumped page index.
 const displayedSpreads=new Set();let spreadTimer=0,currentSpread=0,reading=false,overlayReading=false,mainReading=false;
 function setSpread(spread){
  if(spread===currentSpread)return;
  clearTimeout(spreadTimer);currentSpread=spread;
  if(!spread||displayedSpreads.has(spread))return;
  spreadTimer=setTimeout(()=>{
   if(!reading||document.hidden||currentSpread!==spread||!safePage())return;
   displayedSpreads.add(spread);
   if(displayedSpreads.size>=5)track("fairytale_book_halfway");
   if(displayedSpreads.size>=10)track("fairytale_book_complete");
  },400);
 }
 const readingState=active=>{reading=Boolean(active);if(reading)track("fairytale_book_open");else setSpread(0)};
 const frame=e=>{
  if(e.detail?.first&&reading&&!document.hidden)track("fairytale_book_first_spread");
  const n=e.detail?.spread;
  setSpread(reading&&!document.hidden&&Number.isInteger(n)&&n>=1&&n<=10?n:0);
 };
 document.addEventListener("fairytale:reading",e=>{mainReading=Boolean(e.detail?.active);if(!overlayReading)readingState(mainReading)});
 document.addEventListener("fairytale:overlay-book-reading",e=>{setSpread(0);overlayReading=Boolean(e.detail?.active);readingState(overlayReading||mainReading)});
 document.addEventListener("visibilitychange",()=>{if(document.hidden)setSpread(0)});
 document.addEventListener("fairytale:book-frame",e=>{if(!overlayReading)frame(e)});
 document.addEventListener("fairytale:overlay-book-frame",e=>{if(overlayReading)frame(e)});
 document.addEventListener("fairytale:overlay-video-visible",()=>{if(!document.hidden)track("fairytale_video_visible")});
 document.addEventListener("fairytale:overlay-price-view",e=>{const product=e.detail?.product;if(document.hidden||!["video","book"].includes(product))return;track("fairytale_"+product+"_price_view");if(product==="video")track("fairytale_prices_view")});

 const movie=document.querySelector("#movie-full video");
 if(movie){
  movie.addEventListener("playing",()=>{if(!document.hidden)track("fairytale_video_started")});
  const progress=()=>{
   if(document.hidden||!Number.isFinite(movie.duration)||movie.duration<=0)return;
   let played=0;for(let i=0;i<movie.played.length;i++)played+=movie.played.end(i)-movie.played.start(i);
   const p=played/movie.duration;for(const [n,s] of [[.25,"25"],[.50,"50"],[.75,"75"],[.95,"complete"]])if(p>=n)track("fairytale_video_"+s);
  };
  movie.addEventListener("timeupdate",progress);movie.addEventListener("ended",progress);
 }
 function click(e){
  if(!e.isTrusted||(e.type==="auxclick"&&e.button!==1))return;
  const node=e.target;if(!node?.closest)return;
  if(node.closest(".unwrap"))track("fairytale_gift_open");
  if(node.closest(".movie-sound")&&movie?.muted)track("fairytale_sound_on");
  if(node.closest(".letter-zoom"))track("fairytale_letter_open");
  if(node.closest(".fc-launch"))track("fairytale_author_chat_open");
  const order=node.closest("[data-order-product]");
  const kind=order?.dataset.orderProduct;
  const orderChannel=order?.dataset.orderChannel;
  if(["video","book","general"].includes(kind)){
   if(["telegram","whatsapp","vk","email"].includes(orderChannel)){if(order.matches("a[href]")&&order.closest(".fairy-order-dialog[open]")){
     track("fairytale_order_"+kind+"_"+orderChannel); // existing VK goal mapping
     track("fairytale_order_"+kind+"_contact");
    }
    return;}
   track("fairytale_order_"+kind+"_intent");return;
  }
  const a=node.closest("a[href]");if(!a)return;
  if(a.matches(".film-order"))track("fairytale_order_video_intent");
  const href=new URL(a.href,location.origin);
  if(href.origin===location.origin&&href.hash==="#movie-full")track("fairytale_video_nav");
  if(href.origin===location.origin&&href.hash==="#pages")track("fairytale_book_nav");
  if(a.closest(".lang-select")){const language=href.pathname===root?"ru":href.pathname===root+"hy/"?"hy":href.pathname===root+"en/"?"en":"";if(language)track("fairytale_language_"+language);return}
  let channel="";
  if(href.protocol==="mailto:")channel="email";
  if(href.protocol==="tg:"||(href.protocol==="https:"&&["t.me","telegram.me","www.telegram.me"].includes(href.hostname)))channel="telegram";
  if(href.protocol==="whatsapp:"||(href.protocol==="https:"&&["wa.me","api.whatsapp.com","web.whatsapp.com"].includes(href.hostname)))channel="whatsapp";
  if(href.protocol==="https:"&&["vk.me","vk.com","vk.ru","m.vk.com"].includes(href.hostname))channel="vk";
  if(channel){
   const product=a.closest("[data-fairytale-product]")?.dataset.fairytaleProduct;
   if(a.matches(".order-cta")&&["video","book"].includes(product)&&["telegram","whatsapp"].includes(channel))track("fairytale_order_"+product+"_"+channel);
   else track("fairytale_contact_"+channel);
  }
 }
 document.addEventListener("click",click,{capture:true,passive:true});document.addEventListener("auxclick",click,{capture:true,passive:true});
})();
