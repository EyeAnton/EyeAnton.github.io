'use strict';
const $=id=>document.getElementById(id);
const branches={
 a:{id:'a',name:'Distraction first',url:'media/branch-a.mp4',openingSeconds:[3.15,5.15],sharedTailSeconds:[.25,3.25]},
 b:{id:'b',name:'Rule first',url:'media/branch-b.mp4',openingSeconds:[14.65,16.65],sharedTailSeconds:[.25,3.25]}
};
const briefs={
 'social-hook':'Review for immediate curiosity: does the first beat earn the next three seconds?',
 'brand-story':'Review for tone and legibility: does the first beat make the place and its story inviting?'
};
const cards=Object.fromEntries([...document.querySelectorAll('.branch')].map(x=>[x.dataset.branch,x]));
const controls=[...document.querySelectorAll('input[name=winner]')];
const videos=Object.fromEntries(Object.entries(cards).map(([k,v])=>[k,v.querySelector('video')]));
const state={brief:'social-hook',revision:1,serial:0,runs:{a:null,b:null},chosen:null,approval:null,playing:false,position:0};
let syncTimer=0;
const current=k=>state.runs[k]?.revision===state.revision&&state.runs[k]?.status==='ready';
const stale=k=>state.runs[k]&&state.runs[k].revision!==state.revision;
const compareReady=()=>current('a')&&current('b');
const valid=()=>state.approval&&state.approval.revision===state.revision&&current(state.approval.branch)&&state.runs[state.approval.branch].id===state.approval.run;
function badge(id,content,status=''){const e=$(id);e.textContent=content;e.dataset.state=status;}
function stop(reset=false){state.playing=false;clearInterval(syncTimer);for(const v of Object.values(videos)){v.pause();if(reset&&v.readyState>0)v.currentTime=0;}if(reset)state.position=0;else state.position=videos.a.currentTime||0;}
function render(message){
 badge('node-prepare','REV '+state.revision);
 for(const k of Object.keys(branches)){
  const r=state.runs[k],c=cards[k],v=videos[k],note=c.querySelector('.frame-note');
  let t='NOT RUN',desc='Not run',kind='locked';
  if(stale(k)){t='STALE';desc='Stale · rerun against brief revision '+state.revision;kind='stale';}
  else if(r?.status==='loading'){t='LOADING';desc='Loading the pre-rendered cut…';}
  else if(r?.status==='failed'){t='RETRY';desc='Preview unavailable · retry branch';}
  else if(current(k)){t='READY';desc='Ready · run '+r.id+' · brief rev '+r.revision;kind='approved';}
  badge('node-'+k,t,kind);c.querySelector('.branch-result').textContent=desc;c.dataset.state=kind;
  c.querySelector('.run').textContent=(r?'Rerun ':'Run ')+k.toUpperCase();c.querySelector('.run').disabled=r?.status==='loading'&&!stale(k);
  v.hidden=!(current(k)||(stale(k)&&v.readyState>=2));
  c.querySelector('.frame img').hidden=!v.hidden;
  note.hidden=!v.hidden&&!stale(k);note.textContent=stale(k)?'Stale preview · rerun required':r?.status==='loading'?'Loading preview…':'Run '+k.toUpperCase()+' to load the pre-rendered cut';
 }
 const ready=compareReady(),unlocked=valid();
 $('intent').textContent=briefs[state.brief];
 $('compare').disabled=!ready;$('restart').disabled=!ready;
 $('compare').textContent=state.playing?'Pause comparison':'Play comparison';
 badge('node-compare',ready?'READY':'WAITING',ready?'approved':'locked');
 controls.forEach(c=>{c.disabled=!ready;c.checked=c.value===state.chosen;});
 const canApprove=ready&&!!state.chosen&&!unlocked;
 $('approve').disabled=!canApprove;
 badge('node-approve',unlocked?'APPROVED':ready?'REVIEW':'LOCKED',unlocked?'approved':'locked');
 badge('node-handoff',unlocked?'UNLOCKED':'LOCKED',unlocked?'approved':'locked');
 $('approval-status').textContent=unlocked?'Approved · '+branches[state.approval.branch].name:ready?'Choose the stronger opening for this brief.':'Both current routes are required.';
 $('recipe').disabled=!unlocked;$('rollout').disabled=!unlocked;
 $('delivery-status').textContent=unlocked?'Ready · run '+state.approval.run+' · brief rev '+state.revision+'.':'Locked until a current cut is approved.';
 if(message!==undefined)$('review-status').textContent=message;
 else if(!ready)$('review-status').textContent='Run both branches to compare.';
 else if(!state.playing)$('review-status').textContent='Ready to compare the two openings.';
}
function loadBranch(k){
 const id=++state.serial;stop(true);
 if(state.approval?.branch===k)state.approval=null;
 if(state.chosen===k)state.chosen=null;
 const pending=state.runs[k]={id,revision:state.revision,status:'loading'};
 const v=videos[k];render();
 function finish(status){if(state.runs[k]!==pending||pending.revision!==state.revision)return;pending.status=status;render();}
 if(v.readyState>=2){v.currentTime=0;finish('ready');return;}
 const complete=()=>{v.removeEventListener('error',failed);finish('ready');};
 const failed=()=>{v.removeEventListener('loadeddata',complete);finish('failed');};
 v.addEventListener('loadeddata',complete,{once:true});v.addEventListener('error',failed,{once:true});v.preload='auto';v.src=branches[k].url;v.load();
}
async function play(){
 if(!compareReady())return;
 if(state.playing){stop();render('Comparison paused.');return;}
 if(state.position>=4.92||Object.values(videos).some(v=>v.ended))stop(true);
 state.playing=true;render('Comparing both cuts on a shared clock.');
 videos.a.currentTime=state.position;videos.b.currentTime=state.position;
 try{await Promise.all([videos.a.play(),videos.b.play()]);if(!state.playing)return;
 syncTimer=setInterval(()=>{if(!state.playing)return;if(videos.a.ended||videos.b.ended){stop();render('Comparison finished. Choose the stronger opening.');return;}if(Math.abs(videos.a.currentTime-videos.b.currentTime)>.16)videos.b.currentTime=videos.a.currentTime;},90);
 }catch{if(state.playing){stop();render('Playback could not start. Press Play comparison again.');}}
}
$('brief').addEventListener('change',e=>{if(state.brief===e.target.value)return;stop(true);state.brief=e.target.value;state.revision++;state.approval=null;state.chosen=null;render('Brief changed. Previous runs are stale; rerun both options for review.');});
document.querySelectorAll('[data-run]').forEach(b=>b.addEventListener('click',()=>loadBranch(b.dataset.run)));
$('compare').addEventListener('click',play);$('restart').addEventListener('click',()=>{stop(true);play();});
controls.forEach(c=>c.addEventListener('change',()=>{if(!compareReady())return;state.chosen=c.value;state.approval=null;render('Cut '+c.value.toUpperCase()+' selected. Apply your approval before handoff.');}));
$('approve').addEventListener('click',()=>{if(!compareReady()||!state.chosen)return;state.approval={branch:state.chosen,revision:state.revision,run:state.runs[state.chosen].id,time:new Date().toISOString()};render('Approval recorded. Recipe and rollout are unlocked.');});
$('recipe').addEventListener('click',()=>{
 if(!valid())return;
 const {branch,revision,run,time}=state.approval,b=branches[branch],recipe={schema:'eyeanton.creative-workflow.v1',demonstration:true,mediaMode:'pre-rendered comparison; no live generation',source:{master:new URL('../assets/video/anticafe.mp4',location.href).href,revision},brief:state.brief,reviewIntent:briefs[state.brief],selected:{id:branch,name:b.name,preRenderedPreview:new URL(b.url,location.href).href,openingSeconds:b.openingSeconds,sharedTailSeconds:b.sharedTailSeconds},approval:{branch,revision,run,at:time},rolloutLab:new URL('../ad-lab/#lab',location.href).href};
 const url=URL.createObjectURL(new Blob([JSON.stringify(recipe,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='anticafe-approved-'+branch+'-rev-'+revision+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),4000);
});
$('rollout').addEventListener('click',()=>{if(valid())location.assign('../ad-lab/#lab');});
render();
