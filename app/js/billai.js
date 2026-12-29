// 電腦還帳:用「往後三年哪個做法最划算」判斷要不要勒緊褲帶或縮減軍備,不寫死壓力門檻。所有電腦國家同一條規則。設計:docs/待辦.md「電腦還帳」。CAPT=nobillai 關閉
'use strict';
const BA={H:36,DEC:3,EDGE:36,ARM:.1,GAP:180,CUTS:6};/* H 往後看幾個月;DEC 用一次決議的政治點數折成多少分;EDGE 至少要省這麼多才動手(平均每月 1 分);ARM 完全沒有威脅時軍工還值多少;GAP 幾天沒有完成國策才算停下來;CUTS 最多預想連續縮減幾次 */
/* 正在準備打仗:有進攻計畫、正在索取領土,或國策還在往索取領土走。照樣擴軍,開戰後帳單本來就會暫停 */
function baWar(N){if(planTarget(N))return true;for(const X of Object.values(S.nations))if(X.alive&&X.tag!==N.tag&&!allied(N.tag,X.tag)&&!atWar(N.tag,X.tag)&&demandsOn(N.tag,X.tag))return true;
  const F=N.focus;if(!F||typeof FOCUS2==='undefined'||!FOCUS2[N.tag])return false;/* 兩個國策之間的空檔不算停下來 */if(!F.cur&&S.day-Math.max(0,...Object.values(F.doneD||{}))>BA.GAP)return false;const D=new Set(F.done||[]);
  return FOCUS2[N.tag]().some(f=>!f.late&&f.hist!==false&&!D.has(f.id)&&!(f.excl||[]).some(x=>D.has(x))&&(f.fx||[]).some(x=>x[0]==='claim'&&alive(x[1])&&!allied(N.tag,x[1])&&!atWar(N.tag,x[1])))}
/* 每個國家和誰接壤(每天只算一次) */
function baNear(){if(baNear.d===S.day&&baNear.s===S)return baNear.m;const M={};for(let i=0;i<NL;i++){const a=S.prov[i].c;if(a)for(const q of NB[i])if(q<NL&&S.prov[q].c&&S.prov[q].c!==a)(M[a]=M[a]||new Set()).add(S.prov[q].c)}baNear.d=S.day;baNear.s=S;return baNear.m=M}
/* 受到的威脅:接壤或只隔一個國家的非盟友大國,或正在對我國提出要求的國家,陸軍是我國的幾倍。互不侵犯條約不能當成安全:條約會被撕毀 */
function baThreat(N){const A={},M=baNear(),L=M[N.tag]||new Set(),W=new Set(L);for(const y of L)for(const z of M[y]||[])W.add(z);let me=0;for(const u of S.units){const v=unitPow(u,u.p,false);if(u.tag===N.tag)me+=v;else A[u.tag]=(A[u.tag]||0)+v}let r=0;
  for(const t in A){const X=N_(t);if(!X||!X.alive||allied(N.tag,t))continue;if(X.major&&W.has(t)||demandsOn(t,N.tag)||planTarget(X)===N.tag)r=Math.max(r,A[t]/Math.max(1,me))}return r}
/* 軍工值多少:兵力越接近越有用(差兩倍時,打起來差四倍)。對方強太多時,多幾座軍工也擋不住,價值照同樣的比例往下掉;旁邊沒有強敵時用處也不大。CAPT=oldthr 恢復「對方越強越值錢」 */
const baArm=th=>Math.max(BA.ARM,th<=1||window.CAPT==='oldthr'?th*th:1/(th*th));
/* 欠帳時,下一座蓋軍工還是民用:比往後 H 個月多的軍工產出,和少欠的帳(民用多養 SUP 座,又少一座要養的軍工)。正在準備打仗、和大國交戰、沒有欠帳時照舊。CAPT=oldbbld 恢復 */
function baCiv(N){if(!billOn()||window.CAPT==='nobillai'||window.CAPT==='oldbbld'||billStop(N)||billFlow(N)<=0&&billP(N)<=0||baWar(N))return false;
  return (1+BILL.SUP)/Math.max(1,N.cCiv)*(BILL.CON-BILL.STB)*100*BA.H*(BA.H+1)/2>100/Math.max(1,N.cMil)*BA.H*baArm(baThreat(N))}
/* 往後 H 個月的代價(分):壓力的民生與穩定度損失、決議本身的代價、少掉的軍工產出;還清有獎勵。o.cut = 每 3 個月縮減一次,一共幾次;o.belt = 現在勒緊褲帶一年
   軍工值多少見 baArm */
function baCost(N,o,th){const c0=Math.max(1,N.cCiv),m0=Math.max(1,N.cMil),n=o.cut||0,w=baArm(th),B=billSt(N),bs=(N.spirits||[]).find(s=>s.id==='bill_belt'),left=bs&&bs.until?(bs.until-S.day)/30:0;
  let d=B.d,mx=B.mx||0,s=(n+(o.belt?1:0))*BA.DEC,free=0;let k=0,kn=0;for(let i=0;i<BA.H;i++){if(kn<n&&i%3===0){k=Math.min(m0,k+billCutN(m0-k));kn++}const belt=o.belt?i<12:i<left;d=Math.max(0,d+(m0-k)-(c0+k)*(BILL.SUP+(belt?BILL.BELT:0)));const p=d/(c0+k);mx=Math.max(mx,p);if(!d&&mx>=BILL.FREE&&!free){free=1;s-=12*(BILL.FCON+BILL.FSTB)*100}
    s+=p*(BILL.CON-BILL.STB)*100+(o.belt&&belt?(BILL.BCON-BILL.BSTB)*100:0)+k/m0*100*w}return s}
/* 現在最划算的做法:比較「都不做」和各種搭配,最好的搭配裡有縮減就先縮減,否則勒緊褲帶。回傳 null、'belt'、'cut' */
function baBest(N){if(!billOn()||window.CAPT==='nobillai'||!N.bill||billStop(N)||billP(N)<=0||baWar(N))return null;const th=baThreat(N),had=hasSpirit(N,'bill_belt');let b=null,v=baCost(N,{},th)-BA.EDGE;
  for(let n=0;n<=Math.min(BA.CUTS,Math.floor(N.cMil/BILL.CUT));n++)for(const belt of had?[0]:[0,1]){if(!n&&!belt)continue;const x=baCost(N,{cut:n,belt},th);if(x<v){v=x;b={n,belt}}}
  return !b?null:b.belt&&!had&&!(b.n&&!((N.decCd||{})[decKey('bill_cut',null)]>S.day)&&N.cMil>=BILL.CUT)?'belt':b.n?'cut':'belt'}
DECISIONS.bill_belt.ai=N=>baBest(N)==='belt';DECISIONS.bill_cut.ai=N=>baBest(N)==='cut';
Object.assign(window,{baArm,baCiv,baBest,baWar,baThreat,baCost});
