// 陸軍裝備代數(新版規則,S.exp 才啟用;舊版規則不變)
// 原則:研究只解鎖「可以生產新一代」;戰力看部隊身上實際的裝備代數。庫存按代數記錄,補充與訓練先用最新一代;
// 有較新的庫存時,部隊每 5 天換掉約一成舊裝備(約 50 天換完),換下的回到庫存。外援與繳獲保留原本的代數。所有國家同一規則。
'use strict';
// f:戰力係數(乘在用這項裝備的營);tech:解鎖該代生產的科技(null = 不能生產);cost:單價;nm:代數名稱
const GEN_EQ={
  inf:{f:[.935,1.1,1.2,1.3,1.4],tech:[null,'inf1','inf2','inf3','inf4'],cost:[.5,.5,.55,.6,.65],nm:['舊式','I','II','III','IV']},
  art:{f:[1,1.25,1.5],tech:['art1','art2','art3'],cost:[3,3.3,3.6],nm:['I','II','III']},
  tank:{f:[1,1.15],tech:['arm1','arm1b'],cost:[6,6.6],nm:['I','II']},
  mtank:{f:[1,1.15,1.3],tech:['arm2','arm2b','arm4'],cost:[9,9.9,10.8],nm:['I','II','III']},
  htank:{f:[1,1.15],tech:['arm3','arm3b'],cost:[15,16.5],nm:['I','II']}};
const GEN_KEYS=Object.keys(GEN_EQ);
const GEN_SWAP=.1,GEN_SWAP_D=5,GEN_LINE_KEEP=.6;
const genKeep=N=>N&&has(N,'modd')?.75:GEN_LINE_KEEP;/* 模組化設計 */
function genOn(){return !!(typeof S!=='undefined'&&S&&S.exp)}
function isGenEq(k){return genOn()&&!!GEN_EQ[k]}
// 已解鎖生產的最新一代(-1:還不能生產)
function genMax(N,k){const G=GEN_EQ[k];let g=-1;for(let i=0;i<G.tech.length;i++)if(G.tech[i]&&has(N,G.tech[i]))g=i;return g}
function genName(k,g){const G=GEN_EQ[k];return G?G.nm[Math.max(0,Math.min(G.nm.length-1,Math.round(g)))]:''}
function genLabel(k,g){return `${EQ[k].n} ${genName(k,g)}`}
// 平均代數 → 戰力係數(線性內插)
function genF(k,g){const f=GEN_EQ[k].f;if(g==null)return f[Math.min(1,f.length-1)];const a=Math.max(0,Math.min(f.length-1,g)),i=Math.floor(a);return i>=f.length-1?f[f.length-1]:f[i]+(a-i)*(f[i+1]-f[i])}
// ---------- 庫存 ----------
function genArr(N,k){N.sg=N.sg||{};let a=N.sg[k];const L=GEN_EQ[k].f.length;if(!a){a=N.sg[k]=new Array(L).fill(0)}else while(a.length<L)a.push(0);return a}
// 新增時沒有指定代數:用目前能生產的最新一代(都不能生產時用最舊的一代)
function genDef(N,k){return Math.max(0,genMax(N,k))}
function genAdd(N,k,v,g){if(!(v>0))return;N.stock[k]=(N.stock[k]||0)+v;if(!isGenEq(k))return;genArr(N,k)[g==null?genDef(N,k):g]+=v}
// 從庫存拿 v(最新的一代先拿),回傳拿到的平均代數;庫存不夠時拿光為止
function genTake(N,k,v){if(!(v>0))return null;const have=N.stock[k]||0;const x=Math.min(v,have);N.stock[k]=Math.max(0,have-v);if(!isGenEq(k)||x<=0)return null;
  genSync1(N,k,x);const a=genArr(N,k);let left=x,s=0;for(let g=a.length-1;g>=0&&left>1e-9;g--){const t=Math.min(a[g],left);a[g]-=t;left-=t;s+=t*g}return s/Math.max(1e-9,x-left)}
