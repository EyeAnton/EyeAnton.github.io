const strand=document.querySelector('.garland')
function lights(){
 const width=strand.clientWidth
 const loops=width<640?2:width<1250?3:4
 const span=width/loops,per=Math.max(6,Math.round(span/32)),rise=width<640?31:48
 let svg='<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><radialGradient id="ember"><stop stop-color="#fff4c2"/><stop offset=".19" stop-color="#ffb544" stop-opacity=".74"/><stop offset=".52" stop-color="#ff9a28" stop-opacity=".2"/><stop offset="1" stop-color="#ff9220" stop-opacity="0"/></radialGradient></defs>'
 for(let j=0;j<loops;j++){
  const x=j*span
  svg+='<path d="M'+x+' 18 q'+span/2+' '+2*rise+' '+span+' 0" fill="none" stroke="#ab8050" stroke-width="1.3"/>'
  for(let i=0;i<per;i++){
   const k=j*per+i,t=(i+.5)/per,y=18+4*rise*t*(1-t)
   svg+='<g transform="translate('+(x+t*span)+' '+y+') rotate('+((1-2*t)*16)+')"><path stroke="#be9356" stroke-width="3" d="M0 0v6"/><ellipse cy="9" rx="3.3" ry="5" fill="#df8e3b"/><g class="lamp" style="animation-delay:-'+(k*1.71%5)+'s;animation-duration:'+(1.4+k%5*.38)+'s"><circle cy="9" r="24" fill="url(#ember)"/><ellipse cy="9" rx="3" ry="4.5" fill="#fff7cb"/></g></g>'
  }
 }
 strand.innerHTML=svg+'</svg>'
}
new ResizeObserver(lights).observe(strand)


async function authorChat(){
 try{
 const {profile}=await (await fetch('/site.json')).json();
 const armenian=document.documentElement.lang==='hy';
 const label=armenian?'Գրել հեղինակին':'Write to the author';
 const hy={
 open:label,close:'Փակել',sub:'Սովորաբար պատասխանում եմ մեկ օրվա ընթացքում',
 hello:'Բարև։ Ես Անտոնի փոքրիկ օգնականն եմ։ Ինչո՞վ օգնեմ։',
 menu:{feedback:'Թողնել կարծիք',question:'Հարց տալ',contact:'Կապ հաստատել'},
 askFeedback:'Ի՞նչը դուր եկավ, ի՞նչը՝ ոչ։ Ձեր հաղորդագրությունն անմիջապես կհասնի Անտոնին Telegram-ով։',
 askQuestion:'Ի՞նչ կցանկանայիք իմանալ հեքիաթի մասին։',
 askContact:'Ինչպե՞ս կապվենք ձեզ հետ։ Գրեք Telegram-ի անունը կամ էլ. հասցեն, կամ բաց թողեք։',
 skip:'Պատասխան պետք չէ',send:'Ուղարկել',ph:'Հաղորդագրություն…',phContact:'@անուն կամ էլ. հասցե',
 sending:'Ուղարկվում է…',sent:'Պատրաստ է։ Ձեր հաղորդագրությունն ուղարկված է։',
 sentMail:'Նամակը պատրաստ է։ Մնում է սեղմել «Ուղարկել»։',
 fail:'Չհաջողվեց ուղարկել։ Կրկին փորձեք կամ գրեք անմիջապես՝',retry:'Կրկին փորձել',
 contact:'Գրեք ձեզ հարմար եղանակով՝',more:'Ուրի՞շ բան կա։',
 subj:{question:'Հարց կայքից',feedback:'Կարծիք կայքից'}
 };
 window.FEEDBACK_CHAT={
 endpoint:profile.chat.endpoint,channels:profile.channels.map(channel=>channel.href?.startsWith('mailto:')?{...channel,handle:'eyeantonstudio@gmail.com',href:'mailto:eyeantonstudio@gmail.com'}:channel),
 initials:'AE',name:{en:armenian?'Անտոն Եգորով':'Anton Egorov'},
 items:['feedback','question'],lang:'en',button:{en:label},
 texts:{en:armenian?hy:{hello:"Hi! I'm Anton's mini-assistant. How can I help?",askQuestion:'What would you like to know about the fairy tale?',askFeedback:"What did you like, or what could be better? Your message goes to Anton's Telegram.",sent:'Done — Anton has received your message.'}}
 };
 const script=document.createElement('script')
 script.src='https://eyeanton.github.io/feedback-chat/chat.js';
 script.onload=()=>{document.querySelector('.fc-launch')?.setAttribute('title',label);document.querySelector('.fc .fc-ava')?.setAttribute('aria-hidden','true')}
 document.body.append(script)
 }catch(e){console.warn('Author chat unavailable:',e)}
}
authorChat();
