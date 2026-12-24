import {TOPICS,SPANS,METHODS,ADVICE,CRISIS,detect,grade,lvl} from './data/topics.js';
import * as E from './east.js';
import * as W from './west.js';
import * as art from './art.js';
import * as cute from './cute.js';
import {esc,hash,rnd,YMD,ymd,GAN,ZHI,SX} from './lib.js';
import {CARDS} from './data/tarot.js';
import RUNES from './data/runes.js';
import HEX from './data/hexagrams.js';
import CLASSIC from './data/iching-classic.js';
import LOTS from './data/lots.js';
import {LIUREN} from './data/stars.js';

const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const wait=ms=>new Promise(r=>setTimeout(r,calm?Math.min(ms,60):ms));
const store={get(k,d){try{return JSON.parse(localStorage.getItem('zhan12.'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('zhan12.'+k,JSON.stringify(v))}catch{}}};
const READ={yijing:E.readYijing,meihua:E.readMeihua,xiaoliuren:E.readLiuren,lot:E.readLot,moon:E.readMoon,ziwei:E.readZiwei,bazi:E.readBazi,date:E.readDate,tarot:W.readTarot,astro:W.readAstro,runes:W.readRunes,number:W.readNumber};
// 年底才問「今年」沒有意義，11 月起預設改看明年
if(new Date().getMonth()>=10)TOPICS.forEach(t=>{if(t.s==='year'){t.s='nextyear';t.q=t.q.map(q=>q.replace('今年','明年'))}else if(t.id==='home')t.q=t.q.map(q=>q.replace('今年','明年'))});
const M=id=>METHODS.find(m=>m.id===id),T=id=>TOPICS.find(t=>t.id===id);
let topic=T('today'),span='day',typed=false,run=0;
let people=store.get('people',[]),who=store.get('who',0),logs=store.get('logs',[]),seen=new Set(store.get('seen',[]));
const me=()=>people[who]||null;

/* ---- 需要時才載入排盤函式庫 ---- */
const libs={};const load=f=>libs[f]??=new Promise((ok,no)=>{const s=document.createElement('script');s.src=`vendor/${f}.min.js`;s.onload=ok;s.onerror=()=>{delete libs[f];no(new Error('排盤資料載入失敗，請檢查網路後再試一次。'))};document.head.append(s)});
const need=id=>id==='ziwei'?load('iztro'):id==='astro'?load('astronomy'):Promise.resolve();

/* ---- 首頁 ---- */
const chip=(name,id,label,on)=>`<label class="chip"><input type="radio" name="${name}" id="${name}-${id}" value="${id}"${on?' checked':''}><span>${label}</span></label>`;
const allowed=(m,t=topic)=>t.only?t.only.includes(m.id):m.id!=='date';
function ready(m){const p=me();return !m.b||(p&&(m.id!=='ziwei'||p.time))}
const best=()=>topic.rec.map(M).find(m=>ready(m))||M(topic.rec[0]);
function drawAsk(){
  $('#topics').innerHTML=TOPICS.map(t=>chip('topic',t.id,t.name,t===topic)).join('');
  $('#spans').innerHTML=Object.entries(SPANS).map(([k,v])=>chip('span',k,v,k===span)).join('');sync()}
const keeper=id=>`<svg viewBox="0 0 128 112" aria-hidden="true" font-family="'Noto Serif TC',serif"><g transform="translate(47 63) scale(1.16)">${cute.beast(cute.WHO[id],'')}</g><g transform="translate(70 56) scale(.54)">${art.icon(id)}</g></svg>`;
function sync(){
  $$('[name=topic]').forEach(i=>i.checked=i.value===topic.id);$$('[name=span]').forEach(i=>i.checked=i.value===span);
  const q=$('#q');if(!typed)q.value=topic.q[0];
  $('#samples').innerHTML=topic.q.slice(typed?0:1).map(x=>`<button type="button">${x}</button>`).join('');
  $('#abBox').hidden=!topic.ab;$('#spanBox').hidden=!!topic.only&&topic.id!=='lost'||topic.id==='lost';
  const b=best(),rec=topic.rec.slice(0,3);$('#goBtn').textContent=`用${b.name}起占`;$('#multiBtn').hidden=topic.rec.length<3;
  $('#recNote').textContent=rec.length>1?`黃色這${rec.length===2?'兩':'三'}種最適合問「${topic.name}」`:'';
  const order=[...topic.rec.map(M),...METHODS.filter(m=>!topic.rec.includes(m.id))];
  $('#grid').innerHTML=order.map(m=>`<button type="button" class="m${rec.includes(m.id)?' rec':''}" data-m="${m.id}"${allowed(m)?'':' disabled'}>${keeper(m.id)}<b>${m.name}</b><small>${allowed(m)?m.by:'不適合這類問題'}</small></button>`).join('');
  const n=$('#notice'),cr=CRISIS.test(q.value);n.hidden=!cr;
  if(cr)n.innerHTML='聽起來你現在很不好受。這件事不該交給占卜，請先找人說說話：臺灣可撥 <a href="tel:1925">1925 安心專線</a>（24 小時、免付費），或 <a href="tel:1995">1995 生命線</a>；有立即危險請撥 119。'}
function drawAlm(){const d=new Date(),a=E.almanac(d);
  $('#disc').innerHTML=cute.zodiac(a.jq,a.day[1]);
  $('#alm').innerHTML=`<div class="d">${cute.face(a.duty,'happy')}<b>${d.getDate()}</b><div>${d.getFullYear()} 年 ${d.getMonth()+1} 月，星期${'日一二三四五六'[d.getDay()]}<small>農曆${a.lunar}，${a.y}年 ${a.day}日，${a.jq}<br>今天${a.duty}值日</small></div></div>
  <div class="yj"><b>宜</b><span>${a.yi.slice(0,8).join('、')||'諸事平平'}</span></div><div class="yj j"><b>忌</b><span>${a.ji.slice(0,8).join('、')||'無'}</span></div><small>財神${a.cai}，喜神${a.xi}<br>沖${a.chong}，吉時${a.hours.join('')}</small>`}
$('#askForm').addEventListener('change',e=>{if(e.target.name==='topic'){topic=T(e.target.value);span=topic.s;typed=false;sync()}if(e.target.name==='span'){span=e.target.value;sync()}});
let tm;$('#q').addEventListener('input',()=>{typed=!!$('#q').value.trim();clearTimeout(tm);tm=setTimeout(()=>{const g=detect($('#q').value);if(typed&&g.id&&g.id!==topic.id){topic=T(g.id);span=g.span||topic.s}else if(g.span)span=g.span;sync()},450)});
$('#samples').addEventListener('click',e=>{if(e.target.tagName==='BUTTON'){typed=true;$('#q').value=e.target.textContent;sync()}});
$('#askForm').addEventListener('submit',e=>{e.preventDefault();start([best().id])});
$('#q').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing&&!e.shiftKey){e.preventDefault();$('#askForm').requestSubmit()}});
$('#grid').addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(b)start([b.dataset.m])});
$('#multiBtn').addEventListener('click',()=>start(topic.rec.map(M).filter(ready).slice(0,3).map(m=>m.id)));