// 按比例拿(繳獲、交出一半庫存):回傳各代的數量
function genTakeProp(N,k,v){const have=N.stock[k]||0;const x=Math.min(v,have);N.stock[k]=Math.max(0,have-v);if(!isGenEq(k)||x<=0)return null;
  genSync1(N,k,x);const a=genArr(N,k);const tot=a.reduce((p,q)=>p+q,0)||1;const out=a.map(c=>c*x/tot);for(let g=0;g<a.length;g++)a[g]=Math.max(0,a[g]-out[g]);return out}
function genAddArr(N,k,arr){if(!arr){return}let t=0;for(let g=0;g<arr.length;g++){if(arr[g]>0){genAdd(N,k,arr[g],Math.min(g,GEN_EQ[k].f.length-1));t+=arr[g]}}return t}
// 安全網:其他程式直接改了 N.stock(沒有經過上面的函式)時,讓各代合計等於庫存。多出來的算最新一代,少了的從最新一代扣
// pre:即將拿走的量(拿之前呼叫時,庫存已先扣掉,這裡要加回來比對)
function genSync1(N,k,pre){const a=genArr(N,k);const want=(N.stock[k]||0)+(pre||0);let sum=0;for(const c of a)sum+=c;let d=want-sum;if(Math.abs(d)<1e-6)return;
  if(d>0){a[genDef(N,k)]+=d;return}d=-d;for(let g=a.length-1;g>=0&&d>1e-9;g--){const t=Math.min(a[g],d);a[g]-=t;d-=t}}
function genSync(N){if(!genOn())return;for(const k of GEN_KEYS)genSync1(N,k,0)}
// 各代庫存(UI)
function genStock(N,k){genSync1(N,k,0);return genArr(N,k)}
// ---------- 部隊 ----------
/* 國策、事件直接送的師(沒有從庫存拿裝備):裝備用本國目前研究到的最新代數 */
function genGift(N,u){if(!genOn())return;u.g={};for(const k of GEN_KEYS)u.g[k]=genDef(N,k)}
function genU(u,k){if(u.g&&u.g[k]!=null)return u.g[k];const N=N_(u.tag);const d=N&&N.g0&&N.g0[k]!=null?N.g0[k]:(N?genDef(N,k):1);u.g=u.g||{};u.g[k]=d;return d}
// 補充或訓練拿到 add 份(平均代數 gx)的裝備,和原本 held 份混合
function genMix(u,k,held,add,gx){if(gx==null||!(add>0))return;const g0=genU(u,k);u.g[k]=(g0*Math.max(0,held)+gx*add)/(Math.max(0,held)+add)}
// 範本的戰力權重:每個營的攻防算在它的主要裝備上(步兵營 → 步兵裝備、砲兵營 → 火砲、戰車營 → 該型坦克)
function genW(T){if(T._gw)return T._gw;return null}
// 戰力乘數:各營攻擊(或防禦)按代數係數加權
function genMult(u,t,attack){if(!genOn()||!t.gw)return 1;const W=attack?t.gw.a:t.gw.d;let s=W._||0,tot=W._||0;for(const k in W){if(k==='_')continue;s+=W[k]*genF(k,genU(u,k));tot+=W[k]}let m=tot>0?s/tot:1;/* 火砲:有砲兵的師,火砲每新一代全師攻擊再 +8%(只加攻擊) */if(attack&&t.eq&&t.eq.art)m*=1+.08*genU(u,'art')*(ayOn()&&window.CAPT!=='ayfree'?ayG(u):1);return m}
// 換裝:每 5 天,有較新一代庫存時,換掉約一成舊裝備(換下的回到庫存,記成部隊原本最舊的那一代)
function genSwapTick(){if(!genOn()||S.day%GEN_SWAP_D)return;
  for(const u of S.units){if(u.sea||u.str<.05)continue;const N=N_(u.tag);if(!N||!N.alive)continue;const tp=UT(u);
    for(const k in tp.eq){if(!GEN_EQ[k])continue;const a=genArr(N,k);const g=genU(u,k);let top=-1;for(let i=a.length-1;i>=0;i--)if(a[i]>=1){top=i;break}if(top<0||top<=g+.05)continue;
      const held=tp.eq[k]*u.str*(k==='art'?ayG(u):1);const x=Math.min(held*GEN_SWAP,a[top]);if(x<.5)continue;const back=Math.floor(g);
      a[top]-=x;a[back]+=x;u.g[k]=Math.min(top,(g*held-back*x+top*x)/held)}}}
