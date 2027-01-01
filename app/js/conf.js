// 和平會議(和會第 2 階段):貢獻點、拍賣品、表態、三輪密封出價
// 流程:有國家投降 → 對它有貢獻或持有權的交戰國參加 → 表態(想要程度;佔領的地選保留或兌現)→ 三輪密封出價 → 結果
// 玩家有參加時暫停遊戲、跳出和會畫面;沒參加時電腦之間自動完成,只寫日誌
const CONF_PTS=1000,CONF_POT=800;
const CONF_W=[.4,.1,.2,.15,.1,.05];/* 擊傷、自身損失、投入兵力、援助、擊沉、擊落(順序同 CTB_K) */
const CONF_MIN=.2/* 底價 = 基本價值 20% */,CONF_KEEP=.3/* 保留:自己標時打七折(乘上持有權份額) */,CONF_CASH=.3/* 兌現:基本價值 30% × 份額 */;
const CONF_ADM=3*365/* 流標的地暫管 3 年 */,CONF_CAP_N=10,CONF_CAP_D=5*365/* 中立小國:軍隊上限 10 個師、5 年 */,CONF_RES_D=365;
const CONF_ROUNDS=4;
// 分類拍賣:第 1 輪土地、第 2 輪資源、第 3 輪裝備與拆工廠、第 4 輪流拍品(土地除外)。政府不拍賣:佔著首都的國家在表態時決定要不要買
function confLotRound(L){return L.kind==='land'?1:L.kind==='res'?2:L.kind==='eq'||L.kind==='fac'?3:0}
function confInRound(L,r){if(L.win||L.resv||L.kind==='gov')return false;return r===4?L.kind!=='land':confLotRound(L)===r}
// 省份的原始價值:勝利點、工廠、資源
function confPV(i){const q=S.prov[i];let r=0;if(typeof PR!=='undefined'&&PR[i])for(const k in PR[i])r+=PR[i][k];return 1+PV[i]+1.5*((q.mil||0)+(q.civ||0))+.5*r}
// 貢獻點:每一項按佔比換算,沒人做過的項目比重平均分給其他項目;總和固定 1000
function confPoints(t,parts){const E=(S.ctb&&S.ctb[t])||{};const tot=CONF_W.map((_,i)=>parts.reduce((s,p)=>s+((E[p]||[])[i]||0),0));
  let ws=0;CONF_W.forEach((w,i)=>{if(tot[i]>0)ws+=w});const pts={};
  for(const p of parts){let v=0;if(ws>0)CONF_W.forEach((w,i)=>{if(tot[i]>0)v+=w/ws*((E[p]||[])[i]||0)/tot[i]});else v=1/parts.length;pts[p]=Math.round(v*CONF_PTS)}return pts}
// 省份的持有權(沒有紀錄的被佔領省份:全給控制者)
function confHS(i,t){const q=S.prov[i];if(q.c===t||!q.c)return null;if(q.hs&&Object.keys(q.hs).length)return q.hs;return{[q.c]:1}}
// 把戰敗國的領土切成一塊一塊:相鄰省份組成、同一個佔領國、本土和殖民地分開,每塊價值相近
function confLand(t,pot){const grp=i=>(S.prov[i].c===t?'_':S.prov[i].c)+(colonial(t,i)?'|c':'');const val=new Map(pot.map(i=>[i,confPV(i)]));
  const total=[...val.values()].reduce((a,b)=>a+b,0);const nT=Math.max(1,Math.min(14,Math.round(1.6*Math.sqrt(pot.length))));const tv=total/nT;
  const left=new Set(pot),chunks=[];
  while(left.size){const seed=[...left].sort((a,b)=>val.get(b)-val.get(a))[0];const g=grp(seed);const ch=[seed];left.delete(seed);let v=val.get(seed);
    for(let k=0;k<ch.length&&v<tv;k++)for(const y of NB[ch[k]]){if(v>=tv)break;if(left.has(y)&&grp(y)===g){left.delete(y);ch.push(y);v+=val.get(y)}}
    chunks.push({ps:ch,v,g,cs:new Set(g[0]==='_'?[]:[g.split('|')[0]])})}
  // 不同陣營的佔領國不能併成同一塊(各自的地只能自己和盟友標)
  const okMerge=(a,b)=>[...a.cs].every(x=>[...b.cs].every(y=>x===y||allied(x,y)));
  // 太小的塊併進相鄰的塊(優先同一個佔領國)
  for(let pass=0;pass<2;pass++)for(const c of chunks.slice().sort((a,b)=>a.v-b.v)){if(!c.ps.length||c.v>=.4*tv)continue;
    const nb=chunks.filter(o=>o!==c&&o.ps.length&&o.ps.some(i=>c.ps.some(j=>NB[j].includes?NB[j].includes(i):[...NB[j]].includes(i))));if(!nb.length)continue;
    const ok=nb.filter(o=>okMerge(o,c));if(!ok.length)continue;const to=ok.sort((a,b)=>(b.g===c.g)-(a.g===c.g)||a.v-b.v)[0];to.ps.push(...c.ps);to.v+=c.v;for(const x of c.cs)to.cs.add(x);c.ps=[];c.v=0}
  return chunks.filter(c=>c.ps.length).map(c=>{const big=c.ps.slice().sort((a,b)=>PV[b]-PV[a]||val.get(b)-val.get(a))[0];
    const cv={};for(const i of c.ps){const x=S.prov[i].c;if(x!==t)cv[x]=(cv[x]||0)+val.get(i)}const by=Object.keys(cv).sort((a,b)=>cv[b]-cv[a])[0]||null;
    return{kind:'land',n:pname(big)+'地區',ps:c.ps,raw:c.v,col:c.g.endsWith('|c'),by}})}
// 能不能標:不是盟友的戰勝國,不能標走對方實際佔著的地
const confSubj=X=>{const O=N_(X)&&N_(X).over;return!!(O&&alive(O))};
const confMine=(X,L)=>!L.by||L.by===X||!alive(L.by)||allied(X,L.by);
// 政府:還有地能回到這個國家的傀儡手上(沒人佔、或自己陣營佔著)才能標
function confCan(X,L,c){c=c||S.conf;if(c&&c.ban&&c.ban[X]&&c.ban[X][L.id])return false/* 私下協議答應不標 */;if(L.resv)return false/* 首都地區保留給傀儡 */;if(L.kind==='land')return confMine(X,L);
  if(L.kind==='gov')return X===L.capBy&&!confSubj(X)/* 只有自己佔著首都的國家能扶植傀儡;附庸國不行 */;return true}
