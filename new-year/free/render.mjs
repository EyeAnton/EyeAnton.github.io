const cap=10; const $=q=>document.querySelector(q);
const status=$('#status'), btn=$('button'), result=$('#result'), download=$('#download'), pic=$('.hero');
const tz=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Yerevan',year:'numeric',month:'2-digit',day:'2-digit'});
const day=()=>tz.format(new Date());
let objURL, enginePromise, dbPromise, shareFile;
function database(){
 if(!dbPromise)dbPromise=new Promise((ok,no)=>{
  const req=indexedDB.open('eyeframe-free-greeting',1);
  req.onupgradeneeded=()=>req.result.createObjectStore('daily');
  req.onsuccess=()=>ok(req.result);req.onerror=()=>no(new Error('Не удалось открыть локальное хранилище лимита.'));
 });
 return dbPromise;
}
async function quota(delta,key){
 const db=await database();
 return new Promise((ok,no)=>{
  const tx=db.transaction('daily','readwrite'), store=tx.objectStore('daily'), req=store.get(key);
  let count;
  tx.onabort=tx.onerror=()=>no(tx.error||new Error('Не удалось сохранить лимит.'));
  tx.oncomplete=()=>ok(count);
  req.onsuccess=()=>{
   const current=req.result??0;
   if(delta>0&&current>=cap){count=null;return}
   count=Math.max(0,current+delta);store.put(count,key);
  };
 });
}
const VENDOR_BASE="https://cdn.jsdelivr.net/gh/steveseguin/espeakng.js@46a04afb1425209f6d6f7e50ac389ae24f41b821/js/";
const ASSETS={
 "espeakng.worker.js":"27dbae622e8dbd2b4f5def07208db1c557554148b83a99bacba37419031e2e2e",
 "espeakng.worker.data":"a1a5de916d3f3d28babe3a0948d6eab84e793ae69e333974a918a69ddec32a67"
};
async function engineAsset(file){
 const checked=async(url)=>{
  const r=await fetch(url,{signal:AbortSignal.timeout(20000),credentials:"omit",referrerPolicy:"no-referrer"});
  if(!r.ok)throw Error("Voice engine not available");
  const raw=await r.arrayBuffer(), digest=await crypto.subtle.digest("SHA-256",raw);
  if(Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,"0")).join("")!==ASSETS[file])
   throw Error("Voice engine integrity mismatch");
  return raw;
 };
 try{return await checked("./vendor/"+file)}catch{return checked(VENDOR_BASE+file)}
}
function espeak(){
 if(!enginePromise)enginePromise=(async()=>{
  const [code,data]=await Promise.all(Object.keys(ASSETS).map(engineAsset));
  const dataURL=URL.createObjectURL(new Blob([data],{type:"application/octet-stream"}));
  const prefix="var Module={locateFile:function(){return "+JSON.stringify(dataURL)+"}};\n";
  const workerURL=URL.createObjectURL(new Blob([prefix,code],{type:"text/javascript"}));
  return new Promise((ok,no)=>{
   const w=new Worker(workerURL);
   const clean=()=>{clearTimeout(timer);URL.revokeObjectURL(workerURL);URL.revokeObjectURL(dataURL)};
   const fail=()=>{clean();w.terminate();no(new Error('Модуль озвучки недоступен.'))};
   const timer=setTimeout(fail,18000);
   w.addEventListener('error',fail,{once:true});
   function ready(e){if(e.data!=='ready')return;w.removeEventListener('message',ready);w.removeEventListener('error',fail);clean();ok(w)}
   w.addEventListener('message',ready);
  });
 })().catch(()=>{enginePromise=null;throw Error('Не удалось загрузить модуль озвучки. Попробуйте снова.')});
 return enginePromise;
}
async function speech(name){
 const w=await espeak();
 return new Promise((ok,no)=>{
  const chunks=[];let n=0;
  const callback="speech-"+crypto.randomUUID();
  const clear=()=>{w.removeEventListener("message",receive);clearTimeout(timer)};
  const timer=setTimeout(()=>{clear();no(new Error('Не удалось озвучить имя.'))},15000);
  function receive(e){
   if(e.data?.callback!==callback)return;
   const samples=e.data?.result?.[0];
   if(samples instanceof ArrayBuffer){const block=new Float32Array(samples);if(block.length){chunks.push(block);n+=block.length/2}return}
   if(!e.data.done)return;
   clear();
   if(!n){no(new Error('Не получена звуковая дорожка.'));return}
   const wav=new Float32Array(n);let pos=0;
   for(const b of chunks)for(let i=0;i<b.length;i+=2)wav[pos++]=Math.max(-1,Math.min(1,b[i]));
   ok(wav);
  }
  w.addEventListener("message",receive);
  for(const [method,args,id] of [["set_voice",["ru"]],["set_rate",[165]],["set_pitch",[43]],
   ["synthesize",["Привет, "+name+"! С наступающим Новым годом! Волшебного праздника!"],callback]])w.postMessage({method,args,callback:id});
 });
}
function record(wav,ac,mime,name){
 return new Promise((ok,no)=>{
  const canvas=document.createElement('canvas');canvas.width=540;canvas.height=960;const ctx=canvas.getContext('2d');
  const dest=ac.createMediaStreamDestination(), audio=ac.createBuffer(1,wav.length,22050);
  audio.copyToChannel(wav,0);
  const source=ac.createBufferSource();source.buffer=audio;source.connect(dest);
  const begin=performance.now();let animationId;
  function draw(){
   const w=canvas.width,h=canvas.height,s=Math.max(w/pic.naturalWidth,h/pic.naturalHeight)*(1+.035*Math.min((performance.now()-begin)/6500,1));
   const iw=pic.naturalWidth*s,ih=pic.naturalHeight*s;
   ctx.drawImage(pic,(w-iw)/2,(h-ih)/2,iw,ih);
   ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 29px system-ui';
   ctx.fillStyle='rgba(13,14,21,.76)';ctx.beginPath();ctx.roundRect(112,33,316,56,18);ctx.fill();
   ctx.fillStyle='#fff2d7';ctx.fillText('@StickyMakerBot',270,62);
   const shade=ctx.createLinearGradient(0,740,0,960);shade.addColorStop(0,'transparent');shade.addColorStop(1,'#100e16e8');
   ctx.fillStyle=shade;ctx.fillRect(0,740,w,220);ctx.fillStyle='#fff2d7';ctx.font='bold 46px Georgia';ctx.fillText('С Новым годом!',270,854,440);ctx.font='bold 34px Georgia';ctx.fillText(name,270,906,430);
   animationId=requestAnimationFrame(draw);
  }
  draw();
  const stream=canvas.captureStream(24);
  stream.addTrack(dest.stream.getAudioTracks()[0]);
  const out=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:1250000,audioBitsPerSecond:80000}), parts=[];
  function tidy(){cancelAnimationFrame(animationId);stream.getTracks().forEach(t=>t.stop())}
  function stop(){if(out.state!=='inactive')out.stop()}
  const timer=setTimeout(stop,audio.duration*1000+1000);
  out.onerror=()=>{clearTimeout(timer);tidy();no(new Error('Браузер не смог записать видео.'))};
  out.ondataavailable=e=>{if(e.data.size)parts.push(e.data)};
  out.onstop=()=>{
   clearTimeout(timer);tidy();const blob=new Blob(parts,{type:out.mimeType});
   if(!blob.size)no(new Error('Браузер вернул пустой файл.'));else ok(blob);
  };
  out.start();source.start(ac.currentTime+.18);
  source.onended=()=>setTimeout(stop,370);
 });
}
$('form').addEventListener('submit',async event=>{
 event.preventDefault();
 const name=$('#free-name').value.normalize('NFC').trim().replace(/ +/g,' ');
 if(!/^[А-Яа-яЁё]+(?:[ -][А-Яа-яЁё]+){0,2}$/u.test(name)||name.length>32){status.textContent='Введите имя кириллицей, без цифр и эмодзи.';return}
 const AC=window.AudioContext||window.webkitAudioContext;
 const mime=window.MediaRecorder&&['video/mp4;codecs=avc1.42001f,mp4a.40.2','video/webm;codecs=vp8,opus','video/webm'].find(m=>MediaRecorder.isTypeSupported(m));
 if(!AC||!mime||!HTMLCanvasElement.prototype.captureStream||!window.indexedDB){status.textContent='Этот браузер не умеет записывать видео. Попробуйте свежий Chrome или Safari.';return}
 const ac=new AC(), key=day(); let reserved=false;
 btn.disabled=true;status.textContent='Готовим голос Деда Мороза…';
 try{
  await ac.resume();const n=await quota(1,key);
  if(n===null){status.textContent='Сегодня уже создано 10 видео в этом браузере. Можно снова после полуночи по Еревану.';return}
  reserved=true;await pic.decode();const pcm=await speech(name);
  status.textContent='Записываем открытку со звуком…';
  const blob=await record(pcm,ac,mime,name);reserved=false;
  if(objURL)URL.revokeObjectURL(objURL);objURL=URL.createObjectURL(blob);
  result.src=objURL;result.hidden=false;download.href=objURL;download.download='ded-moroz.'+(blob.type.startsWith('video/mp4')?'mp4':'webm');download.hidden=false;window.eyeFrameHolidayMetrics?.freeRendered();
  shareFile=new File([blob],download.download,{type:blob.type});
  $('#share').hidden=!navigator.canShare?.({files:[shareFile]});
  status.textContent='Готово. Осталось ' +(cap-n)+' бесплатных видео сегодня в этом браузере.';
 }catch(err){if(reserved)await quota(-1,key).catch(()=>{});status.textContent=err?.message||'Не удалось создать видео. Попробуйте снова.'}
 finally{btn.disabled=false;await ac.close().catch(()=>{})}
});

$('#share').addEventListener('click',async()=>{if(!shareFile)return;try{await navigator.share({files:[shareFile]})}catch(e){if(e.name!=='AbortError')status.textContent='Не удалось поделиться. Скачайте видео.'}});