// 開局(新版規則)的裝備代數:七個列強與波蘭、捷克、瑞典、西班牙用步兵裝備 I;中國七成舊式;其他國家舊式
const GEN_START_I=new Set(['GER','SOV','ENG','FRA','USA','ITA','JAP','POL','CZE','SWE','SPA']);
const GEN_START_INF={CHI:.3};
function genStart(N){if(!genOn())return;const k0=GEN_START_I.has(N.tag)?1:(GEN_START_INF[N.tag]!=null?GEN_START_INF[N.tag]:0);
  N.g0={inf:k0,art:0,tank:0,mtank:0,htank:0};N.sg={};for(const k of GEN_KEYS){const a=genArr(N,k);const v=N.stock[k]||0;if(!v)continue;
    if(k==='inf'){const lo=Math.floor(k0),fr=k0-lo;a[lo]+=v*(1-fr);if(fr>0)a[lo+1]+=v*fr}else a[0]+=v}
  for(const u of S.units)if(u.tag===N.tag&&!u.sea){u.g={};for(const k of GEN_KEYS)u.g[k]=N.g0[k]}}
// ---------- 生產線 ----------
// 產線識別:同一種裝備可以有好幾條不同代數的產線
function lineKey(l){return l.g!=null&&isGenEq(l.eq)?l.eq+'@'+l.g:l.eq}
function lineByKey(N,key){return N.lines.find(l=>lineKey(l)===key)}
function newLine(N,eq,g){const l={eq,f:0,eff:.15*(1-(mods(N).lineReset||0))};if(isGenEq(eq))l.g=g!=null?g:Math.max(0,genMax(N,eq));return l}
// 產線換代:效率剩六成(新一代要重新熟悉);同代數的產線已存在時合併
function setLineGen(N,l,g){if(!isGenEq(l.eq)||l.g===g)return;const o=N.lines.find(x=>x!==l&&x.eq===l.eq&&x.g===g);
  if(o){o.eff=(o.eff*o.f+l.eff*genKeep(N)*l.f)/Math.max(1,o.f+l.f);o.f+=l.f;N.lines=N.lines.filter(x=>x!==l)}else{l.g=g;l.eff=Math.max(.1,l.eff*genKeep(N))}N.lineW=null}
// 單價(各代不同)
function genCost(k,g){const G=GEN_EQ[k];return G.cost[Math.max(0,Math.min(G.cost.length-1,g==null?1:g))]}
// 電腦:裝備夠時造最新一代;部隊缺額大、新一代又來不及補時,一部分產線留在上一代(便宜、效率不掉)
function aiLineGen(N,k,share){const mx=genMax(N,k);if(mx<0)return[[Math.max(0,mx),1]];const lo=k==='inf'?1:0;if(mx<=lo)return[[mx,1]];
  const us=S.units.filter(u=>u.tag===N.tag&&!u.sea);let need=0;for(const u of us){const v=UT(u).eq[k];if(v)need+=(1-u.str)*v}
  const short=need>(N.stock[k]||0)*1.5&&N.war.length;if(!short)return[[mx,1]];
  const old=N.lines.some(l=>l.eq===k&&l.g===mx-1&&l.f>0)||N.lines.some(l=>l.eq===k&&l.g<mx);return old?[[mx,.5],[mx-1,.5]]:[[mx,1]]}
