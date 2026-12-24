import {clamp,rnd,sample,hash,target,months,isYear,YMD} from './lib.js';
import {CARDS,SUITS} from './data/tarot.js';
import RUNES from './data/runes.js';
import {SIGNS,SIGN_TXT,PLANETS,TRANSIT,NUM,CYCLE} from './data/stars.js';
import {bestMonths} from './east.js';
import * as art from './art.js';

/* ---------- 塔羅 ---------- */
export const SPREADS={
 one:{name:'單張指引',pos:['給你的訊息'],w:[1]},
 three:{name:'時間之流',pos:['過去','現在','未來'],w:[.15,.35,.5]},
 rel:{name:'關係牌陣',pos:['你的狀態','對方的狀態','你們的現況','阻礙','走向'],w:[.12,.2,.2,.13,.35]},
 two:{name:'二擇一',pos:['你的現況','A 的過程','A 的結果','B 的過程','B 的結果'],w:[]},
 year:{name:'年度十二月',pos:['年度主題','1 月','2 月','3 月','4 月','5 月','6 月','7 月','8 月','9 月','10 月','11 月','12 月'],w:[.28,...Array(12).fill(.06)]},
 cross:{name:'凱爾特十字',pos:['現況','挑戰','根源','過去','目標','近期發展','你的態度','外在環境','希望與恐懼','結果'],w:[.12,.08,.06,.05,.08,.12,.08,.08,.05,.28]}};
export const spreadFor=ctx=>ctx.ab?['two']:isYear(ctx)&&ctx.d==='general'?['year','three','one','cross']:ctx.d==='love'?['rel','three','one','cross']:ctx.span==='day'||ctx.span==='tomorrow'?['one','three','cross']:['three','cross','one'];
export const castTarot=(sp,ids)=>({sp,c:(ids||sample(78,SPREADS[sp].pos.length)).map(i=>[i,rnd(100)<38?1:0])});
const fitSuit={love:1,people:1,work:0,travel:0,decide:2,study:2,money:3,home:3,health:3};
export function readTarot(c,ctx){
  const S=SPREADS[c.sp],L=c.c.map(([i,r])=>({...CARDS[i],r,s:CARDS[i].score[r]})),td={study:'work',people:'love',home:'money'}[ctx.d]||ctx.d;
  const say=k=>k.text[k.r]+(k.major&&!k.r&&k.topic[td]?`${k.topic[td]}`:'')+(!k.major&&k.suit===fitSuit[ctx.d]?`${SUITS[k.suit].name}管${SUITS[k.suit].about}，正好回應你的問題。`:'');
  const lab=k=>`${k.name}・${k.r?'逆位':'正位'}`,maj=L.filter(k=>k.major).length,rev=L.filter(k=>k.r).length,cnt=[0,1,2,3].map(s=>L.filter(k=>k.suit===s).length),top=cnt.indexOf(Math.max(...cnt));
  const mix=L.length<3?'':[maj>=L.length/2?'大牌很多，這件事的影響比你想的深遠。':maj===0?'全是小牌，屬於日常層面，靠行動就能改變。':'',cnt[top]>=Math.max(2,L.length*.4)?`${SUITS[top].name}特別多，重點落在${SUITS[top].about}。`:'',rev>=L.length*.6?'逆位偏多，能量還卡在心裡，先處理內在再處理外在。':rev===0?'全部正位，能量很順。':''].filter(Boolean).join('');
  const cards=art.spread(c.sp,L.map((k,i)=>({k,pos:ctx.ab?S.pos[i].replace(/^[AB] /,m=>ctx.ab[m[0]==='A'?0:1]):S.pos[i]}))),book=c.c.map(x=>['tarot',x[0]]);
  if(c.sp==='two'){const a=L[1].s*.35+L[2].s*.65,b=L[3].s*.35+L[4].s*.65,d=a-b,ab=ctx.ab||['選項 A','選項 B'];
    return {title:Math.abs(d)<5?'兩邊勢均力敵':`偏向${ab[d>0?0:1]}`,plain:1,pick:Math.abs(d)<5?-1:d>0?0:1,score:clamp(Math.max(a,b)),art:cards,book,
      sections:[{h:'你的現況',t:`${lab(L[0])}：${say(L[0])}`},{h:ab[0],raw:1,t:`過程是${lab(L[1])}：${say(L[1])}<br>結果是${lab(L[2])}：${say(L[2])}`},{h:ab[1],raw:1,t:`過程是${lab(L[3])}：${say(L[3])}<br>結果是${lab(L[4])}：${say(L[4])}`},...(Math.abs(d)<5?[{h:'難分高下時',t:'兩邊的分數很接近，代表選哪個都走得下去。問問自己，哪一個落空時你會比較失落？'}]:[])]}}
  const score=clamp(L.reduce((s,k,i)=>s+k.s*S.w[i],0)),last=L[L.length-1],lead=c.sp==='year'?L[0]:last;
  const trend=c.sp==='year'?L.slice(1).map((k,i)=>[`${i+1}月`,k.s]):null;
  return {title:c.sp==='one'?lab(L[0]):`${S.name}，${c.sp==='year'?'主題':'結果'}是${lead.name}${lead.r?'逆位':''}`,score,trend,art:cards,book,
    sections:[...(mix?[{h:'整體牌面',t:mix}]:[]),...(trend?[{h:'一年走勢',t:bestMonths(trend)}]:[]),...L.map((k,i)=>({h:`${S.pos[i]}：${lab(k)}`,t:say(k)}))]};
}

