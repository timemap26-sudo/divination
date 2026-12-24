export const GAN='甲乙丙丁戊己庚辛壬癸', ZHI='子丑寅卯辰巳午未申酉戌亥', WX='木火土金水', SX='鼠牛虎兔龍蛇馬羊猴雞狗豬';
export const ganWx=g=>Math.floor(GAN.indexOf(g)/2);               // 0木1火2土3金4水
export const zhiWx=z=>[4,2,0,0,2,1,1,2,3,3,2,4][ZHI.indexOf(z)];
export const zi=z=>ZHI.indexOf(z);
export const chong=(a,b)=>(zi(a)+6)%12===zi(b);
export const he=(a,b)=>(zi(a)+zi(b))%12===1;                      // 六合：子丑、寅亥、卯戌、辰酉、巳申、午未
export const sheng=(a,b)=>(a+1)%5===b, ke=(a,b)=>(a+2)%5===b;
export const clamp=(n,a=8,b=97)=>Math.round(Math.max(a,Math.min(b,n)));
export const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const hash=s=>{let h=2166136261;for(const c of String(s)){h^=c.codePointAt(0);h=Math.imul(h,16777619)}return h>>>0};
export function rnd(n){ // 0..n-1，無偏差的密碼學亂數
  const max=Math.floor(2**32/n)*n,b=new Uint32Array(1);do crypto.getRandomValues(b);while(b[0]>=max);return b[0]%n}
export function sample(n,k){const a=[...Array(n).keys()];for(let i=0;i<k;i++){const j=i+rnd(n-i);[a[i],a[j]]=[a[j],a[i]]}return a.slice(0,k)}
export const TRI={ // 八卦：[名, 象, 五行, 方位, 先天數]，鍵為由下往上的陰陽
 '111':['乾','天',3,'西北',1],'110':['兌','澤',3,'西',2],'101':['離','火',1,'南',3],'100':['震','雷',0,'東',4],
 '011':['巽','風',0,'東南',5],'010':['坎','水',4,'北',6],'001':['艮','山',2,'東北',7],'000':['坤','地',2,'西南',8]};
export const TRI_BY_NUM=Object.fromEntries(Object.entries(TRI).map(([k,v])=>[v[4],k]));
export const DIR=['東方','南方','中央或西南、東北','西方','北方'];
export const YMD=d=>[d.getFullYear(),d.getMonth()+1,d.getDate()];
export const ymd=d=>YMD(d).map((n,i)=>i?String(n).padStart(2,'0'):n).join('-');
// 依提問時間取得要看的日期
export function target(ctx){const d=new Date(ctx.ts);
  if(ctx.span==='tomorrow')d.setDate(d.getDate()+1);
  if(ctx.span==='year')return new Date(d.getFullYear(),6,1,12);
  if(ctx.span==='nextyear')return new Date(d.getFullYear()+1,6,1,12);
  return d}
export const lunarOf=(d,noTime)=>{const S=globalThis.Solar;return (noTime?S.fromYmdHms(...YMD(d),12,0,0):S.fromYmdHms(...YMD(d),d.getHours(),d.getMinutes(),0)).getLunar()};
export const hourZhi=h=>Math.floor(((h+1)%24)/2);
export const months=ctx=>{const y=target(ctx).getFullYear();return [...Array(12)].map((_,i)=>new Date(y,i,15,12))};
export const isYear=ctx=>ctx.span==='year'||ctx.span==='nextyear';