/* ---- 起占流程 ---- */
const flat=s=>`<div class="host">${cute.cat()}</div><div class="table">${s}</div>`;
async function start(ids){
  const q=$('#q').value.trim()||topic.q[0];if(CRISIS.test(q)){sync();$('#notice').scrollIntoView({block:'center'});return}
  const ab=topic.ab?[$('#optA').value.trim()||'選項 A',$('#optB').value.trim()||'選項 B']:null,my=++run;
  const ctx={topic:topic.id,d:topic.d,span:topic.only?(topic.id==='self'||topic.id==='choose'||topic.id==='lost'||topic.id==='when'?'none':span):span,q,ab,p:me(),ts:Date.now()};
  show('cast');history.pushState(null,'','#cast');$('#result').innerHTML='';
  const again=logs.find(l=>l.q===q&&l.ids.join()===ids.join()&&ymd(new Date(l.ctx.ts))===ymd(new Date()));
  const head=m=>`<h1>${esc(q)}</h1><p class="by">${m?`${m.name}，${m.by}`:`三占合參：${ids.map(i=>M(i).name).join('、')}`}</p>${again?'<p class="notice">今天已經用同樣的方法問過這題了。古人說「初筮告，再三瀆，瀆則不告」，第一次的答案通常最準。</p>':''}`;
  const st=$('#stage');window.scrollTo(0,0);
  try{
    const casts=[];
    if(ids.length===1){const m=M(ids[0]);st.innerHTML=head(m)+'<div id="box"></div>';const c=await RIT[m.id]($('#box'),ctx,()=>my===run);if(my!==run||!c)return;casts.push(c);if(m.b)ctx.p=me();await need(m.id)}
    else{st.innerHTML=head()+flat(`<div class="spinner spin">${cute.zodiac(E.almanac(new Date()).jq,E.almanac(new Date()).day[1])}</div><p class="msg">心裡默念你的問題</p>`);await Promise.all([wait(2600),...ids.map(need)]);if(my!==run)return;for(const i of ids)casts.push(AUTO[i](ctx))}
    const rec={id:Date.now().toString(36)+rnd(1e6).toString(36),ids,casts,ctx,q};
    const v=evaluate(rec);rec.title=v.title;rec.score=v.score;v.books.forEach(b=>seen.add(b.join(':')));
    logs.unshift(rec);logs=logs.slice(0,300);store.set('logs',logs);store.set('seen',[...seen]);
    render(rec,v);await wait(120);$('#result').scrollIntoView({behavior:calm?'auto':'smooth',block:'start'})
  }catch(err){if(my!==run)return;console.error(err);st.insertAdjacentHTML('beforeend',`<p class="notice" role="alert">${esc(err.message||'起占時出了點問題，請再試一次。')}</p>`)}
}
const AUTO={yijing:()=>E.castYijing(),meihua:()=>E.meihuaByTime(),xiaoliuren:()=>E.castLiuren(),lot:()=>E.castLot(),moon:c=>E.castMoon(!!c.ab),tarot:c=>W.castTarot(W.spreadFor(c)[0]),runes:c=>W.castRunes(c.ab?2:3),ziwei:()=>({}),bazi:()=>({}),astro:()=>({}),number:()=>({})};
const once=(el,ev)=>new Promise(r=>el.addEventListener(ev,r,{once:true}));
const toss=(els,i=0)=>{if(calm)return Promise.resolve();return Promise.all(els.map((el,k)=>el.animate([{transform:'none'},{transform:`translateY(-${70+k*14}px) rotateX(${540+k*180}deg) rotate(${k%2?70:-50}deg)`,offset:.5},{transform:`rotateX(${1080}deg)`}],{duration:620+k*70,easing:'cubic-bezier(.3,.6,.5,1)'}).finished))};
async function birthRit(box,ctx,ok,id){
  await new Promise(res=>{const p=me();if(p&&(id!=='ziwei'||p.time))return res();
    box.innerHTML=`<div class="formcard">${birthForm(p,id==='ziwei'?'紫微斗數要用到出生時辰。不知道時辰的話，可以改用八字。':'')}</div>`;bindBirth(box,()=>res(),id==='ziwei')});
  if(!ok())return;box.innerHTML=flat(`<div class="spinner spin">${cute.zodiac(E.almanac(new Date()).jq,E.almanac(new Date()).day[1])}</div><p class="msg">正在替${esc(me().name||'你')}排盤</p>`);await Promise.all([wait(2400),need(id)]);return {}}
