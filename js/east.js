import {GAN,ZHI,WX,SX,ganWx,zhiWx,zi,chong,he,sheng,ke,clamp,rnd,hash,TRI,TRI_BY_NUM,DIR,target,lunarOf,hourZhi,months,isYear,YMD} from './lib.js';
import CLASSIC from './data/iching-classic.js';
import HEX from './data/hexagrams.js';
import LOTS from './data/lots.js';
import {tr} from './data/s2t.js';
import {MAJORS,HUA,HUA_PAL,DAYMASTER,GODS,LIUREN} from './data/stars.js';
import {SPANS} from './data/topics.js';
import * as art from './art.js';

const DI={general:0,love:1,work:2,study:2,money:3,health:4}; // 對應卦、星、十神資料的欄位
const hexText=(i,d)=>{const h=HEX[i];return {general:'',love:h[3],work:h[4],study:h[4],money:h[5],health:h[6],people:h[3],home:h[5],decide:h[4],self:h[4]}[d]||''};
export const hexIndex=b=>CLASSIC.findIndex(c=>c[1]===b);

/* ---------- 易經六爻 ---------- */
const NAJIA={乾:['子寅辰','午申戌'],坤:['未巳卯','丑亥酉'],震:['子寅辰','午申戌'],巽:['丑亥酉','未巳卯'],坎:['寅辰午','申戌子'],離:['卯丑亥','酉未巳'],艮:['辰午申','戌子寅'],兌:['巳卯丑','亥酉未']};
const flip=(b,...n)=>[...b].map((c,i)=>n.includes(i+1)?(c==='1'?'0':'1'):c).join('');
const PALACE={}; // 卦 → [宮, 世爻, 名稱]
for(const t in TRI){const p=t+t,g=[p];for(let i=1;i<=5;i++)g.push(flip(g[i-1],i));g.push(flip(g[5],4));g.push(t+g[6].slice(3));
  g.forEach((b,i)=>PALACE[b]=[t,[6,1,2,3,4,5,4,3][i],['本宮','一世','二世','三世','四世','五世','遊魂','歸魂'][i]])}