// 建立和會:拍賣品與各國點數
function confBuild(t,wars,pot){const N=N_(t);
  const parts=wars.filter(x=>alive(x)&&x!==t&&(S.ctb&&S.ctb[t]&&S.ctb[t][x]&&S.ctb[t][x].some(v=>v>0)||pot.some(i=>{const h=confHS(i,t);return h&&h[x]>0})));
  if(!parts.length)return null;
  const lots=confLand(t,pot);const R=lots.reduce((s,L)=>s+L.raw,0)||1;
  const vic=t==='FRA'&&alive('VIC');
  // 政府:投降時首都由哪個戰勝國親自佔著(盟友不算);沒有就不能扶植傀儡,直接成為中立小國
  const cf0=N.capFell,cap=cf0&&cf0.d===S.day&&S.prov[cf0.p]&&S.prov[cf0.p].c!==t?cf0.p/* 打下首都當天就投降:遷都不算,以剛打下的首都為準(所有國家相同) */:N.capital,capBy=cap!=null&&S.prov[cap]&&S.prov[cap].c!==t&&parts.includes(S.prov[cap].c)&&!confSubj(S.prov[cap].c)?S.prov[cap].c:null;
  const capLot=cap!=null?lots.findIndex(L=>L.ps.includes(cap)):-1;
  if(!vic&&capBy)lots.push({kind:'gov',n:`${nm(t)}${/政府$/.test(nm(t))?'':'政府'}`,raw:.12*R,capBy,capLot});
  {/* 交出庫存一半,繳獲的武器要另外的彈藥與零件,只有約五成能用:實際得到四分之一 */const amt={},ga={};let ic=0;for(const k in EQ){const a=Math.floor((N.stock[k]||0)/4);if(a>0){amt[k]=a;ic+=a*EQ[k].cost;if(isGenEq(k)){const s=genStock(N,k),t=s.reduce((p,q)=>p+q,0)||1;ga[k]=s.map(x=>x/t)}}}if(ic>=150)lots.push({kind:'eq',n:'裝備一批',amt,ga,raw:.03*R})/* ga:各代比例(繳獲保留代數) */}
  {const m=pot.reduce((s,i)=>s+(S.prov[i].mil||0),0);const n=Math.floor(.3*m);if(n>=2)lots.push({kind:'fac',n:'拆走軍工廠',f:n,raw:.06*R})}
  {const rs={};for(const i of pot)if(S.prov[i].c===t&&PR[i])for(const k in PR[i])rs[k]=(rs[k]||0)+PR[i][k];const k=Object.keys(rs).sort((a,b)=>rs[b]-rs[a])[0];
    if(k&&rs[k]*.5>=2)lots.push({kind:'res',n:`${RES[k]}供應 12 個月`,k,amt:Math.round(rs[k]*.5*10)/10,raw:.05*R})}
  const SR=lots.reduce((s,L)=>s+L.raw,0);lots.forEach((L,i)=>{L.id=i;L.base=Math.max(5,Math.round(L.raw/SR*CONF_POT));L.hold={};
    if(L.kind==='land'){let w=0;const h={};for(const p of L.ps){const v=confPV(p);w+=v;const s=confHS(p,t);if(s)for(const x in s)h[x]=(h[x]||0)+v*s[x]}for(const x in h)if(parts.includes(x))L.hold[x]=Math.round(h[x]/w*100)/100}
    L.bids={};L.win=null;L.price=0});
  const pts=confPoints(t,parts);
  return{t,d:S.day,parts,pts,pts0:{...pts},lots,decl:{},keep:{},round:0,hist:[],vic,ideo:N.ideo}}
// ---- 電腦的估價、表態、出價 ----
/* 沒有艦隊的國家:這塊地和它本國原有的海岸共用同一片海域(例如福建和台灣),算接得到,不用艦隊也送得過去。所有國家相同;CAPT=oldsea1 關閉 */
function confNear(X,L){if(!S.exp||capOff('oldsea1')||confSubj(X)/* 附屬國由宗主國自己標,不算 */)return false;const Z=new Set();for(let i=0;i<NL;i++)if(P[i].tag===X&&S.prov[i].o===X&&S.prov[i].c===X&&!colonial(X,i))for(const z of P[i].s)Z.add(z);return Z.size>0&&L.ps.some(i=>P[i].s.some(z=>Z.has(z)))}
function confVal(X,L,c){const N=N_(X);let v=L.base;
  if(L.kind==='land'){/* 吞併別國本土要駐軍、會有抵抗運動、沒有人力:打折;重要的地(平均勝利點高)比較值得 */const home=L.ps.filter(i=>!colonial(c.t,i)).length;if(home){const vpAvg=L.ps.reduce((s,i)=>s+PV[i],0)/L.ps.length;v*=1-.4*home/L.ps.length;if(vpAvg>=5)v*=1.3}
    const adj=L.ps.some(i=>S.prov[i].c===X||[...NB[i]].some(y=>y<NL&&S.prov[y].o===X));if(adj)v*=1.5;else if(!S.fleets.some(f=>f.tag===X)&&!confNear(X,L))v*=.6;
    if(N.rp&&N.rd){for(const k in RES)if(L.ps.some(i=>PR[i]&&PR[i][k]>0)&&N.rd[k]>N.rp[k]){v*=1.3;break}}}
  else if(L.kind==='gov'){/* 傀儡政府管的是沒被標走的地:自己想要的地越多,政府越不值錢 */const land=c.lots.filter(x=>x.kind==='land'&&!(x.win&&x.win!==X));const tb=land.reduce((s,x)=>s+x.base,0)||1;const rest=land.filter(x=>!x.win&&confVal(X,x,c)/x.base<1).reduce((s,x)=>s+x.base,0);v*=(N.ideo===c.ideo?1.4:.9)*(N.major?1.1:1)*(.25+.75*rest/tb)*1.2/* 傀儡可以徵收產出 */}
  else if(L.kind==='fac')v*=N.major?1.1:.9;
  else if(L.kind==='res')v*=N.rp&&N.rd&&N.rd[L.k]>N.rp[L.k]?1.3:.8;
  return v}
// 領土的出價門檻:自己實際佔著(有持有權)、接壤或有艦隊能送兵過去的地 0.8,和其他拍賣品相同(點數用不完就作廢;原本一律要 1.0,蘇聯佔著利沃夫、維爾諾卻 500 點一點都不出);其他地照舊 1.0。CAPT='oldconfth' 回到舊版
function confLandTh(c,X,L){if(window.CAPT==='oldconfth')return 1;if(L.hold&&L.hold[X]>0)return .8;/* 拿得到手(接壤或有艦隊)的地:門檻 0.8,和其他拍賣品相同;拿不到手的地維持 1.0 */const adj=L.ps.some(i=>S.prov[i].c===X||[...NB[i]].some(y=>y<NL&&S.prov[y].o===X));return adj||S.fleets.some(f=>f.tag===X)||confNear(X,L)?.8:1}
function confDeclAI(c,X){const d={};for(const L of c.lots){if(!confCan(X,L,c)){d[L.id]=0;continue}const r=confVal(X,L,c)/L.base;const th=L.kind==='land'?confLandTh(c,X,L):1;d[L.id]=r>=1.3?2:r>=th?1:0}return d}
// 佔領的地:不太想要就兌現
function confKeepAI(c,X){const k={};for(const L of c.lots)if(L.hold[X]>0&&!L.resv)k[L.id]=confCan(X,L,c)&&confVal(X,L,c)/L.base>=.8;return k}
/* 別國剩下的點數只看得到大概(所有國家相同):取最近的 50,不到 25 當 0。自己的看得到確切數字。CAPT=oldsee 恢復成確切數字 */
const CONF_SEE=50,confSee=(c,X,Y)=>X===Y||typeof window!=='undefined'&&window.CAPT==='oldsee'?c.pts[Y]:Math.round(c.pts[Y]/CONF_SEE)*CONF_SEE;
const confSeeTxt=v=>v<CONF_SEE/2?`不到 ${CONF_SEE/2}`:`約 ${Math.round(v/CONF_SEE)*CONF_SEE}`;
function confBidsAI(c,X){const r=c.round+1/* 這次要開標的輪次 */;
  // 第 1 輪(土地)預留後面幾輪想要的物品的點數
  const resv=r===1?c.lots.filter(L=>L.kind!=='land'&&L.kind!=='gov'&&!L.win&&confCan(X,L,c)&&confVal(X,L,c)/L.base>=.8).reduce((s,L)=>s+L.base,0):0;
  let P=Math.max(0,c.pts[X]-Math.min(resv,c.pts[X]*.4));if(!(P>=1))return{};
  /* 私下協議換來的地(別國答應不搶)優先出價,而且先留足標價(原本買了保證,自己卻沒有預算標) */const dl=new Set();if(window.CAPT!=='olddeal')for(const d of c.deals||[]){if(d.a===X)dl.add(d.l);if(d.b===X&&d.s!=null)dl.add(d.s)}
  let cand=c.lots.filter(L=>confInRound(L,r)&&c.keep[X]?.[L.id]!==false&&confCan(X,L,c)).map(L=>({L,v:confVal(X,L,c)})).filter(o=>o.v/o.L.base>=(o.L.kind==='land'&&!c.neg?confLandTh(c,X,o.L)/* 領土:扣掉駐軍與抵抗的代價後還划算才標(點數本身不值錢);和談只談邊境一小塊,門檻同其他拍賣品 */:r>=4?.6:.8));
  // 第一輪避開:別國「非常想要」而且點數比我多,我自己又沒那麼想要
  if(r===1)cand=cand.filter(o=>!((c.decl[X]||{})[o.L.id]<2&&c.parts.some(Y=>Y!==X&&(c.decl[Y]||{})[o.L.id]===2&&confSee(c,X,Y)>P)));
  // 集中火力:從最想要的開始挑,預估價格(基本價值 × 競爭)加起來不超過預算為止;點數按估價分給挑中的
  cand.sort((a,b)=>(dl.has(b.L.id)-dl.has(a.L.id))||b.v/b.L.base-a.v/a.L.base);const f=r===1?.9:1,ex=r>=4?.8:1.15;{const nd=cand.reduce((s,o)=>s+(dl.has(o.L.id)?o.L.base*ex:0),0);if(nd)P=Math.max(P,Math.min(c.pts[X],nd/f))}const budget=P*f;const pick=[];let cost=0;
  for(const o of cand){const e=o.L.base*ex;if(cost+e>budget&&pick.length)continue;pick.push(o);cost+=e}cand=pick;
  const sv=cand.reduce((s,o)=>s+o.v,0);if(!sv)return{};
  const out={};let left=P;const cap=r>=4?3:1.6;
  for(const o of cand){const min=Math.ceil(o.L.base*CONF_MIN);let b=Math.min(Math.round(budget*o.v/sv),Math.round(o.v*cap),left);if(dl.has(o.L.id))b=Math.max(b,Math.min(left,Math.round(Math.min(o.L.base*ex,o.v*cap))));if(b<min){if(left>=min)b=min;else continue}out[o.L.id]=b;left-=b}
  return out}
