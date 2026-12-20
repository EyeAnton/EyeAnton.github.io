'use strict';
const $ = id => document.getElementById(id);
const placements = {
 reels:{short:'Reels',label:'Instagram Reels',px:[1080,1920],ratio:'9:16',shape:'9/16',margin:[14,6,35,6],focal:[50,55],max:196,verified:true,objective:'Paid social / thumb-stop',goal:'Try a sharper opening line. Review early view rate alongside the placement’s conversion goal.'},
 stories:{short:'Stories',label:'Instagram Stories',px:[1080,1920],ratio:'9:16',shape:'9/16',margin:[14,8,22,8],focal:[51,50],max:196,objective:'Paid social / immediate clarity',goal:'Lead with one message; keep the call to action clear of the placement interface.'},
 linkedin:{short:'LinkedIn',label:'LinkedIn Feed',px:[1080,1080],ratio:'1:1',shape:'1/1',margin:[7,8,10,8],focal:[50,39],objective:'Social feed / story-led messaging',goal:'Square sponsored-content demo. Check the final aspect ratio and interface in Campaign Manager.'},
 feed:{short:'Feed',label:'Facebook Feed',px:[1080,1350],ratio:'4:5',shape:'4/5',margin:[7,8,10,8],focal:[50,43],max:260,objective:'Social feed / readable without sound',goal:'Use the headline to land the idea even without the voice track. This is a portrait demo preset.'},
 youtube:{short:'YouTube',label:'YouTube in-stream',px:[1920,1080],ratio:'16:9',shape:'16/9',margin:[8,8,18,8],focal:[53,54],max:580,objective:'Digital video / clear message early',goal:'Test whether a quick opening explains the offer before viewers can skip. Verify the exact overlay for the buy.'},
 tv:{short:'TV',label:'TV / 16:9',px:[1920,1080],ratio:'16:9',shape:'16/9',margin:[5,5,5,5],focal:[53,49],max:580,verified:true,objective:'Broadcast / legible supers',goal:'Keep critical text in the graphics-safe area. Confirm individual broadcaster delivery and audio specifications.'}
};
const markets = {
 en:{name:'English',locale:'en-GB',brand:'THE ANTI-CAFÉ',cta:'Book a table',copy:{curiosity:'What if we put our phones away?',benefit:'More time together.',direct:'Make it a game night.'},lines:{curiosity:'What if we put our phones away? Come play at the anti-café.',benefit:'More time together. Find your table at the anti-café.',direct:'Make it a game night. Book a table at the anti-café.'}},
 de:{name:'Deutsch',locale:'de-DE',brand:'DAS ANTI-CAFÉ',cta:'Tisch reservieren',copy:{curiosity:'Was, wenn wir die Handys weglegen?',benefit:'Mehr Zeit füreinander.',direct:'Heute ist Spieleabend.'},lines:{curiosity:'Was, wenn wir die Handys weglegen? Komm zum Spielen ins Anti-Café.',benefit:'Mehr Zeit füreinander. Finde deinen Tisch im Anti-Café.',direct:'Heute ist Spieleabend. Reserviere einen Tisch im Anti-Café.'}}
};
const hooks={curiosity:'A · Curiosity',benefit:'B · Benefit',direct:'C · Direct invitation'};
const voices={warm:'Warm',energetic:'Energetic'};
const grades={warm:{name:'Amber',filter:'sepia(.21) saturate(1.14) contrast(1.07)'},neutral:{name:'Clean',filter:'saturate(.97) contrast(1.06)'},cool:{name:'Cool',filter:'saturate(.69) contrast(1.14) hue-rotate(13deg)'}};
const state={placement:'reels',market:'en',hook:'curiosity',voice:'warm',grade:'warm',safe:true};
const seekStart=8.6, seekEnd=16.1, clipDuration=7.5;