/* 玩家研究出新一代裝備:還在做舊代的產線列出來,提醒可以到生產頁一鍵升級(不自動改:改造會讓效率降到原本的六成,玩家自己決定) */
function genLineNote(N,gm0){GEN_KEYS.forEach((k,i)=>{const mx=genMax(N,k);if(mx<=gm0[i])return;const old=N.lines.filter(l=>l.eq===k&&l.g!=null&&l.g<mx&&l.f>0);if(!old.length)return;
  const f=old.reduce((a,l)=>a+l.f,0);log(`${genLabel(k,mx)}可以生產了:還有 ${old.length} 條產線(共 ${f} 座軍工廠)在做舊的一代。可以到生產頁按「全部升級到最新代」,改造後效率剩 ${Math.round(genKeep(N)*100)}%,之後慢慢回升;舊一代比較便宜,也可以留著。`,'warn','eco')})}
function genUpAll(N){let n=0;for(const l of N.lines.slice()){if(!isGenEq(l.eq)||l.g==null||!(l.f>0))continue;const mx=genMax(N,l.eq);if(mx>l.g){setLineGen(N,l,mx);n++}}return n}
if(typeof window!=='undefined')Object.assign(window,{genOn,genMax,genName,genLabel,genStock,genU,genMult,lineKey,lineByKey,setLineGen});
// 電腦判斷「庫存夠不夠」:部隊還沒換上最新一代時,只算最新一代的庫存(舊裝備堆在倉庫不算夠,產線要去造新的)
function genAiStock(N,k){const st=N.stock[k]||0;if(!genOn()||!isGenEq(k))return st;const mx=genMax(N,k);if(mx<=0)return st;
  let s=0,n=0;for(const u of S.units)if(u.tag===N.tag&&!u.sea){const v=UT(u).eq[k];if(v){s+=genU(u,k)*v;n+=v}}if(!n||s/n>=mx-.25)return st;
  const a=genArr(N,k);let x=0;for(let g=mx;g<a.length;g++)x+=a[g];return x}
// 產線識別字串 → 新產線
function lineFromKey(N,key){const[eq,g]=key.split('@');return newLine(N,eq,g!=null?+g:null)}
/* 坦克工廠依實際缺口分配(0.56,所有國家相同;玩家自己排的產線不動,按「自動分配」時才用)。CAPT=oldtk 恢復
   原本現役部隊還在用的舊型固定分到約一半工廠,不看倉庫:1941/12 蘇聯輕坦庫存 660、中坦 2,新裝甲師開不了訓。
   主力 = 新裝甲師範本用最多的型號。其他型號的需求 = 現有部隊的缺額 + 最近每天實際用量 × TK_DAYS 天(和步兵裝備相同) + 還能練的裝甲師要用的(範本裡的步兵營、重坦營也會用到一些);庫存加產量夠了只留 1 座工廠,不夠才加回,每 20 天只調一半 */
const TK_DAYS=60,TK_STEP=20;
const tkOn=()=>!!S.exp&&!(typeof window!=='undefined'&&window.CAPT==='oldtk');
/* 每 20 天量一次各型坦克實際用掉多少(補損失、練新師、援外);沒有開戰時多半是 0 */
function tankUseTick(N){if(!tkOn())return;const L=N._tkL;if(L&&S.day-L.d<TK_STEP)return;const p=N._pTk||{},s={},q={};for(const k in TANK_EQ){s[k]=N.stock[k]||0;q[k]=p[k]||0}
  if(L){const dd=Math.max(1,S.day-L.d),u=N._tkU,o={},pr={};for(const k in TANK_EQ){const made=q[k]-(L.p[k]||0),x=Math.max(0,((L.s[k]||0)+made-s[k])/dd);o[k]=u?((u.u[k]||0)+x)/2:x;pr[k]=made/dd}N._tkU={d:S.day,u:o,p:pr}}
  N._tkL={d:S.day,s,p:q}}