/* 戰敗國的盟友還在和佔領國作戰(0.49,所有國家相同):佔著的地是前線,不能兌現放棄,也不成立中立政府。回傳還在作戰的盟友。CAPT=oldrump 關閉 */
function confFront(c,ps){if(!S.exp||c.neg||c.free||c.vic||typeof window!=='undefined'&&window.CAPT==='oldrump')return[];const oc=new Set(ps.map(i=>S.prov[i].c).filter(x=>x!==c.t));return((N_(c.t)||{}).capFr||[]).filter(x=>alive(x)&&[...oc].some(a=>atWar(x,a)))}
const confNoCash=(c,L)=>L.kind==='land'&&confFront(c,L.ps).length>0;
/* 沒人標走的地全部由佔領國繼續佔領(沒有任何一塊是戰敗國自己守著的) */
const confHeld=c=>{const ps=c.lots.filter(L=>L.kind==='land'&&!L.win).flatMap(L=>L.ps);return ps.every(i=>S.prov[i].c!==c.t)&&confFront(c,ps).length>0};
// 兌現:當場拿到點數,放棄這塊
function confCash(c,X,L){if(L.resv||confNoCash(c,L)||!(L.hold[X]>0)||c.keep[X]?.[L.id]===false)return 0;(c.keep[X]=c.keep[X]||{})[L.id]=false;const g=Math.round(CONF_CASH*L.base*L.hold[X]);c.pts[X]+=g;(c.cashed=c.cashed||{})[X]=(c.cashed[X]||0)+g;return g}
// 有效出價:保留持有權的國家打折
const confEff=(c,X,L,b)=>b/(1-CONF_KEEP*(c.keep[X]?.[L.id]!==false?(L.hold[X]||0):0));
// 一輪出價結算(bids: {國家:{拍賣品:點數}})
function confRound(c,bids){c.round++;const res=[];
  for(const L of c.lots){if(!confInRound(L,c.round))continue;let best=null,be=-1;const min=Math.ceil(L.base*CONF_MIN);
    for(const X of c.parts){const b=(bids[X]||{})[L.id];if(!(b>=min)||c.keep[X]?.[L.id]===false||!confCan(X,L,c))continue;const e=confEff(c,X,L,b);(L.bl=L.bl||[]).push([X,b,Math.round(e)])/* 開標後公開各國出價 */;if(e>be||e===be&&c.pts0[X]>c.pts0[best]){be=e;best=X}}
    if(best){const b=bids[best][L.id];L.win=best;L.price=b;L.rd=c.round;c.pts[best]-=b;res.push(L.id)}}
  c.hist.push({r:c.round,won:res,none:!c.lots.some(L=>!L.resv&&L.kind!=='gov'&&(c.round===4?L.kind!=='land':confLotRound(L)===c.round))});if(c.round===1)confGovSettle(c);return res}
// ---- 政府(傀儡):佔著首都的國家在表態時先付全價;土地那一輪結束後,按傀儡實際管到的地收費,其餘退回(可以用在後面幾輪) ----
// 傀儡管到的地:首都地區,加上土地輪沒賣出、而且由自己陣營佔著(或沒人佔)的地
function confRumpLots(c,X){return c.lots.filter(L=>L.kind==='land'&&(L.resv||!L.win&&(()=>{const cz=x=>c.keep[x]?.[L.id]===false;const h=L.by&&alive(L.by)&&!cz(L.by)?L.by:(Object.entries(L.hold).filter(([x,v])=>v>0&&alive(x)&&!cz(x)).sort((a,b)=>b[1]-a[1])[0]||[])[0];return !h||h===X||allied(X,h)})()))}
function confGovBuy(c,X){const G=c.lots.find(L=>L.kind==='gov');if(!G||G.win||!confCan(X,G,c)||c.pts[X]<G.base)return false;
  c.pts[X]-=G.base;G.win=X;G.paid=G.base;G.price=G.base;G.rd=0;if(G.capLot>=0)c.lots[G.capLot].resv=1;return true}
function confGovSettle(c){const G=c.lots.find(L=>L.kind==='gov');if(!G||!G.win||G.settled)return;G.settled=1;
  const tot=c.lots.filter(L=>L.kind==='land').reduce((s,L)=>s+L.raw,0)||1,rv=confRumpLots(c,G.win).reduce((s,L)=>s+L.raw,0);
  G.price=Math.max(1,Math.round(G.paid*Math.min(1,rv/tot)));G.refund=G.paid-G.price;c.pts[G.win]+=G.refund}
// 電腦:傀儡值這個價才買(估價同前:傀儡管的地越多、意識形態相同越值錢)
// 有退款,所以比的是「預計實付」:首都地區,加上自己不打算標、而且自己陣營佔著(或沒人佔)的地,占全部土地的比例 × 全價
function confGovAI(c,X){const G=c.lots.find(L=>L.kind==='gov');if(!G||G.win||!confCan(X,G,c)||c.pts[X]<G.base)return;
  const land=c.lots.filter(L=>L.kind==='land'),tot=land.reduce((s,L)=>s+L.raw,0)||1;
  const mine=L=>{const h=L.by&&alive(L.by)?L.by:null;return !h||h===X||allied(X,h)};
  const rv=land.filter(L=>L.id===G.capLot||(confVal(X,L,c)/L.base<1&&mine(L))).reduce((s,L)=>s+L.raw,0);
  if(confVal(X,G,c)>=G.base*Math.min(1,rv/tot))confGovBuy(c,X)}
// 出價合法性(玩家):總和不超過點數、每項不低於底價
function confCheck(c,X,b){let s=0;for(const id in b){const L=c.lots[id];if(!L||L.win)return '這塊已經被標走了';if(b[id]>0&&!confInRound(L,c.round+1))return `${L.n}不在這一輪拍賣`;if(b[id]>0&&b[id]<Math.ceil(L.base*CONF_MIN))return `${L.n}的出價低於底價 ${Math.ceil(L.base*CONF_MIN)}`;if(c.keep[X]?.[L.id]===false&&b[id]>0)return `${L.n}已經兌現,不能再標`;if(b[id]>0&&!confCan(X,L,c))return `${L.n}你不能標`;s+=b[id]||0}
  if(s>c.pts[X])return `出價總和 ${s} 超過你的點數 ${c.pts[X]}`;return ''}
