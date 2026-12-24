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
 const {profile}=await (await fetch('../../site.json')).json()
 window.FEEDBACK_CHAT={
  endpoint:profile.chat.endpoint,channels:profile.channels.map(channel=>channel.href?.startsWith('mailto:')?{...channel,handle:'eyeantonstudio@gmail.com',href:'mailto:eyeantonstudio@gmail.com'}:channel),items:['feedback','question'],
  initials:'AE',name:{ru:'Антон Егоров',en:'Anton Egorov'},
  button:{ru:'Написать автору',en:'Write to the author'},
  texts:{ru:{hello:'Привет! Я мини-ассистент Антона. Чем помочь?',askQuestion:'Что хотите узнать о сказке?',askFeedback:'Что понравилось, что нет? Пишите как есть — Антон прочитает в Telegram.',sent:'Готово, Антон уже получил сообщение.'}}
 }
 const script=document.createElement('script')
 script.src='https://eyeanton.github.io/feedback-chat/chat.js'
 script.onload=()=>{document.querySelector('.fc-launch')?.setAttribute('title','Написать автору');document.querySelector('.fc .fc-ava')?.setAttribute('aria-hidden','true')}
 document.body.append(script)
}
authorChat()