const relName=(me,o)=>o===me?'兄弟':sheng(o,me)?'父母':sheng(me,o)?'子孫':ke(me,o)?'妻財':'官鬼';
export function najia(b,palaceWx){const lo=TRI[b.slice(0,3)][0],up=TRI[b.slice(3)][0];return [...NAJIA[lo][0],...NAJIA[up][1]].map(z=>({z,wx:zhiWx(z),rel:relName(palaceWx,zhiWx(z))}))}
export {PALACE};
const YONG={money:'妻財',lost:'妻財',work:'官鬼',study:'父母',home:'父母'};
export function castYijing(){return {l:[...Array(6)].map(()=>[rnd(2),rnd(2),rnd(2)])}} // 1=背(3) 0=字(2)
export function readYijing(cast,ctx){
  const v=cast.l.map(c=>c.reduce((s,x)=>s+(x?3:2),0)),b=v.map(n=>n%2).join(''),mv=v.map((n,i)=>n===6||n===9?i:-1).filter(i=>i>=0);
  const b2=flip(b,...mv.map(i=>i+1)),i=hexIndex(b),j=hexIndex(b2),H=HEX[i],H2=HEX[j],C=CLASSIC[i],C2=CLASSIC[j],[pal,shi,gen]=PALACE[b],pw=TRI[pal][2];
  const lines=najia(b,pw),lines2=najia(b2,pw),ying=(shi+2)%6+1,L=lunarOf(new Date(ctx.ts));
  const mz=L.getMonthInGanZhiExact()[1],dgz=L.getDayInGanZhiExact(),dz=dgz[1],kong=L.getDayXunKongExact();
  const gods=['青龍','朱雀','勾陳','騰蛇','白虎','玄武'],g0=[0,0,1,1,2,3,4,4,5,5][GAN.indexOf(dgz[0])];
  // 用神
  let want=YONG[ctx.d];if(ctx.d==='love')want=ctx.p?(ctx.p.sex==='男'?'妻財':'官鬼'):null;
  const strength=k=>{const e=lines[k],mw=zhiWx(mz),dw=zhiWx(dz);let s=52;const why=[];
    if(mw===e.wx||sheng(mw,e.wx)){s+=13;why.push('得月建之力')}else if(ke(mw,e.wx)){s-=12;why.push('受月建所剋')}else s-=5;
    if(chong(mz,e.z)){s-=10;why.push('月破')}
    if(dw===e.wx||sheng(dw,e.wx)){s+=11;why.push('有日辰生扶')}else if(ke(dw,e.wx)){s-=10;why.push('受日辰所剋')}
    if(kong.includes(e.z)){s-=8;why.push('逢旬空')}
    if(mv.includes(k)){const c=lines2[k].wx;if(sheng(c,e.wx)){s+=10;why.push('動而化回頭生')}else if(ke(c,e.wx)){s-=12;why.push('動而化回頭剋')}else why.push('發動')}
    mv.filter(m=>m!==k).forEach(m=>{if(sheng(lines[m].wx,e.wx)){s+=8;why.push(`${lines[m].rel}爻發動來生`)}else if(ke(lines[m].wx,e.wx)){s-=9;why.push(`${lines[m].rel}爻發動來剋`)}});
    return {s:clamp(s),why}};
  let yk,label;
  if(want){const c=lines.map((l,k)=>l.rel===want?k:-1).filter(k=>k>=0).sort((x,y)=>(mv.includes(y)-mv.includes(x))||strength(y).s-strength(x).s);yk=c[0];label=want}
  else if(ctx.d==='people'||ctx.d==='love'){yk=ying-1;label='應爻（對方）'}else{yk=shi-1;label='世爻（自己）'}
  const st=yk===undefined?{s:36,why:[]}:strength(yk);
  const score=clamp(H[1]*.42+H2[1]*.24+st.s*.34);
  const n=mv.length,line=(c,k)=>c[4][k];let rule,texts;
  if(n===0){rule='六爻安靜，看本卦卦辭';texts=[`${C[0]}：${C[2]}`]}
  else if(n===1){rule='一爻動，看動爻爻辭';texts=[line(C,mv[0])]}
  else if(n===2){rule='兩爻動，以上面那一爻為主';texts=[line(C,mv[1]),line(C,mv[0])]}
  else if(n===3){rule='三爻動，本卦與之卦卦辭合看';texts=[`${C[0]}：${C[2]}`,`${C2[0]}：${C2[2]}`]}
  else if(n===4||n===5){const still=[0,1,2,3,4,5].filter(k=>!mv.includes(k));rule=n===4?'四爻動，看之卦兩個靜爻，以下爻為主':'五爻動，看之卦唯一的靜爻';texts=still.map(k=>line(C2,k))}
  else if(i===0){rule='乾卦六爻全動，用九';texts=['用九：見群龍无首，吉。']}else if(i===1){rule='坤卦六爻全動，用六';texts=['用六：利永貞。']}
  else{rule='六爻全動，看之卦卦辭';texts=[`${C2[0]}：${C2[2]}`]}
  const rows=[5,4,3,2,1,0].map(k=>{const l=lines[k],m=mv.includes(k);return `<tr${k===yk?' class="hit"':''}><td>${gods[(g0+k)%6]}</td><td>${l.rel}${l.z}${WX[l.wx]}</td><td>${art.yao(+b[k],m)}</td><td>${k+1===shi?'世':k+1===ying?'應':''}</td><td>${m?lines2[k].rel+lines2[k].z+WX[lines2[k].wx]:''}</td></tr>`}).join('');
  const dt=hexText(i,ctx.d),dt2=n&&hexText(j,ctx.d);
  return {title:H[0]+(n?` 之 ${H2[0]}`:''),score,book:[['hex',i],...(n?[['hex',j]]:[])],
    art:`<div class="hexpair">${art.hex(b,mv)}${n?`<i>變</i>${art.hex(b2,[])}`:''}</div>`,
    quote:texts,quoteNote:rule,
    sections:[{h:'這一卦在說什麼',t:H[2]+(dt?`<br>${dt}`:'')},...(n?[{h:'事情會往哪裡走',t:`${n} 個爻在動，卦變成${H2[0]}。${H2[2]}${dt2?`<br>${dt2}`:''}`}]:[{h:'事情會往哪裡走',t:'沒有動爻，表示局面短期內不太會變，照目前的狀態判斷就好。'}]),
      {h:'用神強弱',t:yk===undefined?`這題要看${want}，但卦中沒有出現，代表條件還沒到位，得先等一等或換個方法。`:`這題看${label}，落在第 ${yk+1} 爻${lines[yk].z}${WX[lines[yk].wx]}。${st.why.length?st.why.join('、')+'，':''}力量${st.s>=65?'充足，事情有支撐':st.s>=45?'普通，需要自己多使力':'偏弱，不宜強求'}。${ctx.d==='lost'?`可以往${DIR[lines[yk].wx]}找。`:`傳統上以逢${lines[yk].z}的日子或月份為應期。`}`},
      {h:'裝卦明細',t:`<div class="scroll"><table class="yao"><thead><tr><th>六神</th><th>六親</th><th>本卦</th><th>世應</th><th>變爻</th></tr></thead><tbody>${rows}</tbody></table></div><small>${TRI[pal][0]}宮${gen}卦，${mz}月${dgz}日起卦，旬空${kong}。</small>`,fold:1},
      {h:'大象',t:C[3],fold:1}]};
}

