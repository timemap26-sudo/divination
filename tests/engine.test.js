// 引擎測試：node tests/engine.test.js
import {readFileSync} from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';
globalThis.self=globalThis;
for(const f of ['lunar','iztro','astronomy'])vm.runInThisContext(readFileSync(new URL(`../vendor/${f}.min.js`,import.meta.url),'utf8'),{filename:f});
const E=await import('../js/east.js'),W=await import('../js/west.js');const {TOPICS,METHODS,ADVICE,lvl,SPANS,detect}=await import('../js/data/topics.js');
const CL=(await import('../js/data/iching-classic.js')).default;
let n=0;const t=(name,f)=>{f();n++;console.log('ok',name)};
const near=(a,b,e)=>assert.ok(Math.abs(((a-b+540)%360)-180)<e,`${a} vs ${b}`);
const ts=new Date(2026,11,24,20,15).getTime(),p={date:'1990-05-12',time:'07:30',sex:'女',city:'臺北'};
t('納甲：乾為天、水火既濟、天風姤',()=>{
  assert.equal(E.najia('111111',3).map(x=>x.rel+x.z).join(),'子孫子,妻財寅,父母辰,官鬼午,兄弟申,父母戌');
  assert.deepEqual(E.PALACE['101010'],['010',3,'三世']);assert.deepEqual(E.PALACE['011111'],['111',1,'一世']);
  assert.deepEqual(E.PALACE['111000'],['000',3,'三世']);assert.deepEqual(E.PALACE['000101'],['111',4,'遊魂']);assert.deepEqual(E.PALACE['111101'],['111',3,'歸魂']);
  assert.equal(Object.keys(E.PALACE).length,64)});
t('三錢法機率：老陽、老陰各 1/8',()=>{let o=0,y=0,N=0;for(let i=0;i<8000;i++)for(const l of E.castYijing().l){const s=l[0]+l[1]+l[2];N++;if(s===3)o++;if(s===0)y++}assert.ok(Math.abs(o/N-.125)<.01&&Math.abs(y/N-.125)<.01)});
t('朱熹取辭：一爻動取爻辭、兩爻動上爻為主',()=>{const x={l:[[1,1,1],[1,0,0],[1,0,0],[1,0,0],[1,0,0],[1,0,0]]};const r=E.readYijing(x,{d:'general',ts,span:'none'});assert.equal(r.title,'乾為天 之 天風姤');assert.match(r.quote[0],/潛龍勿用/);
  const y={l:[[1,1,1],[1,0,0],[1,0,0],[1,0,0],[1,1,1],[1,0,0]]};assert.match(E.readYijing(y,{d:'general',ts,span:'none'}).quote[0],/飛龍在天/)});
t('梅花易數：觀梅占（辰年十二月十七日申時）得革之咸',()=>{const r=E.readMeihua({a:5+12+17,b:5+12+17+9,h:9,time:1},{d:'general',ts,span:'none'});assert.equal(r.title,'澤火革 之 澤山咸')});
t('小六壬：正月初一子時為大安、三月五日辰時為小吉',()=>{assert.equal(E.readLiuren({m:1,d:1,h:1},{d:'general'}).title,'大安');assert.equal(E.readLiuren({m:3,d:5,h:5},{d:'general'}).title,'小吉');const r=E.readLiuren({m:1,d:1,h:1},{d:'lost'}).sections;assert.match(r[0].t,/身未動時/);assert.match(r[1].t,/東邊找/)});
t('八字：四柱與十神',()=>{const B=E.bazi(p);assert.equal(B.pil.join(' '),'庚午 辛巳 丁丑 甲辰');assert.equal(E.shishen('丁','庚'),'正財');assert.equal(E.shishen('甲','庚'),'七殺');assert.equal(E.shishen('甲','癸'),'正印')});
t('紫微：命宮己丑、流年丁未命宮在未',()=>{const A=E.ziweiChart(p);assert.equal(A.palaces[11].name,'命宮');assert.equal(A.horoscope(new Date(2027,6,1),6).yearly.palaceNames[5],'命宮')});
t('星盤：2000 年春分太陽 0 度、J2000 行星黃經、日出時上升點等於太陽',()=>{near(W.lon('Sun',new Date(Date.UTC(2000,2,20,7,35))),0,.01);const j=new Date(Date.UTC(2000,0,1,12));near(W.lon('Moon',j),223.3,.3);near(W.lon('Mars',j),327.96,.2);near(W.lon('Jupiter',j),25.25,.2);near(W.lon('Saturn',j),40.4,.2);
  const A=Astronomy,o=new A.Observer(25.04,121.56,0),r=A.SearchRiseSet('Sun',o,+1,new Date(Date.UTC(1990,4,11,16)),1).date;near(W.ascendant(r,25.04,121.56),W.lon('Sun',r),1.6)});