/* 裝甲師養不養得起(0.57,所有國家相同):電腦決定要不要把步兵師改成裝甲師;玩家的改編視窗也顯示同一個數字。
   每 20 天量一次打仗時每個裝甲師損失多少坦克 = 補充用掉的 + 兵力減少的(整師被殲滅算全部);訓練、改編、援外不算。平滑後記住最激烈的時候(N._tkW.x,每師每月)。
   還沒打過大仗時先用 TKW_BASE(1942 年德蘇實際約 5~6)。養得起幾個 = (庫存 − 缺額 + TKW_MON 個月的產量) ÷ (每師每月損失 × TKW_MON),只算範本主力型號 */
const TKW_BASE=6,TKW_MON=12;
const tkOf=e=>{let s=0;for(const k in TANK_EQ)s+=e[k]||0;return s};
function tankWearTick(){if(!S.exp||S.day%TK_STEP)return;const by={};for(const u of S.units)if(u.type==='arm')(by[u.tag]=by[u.tag]||[]).push(u);
  for(const N of Object.values(S.nations)){if(!N.alive)continue;const us=by[N.tag]||[],W=N._tkW=N._tkW||{e:0,x:0},m={};let ls=W.r||0;W.r=0;const o=W.m||{},dd=W.d!=null?S.day-W.d:0;
    for(const u of us){const e=tkOf(UT(u).eq);m[u.id]=[u.str,u.tp,e];const p=o[u.id];if(p){if(p[1]===u.tp)ls+=e*(p[0]-u.str)}else ls+=e*(1-u.str)}
    /* 不見的師:被殲滅才算(解散的不算) */for(const i in o)if(!m[i]&&!(W.x0&&W.x0[i]))ls+=o[i][0]*o[i][2];
    const n=(us.length+Object.keys(o).length)/2;if(dd>0&&n>0&&N.war.length){W.e+=(Math.max(0,ls)/n/dd*30-W.e)*.25;W.x=Math.max(W.x,W.e)}W.m=m;W.d=S.day;delete W.x0}}
function tankWear(N){return Math.max(TKW_BASE,N._tkW&&N._tkW.x||0)}
function tankCarry(N,t){const eq=tplStats(N,t||'arm').eq||{},tot=tkOf(eq);if(!tot)return null;const g=tankGap(N),p=(N._tkU&&N._tkU.p)||{};let s=0;for(const k in TANK_EQ)if((eq[k]||0)>=tot*.2)s+=(N.stock[k]||0)-g[k]+(p[k]||0)*30*TKW_MON;return Math.max(0,Math.floor(s/(tankWear(N)*TKW_MON)))}
const tankTpl=N=>{const e=tplStats(N,'arm').eq||{},o={};for(const k in TANK_EQ)if(e[k])o[k]=e[k];return o};
function tankGap(N){const g={tank:0,mtank:0,htank:0};for(const u of S.units)if(u.tag===N.tag&&!u.sea){const e=UT(u).eq;for(const k in g)if(e[k])g[k]+=e[k]*(1-u.str)}return g}
/* 還能再練幾個裝甲師:裝甲師兩成的上限、動員上限取較少的;至少算 1 個 */
function tankRoom(N){let n=0,a=0;for(const x of S.units)if(x.tag===N.tag){n++;if(x.type==='arm'||x.cv&&x.cv.t==='arm')a++}
  let room=Math.max(0,Math.ceil(n/5)-a);const tp=tplStats(N,'arm');if(typeof mobInfo==='function'){const m=mobInfo(N);room=Math.min(room,Math.max(0,Math.floor((m.thr*m.pop-m.sol)/Math.max(1,tp.mp||1))))}return Math.max(1,room)}