/* ---------- 盧恩 ---------- */
export const castRunes=(n,ids)=>({r:(ids||sample(24,n)).map(i=>[i,RUNES[i][5]!==null&&rnd(100)<40?1:0])});
export function readRunes(c,ctx){
  const L=c.r.map(([i,r])=>({i,r,x:RUNES[i],s:RUNES[i][4+r],t:RUNES[i][6+r]})),book=c.r.map(x=>['rune',x[0]]),nm=k=>`${k.x[1]}${k.r?'（逆位）':''}`;
  const pos=ctx.ab?ctx.ab:L.length===1?['當下的指引']:['處境','阻礙','建議'],a=art.runes(L.map((k,i)=>({...k,pos:pos[i]})));
  const sections=L.map((k,i)=>({h:ctx.ab?pos[i]:`${pos[i]}：${nm(k)}`,raw:!!ctx.ab,t:`${ctx.ab?nm(k)+'，':''}象徵${k.x[3].replace('・','與')}。${k.t}`}));
  if(ctx.ab){const d=L[0].s-L[1].s;return {title:Math.abs(d)<5?'兩邊勢均力敵':`偏向${ctx.ab[d>0?0:1]}`,plain:1,pick:Math.abs(d)<5?-1:d>0?0:1,score:Math.max(L[0].s,L[1].s),art:a,book,sections}}
  return {title:L.length===1?nm(L[0]):L.map(nm).join('、'),score:clamp(L.length===1?L[0].s:L[0].s*.35+L[1].s*.15+L[2].s*.5),art:a,book,sections}}

