/* Optional, consented VK Ads measurement for the three fairytale landing pages.
   Official pixel API: https://www.target.my.com/help/articles/pixel
   Official click-id example: https://www.target.my.com/help/general/sites/click_links
   Our queues contain the approved pixel ID, an explicitly sanitised page URL and 3 goal names.
   Do not put order copy, child details, contact handles or arbitrary URL values in a VK event. */
(()=>{
 "use strict";
 const id="3831460", storageKey="fairytale-vk-consent-v1", origin="https://eyeanton.github.io", root="/new-year/fairytale/";
 const paths=new Set([root,root+"en/",root+"hy/"]);
 const anchors=new Set(["","#magic","#gift","#pages","#movie-full","#film","#video-offer","#author","#mobile-samples"]);
 const knownClickId=/^\d{1,20}-\d{1,20}-\d{1,20}$/;
 const goals=new Set(["fairytale_video_75","fairytale_order_intent","fairytale_order_contact"]);
 const seen=new Set();
 const privacy=()=>navigator.globalPrivacyControl===true||[navigator.doNotTrack,window.doNotTrack,navigator.msDoNotTrack].some(x=>x==="1"||x===1||x==="yes");
 if(location.origin!==origin||!paths.has(location.pathname)||new URL(location.href).searchParams.has("edit"))return;
 const texts={
  ru:{settings:"🎅 Настройки рекламы",title:"🎅 Просьба Деда Мороза",notice:"Дед Мороз хочет понять, какие сказки вам интересны. Разрешите рекламные cookies VK, чтобы показывать вам более подходящую рекламу?",detail:"VK может использовать cookie и идентификаторы браузера. Мы передаём только разрешённые параметры ссылки и события просмотра, открытия заказа или перехода к связи. Тексты сообщений и фотографии не включаются в эти события. На сайте также работает ограниченная аналитика Umami. Вы можете изменить решение в настройках рекламы.",accept:"Разрешить",decline:"Не разрешать",locked:"Рекламная аналитика отключена настройками конфиденциальности вашего браузера.",unsafe:"Рекламная аналитика не запускается для этой ссылки.",on:"Разрешено",off:"Отключено",learn:"Подробнее",reload:"При отключении после разрешения страница обновится."},
  en:{settings:"🎅 Ad settings",title:"🎅 A request from Santa",notice:"Santa wants to understand which fairy tales you find interesting. Allow VK advertising cookies so we can show you more relevant ads?",detail:"VK may use cookies and browser identifiers. Our events include only allowed link parameters, video viewing, opening the order popup or selecting a contact channel. Messages and photos are not included in these events. The site also uses limited Umami analytics. You can change your choice in Ad settings.",accept:"Allow",decline:"Do not allow",locked:"Advertising analytics is disabled by your browser privacy settings.",unsafe:"Advertising analytics is unavailable for this link.",on:"Allowed",off:"Disabled",learn:"Learn more",reload:"Turning this off after allowing it reloads the page."},
  hy:{settings:"🎅 Գովազդի կարգավորումներ",title:"🎅 Ձմեռ պապի խնդրանքը",notice:"Ձմեռ պապը ցանկանում է հասկանալ, թե որ հեքիաթներն են ձեզ հետաքրքրում։ Թույլատրե՞լ VK-ի գովազդային cookie-ները՝ ձեզ ավելի համապատասխան գովազդ ցուցադրելու համար։",detail:"VK-ն կարող է օգտագործել cookie-ներ և բրաուզերի նույնացուցիչներ։ Մեր իրադարձությունները ներառում են միայն հղման թույլատրելի պարամետրերը, տեսանյութի դիտումը, պատվերի պատուհանի բացումը կամ կապի եղանակի ընտրությունը։ Հաղորդագրությունների տեքստերն ու լուսանկարները չեն ներառվում այդ իրադարձություններում։ Կայքն օգտագործում է նաև սահմանափակ Umami վերլուծություն։ Ընտրությունը կարող եք փոխել գովազդի կարգավորումներում։",accept:"Թույլատրել",decline:"Չթույլատրել",locked:"Գովազդային վերլուծությունն անջատված է բրաուզերի գաղտնիության կարգավորումներով։",unsafe:"Գովազդային վերլուծությունը հասանելի չէ այս հղման համար։",on:"Թույլատրված է",off:"Անջատված է",learn:"Ավելին",reload:"Թույլատրելուց հետո անջատելիս էջը կթարմացվի։"}
 };
 const t=texts[document.documentElement.lang]||texts.en;
 let decision=null,page=null,activated=false,initialized=false;
 try{const saved=localStorage.getItem(storageKey);if(saved==="allow"||saved==="deny")decision=saved}catch{}
 const panel=document.createElement("aside");
 panel.className="fairy-vk-consent";panel.setAttribute("aria-label",t.title);panel.hidden=true;
 panel.innerHTML='<div class="fairy-vk-head"><strong>'+t.title+'</strong><span data-vk-status></span></div><p data-vk-text>'+t.notice+'</p><details><summary>'+t.learn+'</summary><p>'+t.detail+'</p><p>'+t.reload+'</p></details><div class="fairy-vk-actions"><button type="button" data-vk-choice="deny">'+t.decline+'</button><button type="button" data-vk-choice="allow">'+t.accept+'</button></div>';
 const foot=document.createElement("div");foot.className="fairy-vk-footer";foot.innerHTML='<button type="button">'+t.settings+'</button>';
 document.body.append(foot,panel);
 const footButton=foot.querySelector("button"),allow=panel.querySelector('[data-vk-choice="allow"]'),deny=panel.querySelector('[data-vk-choice="deny"]');
 footButton.setAttribute("aria-expanded","false");footButton.setAttribute("aria-controls","fairy-vk-settings");panel.id="fairy-vk-settings";
 function show(open){panel.hidden=!open;footButton.hidden=open;footButton.setAttribute("aria-expanded",String(open))}
 function refreshUI(){
  const locked=privacy(),unsafe=initialized&&!page;
  panel.querySelector("[data-vk-status]").textContent=decision==="allow"&&!locked&&!unsafe?t.on:(decision==="deny"||locked||unsafe?t.off:"");
  panel.querySelector("[data-vk-text]").textContent=locked?t.locked:unsafe?t.unsafe:t.notice;
  allow.disabled=locked||unsafe;
  allow.hidden=locked||unsafe;
 }
 footButton.addEventListener("click",()=>{refreshUI();show(panel.hidden)});
 const accepted=()=>decision==="allow"&&!privacy();
 // Reuse only the URL already sanitised by metrics.js, plus the verified VK click-ID format.
 // Never load the vendor SDK against a URL containing an unexpected query, duplicate, or hash.
 function cleanPage(sanitised){
  try{
   const actual=new URL(location.href),clean=new URL(sanitised);
   if(actual.origin!==origin||clean.origin!==origin||!paths.has(actual.pathname)||actual.pathname!==clean.pathname||clean.hash||!anchors.has(actual.hash))return null;
   const rb=actual.searchParams.getAll("rb_clickid");
   if(rb.length>1||(rb.length===1&&!knownClickId.test(rb[0])))return null;
   for(const [key,value] of actual.searchParams){
    if(key==="rb_clickid")continue;
    if(actual.searchParams.getAll(key).length!==1||clean.searchParams.get(key)!==value)return null;
   }
   if(document.referrer){const r=new URL(document.referrer);if(r.search||r.hash||(r.origin===origin?!paths.has(r.pathname):r.pathname!=="/"))return null;}
   if(rb.length===1)clean.searchParams.set("rb_clickid",rb[0]);
   return clean.href;
  }catch{return null}
 }
 function languageLinks(includeClickId){
  for(const a of document.querySelectorAll(".lang-select a[href]")){
   const dest=new URL(a.href,location.origin);
   if(dest.origin!==origin||!paths.has(dest.pathname))continue;
   const clickId=page?new URL(page).searchParams.get("rb_clickid"):null;
   if(includeClickId&&clickId)dest.searchParams.set("rb_clickid",clickId);else dest.searchParams.delete("rb_clickid");
   a.href=dest.href;
  }
 }
 function activate(){
  if(activated||!accepted()||!page)return;
  activated=true;
  languageLinks(true);
  // Owner-confirmed VK base snippet: ID 3831460, pageView queue and tmr-code SDK.
  // Explicit sanitised URL/referrer extend that snippet; no noscript beacon.
  const queue=window._tmr||(window._tmr=[]);
  queue.push({id,type:"pageView",start:Date.now(),url:page,referrer:""});
  if(!document.getElementById("tmr-code")){
   const script=document.createElement("script");script.id="tmr-code";script.async=true;script.src="https://top-fwz1.mail.ru/js/code.js";script.referrerPolicy="no-referrer";document.head.append(script);
  }
 }
 function setDecision(next){
  if(next==="allow"&&(privacy()||!page))return;
  decision=next;
  try{localStorage.setItem(storageKey,next)}catch{}
  if(next==="deny"){
   languageLinks(false);show(false);refreshUI();
   // Loaded third-party JS cannot be unloaded safely. Reload without reactivating.
   if(activated)location.reload();
  }else{activate();show(false);refreshUI()}
  footButton.focus({preventScroll:true});
 }
 allow.addEventListener("click",()=>setDecision("allow"));
 deny.addEventListener("click",()=>setDecision("deny"));
 window.fairytaleVkInit=sanitised=>{
  if(initialized)return;initialized=true;
  page=cleanPage(sanitised);refreshUI();
  if(accepted())activate();
  if(!decision&&!privacy()&&page)show(true);
 };
 window.fairytaleVkGoal=name=>{
  if(!activated||!accepted()||!page||!anchors.has(location.hash))return;
  const goal=name==="fairytale_video_75"?name:/^fairytale_order_(video|book|general)_intent$/.test(name)?"fairytale_order_intent":/^fairytale_order_(video|book|general)_(telegram|whatsapp|vk|email)$/.test(name)?"fairytale_order_contact":null;
  if(!goals.has(goal)||seen.has(goal))return;seen.add(goal);
  window._tmr?.push({id,type:"reachGoal",goal});
 };
 window.addEventListener("storage",e=>{
  if(e.key!==storageKey)return;decision=e.newValue==="allow"||e.newValue==="deny"?e.newValue:null;
  if(!accepted()&&activated)location.reload();else if(accepted())activate();
  refreshUI();show(!decision&&!privacy()&&Boolean(page));
 });
 window.addEventListener("pageshow",()=>{if(activated&&!accepted())location.reload()});
 refreshUI();
})();