// ---- 私下協議:「你不標 A,我補償你點數」或「你不標 A,我不標 B」;答應了就自動執行,不能反悔 ----
const CONF_DEAL={1:.4,2:.7}/* 對方「想要」要估價 40%、「非常想要」要 70% 才答應 */;
// b 答不答應 a 的提議(L:b 不標的;B:交換時 a 不標的)。回傳空字串 = 答應,否則是拒絕的理由
function confDealAns(c,a,b,L,pts,B){if(L.win||!confCan(b,L,c))return `${nm(b)}本來就不能標${L.n}`;const d=(c.decl[b]||{})[L.id]||0;if(!d)return `${nm(b)}本來就沒打算標${L.n}`;
  if(B){if(B.win||!confCan(a,B,c))return `你本來就不能標${B.n}`;if(!((c.decl[b]||{})[B.id]>0)||confVal(b,B,c)<=confVal(b,L,c))return `${nm(b)}比較想要${L.n}`;return ''}
  if(!(pts>0)||pts>c.pts[a])return '點數不夠';const need=Math.ceil(CONF_DEAL[d]*confVal(b,L,c));return pts<need?`${nm(b)}覺得太少(至少要 ${need} 點)`:''}
function confDealDo(c,a,b,L,pts,B){pts=pts||0;c.pts[a]-=pts;c.pts[b]+=pts;c.ban=c.ban||{};(c.ban[b]=c.ban[b]||{})[L.id]=1;if(B)(c.ban[a]=c.ban[a]||{})[B.id]=1;(c.deals=c.deals||[]).push({a,b,l:L.id,p:pts,s:B?B.id:null,r:c.round+1})}
// 電腦主動談:對「非常想要」的地,找點數夠多的對手;先試交換,再試補償(補償不超過自己估價的一半)。對玩家的提議放進 c.offers 等玩家決定
function confDealsAI(c){const me=S.player,human=me&&c.parts.includes(me)&&!N_(me).ai;c.offers=[];const od=window.CAPT==='olddeal';
  for(const a of c.parts){if(human&&a===me)continue;let n=0,cm=0/* 已經談好的地要付的標價(基本價值合計)和還沒答覆的補償:都要留著 */;const can=(L,p)=>od?c.pts[a]-p>=Math.ceil(L.base*CONF_MIN):c.pts[a]-p>=cm+L.base;
    for(const L of c.lots){if(n>=2)break;if(L.win||L.kind==='gov'||(c.decl[a]||{})[L.id]!==2||!confCan(a,L,c))continue;const va=confVal(a,L,c);
      for(const b of c.parts){if(n>=2||b===a||!((c.decl[b]||{})[L.id]>0)||!confCan(b,L,c)||confSee(c,a,b)<.5*c.pts[a])continue;const d=c.decl[b][L.id];
        if(human&&b===me){const p=Math.ceil(CONF_DEAL[d]*L.base);if(p<=.5*va&&can(L,p)){c.offers.push({a,l:L.id,p});cm+=L.base+p}n++;continue}
        const B=c.lots.find(x=>x!==L&&!x.win&&(c.decl[b]||{})[x.id]===2&&confCan(a,x,c)&&(c.decl[a]||{})[x.id]>0&&confVal(a,x,c)<va);
        if(B&&(od||can(L,0))&&!confDealAns(c,a,b,L,0,B)){confDealDo(c,a,b,L,0,B);cm+=L.base;n++;continue}
        const p=Math.ceil(CONF_DEAL[d]*confVal(b,L,c));if(p>.5*va||!can(L,p))continue;
        if(!confDealAns(c,a,b,L,p)){confDealDo(c,a,b,L,p);cm+=L.base;n++}}}}
  return c.offers}
// ---- 開始、進行、結算 ----
/* 恢復被扶植的國家(0.48,所有國家相同;CAPT=oldfree 關閉):和會扶植的傀儡政府被打敗時,它手上的本土不拍賣,原本的國家恢復、改回原名。
   例外:戰勝國的貢獻有一半以上來自「原本就和那個國家打過仗」的國家(N.pupFoe),照一般和會。開局就是附屬國的(N.pupOv,例如滿洲國),宗主國一方打回來時恢復成原本的附屬國 */
function pupFoes(t){const N=N_(t);if(N.pupFoe)return N.pupFoe;/* 舊存檔:用扶植它的那場和會的參加國 */const c=(S.confs||[]).filter(c=>c.t===t&&!c.neg&&c.lots.some(L=>L.kind==='gov'&&L.win)).pop();return c?c.parts:[]}
function pupMark(t,pup0,ov0){const N=N_(t);if(pup0)return;/* 已經是傀儡政府,又換人扶植:保留原本國家的紀錄 */N.pupFoe=Object.keys(S.warStart||{}).filter(k=>k.split('-').includes(t)).map(k=>k.split('-').find(x=>x!==t));N.pupOv=ov0||null}
function confFree(t,parts,pot){if(!S.exp||window.CAPT==='oldfree'||!parts.length)return null;const N=N_(t);if(!N.pup||N.pup!==N.over)return null;
  const foe=new Set(pupFoes(t)),pts=confPoints(t,parts),sum=parts.reduce((s,x)=>s+pts[x],0)||1;if(parts.reduce((s,x)=>s+(foe.has(x)?pts[x]:0),0)>=sum/2)return null;
  const cc=N.capital!=null&&S.prov[N.capital]?S.prov[N.capital].c:null,lib=parts.includes(cc)?cc:parts.slice().sort((a,b)=>pts[b]-pts[a])[0];
  const home=pot.filter(i=>{const q=S.prov[i];return P[i].tag===t&&(q.c===t||parts.includes(q.c)||allied(q.c,lib))});return home.length?{home,lib,ov:N.over,pts}:null}
/* 真正恢復:回傳要寫進和會結果的句子 */
function confFreeDo(t,F){const N=N_(t),D=NATION_DEF[t],foe=new Set(pupFoes(t)),L=N_(F.lib),ov2=N.pupOv&&alive(N.pupOv)&&(N.pupOv===F.lib||allied(N.pupOv,F.lib))?N.pupOv:null,fk=L&&L.fac||null;
  for(const i of F.home){const q=S.prov[i];delete q.hs;delete q.adm}
  const R=reviveNation(t,F.home,ov2,D[2],fk,true);R.leader=D[3];delete R.trib;delete R.armyCap;delete R.pupFoe;delete R.pupOv;if(!ov2)delete R.p2rev;
  /* 傀儡時期的交戰紀錄不算在原本的國家頭上(否則之後不能和解放它的國家同陣營) */for(const X in S.nations)if(X!==t&&!foe.has(X))delete S.warStart[[X,t].sort().join('-')];
  /* 和原本扶植傀儡的一方繼續作戰:只算解放它的國家正在打的敵人 */const en=[];if(L)for(const e of L.war)if(alive(e)&&(e===F.ov||F.ov&&allied(e,F.ov))&&!allied(t,e)&&!atWar(t,e)){R.war.push(e);N_(e).war.push(t);S.warStart[[e,t].sort().join('-')]=S.day;en.push(e)}
  if(fk&&!ov2)reviveNote(t);/* 參戰以後才說明還沒有和誰交戰(原本在參戰前就寫,和下一句矛盾) */
  refreshAll();evictStranded();
  return `${nm(t)}恢復${ov2?`為${nm(ov2)}的附屬國`:'獨立'}(${F.home.length} 個省份${fk&&S.fac[fk]?`,加入${S.fac[fk].n}`:''}${en.length?`,繼續和${en.slice(0,3).map(nm).join('、')}作戰`:''})`}