const RIT={
 async yijing(box,ctx,ok){const l=[];box.innerHTML=flat(`<div class="coins">${art.coin(1)+art.coin(0)+art.coin(1)}</div><p class="msg">想著問題，擲六次</p><div class="acts"><button class="main" id="t1">擲第 1 次</button><button class="ghost" id="tall">一次擲完</button></div><div class="build" aria-hidden="true"></div>`);
  const co=$('.coins'),bu=$('.build'),b=$('#t1'),a=$('#tall');let all=false;a.onclick=()=>{all=true;a.disabled=true;if(!b.disabled)b.click()};
  while(l.length<6){if(!all)await once(b,'click');if(!ok())return;b.disabled=true;const c=E.castYijing().l[0];const an=all?wait(160):toss([...co.children]);await an;if(!ok())return;co.innerHTML=c.map(art.coin).join('');l.push(c);
   const v=c.reduce((s,x)=>s+(x?3:2),0);bu.insertAdjacentHTML('beforeend',art.yao(v%2,v===6||v===9));$('.msg').textContent=`${'初二三四五上'[l.length-1]}爻：${{6:'老陰，會變',7:'少陽',8:'少陰',9:'老陽，會變'}[v]}`;b.disabled=false;b.textContent=`擲第 ${Math.min(6,l.length+1)} 次`}
  $('.acts').remove();await wait(700);return {l}},
 async meihua(box,ctx,ok){box.innerHTML=flat(`<div class="nums2"><label for="n1">第一個數字<input id="n1" type="number" inputmode="numeric" min="1" max="9999"></label><label for="n2">第二個數字<input id="n2" type="number" inputmode="numeric" min="1" max="9999"></label></div><p class="msg">憑直覺想兩個數字，不要思考太久</p><div class="acts"><button class="main" id="go1">用這兩個數字起卦</button><button class="ghost" id="go2">用現在的時間起卦</button></div>`);
  return new Promise(r=>{$('#go2').onclick=()=>r(E.meihuaByTime());$('#go1').onclick=()=>{const a=Math.floor(+$('#n1').value),b=Math.floor(+$('#n2').value);if(a>0&&b>0)r(E.castMeihua(a,b));else{$('.msg').textContent='兩個欄位都要填 1 以上的整數';(a>0?$('#n2'):$('#n1')).focus()}}})},
 async xiaoliuren(box,ctx,ok){const c=E.castLiuren(),N=LIUREN.map(x=>x[0]);box.innerHTML=flat(`<div class="palm">${[1,2,3,0,5,4].map(i=>`<div data-i="${i}"><b>${N[i]}</b><small></small></div>`).join('')}</div><p class="msg">從大安開始，依農曆 ${c.m} 月 ${c.d} 日 ${ZHI[c.h-1]}時順數</p><div class="acts"><button class="main" id="go1">掐指一算</button></div>`);
  await once($('#go1'),'click');$('.acts').remove();let p=0;const cell=i=>$(`.palm [data-i="${i%6}"]`);
  for(const[n,t]of[[c.m,'月'],[c.d,'日'],[c.h,'時']]){for(let k=0;k<n;k++){if(!ok())return;$$('.palm .on').forEach(x=>x.classList.remove('on'));cell(p+k).classList.add('on');await wait(n>12?38:85)}p+=n-1;cell(p).querySelector('small').textContent+=t;$('.msg').textContent=`${t}數到${N[p%6]}`;await wait(420)}return c},
 async moon(box,ctx,ok){const t=[],n=ctx.ab?6:3;box.innerHTML=flat(`<div class="two">${art.block(1)+art.block(0,1)}</div><p class="msg">${ctx.ab?`先問「${esc(ctx.ab[0])}」，擲三次`:'報上姓名，說清楚問題，擲三次'}</p><div class="acts"><button class="main" id="t1">擲筊</button></div><div class="tally" style="margin-top:18px"></div>`);const b=$('#t1'),tw=$('.two');
  while(t.length<n){await once(b,'click');if(!ok())return;b.disabled=true;await toss([...tw.children]);if(!ok())return;const x=E.throwMoon();t.push(x);tw.innerHTML=art.block(x[0])+art.block(x[1],1);const nm=E.moonName(x);$('.tally').insertAdjacentHTML('beforeend',`<span>${nm}</span>`);
   $('.msg').textContent=ctx.ab&&t.length===3?`換問「${ctx.ab[1]}」，再擲三次`:t.length<n?`${nm}，還有 ${(ctx.ab&&t.length<3?3:n)-t.length} 次`:nm;b.disabled=false}
  $('.acts').remove();await wait(800);return {t}},
 async lot(box,ctx,ok){const tube=`<svg class="tube" viewBox="0 0 150 200" aria-hidden="true">${[34,48,62,76,90,104].map((x,i)=>`<g class="st${i===3?' pick':''}"><rect x="${x}" y="${28+i%3*9}" width="9" height="120" fill="#e8b98c"/><rect x="${x}" y="${28+i%3*9}" width="9" height="14" fill="#c8321f"/></g>`).join('')}<path d="M22 86H128L120 194H30Z" fill="#c8321f"/><path d="M96 86H128L120 194H92Z" fill="#7d1a10"/><rect x="52" y="108" width="42" height="62" fill="#fff6ef"/><text x="73" y="152" text-anchor="middle" font-size="34" font-weight="900" fill="#2a1210" font-family="'Noto Serif TC',serif">籤</text></svg>`;
  box.innerHTML=flat(`<div id="lotArt">${tube}</div><p class="msg">誠心默念，搖動籤筒</p><div class="acts"><button class="main" id="t1">搖籤筒</button></div>`);const b=$('#t1'),m=$('.msg');
  for(;;){b.textContent='搖籤筒';await once(b,'click');if(!ok())return;b.disabled=true;$('#lotArt').innerHTML=tube;if(!calm)await $('.tube').animate([...Array(9)].map((_,i)=>({transform:`rotate(${i===8?0:i%2?9:-9}deg) translateY(${i%2?-8:0}px)`})),{duration:1100}).finished;if(!ok())return;
   const c=E.castLot();$('.pick').style.transform='translateY(-42px)';m.textContent=`抽到第 ${c.n+1} 籤，擲筊問問是不是這支`;b.textContent='擲筊確認';b.disabled=false;await wait(300);await once(b,'click');if(!ok())return;b.disabled=true;
   $('#lotArt').innerHTML=`<div class="two">${art.block(0)+art.block(0,1)}</div>`;await toss([...$('.two').children]);if(!ok())return;const x=E.throwMoon();$('.two').innerHTML=art.block(x[0])+art.block(x[1],1);const nm=E.moonName(x);
   if(nm==='聖筊'){m.textContent=`聖筊，就是第 ${c.n+1} 籤`;$('.acts').remove();await wait(900);return c}
   m.textContent=`${nm}，不是這支，再抽一次`;b.disabled=false}},
 async tarot(box,ctx,ok){const opts=W.spreadFor(ctx);let sp=opts[0],pick=[];const deck=W.castTarot('one',[...Array(78).keys()]).c.map(x=>x[0]);for(let i=77;i>0;i--){const j=rnd(i+1);[deck[i],deck[j]]=[deck[j],deck[i]]}
  const url=`url("data:image/svg+xml,${encodeURIComponent(art.back.replace('<svg','<svg xmlns="http://www.w3.org/2000/svg"'))}")`;
  box.innerHTML=flat(`${opts.length>1?`<div class="seg">${opts.map(o=>chip('sp',o,`${W.SPREADS[o].name}${W.SPREADS[o].pos.length>1?`・${W.SPREADS[o].pos.length} 張`:''}`,o===sp)).join('')}</div>`:''}<p class="msg"></p><div class="fan">${deck.map((_,i)=>{const n=innerWidth<620?26:39,r=Math.floor(i/n),k=i%n,x=(k-(n-1)/2)/((n-1)/2);return `<button type="button" data-k="${i}" aria-label="第 ${i+1} 張牌" style="--a:${(x*13).toFixed(1)}deg;left:calc(3% + (94% - clamp(44px,8vw,62px))*${(k/(n-1)).toFixed(4)});top:${Math.round(r*(n===26?88:112)+x*x*26+10)}px;background-image:var(--bk)"></button>`}).join('')}</div><div class="acts" style="margin-top:18px"><button class="ghost" id="auto">幫我抽完</button></div>`);
  $('.fan').style.setProperty('--bk',url);const say=()=>{const n=W.SPREADS[sp].pos;$('.msg').textContent=pick.length<n.length?`憑感覺選牌：${n[pick.length].replace(/^A/,ctx.ab?.[0]||'A').replace(/^B/,ctx.ab?.[1]||'B')}（${pick.length+1}/${n.length}）`:'翻牌中'};say();
  await new Promise(r=>{const add=k=>{pick.push(deck[k]);$(`.fan [data-k="${k}"]`).disabled=true;$$('[name=sp]').forEach(i=>i.disabled=true);say();if(pick.length>=W.SPREADS[sp].pos.length)r()};
   $('.fan').onclick=e=>{const k=e.target.dataset.k;if(k!==undefined&&pick.length<W.SPREADS[sp].pos.length)add(+k)};$('#auto').onclick=async e=>{e.target.disabled=true;while(pick.length<W.SPREADS[sp].pos.length){const left=$$('.fan button:not(:disabled)');add(+left[rnd(left.length)].dataset.k);await wait(70)}};
   $$('[name=sp]').forEach(i=>i.onchange=()=>{sp=i.value;say()})});
  await wait(600);return W.castTarot(sp,pick)},
 async runes(box,ctx,ok){let n=ctx.ab?2:3,pick=[];const bag=W.castRunes(24).r.map(x=>x[0]);box.innerHTML=flat(`${ctx.ab?'':`<div class="seg">${chip('rn','1','抽一顆')+chip('rn','3','抽三顆',1)}</div>`}<p class="msg"></p><div class="bag">${bag.map((_,i)=>`<button type="button" data-k="${i}" aria-label="第 ${i+1} 顆石頭" style="--a:${rnd(50)-25}deg">${art.stone('',0)}</button>`).join('')}</div>`);
  const say=()=>$('.msg').textContent=`伸手摸一顆：${(ctx.ab||(n===1?['當下的指引']:['處境','阻礙','建議']))[pick.length]||'翻開'}`;say();$$('[name=rn]').forEach(i=>i.onchange=()=>{n=+i.value;say()});
  await new Promise(r=>$('.bag').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled||pick.length>=n)return;b.disabled=true;$$('[name=rn]').forEach(i=>i.disabled=true);pick.push(bag[+b.dataset.k]);say();if(pick.length>=n)r()});await wait(500);return W.castRunes(n,pick)},
 async date(box,ctx,ok){const g=E.EVENTS.findIndex(e=>/搬|入宅/.test(ctx.q)?e[0].includes('搬'):/結婚|登記|婚/.test(ctx.q)?e[0].includes('結婚'):/開市|開工|開幕|開店/.test(ctx.q)?e[0].includes('開市'):/簽|交易/.test(ctx.q)?e[0].includes('簽約'):/出行|旅|出國/.test(ctx.q)?e[0].includes('出行'):/裝潢|動土/.test(ctx.q)?e[0].includes('動土'):/交車/.test(ctx.q)?e[0].includes('交車'):false);
  box.innerHTML=`<div class="formcard"><form class="f"><label class="w" for="ev">要辦什麼事<select id="ev">${E.EVENTS.map((e,i)=>`<option value="${i}"${i===Math.max(0,g)?' selected':''}>${e[0]}</option>`).join('')}</select></label><div class="w"><label class="ck"><input type="checkbox" id="wk">只看週末</label></div><button class="main w">翻黃曆</button></form></div>`;
  await new Promise(r=>box.querySelector('form').onsubmit=e=>{e.preventDefault();r()});return {ev:+$('#ev').value,wk:$('#wk').checked,from:YMD(new Date())}},
 ziwei:(b,c,o)=>birthRit(b,c,o,'ziwei'),bazi:(b,c,o)=>birthRit(b,c,o,'bazi'),astro:(b,c,o)=>birthRit(b,c,o,'astro'),number:(b,c,o)=>birthRit(b,c,o,'number'),
};

