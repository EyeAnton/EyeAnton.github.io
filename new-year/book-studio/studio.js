const $=id=>document.getElementById(id), fields=['title','body','size','zoom','x','y']
const sample=await (await fetch('sample.json')).json()
await document.fonts.load('64px Marck')
const open=indexedDB.open('eyeframe-books',1)
open.onupgradeneeded=()=>open.result.createObjectStore('books',{keyPath:'id'})
const db=await new Promise((ok,no)=>{open.onsuccess=()=>ok(open.result);open.onerror=no})
const store=()=>db.transaction('books','readwrite').objectStore('books')
const all=await new Promise(ok=>{const req=store().getAll();req.onsuccess=()=>ok(req.result)})
let book=all.find(b=>b.id===localStorage.lastBook)||all[0], index=1, renderId=0
const images=new Map()
const assetUrl=src=>src==='art/1.jpg'?src+'?v=2':src
function image(src){
 if(!images.has(src)){const im=new Image();im.src=assetUrl(src);images.set(src,im.decode().then(()=>im))}
 return images.get(src)
}
function save(){
 $('saved').textContent='Сохранение…'
 const tx=store().put(book).transaction
 tx.oncomplete=()=>$('saved').textContent='Сохранено в этом браузере'
 tx.onabort=()=>$('saved').textContent='Не удалось сохранить. Скачайте проект.'
}
function menu(){
 $('books').replaceChildren(...all.map(b=>new Option(b.name||'Без названия',b.id)))
 $('books').value=localStorage.lastBook=book.id
}
function add(name,pages){
 book={name,pages:structuredClone(pages),id:crypto.randomUUID()}
 all.push(book);save();select(0)
}
function select(i){
 index=i;menu();images.clear()
 $('name').value=book.name
 $('rail').replaceChildren(...book.pages.map((p,n)=>{
  const b=document.createElement('button'),im=new Image();im.src=assetUrl(p.src);im.alt=''
  b.append(im,n||'Обложка');b.onclick=()=>select(n);b.classList.toggle('active',n===i);return b
 }))
 const active=$('rail').children[i]
 $('rail').scrollLeft=active.offsetLeft-$('rail').offsetLeft-$('rail').clientWidth/2
 $('counter').textContent=i?'Разворот '+i+' из 10':'Обложка'
 $('prev').disabled=!i;$('next').disabled=i===10;$('copy').hidden=!i
 const p=book.pages[i]
 for(const k of fields)$(k).value=p[k]??(k==='zoom'?100:50)
 preview()
}
// Typesetting: short function words stay attached to the next word, in both preview and PDF.
const boundWords=new Set('а и но да или либо ни не же бы ли в во на над под за до по из из-за из-под к ко с со о об обо от у при про для без через между перед около возле после кроме вокруг против вдоль среди сквозь ради куда что как это то'.split(' '))
function bindWord(word){return boundWords.has(word.toLowerCase().replace(/^[«„“(]+|[,.!?:;»”)]{1,}$/g,''))||/^[—–-]$/.test(word)}
function lines(ctx,text,w){
 const out=[]
 for(const para of text.split('\n')){
  const words=para.trim().split(/\s+/).filter(Boolean)
  if(!words.length){out.push('');continue}
  // Group chains (e.g. «и на ёлке») before measuring; cannot split across lines.
  const groups=[];let next=''
  for(let i=0;i<words.length;i++){
   next+=(next?' ':'')+words[i]
   if(!bindWord(words[i])||i===words.length-1){groups.push(next);next=''}
  }
  const dp=Array(groups.length+1);dp[groups.length]={cost:0,rows:[]}
  for(let i=groups.length-1;i>=0;i--){
   let row='',best={cost:Infinity,rows:[]}
   for(let j=i;j<groups.length;j++){
    row+=(row?' ':'')+groups[j]; const width=ctx.measureText(row).width
    if(width>w&&j>i)break
    if(!dp[j+1])continue
    const slack=Math.max(0,1-width/w),last=j===groups.length-1
    const cost=1+slack*slack*.85+(last&&i>0&&!row.includes(' ')?1.5:0)+(width>w?100:0)+dp[j+1].cost
    if(cost<best.cost)best={cost,rows:[row,...dp[j+1].rows]}
   }
   dp[i]=best
  }
  out.push(...dp[0].rows)
 }
 return out
}
async function draw(canvas,p,i,show=false){
 const im=await image(p.src)
 canvas.width=i?2000:1000;canvas.height=1000
 const c=canvas.getContext('2d')
 c.fillStyle='#fff4df';c.fillRect(0,0,canvas.width,1000)
 const s=Math.min(im.width,im.height)*100/(p.zoom||100)
 c.drawImage(im,(im.width-s)*(p.x??50)/100,(im.height-s)*(p.y??50)/100,s,s,i?1000:0,0,1000,1000)
 c.textAlign='center';c.textBaseline='middle'
 function write(t,y,font,color){c.fillStyle=color;c.font=font;c.fillText(t,500,y)}
 if(!i){
  const g=c.createLinearGradient(0,390,0,1000);g.addColorStop(0,'#07204400');g.addColorStop(1,'#04172bf5');c.fillStyle=g;c.fillRect(0,390,1000,610)
  let size=116,rows
  do{c.font=size+'px Marck';rows=lines(c,p.title,920);if(rows.length*size<510&&rows.every(l=>c.measureText(l).width<940))break;size-=2}while(size>40)
  rows.forEach((l,n)=>write(l,914-(rows.length-1-n)*size,size+'px Marck',n===rows.length-1?'#ffd279':'#fff5df'))
  return size>40
 }
 c.font='72px Marck'
 const head=lines(c,p.title,880),ok=head.length<=3&&head.every(l=>c.measureText(l).width<900)
 head.forEach((l,n)=>write(l,216+n*73,'72px Marck','#a33f21'))
 const top=216+(head.length-1)*73+100
 const font=p.size+'px Georgia,serif';c.font=font
 const body=lines(c,p.body,795),step=p.size*1.37
 const y=Math.max(top,530-step*(body.length-1)/2)
 const fits=ok&&y+(body.length-1)*step<867&&body.every(l=>c.measureText(l).width<830)
 body.forEach((l,n)=>write(l,y+n*step,font,'#162e50'))
 write(String(i),935,'28px Georgia','#996133')
 write('✦',111,'42px Georgia','#da9626')
 if(show){const g=c.createLinearGradient(930,0,1070,0);g.addColorStop(0,'#0000');g.addColorStop(.5,'#361b1036');g.addColorStop(1,'#0000');c.fillStyle=g;c.fillRect(930,0,140,1000)}
 return fits
}
async function preview(){
 const id=++renderId
 $('num').textContent=$('size').value
 const c=document.createElement('canvas'),ok=await draw(c,book.pages[index],index,true)
 if(id!==renderId)return
 const target=$('spread');target.width=c.width;target.height=c.height;target.getContext('2d').drawImage(c,0,0)
 $('warning').textContent=ok?'':'Текст не помещается. Сократите его или уменьшите размер.'
}
for(const k of fields)$(k).oninput=()=>{
 book.pages[index][k]=['body','title'].includes(k)?$(k).value:+$(k).value
 preview();save()
}
$('name').oninput=()=>{book.name=$('name').value;menu();save()}
$('books').onchange=e=>{book=all.find(b=>b.id===e.target.value);select(0)}
$('prev').onclick=()=>select(index-1);$('next').onclick=()=>select(index+1)
$('duplicate').onclick=()=>add(book.name+' · копия',book.pages)
$('fresh').onclick=()=>add('Новая книга',sample.map((p,i)=>({...p,title:i?'':'Название сказки',body:'',src:'art/blank.jpg'})))
async function replace(file){
 if(!file)return
 const b=book,i=index
 try{
 const im=await createImageBitmap(file),c=document.createElement('canvas'),s=Math.min(1,2048/Math.max(im.width,im.height))
 c.width=Math.max(1,im.width*s);c.height=Math.max(1,im.height*s)
 const ctx=c.getContext('2d');ctx.fillStyle='#fff4df';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(im,0,0,c.width,c.height);im.close()
 Object.assign(b.pages[i],{src:c.toDataURL('image/jpeg',.94),zoom:100,x:50,y:50})
 if(b===book){save();select(index)}else store().put(b)
 }catch{alert('Не удалось открыть картинку. Попробуйте JPG или PNG.')}
}
$('file').onchange=e=>{replace(e.target.files[0]);e.target.value=''}
window.ondragover=e=>e.preventDefault()
window.ondrop=e=>{e.preventDefault();replace(e.dataTransfer.files[0])}
window.onpaste=e=>{if(e.clipboardData.files.length){e.preventDefault();replace(e.clipboardData.files[0])}}
function download(blob,name){
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
$('backup').onclick=()=>download(new Blob([JSON.stringify(book)],{type:'application/json'}),book.name+'.json')
$('load').onchange=async e=>{
 try{
 const data=JSON.parse(await e.target.files[0].text())
 if(data.pages.length!==11||!data.pages.every(p=>typeof p.body==='string'&&typeof p.title==='string'&&/^(art\/(?:blank|10|[0-9])\.jpg$|data:image\/jpeg;base64,)/.test(p.src)))throw Error()
 await Promise.all(data.pages.map(p=>image(p.src)));add(data.name,data.pages)
 }catch{alert('Выберите проект JSON из мастерской.')}finally{e.target.value=''}
}
$('pdf').onclick=async()=>{
 const btn=$('pdf'),source=structuredClone(book)
 btn.disabled=true
 try{
 const doc=await PDFLib.PDFDocument.create(),c=document.createElement('canvas'),pt=72*100/25.4
 for(const [i,p] of source.pages.entries()){
  btn.textContent=(i+1)+' / 11'
  if(!await draw(c,p,i)){book=all.find(b=>b.id===source.id);select(i);alert('Текст выходит за поля. Проверьте выделенную страницу.');return}
  const jpg=await doc.embedJpg(c.toDataURL('image/jpeg',.96)),w=i?2*pt:pt
  doc.addPage([w,pt]).drawImage(jpg,{x:0,y:0,width:w,height:pt})
 }
 download(new Blob([await doc.save()],{type:'application/pdf'}),'book.pdf')
 }catch{alert('Не удалось создать PDF. Проверьте изображения.')}finally{btn.disabled=false;btn.textContent='Скачать PDF'}
}
if(book)select(1);else {add('Андрей и рождественская звезда',sample);select(1)}