/* 沒有別的土地要分:不開和會,裝備交給貢獻最多的國家 */
function confFreeOnly(t,wars,pot,F){const c=confBuild(t,wars,pot),n0=nm(t),out=[];const el=c&&c.lots.find(L=>L.kind==='eq'),top=Object.keys(F.pts).filter(alive).sort((a,b)=>F.pts[b]-F.pts[a])[0];
  if(el&&top){const W=N_(top);for(const k in el.amt){if(el.ga&&el.ga[k]&&isGenEq(k))genAddArr(W,k,el.ga[k].map(x=>x*el.amt[k]));else W.stock[k]=(W.stock[k]||0)+el.amt[k]}out.push(`${nm(top)}得到裝備一批(貢獻最多)`)}
  out.unshift(confFreeDo(t,F));typeof bondKeep==='function'&&bondKeep(t);if(S.ctb)delete S.ctb[t];(S.confs=S.confs||[]).push({d:S.day,t,parts:Object.keys(F.pts),pts:F.pts,lots:[],deals:[],out,free:1});S.dirtyMap=true;
  const me=S.player,seen=F.pts[me]!=null||allied(me,F.lib);log(`${n0}被推翻:${out.join(';')}。`,seen?'big':'');
  if(F.pts[me]!=null&&typeof showEvent==='function')showEvent(null,`${nm(t)}恢復了`,`${n0}已經投降。它是和會扶植的傀儡政府,本土不分配,交還給原本的國家。\n`+out.map(x=>'・'+x).join('\n'),[['了解',()=>{}]])}
function confStart(t,wars,pot,main){{const F=confFree(t,wars.filter(x=>alive(x)&&x!==t&&(S.ctb&&S.ctb[t]&&S.ctb[t][x]&&S.ctb[t][x].some(v=>v>0)||pot.some(i=>{const h=confHS(i,t);return h&&h[x]>0}))),pot);
    if(F){const hs=new Set(F.home),rest=pot.filter(i=>!hs.has(i));if(!rest.length){confFreeOnly(t,wars,pot,F);return}
      const c=confBuild(t,wars,rest);if(c){c.lots=c.lots.filter(L=>L.kind==='land'||L.kind==='eq');c.lots.forEach((L,i)=>L.id=i);c.free=F;confRun(c);return}}}
  const c=confBuild(t,wars,pot);if(!c){confFallback(t,pot,main);return}confRun(c)}
function confRun(c){
  for(const X of c.parts)if(N_(X).ai||X!==S.player){confGovAI(c,X);c.decl[X]=confDeclAI(c,X);c.keep[X]=confKeepAI(c,X);for(const L of c.lots)if(c.keep[X][L.id]===false){c.keep[X][L.id]=true;confCash(c,X,L)}}
  const me=S.player&&c.parts.includes(S.player)&&alive(S.player)&&!N_(S.player).ai;
  if(me){c.wait=true;c.stage='decl';S.conf=c;if(typeof confOpen==='function')confOpen();/* 等這一天結算完,存在和會第一步 */if(typeof autosave==='function')setTimeout(()=>{if(S&&S.conf===c&&c.stage==='decl')autosave()},0);return}
  confAuto(c)}
// 電腦之間自動完成
function confAuto(c){while(c.round<CONF_ROUNDS){if(c.round===0)confDealsAI(c)/* 私下協議只在土地那一輪之前 */;const bids={};for(const X of c.parts)bids[X]=confBidsAI(c,X);confRound(c,bids)}confApply(c)}
// 沒有人可以參加(例如沒有交戰國存活):照舊規則由主要佔領國接管
function confFallback(t,pot,main){for(const i of pot){const q=S.prov[i];if(q.c===t)q.c=main;q.o=q.c;delete q.hs}refreshAll()}
// 結算:領土、政府、物資
// 流標土地的去向(和 confApply 同一套規則,介面的主欄與側欄都用這個):兌現過的國家不算;傀儡政府和佔領國同陣營(或沒人佔)就直接歸還
/* 維琪法國只收回南部的非佔領區(和投降時劃給維琪的範圍相同);北部與大西洋沿岸由佔領國暫管,不會因為佔領國標到政府就交給維琪(史實:1940 年停戰協定的佔領區) */
function vicZone(i){return !colonial('FRA',i)&&P[i].lat<46.6&&P[i].lon>-1}
const vicOK=(c,L)=>!c.vic||L.ps.every(vicZone);
const vicOcc=(c,gw)=>gw||(Object.entries(c.pts0||{}).filter(([x])=>alive(x)).sort((a,b)=>b[1]-a[1])[0]||[])[0]||null;
// 某國標下這塊地後要派多少師駐守(只供顯示,判斷和實際的佔領規則相同):n = 一定會有抵抗的省份;col = 戰敗國的海外殖民地,只有原主國還在才會抵抗;here = 該國已經在那裡的師
function confGar(c,L,X){let n=0,col=0,np=0;for(const i of L.ps){const q=S.prov[i],o=q.c,core=P[i].tag;q.c=X;const occ=occupiedForeign(i);const cl=!occ&&core===c.t&&core!==X&&colonial(core,i)&&!alive(core);q.c=o;
    const k=Math.ceil(typeof occNeed==='function'?occNeed(i):RES_GAR);if(occ&&!(core===c.t&&colonial(core,i))){n+=k;np++}else if(occ||cl)col+=k}
  const ps=new Set(L.ps);let here=0;for(const u of S.units)if(u.tag===X&&!u.sea&&ps.has(u.p))here++;return{n,np,col,here}}
function confGarText(c,L,X){const g=confGar(c,L,X);if(!g.n&&!g.col)return '駐守:不會有抵抗,不必為此派兵';
  return `駐守:${g.n?`抵抗升高後約需 <b>${g.n}</b> 個師`:''}${g.col?`${g.n?';':''}海外殖民地只有${nm(c.t)}沒滅亡時才有抵抗,約需 <b>${g.col}</b> 個師`:''}${g.here?`(你現在有 ${g.here} 個師在那裡)`:''}`}
function confLandDest(c,L){const cz=x=>c.keep[x]?.[L.id]===false;const h=L.by&&alive(L.by)&&!cz(L.by)?L.by:(Object.entries(L.hold).filter(([x,v])=>v>0&&alive(x)&&!cz(x)).sort((a,b)=>b[1]-a[1])[0]||[])[0];
  const gov=c.lots.find(x=>x.kind==='gov');const gw=gov&&gov.win&&alive(gov.win)?gov.win:null;const back=gw&&(!h||h===gw||allied(gw,h))&&vicOK(c,L);if(!h&&!vicOK(c,L)&&vicOcc(c,gw))return{adm:vicOcc(c,gw),gw};return h&&!back?{adm:h,gw,held:!gw&&confHeld(c)}:{adm:null,gw}}
/* 流標的地裡,原本屬於已經滅亡的國家的省份:讓它復國(0.46,所有國家相同),不再還給戰敗國。被還在的國家(不是戰敗國)和平併入的,還給併入它的國家。
   回傳 {rv:{國家:[省份]}, to:{國家:[省份]}}。CAPT=oldorph 關閉 */
function confOrph(c,L){const r={rv:{},to:{}};if(!S.exp||c.neg||typeof window!=='undefined'&&window.CAPT==='oldorph')return r;
  /* 原主國還在的,直接歸還(例如丹麥的哥本哈根);原主國自己兌現放棄了這塊,或正在和佔著它的國家交戰,就照舊規則 */const h=L.by&&alive(L.by)?L.by:(Object.entries(L.hold).filter(([x,v])=>v>0&&alive(x)&&c.keep[x]?.[L.id]!==false).sort((a,b)=>b[1]-a[1])[0]||[])[0];
  for(const i of L.ps){const X=P[i].tag;if(!X||X===c.t||!NATION_DEF[X])continue;if(alive(X)){if(c.keep[X]?.[L.id]===false||h&&h!==X&&atWar(X,h))continue;(r.to[X]=r.to[X]||[]).push(i);continue}const a=N_(X)&&N_(X).anx;const k=a&&a!==c.t&&alive(a)?'to':'rv',t=k==='to'?a:X;(r[k][t]=r[k][t]||[]).push(i)}return r}
