// 火砲到了幾門,砲兵營就發揮幾成戰力(0.87.0,所有國家相同;玩家和電腦同一套)
// 沒有火砲照樣能成軍、能改編、能補充。u.ga = 這個師手上的火砲占編制的比例(照目前兵力算;沒有這一欄 = 到齊,舊存檔也是)。
// 損失:火砲跟著兵力一起按比例損失,比例不變。補回:有補給、庫存有火砲,每天最多補編制的一成。
// CAPT=oldarty 關閉(缺火砲沒有影響);CAPT=ayfree 只記帳、補回、多做,戰力不受影響(測試用)
'use strict';
const AY={R:.1,MAX:.5/* 不含步兵裝備的產線裡,火砲最多占幾成;能動的產線也最多調走這麼多 */,DAYS:20};
const ayOn=()=>!!S.exp&&!(typeof window!=='undefined'&&window.CAPT==='oldarty');
const ayG=u=>u.ga==null?1:u.ga;
function aySet(u,x){if(!(x<.9995))delete u.ga;else u.ga=+Math.max(0,x).toFixed(4)}
/* 師原本有 held 門(含缺的;實際 held×ga),這次該補 want 門、實際拿到 got 門 */
function ayMix(u,held,want,got){if(!ayOn())return;const tot=held+want;if(!(tot>0))return;aySet(u,(held*ayG(u)+Math.min(want,got))/tot)}
/* 缺火砲時戰力乘多少:只扣用火砲的營的份(攻、防分開算) */
function ayMul(u,t,attack){const g=u.ga;if(g==null||!t.eq||!t.eq.art||!ayOn()||window.CAPT==='ayfree')return 1;return 1-(attack?t.aa||0:t.ad||0)*(1-g)}
const ayShow=u=>ayOn()&&window.CAPT!=='ayfree'&&u.ga!=null&&UT(u).eq.art>0;
function ayTxt(u){if(!ayShow(u))return '';const t=UT(u),w=t.eq.art*u.str,p=x=>Math.round((1-ayMul(u,t,x))*100),a=p(true),d=p(false);if(!a&&!d)return '';return `火砲 ${Math.floor(w*ayG(u)+.01)}/${Math.ceil(w-.01)}`+(a?`,進攻 −${a}%`:'')+(d?`,防守 −${d}%`:'')}
/* 多個師合計:[手上, 編制, 缺的師數] */
function aySum(us){let h=0,w=0,n=0;for(const u of us){const e=UT(u).eq.art;if(!e)continue;w+=e*u.str;h+=e*u.str*ayG(u);if(u.ga!=null)n++}return[h,w,n]}
/* 每天:有補給的師從庫存補火砲 */
function ayTick(){if(!ayOn())return;for(const u of S.units){if(u.ga==null||u.sea||u.dead)continue;const t=UT(u),e=t.eq.art;if(!e){delete u.ga;continue}const N=N_(u.tag),s=N.stock.art||0;if(s<.01||!inSupply(u))continue;
    const w=e*u.str,x=Math.min(w*(1-u.ga),e*AY.R,s);if(!(x>0))continue;const held=w*u.ga;N._ayR=(N._ayR||0)+x;const gs=pay(N,{eq:{art:x}},1,'re');if(gs.art!=null)genMix(u,'art',Math.max(held,1e-6),x,gs.art);aySet(u,(held+x)/w)}}
/* 電腦的火砲產線依需要調整:每 DAYS 天量一次。需求 = 過去的用量 × 60 天 + 現有的師缺的火砲;可用 = 庫存 + 產量 × 60 天。
   不夠時從別的產線調過來;每次只往新目標走一半。步兵裝備的比例完全不動;自己也缺的不動:交戰敵國的戰鬥機比自己多時不動戰鬥機,
   戰車不夠用時(game.js 的 _tkS)不動戰車。最多調走能動的產線的 MAX;沒得調就先缺著。CAPT=oldayw 回到全部都能調 */
function ayKeep(N){const k={inf:1,art:1};if(window.CAPT==='oldayw')return k;let en=0;for(const t of N.war){const E=N_(t);if(E&&E.alive)en+=E.stock.ftr||0}if(en>(N.stock.ftr||0))k.ftr=1;if(N.war.length&&N._tkS)k.tank=1;return k}
function ayWant(N,w,m){if(!ayOn()||!N.ai||!w.art||!(m>0))return;const st=N.stock.art||0,pc=N._pAr||0,L=N._ayL;
  if(!L||S.day-L.d>=AY.DAYS){N._ayL={d:S.day,s:st,p:pc};let tn=0;if(L){const dd=S.day-L.d,prod=(pc-L.p)/dd,use=Math.max(0,(L.s+(pc-L.p)-st)/dd);let gap=0;for(const u of S.units)if(u.tag===N.tag&&!u.sea){const e=UT(u).eq.art;if(e)gap+=e*(1-u.str*ayG(u))}
      /* 已經補進缺額的不算兩次:用量只算練新師和補損失 */const short=gap+Math.max(0,use-(N._ayR||0)/dd)*60-st-prod*60;let f=0;for(const l of N.lines)if(l.eq==='art')f+=l.f;const perF=f>0&&prod>0?prod/f:.5/eqCost(N,'art');if(short>0)tn=(f+short/60/perF)/m}
    N._ayR=0;N._ayT=((N._ayT||0)+tn)/2}
  const tot=Object.values(w).reduce((a,b)=>a+b,0),K=ayKeep(N);let o=0;for(const x in w)if(!K[x])o+=w[x];/* 能動的產線 */
  const top=Math.min(AY.MAX*(tot-(w.inf||0))-w.art,window.CAPT==='oldayw'?o:AY.MAX*o),take=Math.min((N._ayT||0)*tot-w.art,top);if(take>0&&o>0){const k=1-take/o;for(const x in w)if(!K[x])w[x]*=k;w.art+=take}}
Object.assign(window,{ayOn,ayG,aySet,ayMix,ayMul,ayTxt,aySum,ayTick,ayWant,ayKeep});