/* ---------- 梅花易數 ---------- */
export const castMeihua=(a,b,d=new Date())=>({a,b,h:hourZhi(d.getHours())+1});
export function meihuaByTime(d=new Date()){const L=lunarOf(d),y=zi(L.getYearZhi())+1,s=y+Math.abs(L.getMonth())+L.getDay(),h=hourZhi(d.getHours())+1;return {a:s,b:s+h,h,time:1}}
export function readMeihua(c,ctx){
  const up=TRI_BY_NUM[c.a%8||8],lo=TRI_BY_NUM[c.b%8||8],mv=((c.time?c.b:c.a+c.b+c.h)%6||6)-1,b=lo+up,b2=flip(b,mv+1),hu=b.slice(1,4)+b.slice(2,5);
  const tiUp=mv<3,ti=tiUp?up:lo,yo=tiUp?lo:up,bi=tiUp?b2.slice(0,3):b2.slice(3),T=TRI[ti],Y=TRI[yo],B=TRI[bi];
  const rel=(o)=>{const t=T[2];return o===t?[80,'比和','兩邊同氣，事情順手，容易談成']:sheng(o,t)?[90,'生體','外在的人事來滋養你，有人幫忙，得來不費力']:ke(t,o)?[66,'被體所剋','你制得住這件事，要花力氣，但會成']:sheng(t,o)?[42,'洩體之氣','你一直在付出，成本會比預期高']:[24,'剋體','事情壓著你，硬碰會受傷']};
  const r=rel(Y[2]),r2=rel(B[2]),i=hexIndex(b),j=hexIndex(b2),k=hexIndex(hu);
  const mw=zhiWx(lunarOf(new Date(ctx.ts)).getMonthInGanZhiExact()[1]),season=mw===T[2]||sheng(mw,T[2])?8:ke(mw,T[2])?-8:0;
  const score=clamp(r[0]*.5+r2[0]*.3+HEX[i][1]*.2+season);const dt=hexText(i,ctx.d);
  return {title:`${HEX[i][0]} 之 ${HEX[j][0]}`,score,book:[['hex',i],['hex',j]],
    art:`<div class="hexpair three"><figure>${art.hex(b,[mv])}<figcaption>本卦</figcaption></figure><figure>${art.hex(hu,[])}<figcaption>互卦</figcaption></figure><figure>${art.hex(b2,[])}<figcaption>變卦</figcaption></figure></div>`,
    quote:[CLASSIC[i][4][mv]],quoteNote:`動在第 ${mv+1} 爻`,
    sections:[{h:'體用關係',t:`代表你的體卦是${T[0]}（${T[1]}，屬${WX[T[2]]}），代表事情的用卦是${Y[0]}（${Y[1]}，屬${WX[Y[2]]}）。用卦${r[1]}：${r[2]}。`},
      {h:'過程與結果',t:`中間的過程看互卦${HEX[k][0]}：${HEX[k][2]}<br>最後變成${B[0]}，${r2[1]}：${r2[2]}。${season>0?'這個月的節氣正好助你一臂之力。':season<0?'這個月的節氣對你不利，延後會比較輕鬆。':''}`},
      {h:'卦意',t:HEX[i][2]+(dt?`<br>${dt}`:'')},
      ctx.d==='lost'?{h:'往哪裡找',t:`用卦在${Y[3]}方，先從所在位置的${Y[3]}找起；變卦指向${B[3]}方，可當第二順位。`}:{h:'方位與數字',t:`用卦方位${Y[3]}，相關數字 ${Y[4]} 與 ${B[4]}，可當時間或數量的參考。`}],
    facts:[['起卦',c.time?'以當下時間':`報數 ${c.a}、${c.b}`]]};
}