/* 哪些省份(勝利點最高的寫出名字,只給文字用):「布拉格等 3 個省份」 */
function confPl(ps){const s=ps.slice().sort((a,b)=>PV[b]-PV[a]||a-b);return s.length>2?`${pname(s[0])}等 ${s.length} 個省份`:s.map(pname).join('、')}
/* 一塊地裡哪幾省給誰(0.78.21):寫在同一處,才不會以為整塊都還給戰敗國 */
function confOrphSeg(r){return[...Object.keys(r.rv).map(x=>`${confPl(r.rv[x])}交給復國的${nm(x)}`),...Object.keys(r.to).map(x=>`${confPl(r.to[x])}${P[r.to[x][0]].tag===x?'歸還原主':'交給'}${nm(x)}`)].join(',')}
function confOrphText(c,L){const r=confOrph(c,L),n=Object.values(r.rv).concat(Object.values(r.to)).reduce((s,x)=>s+x.length,0);
  return{all:n>=L.ps.length,rest:`其餘 ${L.ps.length-n} 個省份`,seg:confOrphSeg(r),txt:[...Object.keys(r.rv).map(x=>`${nm(x)}復國`),...Object.keys(r.to).map(x=>`${P[r.to[x][0]].tag===x?'歸還原主':'交給'}${nm(x)}`)].join('、')}}
/* 戰敗後成立的中立政府用誰的政體(所有國家相同):親自佔著首都的戰勝國;沒有的話,貢獻點最多的戰勝國。原本沿用戰時的政體(日本投降後還是法西斯)。CAPT=oldreg 關閉 */
/* 戰敗國是不是先動手的一方(和戰後「審判」同一套判斷,所有國家相同) */
function confAgg(c){const t=c.t;return c.parts.some(w=>{const k=[t,w].sort().join('-'),d=(S.warStart||{})[k];if(d==null)return false;return(S.warBy||{})[k]===t?!postHit(w,t,d):postHit(t,w,d)})}
/* 先動手又戰敗、變成中立小國的,政體跟著戰勝國;被侵略而戰敗的保留原本政體(例如丹麥) */
function confIdeo(c){if(!S.exp||capOff('oldreg')||!confAgg(c))return null;const g=c.lots.find(L=>L.kind==='gov'),w=g&&g.capBy&&alive(g.capBy)?g.capBy:c.parts.filter(alive).sort((a,b)=>c.pts0[b]-c.pts0[a])[0];return w?N_(w).ideo:null}
function confApply(c){if(c.neg)return confApplyNeg(c);const t=c.t,N=N_(t),pup0=!!(N.pup&&N.pup===N.over),ov0=N.over,n0=nm(t);const out=[];S.conf=null;
  const all=c.lots.filter(L=>L.kind==='land').flatMap(L=>L.ps);
  const gov=c.lots.find(L=>L.kind==='gov');const gw=gov&&gov.win&&alive(gov.win)?gov.win:null;
  // 拆工廠(先拆,從軍工廠最多的省份開始)
  const fl=c.lots.find(L=>L.kind==='fac');if(fl&&fl.win&&alive(fl.win)){let n=fl.f;for(const i of all.slice().sort((a,b)=>(S.prov[b].mil||0)-(S.prov[a].mil||0))){if(n<=0)break;const q=S.prov[i];const k=Math.min(q.mil||0,n);q.mil-=k;n-=k}
    const got=Math.ceil((fl.f-n)/2);const W=N_(fl.win);let g=got;const own=[];for(let i=0;i<NL;i++){const q=S.prov[i];if(q.o===fl.win&&q.c===fl.win&&P[i].tag===fl.win)own.push(i)}
    own.sort((a,b)=>(i=>S.prov[i].sl-S.prov[i].civ-S.prov[i].mil-S.prov[i].dock)(b)-(i=>S.prov[i].sl-S.prov[i].civ-S.prov[i].mil-S.prov[i].dock)(a));
    for(const i of own){if(g<=0)break;const q=S.prov[i];const free=q.sl-q.civ-q.mil-q.dock;const k=Math.min(Math.max(0,free),g);q.mil+=k;g-=k}if(g>0&&own.length){S.prov[own[0]].mil+=g}
    out.push(`${nm(fl.win)}拆走 ${fl.f-n} 座軍工廠,運回後得到 ${got} 座`)}
  // 領土
  const adm={},rv={},pa=[]/* 一部分復國或歸還、其餘由佔領國管的地:其餘怎麼處理要到後面才確定,再補進同一行 */;const held=!gw&&confHeld(c),front=confFront(c,all);let stay=false;
  for(const L of c.lots){if(L.kind!=='land')continue;
    if(L.win&&alive(L.win)){for(const i of L.ps){const q=S.prov[i];q.o=L.win;q.c=L.win;delete q.hs;delete q.adm;q.trt=S.day}out.push(`${nm(L.win)}得到${L.n}(${L.price} 點)`);continue}
    // 流標的地:實際佔著的國家暫管;傀儡政府只收回自己陣營佔著(或沒人佔)的地
    /* 兌現過的國家已經放棄這塊:不再由它暫管 */const cz=x=>c.keep[x]?.[L.id]===false,cs=Object.keys(L.hold).filter(x=>L.hold[x]>0&&cz(x));
    const h=L.by&&alive(L.by)&&!cz(L.by)?[L.by]:Object.entries(L.hold).filter(([x,v])=>v>0&&alive(x)&&!cz(x)).sort((a,b)=>b[1]-a[1])[0];
    const orp=confOrph(c,L),og=new Set();
    for(const X in orp.rv){const e=rv[X]=rv[X]||{ps:[],f:{}};e.ps.push(...orp.rv[X]);const f=h&&N_(h[0]).fac;if(f)e.f[f]=(e.f[f]||0)+orp.rv[X].length;for(const i of orp.rv[X])og.add(i)}
    for(const X in orp.to){for(const i of orp.to[X]){const q=S.prov[i];delete q.hs;delete q.adm;q.o=X;q.c=X;og.add(i)}
      /* 不能待在那裡的部隊撤回本土 */for(const i of orp.to[X])for(const g of new Set(S.units.filter(u=>u.p===i&&!u.sea&&!canEnter(u.tag,i)).map(u=>u.tag)))confEvict(i,g)}
    const seg=confOrphSeg(orp);
    if(og.size>=L.ps.length){const T=Object.keys(orp.to),R=Object.keys(orp.rv);if(T.length===1&&!R.length)out.push(`${L.n}流標,${og.size} 個省份${P[orp.to[T[0]][0]].tag===T[0]?'歸還原主':'交給'}${nm(T[0])}`);else if(T.length)out.push(`${L.n}流標:${seg}`);continue}
    const back=gw&&(!h||h[0]===gw||allied(gw,h[0]))&&vicOK(c,L);
    /* 維琪:北部沒人佔著的地也由佔領國(標到政府的國家)暫管,不交給維琪 */const hh=h||(!vicOK(c,L)&&vicOcc(c,gw)?[vicOcc(c,gw)]:null);
    const rest=`其餘 ${L.ps.length-og.size} 個省份`,cn=cs.length?`(${cs.map(nm).join('、')}已兌現)`:'';/* 一部分已經復國或歸還原主:兩邊寫在同一行 */
    if(og.size){if(hh&&!back)pa.push({k:out.length,by:hh[0],n:L.n+rest,rest});out.push(`${L.n}${cn||'流標'}:${seg}${hh&&!back?'':`,${rest}歸還${nm(t)}${gw?'(傀儡政府)':''}`}`)}
    else if(cs.length)out.push(`${L.n}${cn}:${hh&&!back?`由${nm(hh[0])}暫管 3 年`:`歸還${nm(t)}${gw?'(傀儡政府)':''}`}`);
    else if(!hh||back)out.push(`${L.n}流標,歸還${nm(t)}${gw?'(傀儡政府)':''}`);
    for(const i of L.ps){if(og.has(i))continue;const q=S.prov[i];delete q.hs;q.o=t;if(hh&&!back){const h=hh;q.c=h[0];q.adm={by:h[0],until:S.day+CONF_ADM}}else{q.c=t;delete q.adm}}
    if(hh&&!back)(adm[hh[0]]=adm[hh[0]]||[]).push(og.size?L.n+rest:L.n)}
  for(const X in rv){const e=rv[X],f=Object.keys(e.f).sort((a,b)=>e.f[b]-e.f[a])[0]||null;for(const i of e.ps){const q=S.prov[i];delete q.hs;delete q.adm}reviveNation(X,e.ps,null,null,f);out.push(`${nm(X)}復國(${confPl(e.ps)}${f?`,加入${S.fac[f].n}`:''})`)}
  /* 只剩暫管地,而戰敗國的盟友還在和暫管國作戰:不成立中立政府(原本會擋在兩軍中間,誰都進不去),地留在佔領國手上,盟友可以直接打回來(0.49,所有國家相同)。CAPT=oldrump 關閉 */
  if(held&&Object.keys(adm).length&&!all.some(i=>S.prov[i].o===t&&S.prov[i].c===t)){stay=true;for(const x in adm){out.push(`${nm(x)}繼續佔領${adm[x].join('、')}(${front.slice(0,3).map(nm).join('、')}還在作戰,不成立中立政府)`);delete adm[x]}}
  // 暫管會讓戰敗國一塊地都不剩時,不暫管:地直接還給它(戰敗國一定存在,除非土地全被永久拿走)
  if(Object.keys(adm).length&&!c.free&&!c.vic/* 維琪法國已經有南部的領土,不會一塊地都不剩 */&&!all.some(i=>S.prov[i].o===t&&S.prov[i].c===t)){
    for(const i of all){const q=S.prov[i];if(q.o!==t||!q.adm)continue;const by=q.adm.by;delete q.adm;q.c=t;confEvict(i,by)}
    out.push(`原本要暫管的${Object.values(adm).flat().join('、')}改為直接歸還${nm(t)}(否則${nm(t)}會一塊地都不剩)`);for(const x in adm)delete adm[x]}
  for(const x of pa)out[x.k]+=`,${x.rest}${stay?`由${nm(x.by)}繼續佔領`:adm[x.by]?`由${nm(x.by)}暫管 3 年`:`歸還${nm(t)}`}`;
  for(const x in adm){const a=adm[x].filter(n=>!pa.some(p=>p.n===n));/* 只管其餘省份的已經寫在那塊地的那一行 */if(a.length)out.push(`${nm(x)}暫管${a.join('、')} 3 年`)}
  // 政府:有標到 → 傀儡;沒有 → 中立小國(軍隊上限)
  const rump=all.filter(i=>S.prov[i].o===t&&S.prov[i].c===t);
  if(c.free){for(const i of rump)if(P[i].tag===t&&!c.free.home.includes(i))c.free.home.push(i);out.unshift(confFreeDo(t,c.free))}
  else if(c.vic){for(const i of rump){S.prov[i].o='VIC';S.prov[i].c='VIC'}for(const i of all)if(S.prov[i].o===t){S.prov[i].o='VIC'}}
  else if(rump.length){const R=reviveNation(t,rump,gw||null,gw?N_(gw).ideo:confIdeo(c),gw?N_(gw).fac:null);R.leader='臨時政府';if(!gw){R.noLd=1;R.tmpG=S.day}/* 投降後重建的政府不沿用戰前的領袖名單(原本東條英機投降隔天又上任;所有國家相同) */
    if(gw){R.trib=1;out.push(`${nm(t)}成為${nm(gw)}的傀儡(${gov.price} 點${gov.refund?`,退回 ${gov.refund} 點`:''}),徵收程度預設「一般」,可在外交頁調整;國名改稱「${pupName(t,gw)}」`)}else{R.armyCap={n:CONF_CAP_N,until:S.day+CONF_CAP_D};out.push(`${nm(t)}成為中立小國,5 年內軍隊不能超過 ${CONF_CAP_N} 個師`)}}
  else{// 沒有剩下的本土:暫管的地直接歸暫管國
    for(const i of all){const q=S.prov[i];if(q.o===t){q.o=q.adm?q.adm.by:q.c;delete q.adm}}if(!stay)out.push(`${nm(t)}的領土全部被瓜分,不再存在`)}
  // 裝備、資源
  const el=c.lots.find(L=>L.kind==='eq');if(el&&el.win&&alive(el.win)){const W=N_(el.win);for(const k in el.amt){if(el.ga&&el.ga[k]&&isGenEq(k))genAddArr(W,k,el.ga[k].map(x=>x*el.amt[k]));else W.stock[k]=(W.stock[k]||0)+el.amt[k]}out.push(`${nm(el.win)}得到${el.n}(${el.price} 點)`)}
  const rl=c.lots.find(L=>L.kind==='res');if(rl&&rl.win&&alive(rl.win)&&alive(t)){(S.resSup=S.resSup||[]).push({from:t,to:rl.win,k:rl.k,amt:rl.amt,until:S.day+CONF_RES_D});out.push(`${nm(rl.win)}得到${rl.n}(每天 ${rl.amt})`)}
  for(const L of c.lots)if(!L.win&&L.kind!=='land')out.push(`${L.n}流標`);
  c.out=out;(S.confs=S.confs||[]).push({d:S.day,t,parts:c.parts,pts:c.pts0,lots:c.lots.map(L=>({n:L.n,kind:L.kind,win:L.win,price:L.price,base:L.base})),deals:(c.deals||[]).map(d=>`${d.a}→${d.b}:${c.lots[d.l].n}${d.s!=null?'⇄'+c.lots[d.s].n:' '+d.p}`),out});
  typeof bondKeep==='function'&&bondKeep(t);/* 一起打過的仗要留著 */if(S.ctb)delete S.ctb[t];
  refreshAll();S.dirtyMap=true;
  const seen=c.parts.includes(S.player)||allied(S.player,c.parts[0]);log(`${c.free?n0:nm(t)}的和平會議結束:${out.join(';')}。`,seen?'big':'');
  if(gw&&!c.vic&&alive(t)&&N_(t).over===gw){pupMark(t,pup0,ov0);N_(t).pup=gw;S.dirtyMap=true}/* 寫完紀錄才換名字 */
  /* 歸還的省份裡還有別國部隊(例如斯波坎的德軍):撤到最近的我方或盟國省份 */nearSweep();
  return c}
