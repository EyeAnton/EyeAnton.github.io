const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const code=fs.readFileSync(path.join(__dirname,'../metrics.js'),'utf8');
function setup({lang='ru',dnt=false,gpc=false,query=''}={}){
 const listeners={},events=[],vk=[],observers=[],timers=new Map();let timerId=0;
 const elements=new Map();
 const doc={hidden:false,querySelectorAll:()=>[],querySelector:s=>{if(s==='#movie-full video')return null;if(!elements.has(s))elements.set(s,{selector:s});return elements.get(s)},addEventListener:(n,f)=>(listeners[n]??=[]).push(f),createElement:()=>({dataset:{},addEventListener:(n,f)=>{if(n==='load')doc.load=f}}),head:{append:()=>{}}};
 const emit=(n,e={})=>{for(const f of listeners[n]||[])f(e)};
 class IO{constructor(fn){this.fn=fn;observers.push(this)}observe(el){this.el=el}unobserve(){}disconnect(){this.stopped=true}}
 const ctx={document:doc,navigator:{doNotTrack:dnt?'1':'0',globalPrivacyControl:gpc},location:{href:'https://eyeanton.github.io/new-year/fairytale/'+(lang==='ru'?'':lang+'/')+query,origin:'https://eyeanton.github.io'},URL,IntersectionObserver:IO,setTimeout:fn=>{timers.set(++timerId,fn);return timerId},clearTimeout:id=>timers.delete(id)};
 ctx.window=ctx;ctx.fairytaleVkGoal=n=>{if(/^fairytale_order_(video|book|general)_(telegram|whatsapp|email)$/.test(n))vk.push('contact')};
 vm.runInNewContext(code,ctx);
 ctx.umami={track:n=>{const p=ctx.fairytaleBeforeAnalytics?.('event',{name:n});if(p)events.push(JSON.parse(JSON.stringify(p)))}};
 doc.load?.();
 function settle(spread){emit('fairytale:book-frame',{detail:{spread,first:spread===1}});for(const [id,f] of [...timers]){timers.delete(id);f()}}
 function order(kind,channel,{trusted=true,open=true}={}){
  const a={dataset:{orderProduct:kind,orderChannel:channel},matches:s=>s==='a[href]',closest:s=>s==='.fairy-order-dialog[open]'&&open?{}:null};
  emit('click',{isTrusted:trusted,target:{closest:s=>s==='[data-order-product]'?a:null}});
 }
 function view(selector,ratio=.5){for(const o of observers)if(!o.stopped&&o.el.selector===selector)o.fn([{isIntersecting:true,intersectionRatio:ratio}])}
 return {events,vk,emit,settle,order,view,doc,ctx,names:()=>events.map(x=>x.name).filter(Boolean)};
}
for(const lang of ['ru','en','hy'])test(lang+' funnel channels, independent price views and privacy allowlist',()=>{
 const x=setup({lang,query:'?utm_source=vk&rb_clickid=123-123-123&private=secret'});
 x.view('[data-fairytale-product="video"] .offer-price',.49);assert(!x.names().includes('fairytale_video_price_view'));
 x.view('[data-fairytale-product="video"] .offer-price');assert(x.names().includes('fairytale_video_price_view'));assert(!x.names().includes('fairytale_book_price_view'));
 x.view('[data-fairytale-product="book"] .offer-price');assert(x.names().includes('fairytale_book_price_view'));
 for(const kind of ['book','video','general']){
  x.order(kind,'telegram',{trusted:false});x.order(kind,'telegram',{open:false});assert(!x.names().includes('fairytale_order_'+kind+'_contact'));
  for(const c of ['telegram','whatsapp','email'])x.order(kind,c);
  assert.equal(x.names().filter(n=>n==='fairytale_order_'+kind+'_contact').length,1);
  for(const c of ['telegram','whatsapp','email'])assert(x.names().includes('fairytale_order_'+kind+'_'+c));
 }
 // Existing VK mapping gets exactly channel names, not new combined contact names.
 assert.equal(x.vk.length,9);assert(!JSON.stringify(x.events).includes('secret'));assert(!JSON.stringify(x.events).includes('rb_clickid'));
 assert(x.events.every(e=>e.url.includes('utm_source=vk')&&e.referrer===''));
});
test('book metrics count unique visible completed renders, not skipped or moving pages',()=>{
 const x=setup();x.settle(10);assert(!x.names().includes('fairytale_book_complete'));
 x.emit('fairytale:reading',{detail:{active:true}});x.settle(1);x.settle(10);x.settle(10);x.settle(2);x.settle(3);assert(!x.names().includes('fairytale_book_halfway'));
 x.emit('fairytale:book-frame',{detail:{spread:4}});x.settle(0);assert(!x.names().includes('fairytale_book_halfway'));
 x.doc.hidden=true;x.settle(4);x.doc.hidden=false;x.emit('visibilitychange');assert(!x.names().includes('fairytale_book_halfway'));
 x.settle(4);assert(x.names().includes('fairytale_book_halfway'));assert(!x.names().includes('fairytale_book_complete'));
 for(let i=5;i<=9;i++)x.settle(i);
 assert.equal(x.names().filter(n=>n==='fairytale_book_halfway').length,1);assert.equal(x.names().filter(n=>n==='fairytale_book_complete').length,1);
});
for(const mode of ['dnt','gpc'])test(mode+' disables tracking',()=>{const x=setup({[mode]:true});x.order('video','telegram');x.settle(1);assert.equal(x.events.length,0);assert.equal(x.vk.length,0)});
test('overlay book tracks actual unique shown spreads and ignores main frames while modal open',()=>{
 const x=setup();
 x.emit('fairytale:overlay-book-reading',{detail:{active:true}});
 x.settle(10);assert(!x.names().includes('fairytale_book_first_spread'));
 x.emit('fairytale:overlay-book-frame',{detail:{first:true,spread:1}});
 x.settle(0);assert(x.names().includes('fairytale_book_first_spread'));
 x.emit('fairytale:overlay-book-frame',{detail:{spread:2}});
 x.settle(0);
 assert(!x.names().includes('fairytale_book_halfway'));
 x.emit('fairytale:overlay-book-reading',{detail:{active:false}});
 x.emit('fairytale:overlay-book-frame',{detail:{spread:8}});x.settle(0);
 assert(!x.names().includes('fairytale_book_halfway'));
 x.emit('fairytale:overlay-video-visible');
 assert(x.names().includes('fairytale_video_visible'));assert(!x.names().includes('fairytale_video_started'));
});
test('overlay tariff visibility maps only known product price events',()=>{
 const x=setup();
 x.emit('fairytale:overlay-price-view',{detail:{product:'private'}});
 assert(!x.names().includes('fairytale_book_price_view')&&!x.names().includes('fairytale_video_price_view'));
 x.emit('fairytale:overlay-price-view',{detail:{product:'book'}});
 x.emit('fairytale:overlay-price-view',{detail:{product:'video'}});
 x.emit('fairytale:overlay-price-view',{detail:{product:'video'}});
 assert.equal(x.names().filter(n=>n==='fairytale_video_price_view').length,1);
 assert(x.names().includes('fairytale_book_price_view')&&x.names().includes('fairytale_prices_view'));
 assert(!x.names().includes('fairytale_order_video_intent'));
});