const clip='media/master-crop.mp4';
const mainKeys=['reels','linkedin','feed'];
const allFrames=new Map();
const motion={playing:false,muted:false,t:0,anchor:0,tick:0};
const audio=$('voice-track');
const iconPaths={
 reels:'<rect width="17" height="17" x="3.5" y="3.5" rx="4" fill="none" stroke="currentColor" stroke-width="1.75"/><circle cx="12" cy="12" r="3.6" fill="none" stroke="currentColor" stroke-width="1.65"/><circle cx="17.6" cy="6.7" r="1.1" fill="currentColor"/>',
 linkedin:'<path fill="currentColor" d="M5.1 7.8h3.3v11H5.1zM6.8 3a1.9 1.9 0 1 0 0 3.8 1.9 1.9 0 0 0 0-3.8m3.7 4.8h3.2v1.5c.7-1.1 1.7-1.8 3.2-1.8 2.7 0 3.8 1.6 3.8 4.6v6.7h-3.3v-6c0-1.5-.5-2.3-1.6-2.3-1.4 0-2 1-2 2.4v5.9h-3.3z"/>',
 feed:'<path fill="currentColor" d="M14 21v-8h2.8l.4-3.1H14v-2c0-.9.3-1.5 1.6-1.5h1.7V3.6c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.1H8v3.1h2.6v8z"/>'
};
function el(tag,cls,value){const e=document.createElement(tag);if(cls)e.className=cls;if(value!==undefined)e.textContent=value;return e;}
function options(id,obj,label,key){Object.entries(obj).forEach(([k,v])=>$(id).add(new Option(label(v),k)));$(id).addEventListener('change',e=>change(key,e.target.value));}
function tabs(id,obj,label,key){Object.entries(obj).forEach(([k,v])=>{const b=el('button','',label(v));b.type='button';b.dataset.key=k;b.addEventListener('click',()=>change(key,k));$(id).append(b);});}
function voiceFile(){return 'audio/'+[state.market,state.hook,state.voice].join('-')+'.mp3';}
function currentTime(){return motion.playing?motion.t+(performance.now()-motion.anchor)/1000:motion.t;}
function change(key,val){if(state[key]===val)return;state[key]=val;if(['market','hook','voice'].includes(key)&&motion.playing)startAudio(currentTime());render();}
function styleFrame(frame,p){frame.style.setProperty('--ratio',p.shape);frame.style.setProperty('--focal',p.focal.map(n=>n+'%').join(' '));frame.style.setProperty('--grade',grades[state.grade].filter);['top','right','bottom','left'].forEach((name,i)=>frame.style.setProperty('--safe-'+name,p.margin[i]+'%'));frame.classList.toggle('wide',p.ratio==='16:9');frame.classList.toggle('tall',p.ratio==='9:16');}
function getNote(p){if(state.placement==='reels')return 'Meta Reels: 14% top, 35% bottom, 6% sides.';if(state.placement==='tv')return 'EBU R95 graphics safe: 5% on each edge.';return 'Demo guide: '+p.margin[0]+'% top, '+p.margin[2]+'% bottom, '+p.margin[3]+'% sides. Verify on platform.';}
function createFrame(key){
 const frame=el('div','frame');const img=el('img');img.src='media/hero.jpg';img.alt='A visitor in the anti-café sits in front of shelves of board games';img.decoding='async';
 const video=el('video');video.preload='none';video.muted=true;video.playsInline=true;video.hidden=true;video.setAttribute('aria-hidden','true');
 const shade=el('div','shade'),layout=el('div','layout'),brand=el('small'),text=el('div'),headline=el('strong'),cta=el('span'),guide=el('div','chrome');guide.setAttribute('aria-hidden','true');guide.append(el('b','','SAFE ZONE'));text.append(headline,cta);layout.append(brand,text);frame.append(img,video,shade,layout,guide);
 if(key==='reels'){const ui=el('div','reel-furniture');ui.setAttribute('aria-hidden','true');['♡','◌','➤'].forEach(x=>ui.append(el('span','',x)));frame.append(ui);}
 const data={key,frame,img,video,brand,headline,cta,guide};allFrames.set(key,data);return data;
}
function createCard(key){
 const p=placements[key],card=el('article','feed-card '+key);card.dataset.key=key;
 const platform=el('button','feed-platform');platform.type='button';platform.setAttribute('aria-label','Inspect '+p.label);const label=el('span'),icon=el('span','platform-icon '+key);icon.setAttribute('aria-hidden','true');icon.innerHTML='<svg viewBox="0 0 24 24">'+iconPaths[key]+'</svg>';label.append(icon,el('span','',p.label));platform.append(label,el('span','ratio',p.ratio));platform.addEventListener('click',()=>change('placement',key));
 const post=el('div','post'),header=el('div','post-head'),account=el('span'),name=el('strong'),sub=el('small','','Sponsored'),more=el('span','','•••');more.setAttribute('aria-hidden','true');account.append(name,sub);header.append(el('span','profile','A'),account,more);
 const caption=el('p','post-intro'),{frame}=createFrame(key),container=el('div','post-cta'),desc=el('span'),descBrand=el('b'),descSmall=el('small','','Anti-café'),cta=el('span');cta.setAttribute('data-caption-cta','');desc.append(descSmall,descBrand);container.append(desc,cta);
 const actions=el('div','post-actions');actions.setAttribute('aria-hidden','true'); const actionLabels=(key==='linkedin'?[['Like','Comment','Repost','Send'],['Gefällt mir','Kommentieren','Teilen','Senden']]:key==='feed'?[['Like','Comment','Share'],['Gefällt mir','Kommentieren','Teilen']]:[['Reel','Preview only'],['Reel','Vorschau']]);actions.replaceChildren(...actionLabels[0].map(x=>el('span','',x)));
 post.append(header,caption,frame,container,actions);card.append(platform,post);$('feeds').append(card);
 Object.assign(allFrames.get(key),{card,platform,name,sub,caption,descBrand,descSmall,postCta:cta,actions,actionLabels});
}
function render(){
 const p=placements[state.placement],m=markets[state.market];
 $('placement').value=state.placement;$('hook').value=state.hook;
 [['locales','market'],['voices','voice'],['grades','grade']].forEach(([id,key])=>[...$(id).children].forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.key===state[key]))));
 const extra=$('extra-preview');extra.hidden=mainKeys.includes(state.placement);if(extra.firstElementChild&&(extra.hidden||extra.firstElementChild!==allFrames.get(state.placement)?.frame))extra.firstElementChild.querySelector('video').pause();
 if(!extra.hidden){if(!allFrames.has(state.placement))createFrame(state.placement);const frame=allFrames.get(state.placement).frame;if(extra.firstElementChild!==frame){extra.replaceChildren(frame);if(motion.playing||motion.t>0)enableVisual(allFrames.get(state.placement));}}
 for(const data of allFrames.values()){
  styleFrame(data.frame,placements[data.key]);data.headline.textContent=m.copy[state.hook];data.cta.textContent=m.cta;data.brand.textContent=m.brand;data.headline.lang=state.market;data.cta.lang=state.market;data.guide.hidden=!state.safe;
  if(data.card){const active=data.key===state.placement;data.card.classList.toggle('active',active);data.platform.setAttribute('aria-pressed',String(active));data.name.textContent=state.market==='de'?'Das Anti-Café':'The Anti-Café';data.sub.textContent=state.market==='de'?'Gesponsert':'Sponsored';data.caption.textContent=m.copy[state.hook];data.descBrand.textContent=m.cta;data.postCta.textContent=state.market==='de'?'Mehr dazu':'Learn more';data.actions.replaceChildren(...data.actionLabels[state.market==='de'?1:0].map(x=>el('span','',x)));}
 }
 $('safe-note').textContent=state.safe?getNote(p):'Viewer overlays hidden; the placement layout is unchanged.';
 $('version').textContent=[state.placement,state.market,state.hook].join(' / ').toUpperCase();
 const facts=[['Output',p.px.join(' × ')],['Market',m.locale],['Hook',hooks[state.hook].split(' · ')[1]],['Voice',voices[state.voice]],['Look',grades[state.grade].name]];
 $('facts').replaceChildren(...facts.map(([k,v])=>{const row=el('div');row.append(el('dt','',k),el('dd','',v));return row;}));
 $('objective').textContent=p.objective;$('goal').textContent=p.goal;$('voice-script').textContent=m.lines[state.hook];$('voice-script').lang=state.market;
}
function syncVideo(data,time){
 const v=data.video;if(v.readyState<1)return;
 const target=Math.min(time,Math.max(0,v.duration-.035));
 if(Math.abs(v.currentTime-target)>.24||(!motion.playing&&Math.abs(v.currentTime-target)>.025))v.currentTime=target;
 if(!motion.playing||time>=v.duration-.035){v.pause();return;}
 if(v.paused)v.play().catch(()=>{});
}
function enableVisual(data){const v=data.video;if(!v.src){v.preload='auto';v.addEventListener('loadedmetadata',()=>{if(data.frame.isConnected&&!data.frame.closest('[hidden]'))syncVideo(data,currentTime());});v.addEventListener('loadeddata',()=>{v.hidden=false;data.img.hidden=true;});v.src=clip;v.load();}syncVideo(data,currentTime());}
function updateTransport(message){
 $('play').textContent=motion.playing?'Pause preview':motion.t>0?'Resume preview':'Play with sound';
 $('sound').textContent=motion.muted?'Unmute sound':'Mute sound';
 $('sound').setAttribute('aria-pressed',String(motion.muted));
 if(message!==undefined)$('play-status').textContent=message;
}
let audioAttempt=0;
function startAudio(time){
 const attempt=++audioAttempt,path=voiceFile();
 if(audio.getAttribute('src')!==path){audio.src=path;}
 audio.muted=motion.muted;
 function align(){if(attempt!==audioAttempt||!motion.playing)return;let t=currentTime();if(Number.isFinite(audio.duration)&&t>=audio.duration){audio.pause();return;}audio.currentTime=Math.min(t,Number.isFinite(audio.duration)?Math.max(0,audio.duration-.03):t);}
 if(audio.readyState>0){audio.currentTime=Math.min(time,Number.isFinite(audio.duration)?Math.max(0,audio.duration-.03):time);if(Number.isFinite(audio.duration)&&time>=audio.duration){audio.pause();return;}}
 else audio.addEventListener('loadedmetadata',align,{once:true});
 audio.play().then(()=>{if(attempt===audioAttempt&&motion.playing)updateTransport(motion.muted?'Preview playing muted':'Synchronized preview');}).catch(()=>{if(attempt===audioAttempt&&motion.playing)updateTransport('Audio unavailable; silent preview');});
}
function pauseTransport(){motion.t=currentTime();motion.playing=false;++audioAttempt;audio.pause();for(const p of allFrames.values())p.video.pause();cancelAnimationFrame(motion.tick);updateTransport('Preview paused');}
function endTransport(){motion.playing=false;motion.t=0;++audioAttempt;audio.pause();for(const p of allFrames.values()){p.video.pause();p.video.hidden=true;p.img.hidden=false;}cancelAnimationFrame(motion.tick);updateTransport('Preview finished');}
function tick(){if(!motion.playing)return;const t=currentTime(),duration=audio.readyState>0?Math.max(clipDuration,audio.duration):clipDuration;for(const data of allFrames.values())if(data.frame.isConnected&&!data.frame.closest('[hidden]'))syncVideo(data,t);if(t>=duration+.04){endTransport();return;}motion.tick=requestAnimationFrame(tick);}
$('play').addEventListener('click',()=>{if(motion.playing){pauseTransport();return;}motion.playing=true;motion.anchor=performance.now();updateTransport('Loading preview');startAudio(motion.t);for(const data of allFrames.values()){if(!data.frame.isConnected||data.frame.closest('[hidden]'))continue;enableVisual(data);if(data.video.readyState>=2){data.video.hidden=false;data.img.hidden=true;}}tick();});
$('sound').addEventListener('click',()=>{motion.muted=!motion.muted;audio.muted=motion.muted;updateTransport(motion.playing?(motion.muted?'Preview playing muted':'Synchronized preview'):'Ready to preview');});
audio.addEventListener('error',()=>{if(motion.playing)updateTransport('Audio unavailable; silent preview');});
function safeCount(id){const input=$(id),val=Number(input.value);return Math.max(Number(input.min),Math.min(Number(input.max),Math.round(val)||1));}
function calculate(){
 const h=safeCount('hypotheses'),f=safeCount('formats'),l=safeCount('languages'),n=h*f*l;
 const manual=n*16,templated=45+n*6,delta=manual-templated,display=n=>(n/60).toLocaleString('en-US',{maximumFractionDigits:2})+' h';
 $('output-total').textContent=n.toLocaleString('en-US');$('output-math').textContent=h+' hypotheses × '+f+' formats × '+l+' languages';
 $('validation-time').textContent=(16*f)+' → '+(6*f)+' min';
 $('rollout-time').textContent=display(manual)+' → '+display(templated);
 $('rollout-delta').textContent=delta>0?display(delta)+' projected time saved, including setup.':delta<0?display(-delta)+' additional setup time at this scale.':'Same time under these assumptions.';
}
function download(blob,name){const a=el('a');const url=URL.createObjectURL(blob);a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),4000);}
function filename(p){return ['anticafe',p,state.market,state.hook,state.voice,state.grade].join('-');}
$('recipe').addEventListener('click',()=>{const m=markets[state.market];const info={schema:'ad-adaptation-lab/v1',demo:true,master:{file:'https://eyeanton.github.io/assets/video/anticafe.mp4',startSec:seekStart,endSec:seekEnd},localization:{locale:m.locale,headline:m.copy[state.hook],cta:m.cta,voiceStyle:state.voice,voiceScript:m.lines[state.hook],voiceAsset:voiceFile()},test:{hook:state.hook,grade:state.grade,note:'Change one variable at a time. No performance results measured.'},activePlacement:state.placement,outputs:Object.entries(placements).map(([id,p])=>({id,label:p.label,width:p.px[0],height:p.px[1],ratio:p.ratio,focalPercent:p.focal,guideMarginsPercent:{top:p.margin[0],right:p.margin[1],bottom:p.margin[2],left:p.margin[3]},guide:p.verified?'published reference':'illustrative',render:'preview only'}))};download(new Blob([JSON.stringify(info,null,2)],{type:'application/json'}),filename('rollout')+'.json');$('download-status').textContent='Recipe includes all six placements.';});
$('export').addEventListener('click',async()=>{
 const p=placements[state.placement],m=markets[state.market],name=filename(state.placement);const img=allFrames.get('reels').img; const status=$('download-status');status.textContent='';
 try{await Promise.all([img.decode(),document.fonts.ready]);const c=el('canvas');[c.width,c.height]=p.px;const d=c.getContext('2d'),w=c.width,h=c.height;const scale=Math.max(w/img.naturalWidth,h/img.naturalHeight),iw=img.naturalWidth*scale,ih=img.naturalHeight*scale;d.filter=grades[state.grade].filter;d.drawImage(img,(w-iw)*p.focal[0]/100,(h-ih)*p.focal[1]/100,iw,ih);d.filter='none';
 const wide=p.ratio==='16:9';const g=wide?d.createLinearGradient(0,0,w,0):d.createLinearGradient(0,0,0,h);g.addColorStop(0,wide?'#170d14d1':'#170d1400');g.addColorStop(.55,'#170d1460');g.addColorStop(1,wide?'#170d1400':'#110b16db');d.fillStyle=g;d.fillRect(0,0,w,h);
 const inset=(wide?.013:.04)*w,x=w*p.margin[3]/100+inset,y=h*p.margin[0]/100+inset,bottom=h*(1-p.margin[2]/100)-inset;
 const size=(wide?.06:.088)*w,sm=(wide?.026:.039)*w,space=w*(1-(p.margin[1]+p.margin[3])/100)-inset*2,maxWidth=wide?Math.min(space,w*.69):space;
 d.textBaseline='top';d.fillStyle='#fff';d.font='600 '+sm+'px Montserrat, sans-serif';d.fillText(m.brand,x,y,maxWidth);
 const btnH=sm*1.55,btnY=bottom-btnH;d.fillStyle='#fff';const textWidth=d.measureText(m.cta).width;d.fillRect(x,btnY,textWidth+sm*.9,btnH);d.fillStyle='#261a1a';d.fillText(m.cta,x+sm*.45,btnY+sm*.29,maxWidth);
 d.font='600 '+size+'px Montserrat, sans-serif';d.fillStyle='#fff';const lines=[];let line='';m.copy[state.hook].split(' ').forEach(word=>{const s=line?line+' '+word:word;if(line&&d.measureText(s).width>maxWidth){lines.push(line);line=word;}else{line=s;}});if(line)lines.push(line);let headlineY=btnY-lines.length*size*.96-sm*.37;for(const s of lines){d.fillText(s,x,headlineY,maxWidth);headlineY+=size*.96;} c.toBlob(b=>{if(!b){status.textContent='PNG export did not finish.';return;}download(b,name+'.png');status.textContent='Clean frame exported without guides.';},'image/png');
 }catch{status.textContent='Could not export a frame.';}
});
options('placement',placements,v=>v.label,'placement');options('hook',hooks,v=>v,'hook');
tabs('locales',markets,v=>v.name,'market');tabs('voices',voices,v=>v,'voice');tabs('grades',grades,v=>v.name,'grade');
$('safe').addEventListener('change',e=>change('safe',e.target.checked));

mainKeys.forEach(createCard);render();
['hypotheses','formats','languages'].forEach(id=>{$(id).addEventListener('input',calculate);$(id).addEventListener('change',()=>{$(id).value=safeCount(id);calculate();});});calculate();