// ---- 和談(第 4 階段):兩國之間停戰時開小型和會 ----
// 戰況佔優的一方(加上它參戰的附庸國)用談判點標自己陣營實際佔著的戰敗方土地;沒有政府、沒有拆工廠;沒標走的地全部還回去
const NEG_MAX=.6/* 談判點最多 600(投降是 1000) */;
const sideOf=t=>[t,...Object.values(S.nations).filter(X=>X.alive&&X.over===t).map(X=>X.tag)];
function confNeg(a,b){const s=warScore(a,b);const W=s>=0?a:b,L=W===a?b:a;const sw=sideOf(W),sl=sideOf(L);
  const pts=Math.round(CONF_PTS*Math.min(NEG_MAX,Math.abs(s)));
  const parts=sw.filter(x=>atWar(x,L)&&(S.ctb&&S.ctb[L]&&S.ctb[L][x]&&S.ctb[L][x].some(v=>v>0)||S.prov.some(q=>q.o===L&&q.c===x)));
  const occ=[];for(let i=0;i<NL;i++){const q=S.prov[i];if(q.o===L&&parts.includes(q.c))occ.push(i)}
  if(!parts.length||!occ.length||pts<10)return null;
  const pot=occ.slice()/* 只談戰勝方實際佔著的地(停戰線就是戰線);前線附近還在戰敗方手上的地不拿 */;
  const N=N_(L);let Rall=0;for(let i=0;i<NL;i++)if(S.prov[i].o===L)Rall+=confPV(i);Rall*=1.29/* 和投降時同一把尺:全國土地加上政府、物資的總價值 */;
  const lots=confLand(L,pot);
  // 和談沒有裝備拍賣品:戰敗方沒被解除武裝,軍隊和武器還要自己用
  {const rs={};for(let i=0;i<NL;i++){const q=S.prov[i];if(q.o===L&&q.c===L&&PR[i])for(const k in PR[i])rs[k]=(rs[k]||0)+PR[i][k]}const k=Object.keys(rs).sort((x,y)=>rs[y]-rs[x])[0];
    if(k&&rs[k]*.25>=1)lots.push({kind:'res',n:`${RES[k]}供應 12 個月`,k,amt:Math.round(rs[k]*.25*10)/10,raw:.025*Rall/1.29})}
  lots.forEach((x,i)=>{x.id=i;x.base=Math.max(5,Math.round(x.raw/Rall*CONF_POT));x.hold={};
    if(x.kind==='land'){let w=0;const h={};for(const p of x.ps){const v=confPV(p);w+=v;const hs=confHS(p,L);if(hs)for(const y in hs)h[y]=(h[y]||0)+v*hs[y]}for(const y in h)if(parts.includes(y))x.hold[y]=Math.round(h[y]/w*100)/100}
    x.bids={};x.win=null;x.price=0});
  const p0=confPoints(L,parts);for(const x in p0)p0[x]=Math.round(p0[x]*pts/CONF_PTS);
  return{t:L,d:S.day,parts,pts:{...p0},pts0:{...p0},lots,decl:{},keep:{},round:0,hist:[],ideo:N.ideo,neg:{a,b,W,sw,sl,s}}}