/* 新裝甲師要用的型號夠不夠:缺額 + 60 天用量 + 還能練的裝甲師要用的 */
function tankFull(N){const T=tankTpl(N),ks=Object.keys(T);if(!ks.length)return false;const g=tankGap(N),u=(N._tkU&&N._tkU.u)||{},room=tankRoom(N);
  return ks.every(k=>(N.stock[k]||0)>=g[k]+(u[k]||0)*TK_DAYS+T[k]*room)}
/* 坦克工廠 n 座怎麼分:回傳 {型號:座數};還沒量過用量、或只有一種型號時回傳 null(照原本的分法) */
function tankSplit(N,n,ks){if(!tkOn()||!N._tkU||n<1)return null;const T=tankTpl(N),mn=ks.filter(k=>T[k]).sort((a,b)=>T[b]-T[a])[0];if(!mn)return null;const nw=[mn],old=ks.filter(k=>k!==mn);if(!old.length)return null;
  const g=tankGap(N),room=tankRoom(N),U=N._tkU,F=N._tkF=N._tkF||{};const st=N._tkD==null||S.day-N._tkD>=TK_STEP;if(st)N._tkD=S.day;const o={};let sum=0;
  for(const k of old){let f=0;for(const l of N.lines)if(l.eq===k)f+=l.f;const pr=U.p[k]||0,per=f>0&&pr>0?pr/f:.5/eqCost(N,k);const short=g[k]+(U.u[k]||0)*TK_DAYS+(T[k]||0)*room-(N.stock[k]||0)-pr*TK_DAYS;
    const want=Math.max(1,f+short/TK_DAYS/per);if(st||F[k]==null)F[k]=(f+want)/2;o[k]=Math.max(1,want<f?Math.floor(F[k]):Math.round(F[k]));sum+=o[k]}
  /* 主力型號至少分到一半(和原本相同);只有 1 座時給缺的那一種 */
  const cap=Math.floor(n/2);if(n===1){const s=old.find(k=>(N.stock[k]||0)<g[k]);return{[s||nw[0]]:1}}
  if(sum>cap){let left=cap;const by=old.slice().sort((a,b)=>o[b]-o[a]);by.forEach((k,i)=>{const v=i===by.length-1?left:Math.min(left,Math.round(cap*o[k]/sum));o[k]=v;left-=v});
    /* 0.87:每一種還在用的型號至少留 1 座(從分到最多的那一種扣) */if(!hvOld()&&cap>=old.length)for(const k of old)if(!o[k]){const m=old.reduce((a,b)=>o[b]>o[a]?b:a);if(o[m]>1){o[m]--;o[k]=1}}}
  o[mn]=n-old.reduce((a,k)=>a+o[k],0);return o}