t('時區：臺灣 1975 年夏令時間會扣回一小時',()=>{assert.equal(W.zoned('1975-07-01','12:00','Asia/Taipei').toISOString(),'1975-07-01T03:00:00.000Z');assert.equal(W.zoned('1990-05-12','07:30','Asia/Taipei').toISOString(),'1990-05-11T23:30:00.000Z')});
t('靈數',()=>{assert.equal(W.reduce(29,1),11);assert.equal(W.reduce(29),2)});
t('題型偵測',()=>{for(const[q,e]of[['明年運勢如何','nextyear'],['我該換工作嗎','job'],['鑰匙不見了','lost'],['前任會回來嗎','reunion'],['今天會順利嗎','today']])assert.equal(detect(q).id,e,q);
  for(const T of TOPICS)for(const q of T.q){const g=detect(q);if(g.id&&g.id!==T.id)console.log('   ',T.id,'→',g.id,q)}});
const cast={yijing:()=>E.castYijing(),meihua:i=>i%2?E.meihuaByTime(new Date(ts)):E.castMeihua(i+3,i*7+5),xiaoliuren:i=>({m:i%12+1,d:i%30+1,h:i%12+1}),lot:()=>E.castLot(),moon:(i,x)=>E.castMoon(!!x.ab),ziwei:()=>({}),bazi:()=>({}),tarot:(i,x)=>{const s=W.spreadFor(x);return W.castTarot(s[i%s.length])},astro:()=>({}),runes:(i,x)=>W.castRunes(x.ab?2:i%2?3:1),number:()=>({}),date:i=>({ev:i%12,wk:i%2,from:[2026,12,24]})};
export const READ={yijing:E.readYijing,meihua:E.readMeihua,xiaoliuren:E.readLiuren,lot:E.readLot,moon:E.readMoon,ziwei:E.readZiwei,bazi:E.readBazi,date:E.readDate,tarot:W.readTarot,astro:W.readAstro,runes:W.readRunes,number:W.readNumber};
t('全部占法 × 題型 × 時間都有完整結果',()=>{const sexes=['男','女'];for(const M of METHODS){const S=[];for(const T of TOPICS){if(T.only&&!T.only.includes(M.id))continue;for(const span of Object.keys(SPANS))for(let i=0;i<(M.b?3:8);i++){
  const pr={date:`${1955+(i*13+T.id.length*3)%55}-${String(i*5%12+1).padStart(2,'0')}-${String(i*7%28+1).padStart(2,'0')}`,time:i===2&&M.id!=='ziwei'?'':`${String((i*9+T.id.length)%24).padStart(2,'0')}:10`,sex:sexes[i%2],city:'高雄'};
  const x={topic:T.id,d:T.d,span,ts:ts+i*864e5*9,p:M.b||i%2?pr:null,ab:T.ab?['甲案','乙案']:null};const r=READ[M.id](cast[M.id](i,x),x);const all=r.title+r.art+r.sections.map(s=>s.h+s.t).join('');
  assert.ok(r.score>=8&&r.score<=97&&Number.isFinite(r.score),`${M.id} ${r.score}`);assert.ok(!/undefined|NaN|\[object|null/.test(all),`${M.id} ${T.id} ${span}: ${all.match(/.{40}(undefined|NaN|\[object|null).{30}/)?.[0]}`);assert.ok(r.sections.length&&r.sections.every(s=>s.t),M.id+JSON.stringify(r.sections));assert.ok(ADVICE[T.d][lvl(r.score)]);S.push(r.score)}}
  S.sort((a,b)=>a-b);console.log('  ',M.name,'n',S.length,'分布 10/50/90%',S[S.length*.1|0],S[S.length*.5|0],S[S.length*.9|0])}});
console.log(`\n${n} 組測試通過`);
