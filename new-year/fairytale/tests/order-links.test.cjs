const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { runInNewContext } = require('node:vm');
const source = readFileSync(join(__dirname,'../order-dialog.js'),'utf8');
const languages=['ru','en','hy'];
const products=['general','video','book'];

function fixture(lang,query="",navigator={}) {
  const channelNames=['whatsapp','telegram','email'];
  const channels=channelNames.map(orderChannel=>({dataset:{orderChannel}}));
  const field={value:'',style:{},scrollHeight:100,addEventListener(name,callback){this[name]=callback}};
  const close={focus(){}};
  const dialogue={open:false,querySelector(s){return s==='textarea'?field:close},querySelectorAll(){return channels},setAttribute(){},showModal(){this.open=true},addEventListener(){}};
  const triggers=products.map(orderProduct=>({dataset:{orderProduct},addEventListener(name,callback){this[name]=callback},focus(){}}));
  const document={documentElement:{lang},createElement(){return dialogue},body:{append(){}},querySelectorAll(){return triggers},querySelector(){return null}};
  runInNewContext(source,{document,encodeURIComponent,URL,Map,location:{href:"https://eyeanton.github.io/new-year/fairytale/"+query},navigator,window:{}});
  return {dialogue,field,triggers,channels};
}

for(const lang of languages)for(const product of products)test(`${lang} / ${product}: bot launch context only; original WhatsApp and email drafts without form`,()=>{
  const {dialogue,field,triggers,channels}=fixture(lang);
  const trigger=triggers.find(t=>t.dataset.orderProduct===product);
  trigger.click({preventDefault(){}});
  assert.equal(dialogue.open,true);
  assert.doesNotMatch(dialogue.innerHTML,/<textarea|<form/);
  assert.match(dialogue.innerHTML,/@EyeFrameFairytaleBot/);
  assert.match(dialogue.innerHTML,/\+374 94 114 689/);
  assert.match(dialogue.innerHTML,/eyeantonstudio@gmail\.com/);
  const price = {ru:/от 2\s500\s₽/,en:/From 10,990\sAMD/,hy:/սկսած 10\s990\s֏/}[lang];
  const prompt = {ru:/Антон начнёт делать для Вас/,en:/Anton will start creating/,hy:/Անտոնը կսկսի/}[lang];
  assert.match(dialogue.innerHTML, /id="fairy-order-price"/);
  assert.match(dialogue.innerHTML,price);
  assert.match(dialogue.innerHTML,prompt);

  const select=channel=>channels.find(c=>c.dataset.orderChannel===channel);
  const checkBot=()=>{
    const a=select('telegram'),u=new URL(a.href);
    assert.equal(a.dataset.orderProduct,product);
    assert.equal(u.origin,'https://t.me');
    assert.equal(u.pathname,'/EyeFrameFairytaleBot');
    assert.deepEqual([...u.searchParams], [['start',`ft_${lang}_${product}`]]);
    assert.ok(u.searchParams.get('start').length<=64);
  };
  checkBot();
  const draft=new URL(select('whatsapp').href).searchParams.get('text');
  assert.equal(draft.split('\n').length,3);
  assert.equal(new URL(select('email').href).pathname,'eyeantonstudio@gmail.com');
  assert.equal(new URL(select('email').href).searchParams.get('body'),draft);
  assert.ok(dialogue.innerHTML.indexOf('data-order-channel="telegram"')<dialogue.innerHTML.indexOf('data-order-channel="whatsapp"'));
  for(const c of channels)assert.equal(c.dataset.orderProduct,product);
});

test('unsupported language or product fails closed to a known start context',()=>{
  const {triggers,channels}=fixture('xx');
  triggers[0].dataset.orderProduct='arbitrary private name';
  triggers[0].click({preventDefault(){}});
  const u=new URL(channels.find(c=>c.dataset.orderChannel==='telegram').href);
  assert.equal(u.searchParams.get('start'),'ft_en_general');
});

for(const [src,suffix] of [['vk','vk'],['listam','listam'],['telegram','tg'],['telega_krasnodar','tg'],['whatsapp','wa'],['instagram','ig'],['direct','direct'],['ref','ref'],['facebook','ref'],['share','ref']])test('exact allowlisted source '+src,()=>{
  const {triggers,channels}=fixture('ru','?utm_source='+src+'&rb_clickid=123-456-789&name=secret');
  triggers[2].click({preventDefault(){}});
  const u=new URL(channels.find(c=>c.dataset.orderChannel==='telegram').href);
  assert.deepEqual([...u.searchParams],[['start','ft_ru_book_'+suffix]]);
});
for(const query of ['?utm_source=VK','?utm_source=unknown','?utm_source=vk&utm_source=telegram','?utm_source=private%40test.invalid','?rb_clickid=123-456-789'])test('no source for '+query,()=>{
  const {triggers,channels}=fixture('hy',query);
  triggers[0].click({preventDefault(){}});
  const u=new URL(channels.find(c=>c.dataset.orderChannel==='telegram').href);
  assert.deepEqual([...u.searchParams],[['start','ft_hy_general']]);
});
for(const navigator of [{globalPrivacyControl:true},{doNotTrack:'1'}])test('browser privacy override excludes source',()=>{
  const {triggers,channels}=fixture('en','?utm_source=vk',navigator);
  triggers[1].click({preventDefault(){}});
  const u=new URL(channels.find(c=>c.dataset.orderChannel==='telegram').href);
  assert.deepEqual([...u.searchParams],[['start','ft_en_video']]);
});