/* ---------- 西洋星盤 ---------- */
export const CITIES={臺北:[25.04,121.56,'Asia/Taipei'],桃園:[24.99,121.3,'Asia/Taipei'],臺中:[24.15,120.67,'Asia/Taipei'],臺南:[22.99,120.21,'Asia/Taipei'],高雄:[22.62,120.3,'Asia/Taipei'],花蓮:[23.98,121.6,'Asia/Taipei'],臺東:[22.76,121.14,'Asia/Taipei'],澎湖:[23.57,119.58,'Asia/Taipei'],金門:[24.43,118.32,'Asia/Taipei'],香港:[22.3,114.17,'Asia/Hong_Kong'],澳門:[22.2,113.54,'Asia/Macau'],上海:[31.23,121.47,'Asia/Shanghai'],北京:[39.9,116.4,'Asia/Shanghai'],廣州:[23.13,113.26,'Asia/Shanghai'],新加坡:[1.35,103.82,'Asia/Singapore'],吉隆坡:[3.14,101.69,'Asia/Kuala_Lumpur'],東京:[35.68,139.69,'Asia/Tokyo'],首爾:[37.57,126.98,'Asia/Seoul'],曼谷:[13.76,100.5,'Asia/Bangkok'],胡志明市:[10.82,106.63,'Asia/Ho_Chi_Minh'],倫敦:[51.51,-.13,'Europe/London'],巴黎:[48.86,2.35,'Europe/Paris'],雪梨:[-33.87,151.21,'Australia/Sydney'],紐約:[40.71,-74.01,'America/New_York'],洛杉磯:[34.05,-118.24,'America/Los_Angeles'],溫哥華:[49.28,-123.12,'America/Vancouver']};
export function zoned(date,time,tz){ // 當地時間 → UTC（含歷史日光節約時間）
  const[y,m,d]=date.split('-').map(Number),[h,mi]=(time||'12:00').split(':').map(Number),want=Date.UTC(y,m-1,d,h,mi);let u=want;
  const f=new Intl.DateTimeFormat('en-US',{timeZone:tz,hourCycle:'h23',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',second:'numeric'});
  for(let i=0;i<2;i++){const o=Object.fromEntries(f.formatToParts(new Date(u)).map(x=>[x.type,+x.value]));u+=want-Date.UTC(o.year,o.month-1,o.day,o.hour,o.minute,o.second)}return new Date(u)}
const N=x=>((x%360)+360)%360;
export function lon(b,date){const A=globalThis.Astronomy,t=A.MakeTime(date);if(b==='Moon')return N(A.EclipticGeoMoon(t).lon);if(b==='Sun')return N(A.SunPosition(t).elon);
  const v=A.GeoVector(b,t,true),r=A.RotateVector(A.Rotation_EQJ_ECT(t),v);return N(Math.atan2(r.y,r.x)*180/Math.PI)}
export function ascendant(date,la,lo){const A=globalThis.Astronomy,t=A.MakeTime(date),e=A.e_tilt(t).tobl*Math.PI/180,th=(A.SiderealTime(t)*15+lo)*Math.PI/180,f=la*Math.PI/180;
  return N(Math.atan2(Math.cos(th),-(Math.sin(th)*Math.cos(e)+Math.tan(f)*Math.sin(e)))*180/Math.PI)}
export const sign=l=>Math.floor(l/30);
const PS=Object.keys(PLANETS),ASP=[[0,'合相',0],[60,'六分相',1],[90,'四分相',-1],[120,'三分相',1.2],[180,'對分相',-1]];
const FOCUS={love:['Venus','Moon','Mars'],people:['Mercury','Venus'],work:['Sun','Saturn','Mars'],study:['Mercury','Saturn'],money:['Venus','Jupiter'],health:['Sun','Mars','Moon'],travel:['Mercury','Jupiter'],home:['Moon','Saturn']};
const GOOD={Venus:1,Jupiter:1.2,Sun:.5,Moon:.4,Mercury:.4,Mars:-.5,Saturn:-.8,Uranus:-.4,Neptune:-.5,Pluto:-.6};
function aspects(nat,tr,d,big){const out=[];for(const a in tr)for(const b in nat){const diff=Math.abs(((tr[a]-nat[b]+540)%360)-180);for(const[deg,nm,sg]of ASP){const o=Math.abs(diff-deg),mx=a==='Moon'?5:big?4:3;if(o<=mx){const g=sg||GOOD[a],f=(FOCUS[d]||[]).includes(b)?1.7:1,k=(1-o/mx)*f*(a==='Moon'?.7:1)*(b==='Asc'?1.1:1);out.push({a,b,nm,o,g,k,v:g*k*9})}}}
  return out.sort((x,y)=>y.k-x.k)}
const scoreAsp=l=>clamp(56+l.reduce((s,x)=>s+x.v,0)*.95,18,95);
export function natal(p){const c=CITIES[p.city]||CITIES['臺北'],u=zoned(p.date,p.time,c[2]),n={};PS.forEach(b=>n[b]=lon(b,u));if(p.time&&CITIES[p.city])n.Asc=ascendant(u,c[0],c[1]);return {n,u}}
export function readAstro(c,ctx){
  const p=ctx.p,{n}=natal(p),t=target(ctx),yr=isYear(ctx)||ctx.span==='none',self=ctx.d==='self',set=yr?['Jupiter','Saturn','Uranus','Neptune','Pluto']:['Sun','Moon','Mercury','Venus','Mars','Jupiter','Saturn'];
  const at=(d,s)=>Object.fromEntries(s.map(b=>[b,lon(b,d)])),noon=ctx.span==='day'?t:new Date(...[t.getFullYear(),t.getMonth(),t.getDate(),12]),when=ctx.span==='none'?new Date(ctx.ts):noon;
  const base={};['Sun','Moon','Mercury','Venus','Mars','Jupiter','Saturn','Asc'].forEach(k=>{if(n[k]!=null)base[k]=n[k]});
  let trend=null,asp=[],tr=at(when,set);
  if(isYear(ctx)&&!self){const all={};trend=months(ctx).map((d,i)=>{const l=aspects(base,at(d,['Mars',...set]),ctx.d,1);l.filter(x=>x.a!=='Mars').forEach(x=>{const k=x.a+x.b+x.nm;(all[k]=all[k]||{...x,m:[]}).m.push(i+1);if(x.k>all[k].k)all[k]={...x,m:all[k].m}});return [`${i+1}月`,scoreAsp(l)]});asp=Object.values(all).sort((x,y)=>y.k*y.m.length-x.k*x.m.length)}
  else asp=aspects(base,tr,ctx.d,yr);
  const score=self?78:trend?clamp(trend.reduce((s,x)=>s+x[1],0)/12):scoreAsp(asp),nmN=b=>b==='Asc'?'上升點':PLANETS[b][0],ab=b=>b==='Asc'?'外在形象':PLANETS[b][1];
  const retro=['Mercury','Venus','Mars'].filter(b=>{const x=lon(b,new Date(+when-864e5)),y=lon(b,new Date(+when+864e5));return ((y-x+540)%360)-180<0});
  const say=x=>`<li><b>${PLANETS[x.a][0]}${x.nm}本命${nmN(x.b)}</b>${x.m?`<small>${x.m.length>1?`${x.m[0]} 到 ${x.m[x.m.length-1]} 月間`:`${x.m[0]} 月`}</small>`:''}<br>${TRANSIT[x.a][x.g>=0?0:1]}，影響你的${ab(x.b)}。</li>`;
  const big=['Sun','Moon',...(n.Asc!=null?['Asc']:[])].map(b=>`${b==='Asc'?'上升':PLANETS[b][0]}在${SIGNS[sign(n[b])]}：${SIGN_TXT[sign(n[b])]}。`).join('<br>');
  const hr=[0,0,0,0];PS.slice(0,7).forEach(b=>hr[sign(n[b])%4]+=b==='Sun'||b==='Moon'?2:1);const el=hr.indexOf(Math.max(...hr));
  return {title:self?`太陽${SIGNS[sign(n.Sun)]}・月亮${SIGNS[sign(n.Moon)]}${n.Asc!=null?`・上升${SIGNS[sign(n.Asc)]}`:''}`:asp.length?`${PLANETS[asp[0].a][0]}${asp[0].nm}你的${nmN(asp[0].b)}`:'星空平靜，沒有緊密相位',score,trend,
    art:art.wheel(n,self?null:tr),
    sections:[{h:'你的本命三要素',t:big+(p.time?'':'<br>沒有填出生時間，月亮以正午推算，可能差一個星座；上升星座需要時間才能計算。')},
      ...(self?[{h:'感情、行動與思考',t:['Venus','Mars','Mercury'].map(b=>`${PLANETS[b][0]}${SIGNS[sign(n[b])]}：${PLANETS[b][1]}的方式是${SIGN_TXT[sign(n[b])]}。`).join('<br>')},{h:'元素重心',t:['火元素最多，靠熱情前進，記得留燃料。','土元素最多，務實可靠，偶爾讓自己冒一點險。','風元素最多，靠思考與交流活著，別忘了身體。','水元素最多，感受力強，需要安靜的時間復原。'][el]}]:[{h:'影響最大的行運',t:asp.length?`<ul class="huas">${asp.slice(0,5).map(say).join('')}</ul>`:'目前沒有緊密的行運相位，日子由你自己決定。'}]),
      ...(trend?[{h:'一年走勢',t:bestMonths(trend)}]:[]),
      ...(!self&&!trend&&retro.length?[{h:'逆行中的行星',t:retro.map(b=>`${PLANETS[b][0]}逆行，與${PLANETS[b][1]}有關的事適合回顧，不急著開新的。`).join('<br>')}]:[])]};
}

/* ---------- 生命靈數 ---------- */
const dsum=s=>[...String(s)].reduce((a,c)=>a+(+c||0),0);
export const reduce=(x,m)=>{while(x>9&&!(m&&(x===11||x===22||x===33)))x=dsum(x);return x};
export function readNumber(c,ctx){
  const[y,m,d]=ctx.p.date.split('-').map(Number),total=dsum(`${y}${m}${d}`),life=reduce(total,1),bd=reduce(d,1),t=target(ctx),PY=reduce(m+d+dsum(t.getFullYear())),PM=reduce(PY+t.getMonth()+1),PD=reduce(PM+dsum(t.getDate()));
  const self=ctx.d==='self',sc=ctx.span==='day'||ctx.span==='tomorrow'?['個人日',PD]:ctx.span==='month'?['個人月',PM]:['個人年',PY],C=CYCLE[sc[1]],trend=isYear(ctx)&&!self?[...Array(12)].map((_,i)=>[`${i+1}月`,CYCLE[reduce(PY+i+1)][1]]):null;
  const match={love:[2,6,3],work:[1,8,4],money:[8,4],health:[7,6],study:[7,4],people:[2,3],travel:[5],home:[6,4]}[ctx.d],hit=match&&match.includes(sc[1]);
  return {title:self?`生命靈數 ${life}，${NUM[life][0]}`:`${sc[0]} ${sc[1]}，${C[0]}`,score:self?76:clamp(C[1]+(hit?8:0)),trend,art:art.numbers(life,[['生日數',bd],['個人年',PY],['個人月',PM],['個人日',PD]],ctx.p.date),
    sections:[{h:`你是 ${life} 號人`,t:`${NUM[life][0]}。${NUM[life][1]}`},...(self?[{h:`生日數 ${bd}`,t:`這是你隨身帶著的工具：${NUM[bd][0]}。${NUM[bd][1]}`},{h:'目前的位置',t:`今年是個人年 ${PY}，主題是${CYCLE[PY][0]}。${CYCLE[PY][2]}`}]:[{h:`${sc[0]} ${sc[1]}：${C[0]}`,t:C[2]+(hit?'這個數字正好對應你問的事，很適合推進。':'')},...(sc[0]!=='個人年'?[{h:`背景：個人年 ${PY}`,t:CYCLE[PY][2]}]:[])]),...(trend?[{h:'一年走勢',t:bestMonths(trend)}]:[])],
    facts:[['算式',`${[...`${y}${m}${d}`].join('+')} = ${total}${total!==life?` → ${life}`:''}`]]};
}