/* ---------- 小六壬 ---------- */
export function castLiuren(d=new Date()){const L=lunarOf(d);return {m:Math.abs(L.getMonth()),d:L.getDay(),h:hourZhi(d.getHours())+1}}
export function readLiuren(c,ctx){
  const a=(c.m-1)%6,b=(a+c.d-1)%6,e=(b+c.h-1)%6,R=LIUREN[e],col={love:4,people:4,work:5,study:5,decide:5,money:6,home:6,health:7,lost:8,travel:9}[ctx.d];
  return {title:R[0],score:clamp(R[1]*.8+LIUREN[b][1]*.15+LIUREN[a][1]*.05),book:[['liuren',e]],art:art.liuren([a,b,e],LIUREN.map(x=>x[0])),
    sections:[{h:'落在哪一宮',t:R[3]},...(col?[{h:'你問的這件事',t:R[col]}]:[]),
      {h:'事情的三個階段',t:`起因在${LIUREN[a][0]}，過程走到${LIUREN[b][0]}，結果落在${R[0]}。${LIUREN[b][1]>=R[1]+20?'過程比結果好看，別高興得太早。':R[1]>=LIUREN[b][1]+20?'先苦後甘，撐過中段就好。':'前後一致，照感覺走就好。'}`}],
    facts:[['起課',`農曆 ${c.m} 月 ${c.d} 日 ${ZHI[c.h-1]}時`],['五行方位',R[2].replace('・','，')]]};
}

/* ---------- 求籤・擲筊 ---------- */
export const throwMoon=()=>[rnd(2),rnd(2)];
export const moonName=t=>t[0]!==t[1]?'聖筊':t[0]?'陰筊':'笑筊'; // 0=平面朝上 1=凸面朝上
export function castLot(){return {n:rnd(60)}}
export function readLot(c,ctx){const l=LOTS[c.n],p=l[1].split(' ');
  return {title:`第${c.n+1}籤 ${l[0]}`,score:l[2],book:[['lot',c.n]],art:art.lotSlip(c.n+1,l[0],p),
    sections:[{h:'籤詩的意思',t:l[3]}],facts:[['籤序',`第 ${c.n+1} 籤，${l[0]}`],['擲筊','聖筊確認']]}}
export const castMoon=ab=>({t:[...Array(ab?6:3)].map(throwMoon)});
const moonScore=t=>{const n=t.map(moonName),s=n.filter(x=>x==='聖筊').length,y=n.filter(x=>x==='陰筊').length;return s===3?92:s===2?75:s===1?(y===2?36:50):y>=2?20:44};
export function readMoon(c,ctx){
  const g=[c.t.slice(0,3),c.t.slice(3)],S=g.filter(x=>x.length).map(moonScore),nm=t=>t.map(moonName).join('、');
  if(ctx.ab&&g[1].length){const d=S[0]-S[1],w=d>=0?0:1;return {title:d?`偏向${ctx.ab[w]}`:'兩邊都可以',plain:1,score:Math.max(...S),pick:d?w:-1,art:art.moons(c.t),
    sections:[{h:ctx.ab[0],raw:1,t:`${nm(g[0])}。${moonText(S[0])}`},{h:ctx.ab[1],raw:1,t:`${nm(g[1])}。${moonText(S[1])}`}]}}
  return {title:({92:'連得三聖筊',75:'兩次聖筊',50:'一次聖筊',36:'多為陰筊',20:'神明不允',44:'笑而不答'})[S[0]],score:S[0],art:art.moons(c.t),
    sections:[{h:'神明怎麼回答',t:`三次依序是${nm(c.t)}。${moonText(S[0])}`},{h:'怎麼看',t:'聖筊是同意，笑筊是問題還不夠清楚或時機未到，陰筊是不贊成。得到笑筊時，把問題問得更具體，改天再來。'}]}}
const moonText=s=>s>=90?'三次都同意，非常明確，可以放心去做。':s>=70?'大致同意，有一個小地方還要再確認。':s>=44?'答案還沒有定，你的問題可能同時包含了兩件事。':'不太贊成，建議先停下來想想別的做法。';

/* ---------- 八字 ---------- */
const HIDE={子:'癸',丑:'己癸辛',寅:'甲丙戊',卯:'乙',辰:'戊乙癸',巳:'丙庚戊',午:'丁己',未:'己丁乙',申:'庚壬戊',酉:'辛',戌:'戊辛丁',亥:'壬甲'};
export function shishen(day,g){const a=ganWx(day),b=ganWx(g),same=GAN.indexOf(day)%2===GAN.indexOf(g)%2;
  return a===b?(same?'比肩':'劫財'):sheng(a,b)?(same?'食神':'傷官'):ke(a,b)?(same?'偏財':'正財'):ke(b,a)?(same?'七殺':'正官'):(same?'偏印':'正印')}
