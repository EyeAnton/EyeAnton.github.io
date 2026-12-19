'use strict';
const $ = id => document.getElementById(id);
const placements = {
 reels:{short:'Reels',label:'Instagram Reels',px:[1080,1920],ratio:'9:16',shape:'9/16',margin:[14,6,35,6],focal:[50,55],max:196,verified:true,objective:'Paid social / thumb-stop',goal:'Try a sharper opening line. Review early view rate alongside the placement’s conversion goal.'},
 stories:{short:'Stories',label:'Instagram Stories',px:[1080,1920],ratio:'9:16',shape:'9/16',margin:[14,8,22,8],focal:[51,50],max:196,objective:'Paid social / immediate clarity',goal:'Lead with one message; keep the call to action clear of the placement interface.'},
 feed:{short:'Feed',label:'Facebook Feed',px:[1080,1350],ratio:'4:5',shape:'4/5',margin:[7,8,10,8],focal:[46,53],max:260,objective:'Social feed / readable without sound',goal:'Use the headline to land the idea even without the voice track. This is a portrait demo preset.'},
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
const seekStart=8.6, seekEnd=13.9;
let audio;
function el(tag, cls, value) { const e=document.createElement(tag); if(cls)e.className=cls;if(value)e.textContent=value;return e; }
function options(id, obj, label, key) { Object.entries(obj).forEach(([k,v])=>$(id).add(new Option(label(v),k))); $(id).value=state[key];$(id).addEventListener('change',e=>change(key,e.target.value)); }
function tabs(id,obj,label,key) { Object.entries(obj).forEach(([k,v])=>{const b=el('button','',label(v));b.type='button';b.dataset.key=k;b.addEventListener('click',()=>change(key,k));$(id).append(b);}); }
function change(key,val){if(state[key]===val)return;state[key]=val;if(key==='hook'||key==='market'||key==='voice')stopVoice();render();}
function styleFrame(frame,p){frame.style.setProperty('--ratio',p.shape);frame.style.setProperty('--ar',p.px[0]/p.px[1]);frame.style.setProperty('--max',p.max+'px');frame.style.setProperty('--focal',p.focal.map(n=>n+'%').join(' '));frame.style.setProperty('--grade',grades[state.grade].filter);['top','right','bottom','left'].forEach((name,i)=>frame.style.setProperty('--'+name,p.margin[i]+'%'));frame.classList.toggle('wide',p.ratio==='16:9');}
function getNote(p){if(state.placement==='reels')return 'Meta Reels guide: 14% top, 35% bottom, 6% sides.';if(state.placement==='tv')return 'EBU R95 graphics-safe guide: 5% on each edge.';return 'Demo guide: '+p.margin[0]+'% top, '+p.margin[2]+'% bottom, '+p.margin[3]+'% sides. Verify on platform.';}
function render(){
 const p=placements[state.placement],m=markets[state.market],dimensions=p.px.join(' × ');
 document.documentElement.dataset.placement=state.placement;
 $('placement').value=state.placement;$('hook').value=state.hook;
 [['locales','market'],['voices','voice'],['grades','grade']].forEach(([id,key])=>[...$(id).children].forEach(b=>b.setAttribute('aria-pressed',b.dataset.key===state[key])));
 styleFrame($('frame'),p);
 $('view-title').textContent=p.label;$('ratio').textContent=p.ratio;$('ad-brand').textContent=m.brand;$('ad-head').textContent=m.copy[state.hook];$('ad-head').lang=state.market;$('ad-cta').textContent=m.cta;$('ad-cta').lang=state.market;
 $('safe-note').textContent=state.safe?getNote(p):'Viewer overlays hidden. The layout stays inside its guide.';
 $('frame').querySelector('.chrome').hidden=!state.safe;$('chrome-top').textContent='GRAPHICS SAFE';$('chrome-bottom').textContent=p.verified?'REFERENCE':'DEMO GUIDE';
 $('version').textContent=[state.placement,state.market,state.hook].join(' / ').toUpperCase();
 const facts=[['Output',dimensions],['Market',m.locale],['Hook',hooks[state.hook].split(' · ')[1]],['Voice',voices[state.voice]],['Look',grades[state.grade].name]];
 $('facts').replaceChildren(...facts.map(([k,v])=>{const row=el('div');row.append(el('dt','',k),el('dd','',v));return row;}));
 $('objective').textContent=p.objective;$('goal').textContent=p.goal;
 if(!$('strip').children.length){
 Object.entries(placements).forEach(([key,data])=>{const t=el('button','mini');t.type='button';t.dataset.key=key;t.setAttribute('aria-label','Inspect '+data.label);t.addEventListener('click',()=>{change('placement',key);$('lab').scrollIntoView({block:'start'});});const f=el('div','frame');const img=el('img');img.src='media/hero.jpg';img.loading='lazy';img.alt='';const layout=el('div','layout');layout.append(el('span'),el('strong'));f.append(img,el('div','shade'),layout);t.append(f,el('strong','',data.short),el('span','',data.ratio));$('strip').append(t);});}
 [...$('strip').children].forEach(t=>{const k=t.dataset.key;t.setAttribute('aria-pressed',k===state.placement);styleFrame(t.querySelector('.frame'),placements[k]);const h=t.querySelector('.layout strong');h.textContent=m.copy[state.hook];h.lang=state.market;});
}
function stopVoice(){if(audio&&'speechSynthesis' in window)window.speechSynthesis.cancel();audio=null;$('voice-state').textContent='';$('speak').textContent='▶ Preview voice';}
$('speak').addEventListener('click',()=>{if(audio){stopVoice();return;}if(!('speechSynthesis' in window)){$('voice-state').textContent='Speech preview is not supported in this browser.';return;}const m=markets[state.market];const item=new SpeechSynthesisUtterance(m.lines[state.hook]);const available=window.speechSynthesis.getVoices().filter(v=>v.lang.slice(0,2)===state.market);const preferred=available.filter(v=>v.lang===m.locale);const picks=preferred.length>1?preferred:available;item.lang=m.locale;if(picks.length)item.voice=picks[state.voice==='energetic'?Math.min(1,picks.length-1):0];item.rate=state.voice==='energetic'?1.15:.93;item.pitch=state.voice==='energetic'?1.12:.95;audio=item;item.onend=()=>{if(audio===item)stopVoice();};item.onerror=()=>{if(audio!==item)return;stopVoice();$('voice-state').textContent='This browser has no available voice for the selected language.';};window.speechSynthesis.speak(item);$('speak').textContent='■ Stop voice';$('voice-state').textContent='Synthetic preview from your browser';});
const video=$('master');
function stopVideo(){video.pause();video.hidden=true;$('poster').hidden=false;$('play').textContent='▶ Play master shot';}
video.addEventListener('timeupdate',()=>{if(video.currentTime>=seekEnd)stopVideo();});video.addEventListener('ended',stopVideo);
$('play').addEventListener('click',async()=>{if(!video.hidden){stopVideo();return;} video.hidden=false;$('poster').hidden=true;try{if(video.readyState<1)await new Promise((resolve,reject)=>{video.addEventListener('loadedmetadata',resolve,{once:true});video.addEventListener('error',reject,{once:true});video.load();});if(video.hidden)return;video.currentTime=seekStart;await video.play();if(!video.hidden)$('play').textContent='■ Stop footage';}catch{stopVideo();$('safe-note').textContent='Footage could not load. The still preview remains available.';}});
function download(blob,name){const a=el('a');const url=URL.createObjectURL(blob);a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),4000);}
function filename(p){return ['anticafe',p,state.market,state.hook,state.voice,state.grade].join('-');}
$('recipe').addEventListener('click',()=>{const m=markets[state.market];const info={schema:'ad-adaptation-lab/v1',demo:true,master:{file:'https://eyeanton.github.io/assets/video/anticafe.mp4',startSec:seekStart,endSec:seekEnd},localization:{locale:m.locale,headline:m.copy[state.hook],cta:m.cta,voiceStyle:state.voice,voiceScript:m.lines[state.hook]},test:{hook:state.hook,grade:state.grade,note:'Change one variable at a time. No performance results measured.'},activePlacement:state.placement,outputs:Object.entries(placements).map(([id,p])=>({id,label:p.label,width:p.px[0],height:p.px[1],ratio:p.ratio,focalPercent:p.focal,guideMarginsPercent:{top:p.margin[0],right:p.margin[1],bottom:p.margin[2],left:p.margin[3]},guide:p.verified?'published reference':'illustrative',render:'preview only'}))};download(new Blob([JSON.stringify(info,null,2)],{type:'application/json'}),filename('rollout')+'.json');$('download-status').textContent='Recipe includes all five placements.';});
$('export').addEventListener('click',async()=>{
 const p=placements[state.placement],m=markets[state.market],name=filename(state.placement);const img=$('poster'); const status=$('download-status');status.textContent='';
 try{await img.decode();const c=el('canvas');[c.width,c.height]=p.px;const d=c.getContext('2d'),w=c.width,h=c.height;const scale=Math.max(w/img.naturalWidth,h/img.naturalHeight),iw=img.naturalWidth*scale,ih=img.naturalHeight*scale;d.filter=grades[state.grade].filter;d.drawImage(img,(w-iw)*p.focal[0]/100,(h-ih)*p.focal[1]/100,iw,ih);d.filter='none';
 const wide=p.ratio==='16:9';const g=wide?d.createLinearGradient(0,0,w,0):d.createLinearGradient(0,0,0,h);g.addColorStop(0,wide?'#170d14d1':'#170d1400');g.addColorStop(.55,'#170d1460');g.addColorStop(1,wide?'#170d1400':'#110b16db');d.fillStyle=g;d.fillRect(0,0,w,h);
 const inset=(wide?.013:.04)*w,x=w*p.margin[3]/100+inset,y=h*p.margin[0]/100+inset,bottom=h*(1-p.margin[2]/100)-inset;
 const size=(wide?.07:.11)*w,sm=(wide?.027:.043)*w,space=w*(1-(p.margin[1]+p.margin[3])/100)-inset*2,maxWidth=wide?Math.min(space,w*.69):space;
 d.textBaseline='top';d.fillStyle='#fff';d.font='700 '+sm+'px sans-serif';d.fillText(m.brand,x,y,maxWidth);
 const btnH=sm*1.55,btnY=bottom-btnH;d.fillStyle='#fff3e8';const textWidth=d.measureText(m.cta).width;d.fillRect(x,btnY,textWidth+sm*.9,btnH);d.fillStyle='#261a1a';d.fillText(m.cta,x+sm*.45,btnY+sm*.29,maxWidth);
 d.font='750 '+size+'px sans-serif';d.fillStyle='#fff';const lines=[];let line='';m.copy[state.hook].split(' ').forEach(word=>{const s=line?line+' '+word:word;if(line&&d.measureText(s).width>maxWidth){lines.push(line);line=word;}else{line=s;}});if(line)lines.push(line);let headlineY=btnY-lines.length*size*.96-sm*.37;for(const s of lines){d.fillText(s,x,headlineY,maxWidth);headlineY+=size*.96;} c.toBlob(b=>{if(!b){status.textContent='PNG export did not finish.';return;}download(b,name+'.png');status.textContent='Clean frame exported without guides.';},'image/png');
 }catch{status.textContent='Could not export a frame.';}
});
options('placement',placements,v=>v.label,'placement');options('hook',hooks,v=>v,'hook');
tabs('locales',markets,v=>v.name,'market');tabs('voices',voices,v=>v,'voice');tabs('grades',grades,v=>v.name,'grade');
$('safe').addEventListener('change',e=>change('safe',e.target.checked));
render();