/* ---- 結果 ---- */
function evaluate(rec){const ctx=rec.ctx,rs=rec.ids.map((id,i)=>({id,...READ[id](rec.casts[i],ctx)}));const books=rs.flatMap(r=>r.book||[]);
  if(rs.length===1)return {rs,books,title:rs[0].title,score:rs[0].score,pick:rs[0].pick};
  const s=Math.round(rs.reduce((a,r)=>a+r.score,0)/rs.length),L=rs.map(r=>lvl(r.score)),up=L.filter(x=>x===0).length,dn=L.filter(x=>x===2).length,n='零一二三'[rs.length];
  if(ctx.ab){const v=[0,1].map(k=>rs.filter(r=>r.pick===k).length);return {rs,books,score:s,pick:v[0]===v[1]?-1:v[0]>v[1]?0:1,title:v[0]===v[1]?'三占看法不一':`${n}占中有 ${Math.max(...v)} 占偏向${ctx.ab[v[0]>v[1]?0:1]}`,note:v[0]===v[1]?'占法之間沒有共識，表示兩個選項各有道理。先別急，把條件問清楚再決定。':'多數占法指向同一邊，可以優先考慮這個選項。'}}
  const title=up===rs.length?`${n}占皆吉`:dn===rs.length?`${n}占都勸你緩一緩`:up>dn&&up>1?`${n}占${'零一二三'[up]}吉`:dn>up&&dn>1?`${n}占${'零一二三'[dn]}緩`:`${n}占互見，吉中有慎`;
  return {rs,books,score:s,title,note:up===rs.length?'不同系統說的是同一件事，可信度最高，放心去做。':dn===rs.length?'不同系統都踩了煞車，先把風險處理好再說。':Math.max(...rs.map(r=>r.score))-Math.min(...rs.map(r=>r.score))>35?'占法之間差距很大，代表事情有兩面。分數高的看機會，分數低的看該防什麼。':'整體方向一致，差別只在細節。'}}