export function birthLunar(p){const[y,m,d]=p.date.split('-').map(Number),[h,mi]=p.time?p.time.split(':').map(Number):[12,0];return globalThis.Solar.fromYmdHms(y,m,d,h,mi,0).getLunar()}
export function bazi(p){const L=birthLunar(p),e=L.getEightChar(),pil=[e.getYear(),e.getMonth(),e.getDay(),...(p.time?[e.getTime()]:[])],day=pil[2][0],w=[0,0,0,0,0];
  pil.forEach((x,i)=>{w[ganWx(x[0])]+=10;const h=[...HIDE[x[1]]],r=h.length===1?[10]:h.length===2?[7,3]:[6,3,1];h.forEach((g,k)=>w[ganWx(g)]+=r[k]*(i===1?2.4:1))});
  const sum=w.reduce((a,b)=>a+b),me=ganWx(day),sup=(w[me]+w[(me+4)%5])/sum,lv=sup>.53?'身強':sup<.42?'身弱':'中和';
  const fav=lv==='身強'?[(me+1)%5,(me+2)%5,(me+3)%5]:lv==='身弱'?[(me+4)%5,me]:[0,1,2,3,4].sort((a,b)=>w[a]-w[b]).slice(0,2);
  return {L,e,pil,day,w:w.map(x=>x/sum*100),me,lv,sup,fav,sx:SX[zi(L.getYearZhi())],yz:L.getYearZhi()}}
export function gzScore(B,gz,d,sex){const a=ganWx(gz[0]),b=zhiWx(gz[1]),g=shishen(B.day,gz[0]);let s=54+(B.fav.includes(a)?13:-10)+(B.fav.includes(b)?14:-10);
  if(chong(B.pil[2][1],gz[1]))s-=8;if(he(B.pil[2][1],gz[1]))s+=6;
  const on={money:['正財','偏財'],work:['正官','正印','七殺'],study:['正印','偏印','食神'],love:sex==='男'?['正財','偏財']:['正官','七殺'],people:['比肩','正印'],health:['正印','食神']}[d];if(on&&on.includes(g))s+=6;
  if(d==='health'&&(g==='七殺'||g==='傷官'))s-=5;return clamp(s,14,95)}
export function taisui(yz,tz){const a=zi(yz),b=zi(tz);const xing={0:3,3:0,2:5,5:8,8:2,1:10,10:7,7:1},hai=(a+b)%12===7,po={0:9,9:0,3:6,6:3,2:11,11:2,5:8,8:5,4:1,1:4,7:10,10:7};
  if(a===b)return '值太歲，這年凡事多一分低調，把規律守好。';if((a+6)%12===b)return '沖太歲，變動多，主動求變勝過被動應付。';
  const r=[];if(xing[a]===b)r.push('刑');if(hai)r.push('害');if(po[a]===b)r.push('破');return r.length?`${r.join('、')}太歲，留意人際與文書上的小摩擦。`:he(yz,tz)?'與太歲六合，這年人緣與助力特別好。':'與太歲沒有沖犯，平穩度過。'}
