// node build/test.mjs : builds fonts without a browser and checks they are whole.
import fs from 'fs';
const site=new URL('../website/',import.meta.url),read=f=>fs.readFileSync(new URL(f,site),'utf8');
(0,eval)(read('engine.js'));
const F=globalThis.Fontling,brain=await F.loadBrain(JSON.parse(read('brain.json'))),L=JSON.parse(read('letters.json'));
const ok=(v,m)=>{if(!v){console.error('FAILED: '+m);process.exit(1)}};
ok(F.cleanWords("Mochi, café; hot-dog love's MOCHI").join()==="mochi,hot,dog,love's",'words are cleaned');
const colors={wait:'#dbeee0',wait2:'#667766',lit:'#ff5a69',lit2:'#8c1226',bad:'#ffc933',bad2:'#a87a00',fix:'#8ff0b0'},o={legs:1,arms:1,face:1,size:1,limb:'#4a3428',move:'walk',fall:'melt',happy:'jump',hold:'none',energy:1,prop:'#d8283a'};
const gsub=t=>{const v=new DataView(t.buffer);for(let i=0;i<v.getUint16(4);i++)if(v.getUint32(12+16*i)===0x47535542)return v.getUint32(24+16*i)};
for(const[n,b,extra]of[['snowman',F.SNOW,'hat'],['reindeer',F.DEER,'lights'],['pencil',F.PENCIL,'none'],['boba',F.BOBA,'none'],['fox',null]]){
 const draw=b?(p,t)=>F.pal(b,p,t,{...o,extra}):(p,t)=>F.fox(p,t,{fur:'#ff8b2b',coat:'#3e63dd',scarf:'#f0386b'}),make=(loves,hates)=>F.build({letters:L[0].g,draw,colors,brain,name:'Test',loves,hates}).ttf;
 const plain=make([],[]),own=make(['mochi','cocoa'],['bath']),full=make([...'abcdefghijkl'].map(c=>c+'word'),[...'mnopqrstuvwx'].map(c=>c+'word'));
 ok(new DataView(plain.buffer).getUint32(0)===0x10000,n+' is a font');ok(gsub(own)>gsub(plain)&&gsub(full)>gsub(own),n+' learned its words');console.log('ok',n,(own.length/1024|0)+' KB')}