const sect=s=>s.fold?`<details><summary>${s.h}</summary><div>${s.t}</div></details>`:`<section><h3>${s.raw?esc(s.h):s.h}</h3><div>${s.t}</div></section>`;
const inner=r=>`${r.art?`<div class="art">${r.art}</div>`:''}${r.quote?`<div class="quote">${r.quote.join('<br>')}<small>${r.quoteNote}</small></div>`:''}${r.trend?`<div>${art.trend(r.trend)}</div>`:''}${r.sections.map(sect).join('')}${r.facts||r.note?`<div class="facts">${(r.facts||[]).map(f=>`<span><b>${f[0]}</b> ${f[1]}</span>`).join('')}${r.note?`<span>${r.note}</span>`:''}</div>`:''}`;
function answer(rec,v){const c=rec.ctx,h=hash(JSON.stringify(rec.casts)+rec.q+(c.p?.date||'')+ymd(new Date(c.ts)));return ADVICE[c.d][lvl(v.score)][h%2]}
let cur;
function render(rec,v){cur=rec;const c=rec.ctx,A=answer(rec,v),t=T(c.topic),isDate=rec.ids[0]==='date',l=lvl(v.score),say=isDate?'':c.ab?(v.note||(v.pick===-1?'沒有明顯的高下，選你願意負責的那一個。':'這一邊的阻力比較小，後續發展也比較好。')):v.note?`${A[0]}${v.note}`:A[0];
  let luck='';if(c.span==='day'||c.span==='tomorrow'){const d=new Date(c.ts);if(c.span==='tomorrow')d.setDate(d.getDate()+1);const a=E.almanac(d);luck=`<section><h3>${SPANS[c.span]}的小錦囊</h3><div>依日支五行，開運色是${a.color}，次選${a.color2}。財神在${a.cai}，喜神在${a.xi}。${a.hours.length?`吉時有${a.hours.map(x=>x+'時').join('、')}。`:''}</div></section>`}
  $('#result').innerHTML=`<article class="slip"><header><div><p class="t">${rec.ids.length>1?'三占合參':M(rec.ids[0]).name}・${t.name}${c.span!=='none'?`・${SPANS[c.span]}`:''}${c.p&&rec.ids.some(i=>M(i).b)&&c.p.name?`・${esc(c.p.name)}`:''}</p><h2>${esc(v.title)}</h2></div>${isDate?'':`<div class="seal l${l}">${grade(v.score)}<small>${v.score} 分</small></div>`}${say?`<div class="said l${l}">${cute.cat(['happy','','worry'][l])}<p class="say">${say}</p></div>`:''}</header>
  <div class="body">${isDate||c.ab?'':`<div class="dd"><div><b>宜</b>${A[1]}</div><div><b>忌</b>${A[2]}</div></div>`}
  ${v.rs.length>1?`<div class="sum">${v.rs.map(r=>`<div class="l${lvl(r.score)}">${cute.face(cute.WHO[r.id],['happy','','worry'][lvl(r.score)])}<b>${M(r.id).name}</b><span><i style="width:${r.score}%"></i></span><b>${grade(r.score)} ${r.score}</b></div>`).join('')}</div>${v.rs.map((r,i)=>`<details class="sub"${i?'':' open'}><summary>${M(r.id).name}：${esc(r.title)}</summary><div class="in">${inner(r)}</div></details>`).join('')}`:inner(v.rs[0])}
  ${luck}${c.d==='health'?'<p class="facts">身體不舒服請先看醫生，占卜只能提醒你留意，不能診斷。</p>':c.d==='money'?'<p class="facts">占卜不是投資建議，進出場請以自己的功課為準。</p>':''}
  <div class="rate" data-id="${rec.id}"><span>之後回來標記：</span>${rateBtns(rec)}</div></div></article>
  <div class="tail"><button class="btn" id="newQ">再問一題</button>${isDate?'':'<button class="ghost" id="other">換占法再問</button>'}<button class="ghost" id="copy">複製結果</button>${navigator.share?'<button class="ghost" id="share">分享</button>':''}</div>`;
  $('#newQ').onclick=()=>{location.hash='#ask'};if($('#other'))$('#other').onclick=()=>{topic=T(c.topic);span=c.span;typed=true;$('#q').value=rec.q;sync();location.hash='#ask';setTimeout(()=>$('.methods').scrollIntoView({behavior:'smooth'}),60)};
  const txt=()=>`${rec.q}\n${v.rs.map(r=>`${M(r.id).name}：${r.title}${isDate?'':`（${grade(r.score)}）`}`).join('\n')}\n${say}${isDate||c.ab?'':`\n宜：${A[1]}\n忌：${A[2]}`}\n${location.href.split('#')[0]}`;
  $('#copy').onclick=async e=>{let ok=true;try{await navigator.clipboard.writeText(txt())}catch{ok=false}e.target.textContent=ok?'已複製':'瀏覽器不允許複製';setTimeout(()=>e.target.textContent='複製結果',1800)};
  if($('#share'))$('#share').onclick=()=>navigator.share({text:txt()}).catch(()=>{})}