// makePeace(a,b,true) 會先走這裡:開得成小型和會就回傳 true
function confNegStart(a,b){if(S.conf||window.CAPT==='oldconf')return false;const c=confNeg(a,b);if(!c)return false;confRun(c);return true}
function confApplyNeg(c){const L=c.t,g=c.neg;const out=[];S.conf=null;const sw=new Set(g.sw.filter(alive)),sl=new Set(g.sl.filter(alive));
  for(const x of c.lots){if(x.kind!=='land'||!x.win||!alive(x.win))continue;for(const i of x.ps){const q=S.prov[i];q.o=x.win;q.c=x.win;delete q.hs;delete q.adm;q.trt=S.day}out.push(`${nm(x.win)}得到${x.n}(${x.price} 點)`)}
  // 其餘雙方互相佔領的地全部歸還
  let back=0;for(let i=0;i<NL;i++){const q=S.prov[i];if(q.o===q.c)continue;const ow=sw.has(q.o)&&sl.has(q.c),ol=sl.has(q.o)&&sw.has(q.c);if(!ow&&!ol)continue;const by=q.c;q.c=q.o;delete q.hs;back++;confEvict(i,by)}
  if(back)out.push(`其餘 ${back} 個佔領的省份歸還原本的國家`);
  const el=c.lots.find(x=>x.kind==='eq');if(el&&el.win&&alive(el.win)){const X=N_(el.win),T=N_(L);for(const k in el.amt){const m=Math.min(el.amt[k],T.stock[k]||0);if(isGenEq(k)){genAddArr(X,k,genTakeProp(T,k,m))}else{T.stock[k]=(T.stock[k]||0)-m;X.stock[k]=(X.stock[k]||0)+m}}out.push(`${nm(el.win)}得到${el.n}(${el.price} 點)`)}
  const rl=c.lots.find(x=>x.kind==='res');if(rl&&rl.win&&alive(rl.win)&&alive(L)){(S.resSup=S.resSup||[]).push({from:L,to:rl.win,k:rl.k,amt:rl.amt,until:S.day+CONF_RES_D});out.push(`${nm(rl.win)}得到${rl.n}(每天 ${rl.amt})`)}
  if(alive(g.a)&&alive(g.b))makePeace(g.a,g.b);
  c.out=out;(S.confs=S.confs||[]).push({d:S.day,t:L,neg:1,parts:c.parts,pts:c.pts0,lots:c.lots.map(x=>({n:x.n,kind:x.kind,win:x.win,price:x.price,base:x.base})),deals:(c.deals||[]).map(d=>`${d.a}→${d.b}:${c.lots[d.l].n}${d.s!=null?'⇄'+c.lots[d.s].n:' '+d.p}`),out});
  typeof bondKeep==='function'&&bondKeep(L,c.parts);if(S.ctb&&S.ctb[L])for(const x of c.parts)delete S.ctb[L][x];
  refreshAll();S.dirtyMap=true;const seen=[g.a,g.b,...c.parts].includes(S.player);
  log(`${nm(g.a)}與${nm(g.b)}和談:${out.length?out.join(';'):'雙方回到戰前邊界'}。`,seen?'big':'');
  if(seen&&!c.parts.includes(S.player)&&typeof showEvent==='function')showEvent(null,`${nm(L)}的和談`,`${nm(c.neg.W)}在和談中佔了上風。\n`+(out.length?out.map(x=>'・'+x).join('\n'):'雙方回到戰前邊界。'),[['了解',()=>{}]]);
  return c}
/* 暫管地實際歸還的日子:期滿後的下一個月初 */
const admDue=q=>{let d=q.adm.until;while(dateOf(d).d!==1)d++;return Math.max(d,S.day)};
// 每月:暫管到期歸還;軍隊上限到期
// 把某國的部隊從歸還的省份撤回本土
function confEvict(i,by){if(!alive(by))return;for(const u of S.units)if(u.p===i&&u.tag===by&&!u.sea){const d=deployProv(N_(by));if(d>=0){S.at[u.p]=(S.at[u.p]||[]).filter(x=>x!==u);u.p=d;(S.at[d]=S.at[d]||[]).push(u);u.path=[];u.att=null}}}
function confMonthly(){const bk={};for(let i=0;i<NL;i++){const q=S.prov[i];if(!q.adm||S.day<q.adm.until)continue;const by=q.adm.by;delete q.adm;
    /* 已經換別國控制(例如被打下來):不再照暫管約定送走 */if(q.c!==by&&window.CAPT!=='oldadm'){if(!alive(q.o))q.o=q.c;continue}
    if(alive(q.o)&&!atWar(q.o,by)){q.c=q.o;confEvict(i,by);
      if(q.o===S.player||by===S.player)(bk[by+'|'+q.o]=bk[by+'|'+q.o]||[]).push(i)}
    else if(!alive(q.o)){q.o=by;q.c=by}}
  /* 同一天歸還的合成一則,自動暫停一次 */for(const k in bk){const[by,o]=k.split('|'),L=bk[k].sort((a,b)=>PV[b]-PV[a]),c=L.filter(i=>PV[i]>0),nl=(c.length?c:L).slice(0,5),me=t=>t===S.player?'我國':nm(t),m=`${me(by)}暫管期滿,${nl.map(pname).join('、')}${L.length>nl.length?` 等 ${L.length} 個省份`:''}歸還${me(o)}。`;
    log(m,'big');if(typeof window!=='undefined'){if(window.autoPauseHit)window.autoPauseHit('world',m,false,L[0]);if(by===S.player&&window.admLtr)window.admLtr(o,L)}}
  for(const N of Object.values(S.nations))if(N.armyCap&&S.day>=N.armyCap.until)delete N.armyCap;
  /* 中立政府滿一年:不再叫臨時政府 */if(!capOff('oldreg'))for(const N of Object.values(S.nations))if(N.tmpG!=null&&S.day-N.tmpG>=365){if(N.alive&&!N.over)tribGov(N);delete N.tmpG}
  if(S.resSup)S.resSup=S.resSup.filter(r=>r.until>S.day&&alive(r.from)&&alive(r.to));
  S.dirtyMap=true}
/* 訓練中的師也算(原本只算已經成軍的,快滿時同時練好幾個師就會超過) */
/* 和會上限下還能再組幾個師:決議、國策組建的師也算(原本只擋一般訓練)。已經超過的不解散。所有國家相同 */
const confRoom=N=>N.armyCap&&S.day<N.armyCap.until?Math.max(0,N.armyCap.n-S.units.filter(u=>u.tag===N.tag).length-(N.train||[]).length):1e9;
function confFit(N,n){const r=confRoom(N);if(n>r&&N.tag===S.player)log(`和會約定我國的軍隊不能超過 ${N.armyCap.n} 個師(到${dstr(N.armyCap.until)}),${r?`這次只組建 ${r} 個師`:'這次不能組建新的師'}。`,'warn');return Math.min(n,r)}
const confCapped=N=>!!(N.armyCap&&S.day<N.armyCap.until&&S.units.filter(u=>u.tag===N.tag).length+(N.train||[]).length>=N.armyCap.n);