// 自動分配(新版規則):want 是各項裝備的工廠數。坦克按部隊與訓練中範本實際用到的型號分配;各項再依需求分到各代
function autoLinesGen(N,want){const w=Object.assign({},want);
  if(w.tank){const nd={tank:0,mtank:0,htank:0};for(const u of S.units)if(u.tag===N.tag&&!u.sea){const e=UT(u).eq;for(const k in nd)if(e[k])nd[k]+=e[k]}
    for(const t of N.train){const e=tplStats(N,t.t).eq||{};for(const k in nd)if(e[k])nd[k]+=e[k]}
    {const ta=Object.keys(tplStats(N,'arm').eq||{}).filter(k=>TANK_EQ[k]);for(const k of hvOld()?ta.slice(0,1):ta)if(!nd[k])nd[k]=.001}/* 0.87:範本要用的每一種坦克都開線(以前只看第一種,重坦永遠沒有產線) *//* 新範本的坦克還沒人用時也要開線 */
    const ks=Object.keys(nd).filter(k=>nd[k]>0&&genMax(N,k)>=0);const sp=ks.length>1?tankSplit(N,w.tank,ks):null;if(sp){w.tank=0;for(const k in sp)w[k]=(w[k]||0)+sp[k]}else if(ks.length){const tot=ks.reduce((a,k)=>a+nd[k],0);let left=w.tank;w.tank=0;
      /* 現在裝甲師範本要用的坦克至少分一半(否則舊師都用舊坦克時,新型號永遠存不到開訓的量) */
      const tt=Object.keys(tplStats(N,'arm').eq||{}).find(k=>TANK_EQ[k]);const sh={};for(const k of ks)sh[k]=nd[k]/tot;
      if(tt&&ks.includes(tt)&&sh[tt]<.5&&ks.length>1){const rest=1-sh[tt];for(const k of ks)sh[k]=k===tt?.5:sh[k]*.5/rest}
      ks.forEach((k,i)=>{const n=i===ks.length-1?left:Math.round(want.tank*sh[k]);w[k]=(w[k]||0)+n;left-=n})}}
  const plan={};for(const k in w){if(!w[k])continue;if(!isGenEq(k)){plan[k]=w[k];continue}const sp=aiLineGen(N,k);let left=w[k];
    sp.forEach(([g,s],i)=>{const n=i===sp.length-1?left:Math.round(w[k]*s);plan[k+'@'+g]=(plan[k+'@'+g]||0)+n;left-=n})}
  for(const l of N.lines){const key=lineKey(l);if(plan[key]==null){l.f=0;continue}}
  for(const key in plan){let l=lineByKey(N,key);if(!l){/* 同裝備換代:沿用舊產線(效率剩六成),沒有才開新線 */const[eq,g]=key.split('@');const o=g!=null?N.lines.find(x=>x.eq===eq&&plan[lineKey(x)]==null):null;if(o){setLineGen(N,o,+g);l=o}else{l=lineFromKey(N,key);N.lines.push(l)}}l.f=plan[key]}
  N.lines=N.lines.filter(l=>l.f>0||!N.ai);N.lineW=null}
// 電腦的裝甲師範本(新版規則):有中坦就用中坦為主力,有重坦時加 1 個重坦營;有機械化 / 摩托化步兵時用它們當步兵
// 換範本時,已成軍的師保留舊範本(繼續用舊坦克),新訓練的師用新範本
/* 0.87:重坦還不夠時,新裝甲師先照中坦範本練(所有電腦國家相同;CAPT=oldhv 恢復) */
const hvOld=()=>typeof window!=='undefined'&&window.CAPT==='oldhv';
const isArmT=t=>t==='arm'||/^p_marm/.test(t);
function marmTpl(N){const T=N.tpl&&N.tpl.arm;if(hvOld()||!T||!T.b.harm||!T.b.marm)return null;const b=Object.assign({},T.b);b.marm+=b.harm;delete b.harm;const id='p_marm'+(b.mech?'_h':b.mot?'_m':'');if(!N.tpl[id])N.tpl[id]={n:'裝甲師(中坦)',b};return id}
/* 練得起哪一種裝甲師:現在的範本 → 中坦範本 → 都練不起(null,改練步兵) */
function armPick(N){if(hvOld()||canPay(N,tplStats(N,'arm'),1))return'arm';const m=marmTpl(N);return m&&canPay(N,tplStats(N,m),1)?m:null}
function aiTplGen(N,T){const mk=has(N,'arm2'),hv=has(N,'arm3');const inf=has(N,'mech1')?{mech:2}:has(N,'mot1')?{mot:1}:{inf:1};
  const b=Object.assign(mk?(hv?{marm:3,harm:1}:{marm:4}):{arm:4},inf,{art:1});if(JSON.stringify(b)===JSON.stringify(T.b))return;
  /* 已成軍的師保留舊範本(繼續用舊坦克、兵力不變),新訓練的師才用新範本 */
  const us=S.units.filter(u=>u.tag===N.tag&&!u.sea&&(UT(u),u.tp==='arm'));
  const cv=S.units.filter(u=>u.tag===N.tag&&u.cv&&u.cv.t==='arm');/* 正在改編成這個範本的師:照當初付的裝備完成舊的那一版 */
  if(us.length||cv.length){const tk=Object.keys(tplStats(N,'arm').eq).find(k=>TANK_EQ[k])||'tank';const id='arm_'+tk+'_'+S.day;
    N.tpl[id]={n:T.n+'('+EQ[tk].n.replace('型坦克','坦')+')',b:Object.assign({},T.b)};for(const u of us)u.tp=id;for(const u of cv)u.cv.t=id}
  T.b=b}