const rateBtns=r=>[['hit','應驗了'],['miss','沒應驗']].map(([k,t])=>`<button type="button" data-r="${k}" aria-pressed="${r.mark===k}">${t}</button>`).join('');
document.addEventListener('click',e=>{const b=e.target.closest('[data-r]');if(!b)return;const w=b.closest('[data-id]'),r=logs.find(l=>l.id===w.dataset.id);if(!r)return;r.mark=r.mark===b.dataset.r?null:b.dataset.r;store.set('logs',logs);w.querySelectorAll('[data-r]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.r===r.mark));if(!$('#log').hidden)drawAcc()});
async function reopen(id){const r=logs.find(l=>l.id===id);if(!r)return;run++;show('cast');history.pushState(null,'','#cast');$('#stage').innerHTML=`<h1>${esc(r.q)}</h1><p class="by">${new Date(r.ctx.ts).toLocaleString('zh-TW',{dateStyle:'long',timeStyle:'short'})}</p>`;$('#result').innerHTML='';window.scrollTo(0,0);
  try{await Promise.all(r.ids.map(need));render(r,evaluate(r))}catch(e){$('#result').innerHTML=`<p class="notice">${esc(e.message)}</p>`}}

/* ---- 生辰 ---- */
const birthForm=(p,msg)=>`<form class="f" novalidate>${msg?`<p class="w">${msg}</p>`:''}<label for="bn">稱呼（可不填）<input id="bn" maxlength="12" value="${esc(p?.name||'')}"></label><label for="bs">性別<select id="bs"><option value="女"${p?.sex==='女'?' selected':''}>女</option><option value="男"${p?.sex==='男'?' selected':''}>男</option></select></label><label for="bd">出生日期<input id="bd" type="date" min="1901-01-01" max="${ymd(new Date())}" value="${p?.date||''}" required></label><label for="bt">出生時間（不知道可留空）<input id="bt" type="time" value="${p?.time||''}"></label><div class="w"><label class="ck"><input type="checkbox" id="bl">上面填的是農曆</label><label class="ck"><input type="checkbox" id="bk">是閏月</label></div><label class="w" for="bc">出生地（用來算上升星座與時區）<select id="bc">${Object.keys(W.CITIES).map(c=>`<option${(p?.city||'臺北')===c?' selected':''}>${c}</option>`).join('')}</select></label><p class="err w" role="alert" hidden></p><button class="main w">儲存</button></form>`;
function bindBirth(box,done,needTime,idx=who){const f=box.querySelector('form'),g=i=>f.querySelector('#'+i);f.onsubmit=e=>{e.preventDefault();const err=f.querySelector('.err'),bad=t=>{err.textContent=t;err.hidden=false};let date=g('bd').value;
  if(!date)return bad('請填出生日期');if(date>ymd(new Date()))return bad('出生日期不能在未來');if(needTime&&!g('bt').value)return bad('紫微斗數需要出生時間');
  if(g('bl').checked)try{const[y,m,d]=date.split('-').map(Number),L=Lunar.fromYmd(y,g('bk').checked?-m:m,d);date=L.getSolar().toYmd()}catch{return bad('找不到這個農曆日期，請確認月份、日期和閏月')}
  if(people[idx])people[idx]={...people[idx],name:g('bn').value.trim(),sex:g('bs').value,date,time:g('bt').value,city:g('bc').value};else{people.push({name:g('bn').value.trim(),sex:g('bs').value,date,time:g('bt').value,city:g('bc').value});idx=people.length-1}
  who=idx;store.set('people',people);store.set('who',who);sync();done()}}
function openBirth(i=who){const p=people[i];$('#dlgBody').innerHTML=`<h2>${p?'生辰資料':'新增生辰'}</h2>${people.length?`<div class="tabs">${people.map((x,k)=>`<button type="button" data-w="${k}" aria-pressed="${k===i}">${esc(x.name||x.date)}</button>`).join('')}<button type="button" data-w="${people.length}" aria-pressed="${i===people.length}">＋ 新增一人</button></div>`:''}${birthForm(p,p?'選到誰，紫微、八字、星盤和靈數就算誰的。':'紫微、八字、星盤和靈數需要生日。資料只存在這台裝置。')}${p?'<p style="margin-top:14px"><button type="button" class="link" style="color:var(--red);padding:6px 0" id="delP">刪除這筆生辰</button></p>':''}`;
  bindBirth($('#dlgBody'),()=>$('#dlg').close(),false,i);$$('[data-w]').forEach(b=>b.onclick=()=>{const k=+b.dataset.w;if(people[k]){who=k;store.set('who',who);sync()}openBirth(k)});
  if($('#delP'))$('#delP').onclick=()=>{people.splice(i,1);who=0;store.set('people',people);store.set('who',0);sync();openBirth(0)};if(!$('#dlg').open)$('#dlg').showModal()}
$('#birthBtn').onclick=()=>openBirth(people.length?who:0);$('.x').onclick=()=>$('#dlg').close();$('#dlg').onclick=e=>{if(e.target===$('#dlg'))$('#dlg').close()};

/* ---- 圖鑑 ---- */
const BOOK={tarot:['塔羅牌',78,'抽塔羅就會收集'],hex:['六十四卦',64,'用易經或梅花易數起卦會收集'],lot:['六十甲子籤',60,'求籤會收集'],rune:['盧恩符文',24,'抽符文會收集'],liuren:['小六壬',6,'用小六壬起課會收集']};let bk='tarot';
function drawBook(){const has=(k,i)=>seen.has(k+':'+i),cnt=k=>[...seen].filter(s=>s.startsWith(k+':')).length,[n,N,how]=BOOK[bk];
  const cell=i=>{const h=has(bk,i);if(!h)return `<button disabled aria-label="還沒遇見">${bk==='tarot'?art.back:`<div class="sq no"><b>？</b>${bk==='hex'||bk==='lot'?`第 ${i+1}${bk==='hex'?' 卦':' 籤'}`:'還沒遇見'}</div>`}</button>`;
   return `<button type="button" data-b="${i}">${bk==='tarot'?art.card(CARDS[i]):`<div class="sq">${bk==='hex'?art.hex(CLASSIC[i][1],[])+HEX[i][0]:bk==='lot'?`<b>${i+1}</b>${LOTS[i][0]}・${grade(LOTS[i][2])}`:bk==='rune'?art.stone(RUNES[i][0])+RUNES[i][1]:`<b>${LIUREN[i][0]}</b>${LIUREN[i][2].slice(0,4)}`}</div>`}</button>`};
  $('#book').innerHTML=`<h2>圖鑑</h2><p>占卜時遇見的牌、卦、籤和符文會收進這裡，目前 ${Object.keys(BOOK).reduce((s,k)=>s+cnt(k),0)} / 232。</p><div class="tabs">${Object.entries(BOOK).map(([k,v])=>`<button type="button" data-t="${k}" aria-pressed="${k===bk}">${v[0]} ${cnt(k)}/${v[1]}</button>`).join('')}</div>${cnt(bk)?'':`<p style="margin-bottom:16px">還沒有收藏。${how}。</p>`}<div class="g">${[...Array(N)].map((_,i)=>cell(i)).join('')}</div>`;
  $$('[data-t]').forEach(b=>b.onclick=()=>{bk=b.dataset.t;drawBook()});$('#book .g').onclick=e=>{const b=e.target.closest('[data-b]');if(b)entry(bk,+b.dataset.b)}}
function entry(k,i){let h='';if(k==='tarot'){const c=CARDS[i];h=`<h2>${c.name}</h2><div class="big">${art.card(c)}</div><p><b>正位</b>（${c.keys[0]}）：${c.text[0]}</p><p><b>逆位</b>${c.major?`（${c.keys[1]}）`:''}：${c.text[1]}</p>${c.major?`<p>感情：${c.topic.love}<br>事業：${c.topic.work}<br>金錢：${c.topic.money}<br>健康：${c.topic.health}</p>`:''}`}
  if(k==='hex'){const x=HEX[i],c=CLASSIC[i];h=`<h2>第 ${i+1} 卦　${x[0]}</h2><div class="big">${art.hex(c[1],[])}</div><p><b>卦辭</b>：${c[2]}</p><p><b>大象</b>：${c[3]}</p><p>${x[2]}</p><p>${c[4].join('<br>')}</p>`}
  if(k==='lot'){const l=LOTS[i];h=`<h2>第 ${i+1} 籤　${l[0]}</h2><div class="art">${art.lotSlip(i+1,l[0],l[1].split(' '))}</div><p>${l[3]}</p>`}
  if(k==='rune'){const r=RUNES[i];h=`<h2>${r[1]} ${r[2]}</h2><div class="big" style="width:110px">${art.stone(r[0])}</div><p>象徵${r[3].replace('・','與')}。</p><p><b>正位</b>：${r[6]}</p>${r[7]?`<p><b>逆位</b>：${r[7]}</p>`:'<p>這顆符文上下對稱，沒有逆位。</p>'}`}
  if(k==='liuren'){const r=LIUREN[i];h=`<h2>${r[0]}</h2><p>${r[2].replace('・','，')}。${r[3]}</p><p>感情：${r[4]}<br>事業：${r[5]}<br>財運：${r[6]}<br>健康：${r[7]}<br>失物：${r[8]}<br>出行：${r[9]}</p>`}
  $('#dlgBody').innerHTML=h;$('#dlg').showModal();$('#dlg').scrollTop=0}

/* ---- 紀錄 ---- */
function drawAcc(){const s={};logs.forEach(l=>{if(l.mark)l.ids.forEach(i=>{(s[i]=s[i]||[0,0])[1]++;if(l.mark==='hit')s[i][0]++})});const a=Object.entries(s).sort((x,y)=>y[1][0]/y[1][1]-x[1][0]/x[1][1]);$('#acc').innerHTML=a.length?a.map(([i,[h,n]])=>`<span>${M(i).name}<b>${Math.round(h/n*100)}%</b> <small>${h}/${n} 次應驗</small></span>`).join(''):'<span>事情有結果之後，回來標記應驗或沒應驗，這裡會統計哪一種占法對你最準。</span>'}
function drawLog(){$('#log').innerHTML=`<h2>紀錄</h2>`+(logs.length?`<div class="acc" id="acc"></div><ul class="logs">${logs.map(l=>`<li data-id="${l.id}"><span class="gr l${lvl(l.score)}">${l.ids[0]==='date'?'擇日':grade(l.score)}</span><div><a href="#cast" data-o="${l.id}">${esc(l.q)}</a><small>${new Date(l.ctx.ts).toLocaleDateString('zh-TW')}　${l.ids.map(i=>M(i).name).join('、')}　${esc(l.title)}</small></div><div class="rate">${rateBtns(l)}<button type="button" data-del="${l.id}" aria-label="刪除這筆紀錄">刪除</button></div></li>`).join('')}</ul>`:`<div class="empty">${cute.cat()}<p>還沒有占卜紀錄。問過的事會存在這裡，方便你日後對照準不準。</p><a class="btn" style="text-decoration:none" href="#ask">問第一件事</a></div>`);
  if(!logs.length)return;drawAcc();$('.logs').onclick=e=>{const o=e.target.closest('[data-o]'),d=e.target.closest('[data-del]');if(o){e.preventDefault();reopen(o.dataset.o)}if(d){if(d.dataset.sure){logs=logs.filter(l=>l.id!==d.dataset.del);store.set('logs',logs);drawLog()}else{d.dataset.sure=1;d.textContent='確定刪除'}}}}
$('#aboutBtn').onclick=()=>{$('#dlgBody').innerHTML=`<h2>算法與出處</h2><dl class="about">${METHODS.map(m=>`<dt>${m.name}</dt><dd>${m.about}</dd>`).join('')}<dt>分數怎麼來</dt><dd>每種占法依自己的規則換算成 8 到 97 分：65 分以上為吉，45 到 64 為中平，更低代表宜守宜緩。三占合參取平均。</dd><dt>亂數</dt><dd>擲錢、抽牌、求籤都用瀏覽器的密碼學亂數，沒有預設好的結果。</dd><dt>資料來源</dt><dd>周易經文校勘取自 wengua-data（CC BY-SA 4.0）；曆法用 lunar-javascript、紫微排盤用 iztro、行星位置用 Astronomy Engine（皆為 MIT 授權）。六十甲子籤詩已與四個全文來源逐字核對，取多數版本；第 55 籤首句另有「須知進退總言虛」的傳本。白話解讀與插圖為本站撰寫繪製。</dd></dl>`;$('#dlg').showModal();$('#dlg').scrollTop=0};

/* ---- 換頁 ---- */
function show(v){$$('.view').forEach(x=>x.hidden=x.id!==v);$$('.top nav a').forEach(a=>{const on=a.hash==='#'+v;a.classList.toggle('on',on);on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')})}
function route(){let v=location.hash.slice(1);if(v==='main')return;if(!['ask','cast','book','log'].includes(v))v='ask';if(v==='cast'&&!$('#stage').innerHTML)v='ask';if(v!=='cast')run++;if(v==='book')drawBook();if(v==='log')drawLog();show(v);window.scrollTo(0,0)}
addEventListener('hashchange',route);addEventListener('popstate',route);
$('#logoCat').innerHTML=cute.face('貓','');drawAlm();drawAsk();route();