const monthTrend=(ctx,f)=>isYear(ctx)?months(ctx).map((d,i)=>[`${i+1}月`,f(d,i)]):null;
const bestMonths=t=>{const s=[...t].sort((a,b)=>b[1]-a[1]);return `走勢最高的是 ${s.slice(0,3).map(x=>x[0]).join('、')}，適合安排重要的事；${s.slice(-2).map(x=>x[0]).join('、')}偏低，留一點餘裕。`};
export {bestMonths};
export function readBazi(c,ctx){
  const p=ctx.p,B=bazi(p),t=target(ctx),L=lunarOf(t,1),Y=L.getYearInGanZhiExact(),scope=ctx.span==='day'||ctx.span==='tomorrow'?'日':ctx.span==='month'?'月':'年';
  const gz=scope==='日'?L.getDayInGanZhiExact():scope==='月'?L.getMonthInGanZhiExact():Y,g=shishen(B.day,gz[0]),G=GODS[g],g2=shishen(B.day,HIDE[gz[1]][0]);
  const yun=B.e.getYun(p.sex==='男'?1:0).getDaYun(),cur=yun.find(x=>x.getStartYear()<=t.getFullYear()&&x.getEndYear()>=t.getFullYear()&&x.getGanZhi()),dy=cur&&cur.getGanZhi();
  let score=gzScore(B,gz,ctx.d,p.sex);const ds=dy?gzScore(B,dy,ctx.d,p.sex):score,ys=gzScore(B,Y,ctx.d,p.sex);
  const self=ctx.d==='self';if(self)score=clamp(100-Math.abs(B.sup-.48)*110,45,92);else if(scope==='年')score=clamp(score*.65+ds*.35);else score=clamp(score*.75+ys*.25);
  const col={love:2,people:2,work:3,study:3,decide:3,money:4,home:4,health:5}[ctx.d],trend=self?null:monthTrend(ctx,d=>gzScore(B,lunarOf(d,1).getMonthInGanZhiExact(),ctx.d,p.sex)),dm=DAYMASTER[B.day];
  const low=[0,1,2,3,4].sort((a,b)=>B.w[a]-B.w[b])[0],organs=['肝膽與筋骨','心血管與眼睛','脾胃','肺與皮膚','腎與泌尿'];
  return {title:self?`${B.day}${WX[B.me]}日主，像${dm[0]}`:`${gz}${scope}，${g}當令`,score,trend,art:art.pillars(B,shishen)+art.wuxing(B.w,B.fav),
    sections:[{h:`你是${B.day}${WX[B.me]}`,t:`像${dm[0]}。${dm[1]}`},
      ...(self?[]:[{h:`${SPANS[ctx.span]==='不限時間'?'今年':SPANS[ctx.span]}的力量`,t:`${gz}${scope}對你是${g}，也就是「${G[0]}」。${G[1]}${col?`<br>${G[col]}`:''}${g2!==g?`<br>底下還藏著${g2}：${GODS[g2][1]}`:''}`}]),
      {h:'喜用五行',t:`五行比重算起來是${B.lv}，用${B.fav.map(x=>WX[x]).join('、')}來平衡最舒服。可以多接近${B.fav.map(x=>['綠色、植物、東方','紅色、陽光、南方','黃褐色、山與土地、居中的位置','白色、金屬、西方','黑藍色、水邊、北方'][x]).join('；')}。`},
      ...(trend?[{h:'一年走勢',t:bestMonths(trend)}]:[]),
      ...(ctx.d==='health'?[{h:'養生方向',t:`命局裡${WX[low]}最少，傳統上對應${organs[low]}，平常多照顧。`}]:[]),
      ...(dy&&!self?[{h:'目前的大運',t:`${cur.getStartYear()} 到 ${cur.getEndYear()} 年走${dy}運，主題是${shishen(B.day,dy[0])}：${GODS[shishen(B.day,dy[0])][1]}`}]:dy?[{h:'十年大運',t:`目前走${dy}運（${cur.getStartYear()} 到 ${cur.getEndYear()} 年），${GODS[shishen(B.day,dy[0])][1]}`}]:[]),
      ...(scope==='年'&&!self?[{h:'生肖與太歲',t:`你屬${B.sx}，${t.getFullYear()} 是${Y}年，${taisui(B.yz,Y[1])}`}]:[])],
    facts:[['八字',B.pil.join(' ')],['日主',`${B.day}${WX[B.me]}・${B.lv}`],['喜用',B.fav.map(x=>WX[x]).join('')]],note:(p.time?'':'沒有填出生時間，只用年月日三柱推算。')+'以鐘錶時間排盤，未換算真太陽時。'};
}

/* ---------- 紫微斗數 ---------- */
const PAL={general:'命宮',love:'夫妻',work:'官祿',study:'官祿',money:'財帛',health:'疾厄',people:'僕役',travel:'遷移',home:'田宅',decide:'命宮',self:'命宮'};
const LUCK={祿存:5,左輔:3,右弼:3,天魁:3,天鉞:3,文昌:3,文曲:3,天馬:2,擎羊:-4,陀羅:-4,火星:-3,鈴星:-3,地空:-4,地劫:-4},BR={廟:6,旺:5,得:3,利:2,平:0,不:-2,陷:-4};
export const timeIndex=t=>{const h=+t.split(':')[0];return h===0?0:h===23?12:Math.floor((h+1)/2)};
export const ziweiChart=p=>globalThis.iztro.astro.bySolar(p.date,timeIndex(p.time),p.sex,true,'zh-TW');
export function palScore(A,idx,mut){const one=i=>{let s=0;const P=A.palaces[i];P.majorStars.forEach(x=>{s+=BR[x.brightness]||0;if(x.mutagen)s+=HUA[x.mutagen][2]*.45});if(!P.majorStars.length)s-=2;P.minorStars.forEach(x=>{s+=LUCK[x.name]||0;if(x.mutagen)s+=HUA[x.mutagen][2]*.45});
    (mut||[]).forEach((n,k)=>{if([...P.majorStars,...P.minorStars].some(x=>x.name===n))s+=[9,6,6,-11][k]});return s};
  return clamp(48+one(idx)*1.5+(one((idx+4)%12)+one((idx+8)%12))*.45+one((idx+6)%12)*.6,14,96)}
