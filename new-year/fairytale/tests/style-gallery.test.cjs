const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.join(__dirname,'..'),src=fs.readFileSync(path.join(root,'styles/gallery.js'),'utf8');
test('gallery loads all three localized entrypoints',()=>{
 for(const html of ['index.html','en/index.html','hy/index.html']){
   const page=fs.readFileSync(path.join(root,html),'utf8');
   assert.match(page,/styles\/gallery\.css\?v=1/);
   assert.match(page,/styles\/gallery\.js\?v=1/);
 }
});
test('all three book style examples and two film concept frames are real local images',()=>{
 for(const name of ['castle','space','family'])for(const kind of ['cover','spread','preview']){
   assert.match(src,new RegExp(name+'-'+kind+'\\.webp'));
   assert.ok(fs.statSync(path.join(root,'styles',name+'-'+kind+'.webp')).size>10000);
 }
 for(const name of ['rescue','family-film'])for(const kind of ['poster','thumb']){
   assert.match(src,new RegExp(name+'-'+kind+'\\.webp'));
   assert.ok(fs.statSync(path.join(root,'styles',name+'-'+kind+'.webp')).size>10000);
 }
 // Until actual clips are approved, nothing advertises or plays an MP4.
 assert.equal((src.match(/motion:false/g)||[]).length,2);
 assert.match(src,/if\(item\.motion\)/);
 assert.match(src,/Пример стиля, не видео/);
 assert.match(src,/Style sample, not a video/);
 assert.match(src,/Ոճի օրինակ, ոչ տեսանյութ/);
});