// 選取部隊的裝備代數(介面):各項裝備的平均代數
function genSelHTML(us){const o=[];for(const k of GEN_KEYS){let s=0,n=0;for(const u of us){const e=UT(u).eq[k];if(e){const w=e*u.str;s+=genU(u,k)*w;n+=w}}if(!n)continue;const g=s/n;
  o.push(`${EQ[k].n} ${genName(k,Math.floor(g+1e-6))}${g-Math.floor(g+1e-6)>.05?`→${genName(k,Math.floor(g)+1)} ${Math.round((g-Math.floor(g))*100)}%`:''}`)}
  return o.length?`<span class="small mut selg" title="部隊身上裝備的代數(戰力按代數計算;庫存有較新的一代時會慢慢換裝)">裝備:${o.join(' · ')}</span>`:''}
if(typeof window!=='undefined')window.genSelHTML=genSelHTML;
// 新版規則的科技名稱與說明(步兵裝備 I~IV、火砲 I~III、輕/中/重型坦克):舊版照原文
for(const t of TECHS)if(t.xn){const n0=t.n,d0=t.d;delete t.n;delete t.d;
  Object.defineProperty(t,'n',{get(){return typeof S!=='undefined'&&S&&S.exp?t.xn:n0},enumerable:true,configurable:true});
  Object.defineProperty(t,'d',{get(){return typeof S!=='undefined'&&S&&S.exp?t.xd:d0},enumerable:true,configurable:true})}

/* 換裝進度(只是顯示):各種裝備有多少比例已換到最新一代、庫存還有多少最新一代,以及各集團軍的換裝情形 */
const _gEsc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
function genProgHTML(N){if(!genOn())return'';const us=S.units.filter(u=>u.tag===N.tag&&!u.sea);if(!us.length)return'';const rows=[];
  for(const k of GEN_KEYS){const top=genMax(N,k);if(top<1)continue;let w=0,wt=0;for(const u of us){const e=UT(u).eq[k];if(!e)continue;const x=e*u.str;w+=x;if(genU(u,k)>=top-.05)wt+=x}if(!w)continue;
    const a=genArr(N,k);rows.push(`<div class="row small"><span class="grow">${EQ[k].n}</span><span>最新一代(${genName(k,top)})佔 <b>${Math.round(wt/w*100)}%</b> · 庫存 ${Math.floor(a[top]||0)}</span></div>`)}
  if(!rows.length)return'';
  const ar=(N.armies||[]).map(A=>{const m=us.filter(u=>u.army===A.id);if(!m.length)return'';let s=0,n=0;for(const u of m)for(const k of GEN_KEYS){const top=genMax(N,k),e=UT(u).eq[k];if(!e||top<1)continue;const x=e*u.str;n+=x;if(genU(u,k)>=top-.05)s+=x}
    return n?`<div class="row small"><span class="grow">${_gEsc(A.n)}(${m.length} 師)</span><span>${Math.round(s/n*100)}% 已換最新</span></div>`:''}).join('');
  return `<h2>換裝進度</h2><p class="small mut">庫存有較新一代的裝備時,每 5 天所有部隊各換掉約一成舊裝備,庫存不夠時先到先換(沒有指定優先的集團軍)。產線換成新一代、增加產量,換裝才會變快。</p>${rows.join('')}${ar?`<div class="small mut" style="margin-top:6px">各集團軍(按兵力加權,所有代數裝備合計):</div>${ar}`:''}`}