export function readZiwei(c,ctx){
  const A=ziweiChart(ctx.p),t=target(ctx),H=A.horoscope(t,6),name=PAL[ctx.d]||'命宮',self=ctx.d==='self';
  const sc=self?null:ctx.span==='day'||ctx.span==='tomorrow'?H.daily:ctx.span==='month'?H.monthly:H.yearly,lab=self?'本命':sc===H.daily?'流日':sc===H.monthly?'流月':'流年';
  const natal=A.palaces.findIndex(x=>x.name===name),idx=sc?sc.palaceNames.indexOf(name):natal,P=A.palaces[idx],opp=A.palaces[(idx+6)%12],stars=P.majorStars.length?P.majorStars:opp.majorStars,borrow=!P.majorStars.length;
  const col={love:1,work:2,study:2,decide:2,money:3,home:3,health:4,people:5,travel:5}[ctx.d];
  const score=clamp(palScore(A,idx,sc&&sc.mutagen)*(self?1:.75)+(self?0:palScore(A,natal,null)*.25)),find=n=>A.palaces.findIndex(q=>[...q.majorStars,...q.minorStars].some(x=>x.name===n));
  const hua=sc?sc.mutagen.map((n,k)=>{const i=find(n);if(i<0)return null;const f=sc.palaceNames[i];return `<li><b class="hua h${k}">${'祿權科忌'[k]}</b>${n}化${'祿權科忌'[k]}入${lab}${f==='命宮'?f:f+'宮'}：${HUA_PAL[f][k]}。</li>`}).filter(Boolean):[];
  const trend=self||!isYear(ctx)?null:months(ctx).map((d,i)=>{const m=A.horoscope(d,6).monthly;return [`${i+1}月`,palScore(A,m.palaceNames.indexOf(name),m.mutagen)]});
  const mins=P.minorStars.map(x=>x.name),good=mins.filter(x=>LUCK[x]>0),bad=mins.filter(x=>LUCK[x]<0),dec=H.decadal,di=dec.palaceNames.indexOf(name),dS=A.palaces[di].majorStars,pn=name==='命宮'?name:name+'宮';
  return {title:`${lab}${pn}，${borrow?'借':''}${stars.map(s=>s.name).join('')}${stars.length?'坐守':''}`,score,trend,art:art.ziwei(A,idx,sc,lab),
    sections:[{h:`${pn}的主星`,t:(borrow?`${P.heavenlyStem}${P.earthlyBranch}宮沒有主星，借對宮來看，表示這方面比較受環境影響。<br>`:'')+stars.map(s=>`${s.name}${s.brightness?`（${s.brightness}）`:''}：${MAJORS[s.name][0]}${col?MAJORS[s.name][col]:''}`).join('<br>')},
      ...(good.length||bad.length?[{h:'同宮的輔星',t:`${good.length?`有${good.join('、')}相助，容易得到貴人與資源。`:''}${bad.length?`也有${bad.join('、')}，過程會有波折，放慢一點就能化解。`:''}`}]:[]),
      ...(hua.length?[{h:`${lab}四化`,t:`<ul class="huas">${hua.join('')}</ul>`}]:[]),
      ...(trend?[{h:'一年走勢',t:bestMonths(trend)}]:[]),
      ...(self?[{h:'身宮與格局',t:`身宮落在${A.palaces.find(x=>x.isBodyPalace).name}，中年以後的重心會往這裡移。五行局是${A.fiveElementsClass}，命主${A.soul}、身主${A.body}。`}]:[{h:'大限背景',t:`目前的十年大限走${dec.heavenlyStem}${dec.earthlyBranch}，大限${pn}${dS.length?`由${dS.map(x=>x.name).join('、')}坐守，${MAJORS[dS[0].name][0]}`:'沒有主星，彈性大，跟著環境調整就好。'}`}])],
    facts:[['農曆生日',A.lunarDate],['四柱',A.chineseDate],['五行局',A.fiveElementsClass]],note:'以鐘錶時間排盤，未換算真太陽時。'};
}

