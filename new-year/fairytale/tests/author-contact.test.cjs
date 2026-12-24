const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
for(const lang of ['ru','en','hy'])test(lang+' author chat contact email overridden exclusively on fairytale',async()=>{
 const channels=[{name:'Telegram',handle:'@EyeAnton',href:'https://t.me/EyeAnton'},{name:'Email',handle:'leritosha@gmail.com',href:'mailto:leritosha@gmail.com'},{name:'Behance',handle:'EyeAnton',href:'https://www.behance.net/EyeAnton'}];
 const ctx={window:{},document:{documentElement:{lang},querySelector:()=>({}),createElement:()=>({}),body:{append(){}}},ResizeObserver:class{observe(){}},fetch:async()=>({json:async()=>({profile:{channels,chat:{endpoint:'https://example.invalid/chat'}}})})};
 vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../'+(lang==='ru'?'garland.js':'garland-locales.js')),'utf8'),ctx);
 await new Promise(r=>setImmediate(r));
 const actual=JSON.parse(JSON.stringify(ctx.window.FEEDBACK_CHAT.channels));
 assert.equal(actual[1].handle,'eyeantonstudio@gmail.com');assert.equal(actual[1].href,'mailto:eyeantonstudio@gmail.com');
 assert.deepEqual(actual[0],channels[0]);assert.deepEqual(actual[2],channels[2]);
 assert.equal(channels[1].href,'mailto:leritosha@gmail.com');
});