/* ---------- 擇日・黃曆 ---------- */
export const EVENTS=[['入宅搬家','入宅','移徙'],['結婚登記','嫁娶','纳采'],['開市開工','开市','开业'],['簽約交易','立券','交易'],['出行旅遊','出行'],['動土裝潢','动土','修造'],['安床','安床'],['提親訂婚','纳采','订盟'],['看診療養','求医','治病'],['祭祀祈福','祈福','祭祀'],['理髮','理发'],['開車交車','出行','交车']];
const JC={建:0,除:4,满:2,平:-2,定:5,执:1,破:-14,危:-2,成:8,收:2,开:7,闭:-5};
export function readDate(c,ctx){
  const ev=EVENTS[c.ev],days=[],sx=ctx.p&&zi(birthLunar(ctx.p).getYearZhi());
  for(let i=1;i<=90;i++){const d=new Date(c.from[0],c.from[1]-1,c.from[2]+i,12),w=d.getDay();if(c.wk&&w!==0&&w!==6)continue;
    const L=lunarOf(d),yi=L.getDayYi(),ji=L.getDayJi(),m=ev.slice(1).filter(x=>yi.includes(x));if(!m.length||ev.slice(1).some(x=>ji.includes(x))||ji.includes('诸事不宜'))continue;
    const hd=L.getDayTianShenLuck()==='吉',jc=L.getZhiXing(),z=L.getDayZhi(),cl=sx!=null&&(zi(z)+6)%12===sx;if(cl||jc==='破')continue;
    let s=58+m.length*6+(hd?14:-6)+(JC[jc]||0);if(sx!=null&&(zi(z)+sx)%12===1)s+=8;
    const hs=L.getTimes().slice(1,12).filter(t=>t.getTianShenLuck()==='吉').map(t=>t.getZhi()).filter(z=>'辰巳午未申'.includes(z));
    days.push({d,s:clamp(s,20,96),lunar:tr(`${L.getMonthInChinese()}月${L.getDayInChinese()}`),gz:L.getDayInGanZhi(),hd,jc:tr(jc),chong:SX[(zi(z)+6)%12],yi:yi.map(tr),hs})}
  days.sort((a,b)=>b.s-a.s||a.d-b.d);const top=days.slice(0,6);const f=d=>`${d.getMonth()+1} 月 ${d.getDate()} 日`;
  return {title:top.length?`${f(top[0].d)}最合適`:'這段期間沒有合適的日子',plain:1,score:top.length?top[0].s:40,art:'',
    sections:top.length?[{h:`${ev[0]}的六個好日子`,t:`<ol class="days">${top.map(x=>`<li><b>${f(x.d)}<small>週${'日一二三四五六'[x.d.getDay()]}</small></b><span>農曆${x.lunar}，${x.gz}日，${x.jc}日${x.hd?'，黃道吉日':''}<br>宜${x.yi.slice(0,5).join('、')}<br>沖${x.chong}${x.hs.length?`，吉時${x.hs.map(z=>`${z}時`).join('、')}`:''}</span></li>`).join('')}</ol>`},
      {h:'怎麼挑出來的',t:`看了未來 90 天，留下黃曆寫著宜「${ev.slice(1).map(tr).join('、')}」的 ${days.length} 天，避開破日${ctx.p?'與沖你生肖的日子':''}，再依黃道日與建除十二神排序。${ctx.p?'':'填了生日之後，會自動避開沖你生肖的日子。'}`}]:[{h:'可以怎麼做',t:'取消「只看週末」，或過一段時間再查。'}]};
}
export const almanac=d=>{const L=lunarOf(d,1),z=L.getDayZhi(),w=zhiWx(z),col=['綠、青','紅、紫、粉','黃、棕、米','白、金、銀','黑、藍、灰'];
  return {duty:SX[zi(z)],lunar:tr(`${L.getMonthInChinese()}月${L.getDayInChinese()}`),y:L.getYearInGanZhi(),m:L.getMonthInGanZhiExact(),day:L.getDayInGanZhi(),sx:SX[zi(L.getYearZhi())],yi:L.getDayYi().map(tr),ji:L.getDayJi().map(tr),
    cai:tr(L.getDayPositionCaiDesc()),xi:tr(L.getDayPositionXiDesc()),chong:SX[(zi(z)+6)%12],jq:tr(L.getPrevJieQi(true).getName()),next:tr(L.getNextJieQi().getName()),nextDate:L.getNextJieQi().getSolar().toYmd(),
    hours:L.getTimes().slice(1,12).filter(t=>t.getTianShenLuck()==='吉').map(t=>t.getZhi()),color:col[(w+1)%5],color2:col[w]}};
