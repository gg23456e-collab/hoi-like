// 電腦國家 AI 與歷史事件
'use strict';
function isAI(t){return alive(t)&&N_(t).ai}
function aiTpl(N){const T=N.tpl&&N.tpl.arm;if(!T||N.tag===S.player)return;if(has(N,'mech1')&&!T.b.mech){T.b={arm:4,mech:2,art:1}}else if(has(N,'mot1')&&!T.b.mot&&!T.b.mech){T.b={arm:4,mot:1,art:1}}}
function aiTick(N){aiTpl(N);
  if(S.day-(N._ll||-99)>30||lineFactories(N)!==availMil(N)){autoLines(N);N._ll=S.day}
  aiResearch(N);aiPeople(N);aiBuild(N);aiShips(N);aiTrain(N);
  aiHomeGuard(N);aiArmy(N);aiNavy(N);aiInvade(N);aiDiplo(N);aiAid(N);
}
// 裝備援助(每月):
//  歷史:德國援華(中德合作,至 1938 年中或德日結盟)、蘇聯援華(至 1941 年 4 月日蘇中立條約)、美國援華與租借法案(1940 年起)
//  通用:裝備充足的國家援助正在打仗、裝備短缺的盟友
const HIST_AID=[['GER','CHI',[1936,1,1],[1938,6,1],()=>!allied('GER','JAP')],['SOV','CHI',[1937,8,1],[1941,4,13],()=>!atWar('SOV','JAP')],
  ['USA','CHI',[1940,9,1],[1946,1,1],()=>true],['USA','ENG',[1940,9,1],[1946,1,1],()=>atWar('ENG','GER')],['USA','SOV',[1941,10,1],[1946,1,1],()=>atWar('SOV','GER')],['ENG','SOV',[1941,8,1],[1946,1,1],()=>atWar('SOV','GER')]];
function aiAid(N){const dm=dateOf(S.day),mk=dm.y*12+dm.m;if(!N.ai||N._aidM===mk)return;N._aidM=mk;const tag=N.tag;const keep=N.war.length?3000:1200;if((N.stock.inf||0)<keep+300)return;
  const cand=new Set();
  for(const[a,b,s0,s1,ok]of HIST_AID)if(a===tag&&alive(b)&&N_(b).war.length&&S.day>=dayOf(...s0)&&S.day<dayOf(...s1)&&!atWar(a,b)&&ok())cand.add(b);
  for(const X of Object.values(S.nations))if(X.alive&&X.tag!==tag&&X.war.length&&allied(tag,X.tag))cand.add(X.tag);
  for(const t of cand){const T=N_(t);if(atWar(tag,t))continue;const def=eqDeficit(T);if(def.inf<(T.stock.inf||0)*1.5+100)continue;
    const share=Math.min(.25,((N.stock.inf||0)-keep)/(N.stock.inf||1));if(share<=.02)break;sendEquip(tag,t,share)}}
// 本土與海岸守備:
//  1. 交戰中的大國在首都與重要沿海省份保留守軍
//  2. 敵國有登陸能力(艦隊 + 登陸艇)時,所有勝利點 ≥3 的沿海本土省份至少留 1 個師
//  3. 收到登陸情報時,依敵方兵力派兵增援目標省份(任何國家)
function aiHomeGuard(N){const tag=N.tag;const us=S.units.filter(u=>u.tag===tag&&!u.sea);
  for(const u of us)if(u.hg!=null&&S.prov[u.hg].c!==tag)u.hg=null;
  const want=[];
  if(N.war.length&&N.major&&us.length>=12){
    const cores=[];for(let i=0;i<NL;i++)if(P[i].tag===tag&&S.prov[i].c===tag&&!hostileAdj(tag,i))cores.push(i);
    if(cores.includes(N.capital))want.push([N.capital,2,1]);
    const amph=N.war.some(x=>alive(x)&&has(N_(x),'lnd1')&&S.fleets.some(f=>f.tag===x&&!isSubFleet(f)));
    const coast=cores.filter(i=>P[i].s.length&&i!==N.capital).sort((a,b)=>PV[b]-PV[a]);
    const nCoast=amph?Math.min(coast.filter(i=>PV[i]>=3).length,Math.max(3,Math.floor(us.length*.15))):3;
    for(const p of coast.slice(0,Math.max(3,nCoast)))want.push([p,1,0])}
  // 登陸情報
  if(S.thr)for(const[k,t]of Object.entries(S.thr)){const p=+k;if(t.until<S.day){delete S.thr[k];continue}
    if(S.prov[p].c!==tag||!atWar(tag,t.by)||us.length<4)continue;
    const ref=us.find(u=>u.type==='inf')||us[0];const ud=Math.max(1,unitPow(ref,p,false));
    const n=Math.min(8,Math.max(1,Math.ceil(t.ap*(t.err||1)/ud)));const w=want.find(x=>x[0]===p);if(w)w[1]=Math.max(w[1],n);else want.push([p,n,0])}
  if(!want.length){for(const u of us)u.hg=null;return}
  const wantN=new Map(want.map(w=>[w[0],w[1]]));for(const u of us)if(u.hg!=null&&!wantN.has(u.hg))u.hg=null;
  // 只有首都可以從前線抽兵;海岸與登陸警戒只用後方預備隊
  for(const[p,n,front]of want){let have=us.filter(u=>u.hg===p).length;
    while(have>n){const u=us.find(u=>u.hg===p);u.hg=null;have--}
    while(have<n){const free=us.filter(u=>u.hg==null&&u.att==null);const c=free.filter(u=>!u.path.length&&!hostileAdj(tag,u.p)).sort((a,b)=>km(a.p,p)-km(b.p,p))[0]||(front?free.sort((a,b)=>km(a.p,p)-km(b.p,p))[0]:null);
      if(!c)break;c.hg=p;c.path=c.p===p?[]:(findPath(tag,c.p,p,c.type,true)||[]);have++}}
  for(const u of us)if(u.hg!=null&&u.p!==u.hg&&!u.path.length&&u.att==null){const path=findPath(tag,u.p,u.hg,u.type,true);if(path)u.path=path}}
const AI_LINE_PRI={inf:0,ind:1,arm:2,air:3,doc:4,nav:5};
function aiResearch(N){const slots=mods(N).slots;let guard=0;
  while(N.res.length<slots&&guard++<5){const naval=N.cDock>=8;
    const c=TECHS.filter(t=>techAvail(N,t.id)).sort((a,b)=>(a.y-b.y)*3+((AI_LINE_PRI[a.l]-(naval&&a.l==='nav'?4:0))-(AI_LINE_PRI[b.l]-(naval&&b.l==='nav'?4:0)))*.6);
    if(!c.length)break;N.res.push({id:c[0].id,prog:0})}}
function aiBuild(N){if(N.cCiv<3)return;let guard=0;
  while(N.cons.length<Math.min(3,Math.ceil(N.cCiv/10))&&guard++<4){
    const early=S.day<dayOf(1938,6,1)&&!N.war.length;let b=early?(rnd()<.6?'civ':'mil'):'mil';
    if(N.major&&N.cDock>=6&&rnd()<.18)b='dock';
    const cand=[];S.prov.forEach((q,i)=>{if(q.o===N.tag&&q.c===N.tag&&q.civ+q.mil+q.dock+N.cons.filter(c=>c.p===i).length<q.sl&&!hostileAdj(N.tag,i)&&(b!=='dock'||P[i].s.length))cand.push(i)});
    if(!cand.length)break;cand.sort((a,b)=>PV[b]-PV[a]+(rnd()-.5)*6);N.cons.push({b,p:cand[0],prog:0,f:0})}}
function aiShips(N){if(N.cDock<=0||N.ships.length)return;const can=k=>has(N,SHIPS[k].tech);
  const opts=N.major?['dd','ss','cl','dd',N.cDock>=12?'bb':'cl',N.tag==='ENG'?'cv':'ss']:['dd','ss'];
  const k=opts.filter(can);if(!k.length)return;N.ships.push({t:k[(rnd()*k.length)|0],prog:0,d:Math.min(10,N.cDock),rep:true})}
function aiTrain(N){const war=N.war.length>0;const maxQ=war?6:3;let guard=0;
  const divs=S.units.filter(u=>u.tag===N.tag).length;
  let cap=Math.max(5,Math.round(N.mp/45+N.cMil*1.25));if(N.ideo==='dem'&&!war)cap=Math.round(cap*.7);
  while(N.train.filter(t=>!t.paid).length<1&&N.train.length<maxQ&&divs+N.train.length<cap+(war?Math.round(cap*.5):0)&&guard++<3){
    const arms=S.units.filter(u=>u.tag===N.tag&&u.type==='arm').length;
    const t=(has(N,'arm1')&&N.stock.tank>=70&&arms<divs/5)?'arm':'inf';const tp=tplStats(N,t);
    if(N.mp<tp.mp+5)break;if(!canPay(N,tp,1))break;
    N.train.push({t,days:tp.days,paid:false})}}
function enemyPowerAt(tag,p){let s=0;for(const u of S.at[p]||[])if(!u.sea&&atWar(tag,u.tag))s+=unitPow(u,p,false);return s}
// 和實際戰鬥一樣套用戰鬥寬度:只有排得進寬度的師團會上場
function capPow(list,cap){list.sort((x,y)=>y[1]-x[1]);let used=0,s=0,n=0;for(const[u,v]of list){const w=UT(u).w;if(n&&used+w>cap)continue;used+=w;s+=v;n++}return s}
// 敵軍從 x 進攻 q 的攻擊力(留守判斷用,要用敵方的攻擊數值而不是防禦數值)
function enemyAtkPow(tag,x,q){const l=[];for(const u of S.at[x]||[])if(!u.sea&&atWar(tag,u.tag))l.push([u,unitPow(u,q,true)]);return capPow(l,(WIDTH[PT[q]]||8)*13)}
function enemyFrontPow(tag,p){const l=[];for(const u of S.at[p]||[])if(!u.sea&&atWar(tag,u.tag))l.push([u,unitPow(u,p,false)]);return capPow(l,(WIDTH[PT[p]]||8)*13)}
function homeGarrison(N,n){return N.tag==='ENG'?Math.ceil(n*.4):Math.min(2,Math.floor(n*.06))}
const ATK_ODDS=1.15;
function aiFocus_(N,fr,desired,capv,usable){const tag=N.tag;const frs=new Set(fr);
  N._foc=(N._foc||[]).filter(f=>f.until>S.day&&atWar(tag,S.prov[f.e].c)&&NB[f.e].some(q=>frs.has(q)));
  const nF=Math.max(1,Math.min(4,Math.floor(usable/25)));
  if(N._foc.length<nF){const cand=new Map();for(const p of fr)for(const q of NB[p])if(q<NL&&atWar(tag,S.prov[q].c)&&!N._foc.some(f=>f.e===q)){
      if(cand.has(q))continue;let m=0;for(const u of S.at[q]||[])if(!u.sea&&atWar(tag,u.tag))m+=u.org*(UT(u).w/13);
      const v=(1+PV[q]*.4+(S.prov[q].o===tag?3:0))/((1+m)*Math.sqrt(TERRAIN[PT[q]].def*(1+.22*(S.prov[q].fort||0))));cand.set(q,v)}
    const best=[...cand.entries()].sort((x,y)=>y[1]-x[1]);for(const[q]of best){if(N._foc.length>=nF)break;if(N._foc.some(f=>NB[f.e].some(x=>NB[q].includes(x)&&frs.has(x))))continue;N._foc.push({e:q,until:S.day+45})}}
  // 每個主攻目標:相鄰我方省份合計放到能填滿兩倍寬度的師團數
  let budget=usable*.5;
  for(const f of N._foc){const adj=NB[f.e].filter(q=>frs.has(q)&&S.prov[q].c===tag);if(!adj.length)continue;
    const need=Math.min(budget,Math.round((WIDTH[PT[f.e]]||8)*2*13/13));budget-=need;const per=need/adj.length;
    for(const q of adj){const lim=stackLim(q)/13;const pq=Math.min(per,lim);if(desired[q]<pq){desired[q]=pq}capv[q]=Math.min(lim,Math.max(capv[q],Math.ceil(pq)+2))}}}// 我方每師承受的傷害要比敵方少 15% 以上才進攻
function aiArmy(N){const tag=N.tag;
  const mine=S.units.filter(u=>u.tag===tag&&!u.sea&&u.hg==null);if(!mine.length)return;
  const idle=u=>!u.path.length&&u.att==null&&!u.sea;
  if(N.war.length){
    const front=[];for(let i=0;i<NL;i++){if(!friendly(tag,i))continue;if(NB[i].some(q=>atWar(tag,S.prov[q].c)))front.push(i)}
    if(!front.length){aiPeacetime(N,mine,idle,true);return}
    let own=front.filter(p=>S.prov[p].c===tag);
    // 若己方沒有前線,協助盟友前線(只取一部分)
    const fr=own.length?front:front;
    const threat={};let tt=0;for(const p of fr){let t=.6+PV[p]*.08;for(const q of NB[p])if(atWar(tag,S.prov[q].c))t+=1+enemyPowerAt(tag,q)/15+(S.prov[q].o===tag?3+PV[q]*.3:0);if(S.prov[p].c!==tag)t*=own.length?.25:1;threat[p]=t;tt+=t}
    const assigned={};for(const p of fr)assigned[p]=0;
    // 進攻中的部隊(目的地是敵方省份)算在它目前所在的省份
    for(const u of mine){let d=u.path.length?u.path[u.path.length-1]:u.p;if(u.att!=null||!friendly(tag,d))d=u.p;if(d in assigned)assigned[d]++}
    const garrison=homeGarrison(N,mine.length);
    let usable=mine.length-garrison;
    // 只協助盟友時派出遠征軍:本土守備以外約六成(例如英國派往法國的遠征軍)
    if(!own.length)usable=Math.max(2,Math.floor(usable*(OVERLORD[tag]?.7:.6)));
    const desired={};for(const p of fr)desired[p]=Math.max(1,usable*threat[p]/tt);
    // 堆疊上限:一場戰鬥只有排得進寬度的師團會上場,多出來的分到其他前線
    // 死胡同:只有不到兩條路連回後方(不靠前線的己方省份)的前線省份,只放少量部隊,避免被包圍全滅
    const rearExits=p=>{let n=0;for(const q of NB[p])if(q<NL&&friendly(tag,q)&&!NB[q].some(x=>x<NL&&atWar(tag,S.prov[x].c)))n++;return n};
    const capF=p=>rearExits(p)<2&&S.prov[p].c===tag&&p!==N.capital?3:Math.max(4,Math.round((WIDTH[PT[p]]||8)*1.8));const capv={};for(const p of fr)capv[p]=capF(p);
    {let ex=0;for(let it=0;it<3;it++){ex=0;let tw=0;for(const p of fr){const c=capv[p];if(desired[p]>c){ex+=desired[p]-c;desired[p]=c}else tw+=threat[p]}
      if(ex<.5||tw<=0)break;for(const p of fr)if(desired[p]<capv[p])desired[p]+=ex*threat[p]/tw}
     // 所有前線都滿了:多出來的依各省寬度平均分攤(寬的平原多放),而不是全部塞進最近的一省
     // 所有前線都滿了:多出來的不再擠到前線,改當第二線預備隊(見下方)
     }
    // 主攻方向:挑價值高、守軍(含預備隊)組織度總量低的敵方省份,把兵力集中到相鄰省份湊滿進攻寬度
    if(own.length&&usable>=8)aiFocus_(N,fr,desired,capv,usable);
    const dF=bfsHops(tag,fr,y=>friendly(tag,y));const frSet=new Set(fr);
    const pnC=new Map();const portNear=p=>{if(pnC.has(p))return pnC.get(p);let res=-1;const seen=new Set([p]);let f=[p];for(let k=0;k<=3&&res<0;k++){const nx=[];for(const x of f){if(S.prov[x].c===tag&&P[x].s.length&&!hostileAt(tag,x)){res=x;break}for(const y of NB[x])if(y<NL&&!seen.has(y)&&friendly(tag,y)){seen.add(y);nx.push(y)}}f=nx}pnC.set(p,res);return res};
    let moved=0;
    // 後方閒置部隊上前線
    const back=mine.filter(u=>idle(u)&&!(u.p in assigned));
    // 第二線:緊鄰前線的己方省份,放前線放不下的預備隊(每省不超過堆疊上限)
    const rear1=[];for(let i=0;i<NL;i++)if(dF[i]===1&&S.prov[i].c===tag&&!frSet.has(i))rear1.push(i);
    const rCnt={};for(const p of rear1)rCnt[p]=0;for(const u of mine){const d=u.path.length?u.path[u.path.length-1]:u.p;if(d in rCnt)rCnt[d]+=UT(u).w/13}
    const rearPick=u=>{let b=-1,bs=1e9;for(const p of rear1){const lim=stackLim(p)/13*.8;if(rCnt[p]>=lim)continue;const sc=rCnt[p]/lim+km(u.p,p)/800;if(sc<bs){bs=sc;b=p}}return b};
    // 本土:與首都相連的己方省份
    const homeD=bfsHops(tag,[N.capital],y=>S.prov[y].c===tag);let homeN=mine.filter(u=>homeD[u.p]>=0).length;
    let totA=0;for(const p in assigned)totA+=assigned[p];
    for(const u of back){if(homeD[u.p]>=0&&homeN<=garrison)continue;
      if(!own.length&&totA>=usable)break;
      if(moved>40)break;
      const dU=bfsHops(tag,[u.p],y=>friendly(tag,y));let best=-1,bs=-1e9;
      for(const p of fr){if(dU[p]<0)continue;const gap=desired[p]-assigned[p];const sc=(gap>0?gap:gap/Math.max(1,capv[p])*4)-dU[p]*.12;if(sc>bs){bs=sc;best=p}}
      // 陸路到不了的前線:找附近我方港口海運過去(海運多算一些成本)
      if(P[u.p].s.length&&(N._seaT||0)<S.day){let sb=-1,ss=-1e9,sp=-1;for(const p of fr){if(dU[p]>=0)continue;const port=portNear(p);if(port<0||port===u.p)continue;const sc=(desired[p]-assigned[p])-1;if(sc>ss){ss=sc;sb=p;sp=port}}
        if(sb>=0&&ss>bs&&ss>0&&orderSea(u,sp)===true){assigned[sb]++;totA++;moved++;if(homeD[u.p]>=0)homeN--;if(moved%6===0)N._seaT=S.day+10;continue}}
      if(best>=0&&desired[best]-assigned[best]<=0){if(u.p in rCnt)continue;const rp=rearPick(u);if(rp>=0){const path=findPath(tag,u.p,rp,u.type,true);if(path){u.path=path;rCnt[rp]+=UT(u).w/13;moved++;continue}}}
      if(best>=0){const path=findPath(tag,u.p,best,u.type,true);if(path){u.path=path;assigned[best]++;totA++;moved++;if(homeD[u.p]>=0&&homeD[best]<0)homeN--;continue}}
      // 海運到最近前線的沿海省份
      if(P[u.p].s.length&&(N._seaT||0)<S.day){let c=-1,cd=1e9;for(let i=0;i<NL;i++){if(S.prov[i].c!==tag&&!allied(tag,S.prov[i].c))continue;if(!P[i].s.length||dF[i]<0||dF[i]>4)continue;if(dU[i]>=0)continue;if(dF[i]<cd){cd=dF[i];c=i}}
        if(c>=0&&orderSea(u,c)===true){moved++;totA++;if(homeD[u.p]>=0)homeN--;if(moved%6===0)N._seaT=S.day+20}}}
    // 前線過剩調整(可跨戰區)
    let shifts=0;
    const deficit=()=>fr.filter(q=>desired[q]-assigned[q]>1).sort((x,y)=>(desired[y]-assigned[y])-(desired[x]-assigned[x]));
    for(const p of fr){if(shifts>80)break;if(assigned[p]<=Math.max(desired[p]*1.3+1,stackLim(p)/13))continue;const here=(S.at[p]||[]).filter(u=>u.tag===tag&&idle(u));let k=Math.floor(assigned[p]-desired[p]);
      for(const u of here){if(k<=0||shifts>80)break;const dl=deficit();if(!dl.length){if(assigned[p]*13<=stackLim(p))break;const rp=rearPick(u);if(rp<0)break;const path=findPath(tag,u.p,rp,u.type,true);if(path){u.path=path;rCnt[rp]+=UT(u).w/13;assigned[p]--;k--;shifts++}continue}let best=-1,bs=-1e9;for(const q of dl.slice(0,8)){const sc=(desired[q]-assigned[q])-dist(p,q)/400;if(sc>bs){bs=sc;best=q}}
        if(best<0)break;const path=findPath(tag,u.p,best,u.type,true);if(path){u.path=path;assigned[best]++;assigned[p]--;k--;shifts++}
        else if(assigned[p]*13>stackLim(p)){const rp=rearPick(u);const p2=rp>=0?findPath(tag,u.p,rp,u.type,true):null;if(p2){u.path=p2;rCnt[rp]+=UT(u).w/13;assigned[p]--;k--;shifts++}}}}
    // 後方被突破:就近調兵收復本土
    const breach=[];for(let i=0;i<NL;i++){const q=S.prov[i];if(q.o===tag&&atWar(tag,q.c))breach.push(i)}
    breach.sort((a,b)=>PV[b]-PV[a]+(b===N.capital)*99-(a===N.capital)*99);
    const resp=new Set();let rb=0;
    for(const b of breach){if(rb>=6)break;const ep=enemyPowerAt(tag,b);
      let fp=0;for(const q of NB[b])for(const u of (S.at[q]||[]))if(u.tag===tag)fp+=unitPow(u,b,true);
      for(const u of mine)if(u.path.length&&u.path[u.path.length-1]===b)fp+=unitPow(u,b,true);
      if(fp>ep*1.6+.5)continue;rb++;
      const dB=bfsHops(tag,[b],y=>friendly(tag,y)||y===b);
      const cand=mine.filter(u=>!resp.has(u)&&dB[u.p]>0&&dB[u.p]<=7&&u.att==null&&u.org>.4).sort((x,y)=>dB[x.p]-dB[y.p]);
      const up=cand.length?unitPow(cand[0],b,true):3;let need=Math.min(12,Math.max(1,Math.ceil((ep*1.6+.5-fp)/Math.max(1,up))));
      for(const u of cand){if(need<=0)break;const path=findPath(tag,u.p,b,u.type,false);if(path&&path.length){u.path=path;resp.add(u);need--}}}
    // 進攻
    const targets=new Set();for(const p of fr)for(const q of NB[p])if(atWar(tag,S.prov[q].c))targets.add(q);
    const used=new Set();const plans=[];
    for(const e of targets){const ds=enemyFrontPow(tag,e);let ap=0;const us=[];
      for(const q of NB[e]){if(!friendly(tag,q))continue;const here=(S.at[q]||[]).filter(u=>u.tag===tag&&idle(u)&&!resp.has(u)&&u.org>.55&&u.str>.45);
        // 留守:足以擋住其他相鄰敵軍的兵力
        let thr=0;for(const x of NB[q])if(x!==e&&atWar(tag,S.prov[x].c))thr=Math.max(thr,enemyAtkPow(tag,x,q));
        here.sort((a,b)=>unitPow(a,q,false)/unitPow(a,e,true)-unitPow(b,q,false)/unitPow(b,e,true));
        let dk=0,keep=0;const others=(S.at[q]||[]).filter(u=>u.tag===tag&&!here.includes(u));for(const u of others)dk+=unitPow(u,q,false);
        while(keep<here.length&&thr>0&&dk<thr*.7){dk+=unitPow(here[here.length-1-keep],q,false);keep++}
        for(let k=0;k<here.length-keep;k++){us.push(here[k]);ap+=unitPow(here[k],e,true)}}
      if(!us.length)continue;plans.push({e,ds,ap,us,score:(ap+.1)/(ds+.1)/(1+.35*(S.prov[e].fort||0))+PV[e]*.02+(S.prov[e].o===tag?4:0)})}
    plans.sort((a,b)=>b.score-a.score);
    const DG=window.DIAG&&tag==='JAP'?(S.dg=S.dg||{n:0,tg:0,pl:0,sent:0,rat:[],emptyT:0}):null;if(DG){DG.n++;DG.tg+=targets.size;DG.pl+=plans.length}
    for(const pl of plans){const us=pl.us.filter(u=>!used.has(u));if(!us.length)continue;
      if(!N.major&&S.prov[pl.e].o!==tag&&!NB[pl.e].some(q=>P[q].tag===tag))continue;
      if(pl.ds<=0){const u=us.sort((a,b)=>(b.type==='arm')-(a.type==='arm'))[0];u.path=[pl.e];used.add(u);if(DG)DG.emptyT++;continue}
      const odds=attackOdds(tag,us,pl.e);if(DG&&CHN_SET.has(S.prov[pl.e].c))DG.rat.push(odds);
      if(odds>ATK_ODDS){const wd=WIDTH[PT[pl.e]]||8,dirs=new Set(us.map(u=>u.p)).size;let room=Math.round(wd*Math.min(2,1+.5*(dirs-1))*13*1.25);
        // 已經在攻打這省的部隊佔掉的寬度要扣掉,避免一波波加派、全堆在出發省份
        for(const u of mine)if(u.att===pl.e||(u.path.length===1&&u.path[0]===pl.e))room-=UT(u).w;if(room<=0)continue;const go=fitW(us,pl.e,true,room);for(const u of go){u.path=[pl.e];used.add(u)}if(DG)DG.sent++}}
  }else aiPeacetime(N,mine,idle,false);
}
function aiPeacetime(N,mine,idle,assist){const tag=N.tag;if(S.day-(N._pd||-99)<20)return;N._pd=S.day;
  const w={};let tw=0;
  // 日本把滿洲國邊境當自己的邊防(關東軍),避免開戰時大陸上沒有部隊
  const own=c=>c===tag||(tag==='JAP'&&c==='MAN');
  for(let i=0;i<NL;i++){if(!own(S.prov[i].c))continue;let s=0;for(const q of NB[i]){const c=S.prov[q].c;if(own(c)||allied(tag,c))continue;const X=N_(c);if(!X)continue;s+=(X.major?3:1)*(X.ideo!==N.ideo?1.5:1)*(atWar(tag,c)?3:1)}
    if(i===N.capital)s+=2;s=Math.min(s,5);if(s>0){w[i]=s;tw+=s}}
  if(!tw)return;const want={};for(const k in w)want[k]=mine.length*w[k]/tw;
  const have={};for(const u of mine){const d=u.path.length?u.path[u.path.length-1]:u.p;have[d]=(have[d]||0)+1}
  let moved=0;
  for(const u of mine){if(!idle(u)||moved>25)continue;const cur=u.p;if(want[cur]&&have[cur]<=want[cur]+.5)continue;
    let best=-1,bs=.6;for(const k in want){const d=want[k]-(have[k]||0);const sc=d-dist(cur,+k)/900;if(sc>bs){bs=sc;best=+k}}
    if(best>=0){const path=findPath(tag,cur,best,u.type,true);if(path&&path.length){u.path=path;have[best]=(have[best]||0)+1;have[cur]--;moved++}
      // 沒有陸路(例如日本本土到滿洲):從港口海運到離目標最近的己方港口
      else if(P[cur].s.length&&(N._pseaT||0)<=S.day){let port=-1,pd=1e9;for(let i=0;i<NL;i++){if(!own(S.prov[i].c)||!P[i].s.length)continue;const d=dist(i,best);if(d<pd){pd=d;port=i}}
        if(port>=0&&port!==cur&&pd<1500&&orderSea(u,port)===true){have[best]=(have[best]||0)+1;have[cur]--;moved++;if(moved%4===0)N._pseaT=S.day+15}}}}}
function aiNavy(N){const tag=N.tag;const fl=S.fleets.filter(f=>f.tag===tag);if(!fl.length)return;
  for(const f of fl){if(f.path.length)continue;
    if(N.war.length){
      if(isSubFleet(f)){// 潛艇破交:找敵方沿海海域
        const tz=new Set();S.prov.forEach((q,i)=>{if(atWar(tag,q.c))for(const z of P[i].s)tz.add(z)});
        if(tz.has(f.z))continue;const prev=new Map([[f.z,-1]]);const q=[f.z];let hit=-1;
        for(let i=0;i<q.length&&hit<0;i++){for(const y of SEA(q[i]).n)if(!prev.has(y)){prev.set(y,q[i]);q.push(y);if(tz.has(y)){hit=y;break}}}
        if(hit>=0)orderFleet(f,hit);continue}
      const my=navStr(f);let cand=[f.z,...SEA(f.z).n];
      // 本土海域防禦:敵艦接近本土沿岸時出擊
      const homeZ=new Set();S.prov.forEach((q,i)=>{if(q.o===tag&&q.c===tag&&PV[i]>=5)for(const z of P[i].s)homeZ.add(z)});
      for(const g of S.fleets)if(atWar(tag,g.tag)&&homeZ.has(g.z))cand.push(g.z);
      let best=-1,bs=0;
      for(const z of cand){let en=0;for(const g of S.fleets)if(g.z===z&&atWar(tag,g.tag))en+=navStr(g);if(en>0&&my>en*1.3&&en>bs){bs=en;best=z}}
      if(best>=0&&best!==f.z){orderFleet(f,best);continue}
      // 沒有敵艦可打時:到我方正在進攻(或準備登陸)的沿海省份外海提供艦砲支援
      if(best<0&&!isSubFleet(f)){let sz=-1,sv=0;const cnt=new Map();for(const b of S.battles||[])if((b.at===tag||allied(tag,b.at))&&P[b.E].s.length)for(const z of P[b.E].s)cnt.set(z,(cnt.get(z)||0)+b.nA);
        for(const[z,v]of cnt){let en=0;for(const g of S.fleets)if(g.z===z&&atWar(tag,g.tag))en+=navStr(g);if(my>en*1.3&&v>sv){sv=v;sz=z}}
        if(sz>=0){if(sz!==f.z)orderFleet(f,sz);continue}}
      const here=seaControl(tag,f.z);if(here.en>here.mine*1.2&&N.homeZone!=null&&f.z!==N.homeZone)orderFleet(f,N.homeZone)}
    else if(N.homeZone!=null&&f.z!==N.homeZone&&!isSubFleet(f)){/* 和平時留在原地 */}}}
function aiDiplo(N){if(!N.fac)return;const f=S.fac[N.fac];if(!f||f.leader!==N.tag)return;
  // 邀請正在與我方敵人作戰的國家
  for(const X of Object.values(S.nations)){if(!X.alive||X.fac||!X.ai)continue;if(X.war.some(e=>atWar(N.tag,e))&&aiAcceptInvite(X.tag,N.fac))joinFaction(X.tag,N.fac)}
  // AI 間長期戰爭的和談(小國)
}

function enemyNear(tag,z){const w=new Map([[z,1]]);for(const y of SEA(z).n){w.set(y,1);for(const x of SEA(y).n)if(!w.has(x))w.set(x,.5)}let s=0;for(const f of S.fleets)if(w.has(f.z)&&atWar(tag,f.tag))s+=surfStr(f)*w.get(f.z);return s}
// 兩棲登陸:
//  1. 與敵國沒有陸地接觸時,找任何守備薄弱的沿岸省份登陸
//  2. 有陸地接觸時(開闢第二戰場,需要「兩棲登陸艇」科技):只找遠離現有戰線、守備薄弱的重要沿海城市(勝利點 ≥3)
function landHops(tag,t,max){const seen=new Set([t]);let fr=[t];for(let d=0;d<=max;d++){const nx=[];for(const p of fr){if(friendly(tag,p))return d;for(const q of NB[p])if(q<NL&&!seen.has(q)){seen.add(q);nx.push(q)}}fr=nx}return max+1}
function aiInvade(N){if(!N.major||!N.war.length||S.day<(N._invT||0))return;N._invT=S.day+30;const tag=N.tag;
  const fleets=S.fleets.filter(f=>f.tag===tag&&!isSubFleet(f));if(!fleets.length)return;
  for(const x of N.war){if(!alive(x))continue;
    const contact=landContact(tag,x);
    if(contact&&!has(N,'lnd1'))continue;// 開闢第二戰場需要專門的登陸艇
    const coast=[];for(let i=0;i<NL;i++)if(S.prov[i].c===x&&P[i].s.length&&(!contact||(PV[i]>=3&&landHops(tag,i,4)>=4)))coast.push(i);if(!coast.length)continue;
    const src=S.units.filter(u=>u.tag===tag&&!u.sea&&u.hg==null&&!u.path.length&&u.att==null&&P[u.p].s.length&&!hostileAdj(tag,u.p)&&u.str>.7&&u.org>.7);
    {const homeD=bfsHops(tag,[N.capital],y=>S.prov[y].c===tag);const all=S.units.filter(u=>u.tag===tag&&!u.sea);const atHome=all.filter(u=>homeD[u.p]>=0).length;
     let spare=atHome-homeGarrison(N,all.length);for(let i=src.length-1;i>=0;i--)if(homeD[src[i].p]>=0){if(spare>0)spare--;else src.splice(i,1)}}
    if(src.length<3)continue;
    const val=t=>enemyPowerAt(tag,t)-PV[t]*(contact?4:.5);
    let best=null;
    for(const t of coast){const ds=enemyPowerAt(tag,t);const z=P[t].s.find(z=>{const sc=seaControl(tag,z);return sc.mine>0&&sc.mine>=enemyNear(tag,z)*1.5});
      if(z==null)continue;const rt=seaRoute(src[0].p,t);if(!rt||rt.length>(contact?12:9))continue;const sc=val(t);if(!best||sc<best.sc)best={t,ds,sc}}
    if(!best){// 派主力艦隊去目標附近海域(艦隊足以壓制當地敵艦時)
      const f=fleets.sort((a,b)=>navStr(b)-navStr(a))[0];if(f.path.length)continue;
      const t=coast.sort((a,b)=>val(a)-val(b))[0];const z=P[t].s[0];let en=0;for(const g of S.fleets)if(g.z===z&&atWar(tag,g.tag))en+=navStr(g);
      if(navStr(f)>en*1.3&&orderFleet(f,z))N._invT=S.day+12;continue}
    src.sort((a,b)=>unitPow(b,best.t,true)-unitPow(a,best.t,true));let ap=0;const go=[];
    const maxGo=contact?10:8;for(const u of src){if(go.length>=maxGo)break;go.push(u);ap+=unitPow(u,best.t,true)*(has(N,'lnd1')?.75:.5)}
    if(ap>best.ds*(contact?1.5:1.1)||best.ds===0){let n=0;for(const u of go)if(orderSea(u,best.t)===true)n++;
      if(n){const sent=go.filter(u=>u.sea);const mx=Math.max(...sent.map(u=>u.sea.days));for(const u of sent)u.sea.days=mx;if(window.DIAG)(S.invLog=S.invLog||[]).push(`${tag}→${pname(best.t)}(${n}師,守${best.ds.toFixed(0)}/攻${ap.toFixed(0)},${contact?'第二戰場':'無接壤'})@${dateOf(S.day).y}-${dateOf(S.day).m}`);if(contact)N._invT=S.day+90}}
    break}}
// ---------- 歷史事件 ----------
const EVENTS=[
 {id:'eth',d:[1936,5,5],cond:()=>alive('ETH')&&alive('ITA')&&atWar('ITA','ETH')&&N_('ETH').ai&&N_('ITA').ai,run(){annex('ITA','ETH','義大利軍攻陷阿迪斯阿貝巴,衣索比亞被併入義屬東非。')}},
 {id:'xian',d:[1936,12,12],cond:()=>alive('CHI')&&!S.fac.CN,run(){
   S.fac.CN={n:'中國統一戰線',leader:'CHI',m:[],c:'#5a7fc0'};const go=t=>{if(alive(t)&&!N_(t).fac)joinFaction(t,'CN')};go('CHI');
   for(const t of['PRC','SHX','GXC','YUN','XSM'])if(alive(t)&&!N_(t).fac)ask(t,'西安事變','張學良在西安扣押蔣中正,要求停止內戰、一致抗日。要加入國共合作的統一戰線嗎?',[['加入統一戰線',()=>go(t)],['保持獨立',()=>{}]],0,'CHI');
   if(S.player!=='CHI')notify('西安事變','蔣中正在西安被扣押後同意停止剿共,國共兩黨與各地軍閥組成抗日統一戰線。')}},
 {id:'marco',d:[1937,7,7],cond:()=>alive('JAP')&&alive('CHI')&&!atWar('JAP','CHI'),run(){
   ask('JAP','盧溝橋事變','北平郊外的盧溝橋發生衝突。要藉機對中國發動全面戰爭嗎?',[['全面侵華',()=>declareWar('JAP','CHI',{call:true})],['就地解決',()=>{}]],0,'CHI')}},
 {id:'indo1',d:[1940,9,22],cond:()=>alive('JAP')&&alive('VIC')&&atWar('JAP','CHI'),run(){
   const l=[];for(let i=0;i<NL;i++)if(S.prov[i].o==='VIC'&&S.prov[i].c==='VIC'&&P[i].lon>100&&P[i].lon<110&&P[i].lat>17&&P[i].lat<24)l.push(i);if(!l.length)return;
   ask('JAP','進駐北部法屬印度支那','切斷援華的滇越鐵路:要求維琪法國允許日軍進駐北部印度支那?',[['提出要求',()=>ask('VIC','日本的要求','日本要求進駐北部印度支那。維琪法國無力抵抗。',[['接受',()=>{cede(l,'JAP');log('日軍進駐北部法屬印度支那。','big')}],['拒絕',()=>declareWar('JAP','VIC')]],0)],['不要',()=>{}]],0)}},
 {id:'indo2',d:[1941,7,28],cond:()=>alive('JAP')&&alive('VIC'),run(){
   const l=[];for(let i=0;i<NL;i++)if(S.prov[i].o==='VIC'&&S.prov[i].c==='VIC'&&P[i].lon>100&&P[i].lon<110&&P[i].lat<24&&P[i].lat>8)l.push(i);if(!l.length)return;
   ask('JAP','進駐南部法屬印度支那','取得進攻東南亞的跳板:要求進駐南部印度支那?(美國將實施石油禁運)',[['提出要求',()=>{cede(l,'JAP');S.wt+=5;log('日軍進駐南部法屬印度支那,美國凍結日本資產並實施石油禁運。','big')}],['不要',()=>{}]],0)}},
 {id:'pearl',d:[1941,12,7],cond:()=>alive('JAP')&&alive('USA')&&!atWar('JAP','USA')&&!allied('JAP','USA'),run(){
   ask('JAP','偷襲珍珠港','聯合艦隊已就位。要同時偷襲珍珠港並進攻英美荷在東南亞的屬地嗎?',[['發動攻擊',()=>{
     declareWar('JAP','USA');for(const t of['ENG','NET'])if(alive(t)&&!atWar('JAP',t))declareWar('JAP',t);
     // 珍珠港奇襲:美軍太平洋艦隊受創
     const pz=provByCity('珍珠港');if(pz>=0)for(const f of S.fleets)if(f.tag==='USA'&&P[pz].s.includes(f.z)){f.ships.bb=Math.floor(f.ships.bb*.3);f.ships.cl=Math.floor(f.ships.cl*.7);f.ships.dd=Math.floor(f.ships.dd*.8)}
     if(S.fac.AL&&!N_('USA').fac)joinFaction('USA','AL');
     if(alive('GER')&&!atWar('GER','USA'))ask('GER','對美宣戰','日本已經攻擊美國。德國要履行盟約對美國宣戰嗎?',[['宣戰',()=>declareWar('GER','USA')],['不要',()=>{}]],0);
     notify('珍珠港事件','日本偷襲珍珠港,美國太平洋艦隊損失慘重。美國正式對日宣戰,太平洋戰爭爆發。')}],['不要',()=>{}]],0,'USA')}},
 {id:'rhine',d:[1936,3,7],cond:()=>alive('GER'),run(){S.wt+=4;notify('萊茵蘭再軍事化','德軍開進萊茵蘭非軍事區。英法沒有作出軍事回應,歐洲的緊張局勢升高。')}},
 {id:'axis',d:[1936,11,1],cond:()=>alive('GER')&&alive('ITA')&&!N_('ITA').fac&&S.fac.AX,run(){
   ask('ITA','羅馬—柏林軸心','德國提議與義大利建立軸心同盟。義大利要加入軸心國嗎?',[['加入軸心國',()=>joinFaction('ITA','AX')],['保持獨立',()=>{}]],0,'GER')}},
 {id:'anschluss',d:[1938,3,12],cond:()=>alive('GER')&&alive('AUS')&&!atWar('GER','AUS'),run(){
   ask('GER','德奧合併','德國可以要求併入奧地利。要這麼做嗎?',[['併入奧地利',()=>{
     ask('AUS','德國的最後通牒','德國要求奧地利併入德國。你要接受,還是抵抗?',[['接受併入',()=>annex('GER','AUS','德奧合併:奧地利併入德國。')],['武力抵抗',()=>declareWar('GER','AUS')]],0)}],['暫時不要',()=>{}]],0)}},
 {id:'munich',d:[1938,9,30],cond:()=>alive('GER')&&alive('CZE')&&!atWar('GER','CZE'),run(){
   const sud=[];for(let i=0;i<NL;i++)if(S.prov[i].o==='CZE'&&S.prov[i].c==='CZE'&&P[i].lon<18.6&&NB[i].some(q=>S.prov[q].c==='GER'))sud.push(i);
   const doIt=()=>{cede(sud,'GER');S.fired.munichOK=true;S.wt+=6;log('慕尼黑協定:蘇台德地區割讓給德國。','big')};
   ask('GER','蘇台德危機','德國可以要求捷克斯洛伐克割讓蘇台德地區。要提出要求嗎?',[['提出要求',()=>{
     const ap=['ENG','FRA'].find(t=>alive(t)&&!N_(t).ai);
     if(ap)ask(ap,'慕尼黑會議','德國要求取得蘇台德地區。是否同意以換取和平?',[['同意',()=>{if(!N_('CZE').ai)ask('CZE','慕尼黑協定','列強決定把蘇台德割讓給德國。你要接受嗎?',[['接受',doIt],['拒絕並抵抗',()=>declareWar('GER','CZE')]],0);else doIt()}],['拒絕,保證捷克獨立',()=>{N_(ap).guar.push('CZE');log(`${nm(ap)}保證捷克斯洛伐克的獨立。`,'big')}]],0);
     else if(!N_('CZE').ai)ask('CZE','慕尼黑協定','英法同意把蘇台德割讓給德國。你要接受嗎?',[['接受',doIt],['拒絕並抵抗',()=>declareWar('GER','CZE')]],0);
     else doIt()}],['放棄要求',()=>{}]],0)}},
 {id:'prague',d:[1939,3,15],cond:()=>alive('GER')&&alive('CZE')&&!atWar('GER','CZE')&&S.fired.munichOK,run(){
   ask('GER','佔領捷克','德國可以佔領捷克斯洛伐克的剩餘部分。要行動嗎?',[['佔領',()=>{
     const g=Object.values(S.nations).some(n=>n.alive&&n.guar.includes('CZE'));
     if(g)declareWar('GER','CZE');else ask('CZE','德國的最後通牒','德國要求接管捷克斯洛伐克剩餘領土。',[['屈服',()=>annex('GER','CZE','德國佔領了捷克斯洛伐克。')],['抵抗',()=>declareWar('GER','CZE')]],0)}],['暫不行動',()=>{}]],0)}},
 {id:'guarPOL',d:[1939,3,31],cond:()=>alive('POL'),run(){for(const t of['ENG','FRA'])if(alive(t)&&!N_(t).guar.includes('POL')&&!allied(t,'POL'))ask(t,'保證波蘭獨立','德國的擴張威脅到波蘭。要保證波蘭的獨立嗎?(德國若進攻波蘭,你會自動參戰)',[['提供保證',()=>{N_(t).guar.push('POL');log(`${nm(t)}保證波蘭的獨立。`,'big')}],['不要',()=>{}]],0)}},
 {id:'albania',d:[1939,4,7],cond:()=>alive('ITA')&&alive('ALB')&&!atWar('ITA','ALB'),run(){
   ask('ITA','入侵阿爾巴尼亞','義大利可以出兵阿爾巴尼亞。要行動嗎?',[['出兵',()=>ask('ALB','義大利的最後通牒','義大利要求接管阿爾巴尼亞。',[['屈服',()=>annex('ITA','ALB','義大利吞併了阿爾巴尼亞。')],['抵抗',()=>declareWar('ITA','ALB')]],0)],['不要',()=>{}]],0)}},
 {id:'pact',d:[1939,8,23],cond:()=>alive('GER')&&alive('SOV')&&!atWar('GER','SOV'),run(){
   const go=()=>{S.fired.pactOK=true;S.wt+=5;log('德蘇互不侵犯條約簽署,秘密議定書劃分了東歐勢力範圍。','big')};
   if(!N_('GER').ai)ask('GER','德蘇互不侵犯條約','與蘇聯簽訂互不侵犯條約並劃分東歐勢力範圍?',[['簽署',()=>{if(!N_('SOV').ai)ask('SOV','德蘇互不侵犯條約','德國提議簽署互不侵犯條約並劃分東歐。',[['簽署',go],['拒絕',()=>{}]],0);else go()}],['不要',()=>{}]],0);
   else ask('SOV','德蘇互不侵犯條約','德國提議簽署互不侵犯條約並劃分東歐勢力範圍。',[['簽署',go],['拒絕',()=>{}]],0)}},
 {id:'weiss',d:[1939,9,1],cond:()=>alive('GER')&&alive('POL')&&!atWar('GER','POL'),run(){
   ask('GER','白色方案','進攻波蘭的計畫已就緒。英法可能因此參戰。要發動進攻嗎?',[['進攻波蘭',()=>declareWar('GER','POL')],['暫緩',()=>{}]],0)}},
 {id:'sovpol',d:[1939,9,17],cond:()=>S.fired.pactOK&&alive('SOV')&&alive('POL')&&atWar('GER','POL')&&!atWar('SOV','POL'),run(){
   ask('SOV','進軍波蘭東部','依照秘密議定書,蘇聯可以進軍波蘭東部。要行動嗎?',[['進軍',()=>declareWar('SOV','POL',{silent:true})],['不要',()=>{}]],0)}},
 {id:'winter',d:[1939,11,30],cond:()=>alive('SOV')&&alive('FIN')&&!atWar('SOV','FIN')&&!N_('FIN').fac,run(){
   ask('SOV','冬季戰爭','芬蘭拒絕了領土交換的要求。要進攻芬蘭嗎?',[['進攻',()=>declareWar('SOV','FIN',{silent:true})],['不要',()=>{}]],0)}},
 {id:'winterpeace',d:[1940,3,13],cond:()=>atWar('SOV','FIN')&&alive('FIN')&&alive('SOV'),run(){
   const go=()=>makePeace('SOV','FIN');
   if(!N_('FIN').ai)ask('FIN','莫斯科和約','蘇聯提議停戰,佔領區歸蘇聯。要接受嗎?',[['接受',go],['繼續戰鬥',()=>{}]],0);
   else if(!N_('SOV').ai)ask('SOV','莫斯科和約','芬蘭願意停戰,割讓目前佔領的地區。要接受嗎?',[['接受',go],['繼續戰鬥',()=>{}]],0);else go()}},
 {id:'weser',d:[1940,4,9],cond:()=>alive('GER')&&(atWar('GER','ENG')||atWar('GER','FRA'))&&alive('NOR'),run(){
   ask('GER','威悉演習','進攻丹麥與挪威,確保瑞典鐵礦的運輸?',[['進攻',()=>{if(alive('DEN'))declareWar('GER','DEN');declareWar('GER','NOR')}],['不要',()=>{}]],0)}},
 {id:'gelb',d:[1940,5,10],cond:()=>alive('GER')&&atWar('GER','FRA'),run(){
   ask('GER','黃色方案','經由荷蘭、比利時、盧森堡繞過馬其諾防線進攻法國?',[['進攻低地國家',()=>{for(const t of['NET','BEL','LUX'])if(alive(t))declareWar('GER',t);S.blitz=S.blitz||{};S.blitz.GER=S.day+120;log('閃電戰:德軍進攻力 +30%(裝甲 +50%),持續 120 天。','warn')}],['不要',()=>{}]],0)}},
 {id:'itawar',d:[1940,6,10],cond:()=>alive('ITA')&&alive('GER')&&allied('ITA','GER')&&(atWar('GER','FRA')||atWar('GER','ENG')),run(){
   ask('ITA','義大利參戰','德國在西線節節勝利。義大利要對英法宣戰嗎?',[['宣戰',()=>{for(const t of['FRA','ENG'])if(alive(t)&&atWar('GER',t))declareWar('ITA',t)}],['保持中立',()=>{}]],0)}},
 {id:'grc',d:[1940,10,28],cond:()=>alive('ITA')&&alive('GRE')&&!atWar('ITA','GRE')&&N_('ITA').war.length>0,run(){
   ask('ITA','進攻希臘','從阿爾巴尼亞進攻希臘?',[['進攻',()=>declareWar('ITA','GRE')],['不要',()=>{}]],0)}},
 {id:'tripartite',d:[1940,11,20],cond:()=>S.fac.AX&&alive('GER'),run(){
   for(const t of['HUN','ROM','BUL'])if(alive(t)&&!N_(t).fac&&!atWar(t,'GER')&&!N_(t).war.length)ask(t,'三國同盟條約','德國邀請你加入軸心國。',[['加入',()=>joinFaction(t,'AX')],['拒絕',()=>{}]],0)}},
 {id:'baltic',d:[1940,6,15],cond:()=>S.fired.pactOK&&alive('SOV'),run(){
   for(const t of['EST','LAT','LIT'])if(alive(t)&&!N_(t).fac&&!N_(t).war.length&&!atWar('SOV',t))ask('SOV',`兼併${nm(t)}`,`依照勢力範圍劃分,要求${nm(t)}併入蘇聯?`,[['提出要求',()=>ask(t,'蘇聯的最後通牒','蘇聯要求你併入蘇聯。',[['接受',()=>annex('SOV',t,`${nm(t)}併入蘇聯。`)],['抵抗',()=>declareWar('SOV',t,{silent:true})]],0)],['不要',()=>{}]],0)}},
 {id:'bess',d:[1940,6,28],cond:()=>S.fired.pactOK&&alive('SOV')&&alive('ROM')&&!atWar('SOV','ROM')&&!allied('ROM','GER'),run(){
   const l=[];for(let i=0;i<NL;i++)if(S.prov[i].o==='ROM'&&(P[i].lon>27.4||(P[i].lat>47.6&&P[i].lon>25.2)))l.push(i);
   ask('SOV','比薩拉比亞','要求羅馬尼亞割讓比薩拉比亞與北布科維納?',[['提出要求',()=>ask('ROM','蘇聯的最後通牒','蘇聯要求割讓比薩拉比亞與北布科維納。',[['接受',()=>{cede(l,'SOV');log('羅馬尼亞割讓比薩拉比亞給蘇聯。','big')}],['拒絕',()=>declareWar('SOV','ROM',{silent:true})]],0)],['不要',()=>{}]],0)}},
 {id:'yugo',d:[1941,4,6],cond:()=>alive('GER')&&alive('YUG')&&!atWar('GER','YUG')&&N_('GER').war.length>0,run(){
   ask('GER','進攻南斯拉夫','南斯拉夫發生反德政變。要進攻南斯拉夫(並支援義大利對希臘的作戰)嗎?',[['進攻',()=>{declareWar('GER','YUG',{call:true});if(alive('GRE')&&!atWar('GER','GRE'))declareWar('GER','GRE')}],['不要',()=>{}]],0)}},
 {id:'barbarossa',d:[1941,6,22],cond:()=>alive('GER')&&alive('SOV')&&!atWar('GER','SOV'),run(){
   ask('GER','巴巴羅薩行動','對蘇聯發動全面進攻?',[['發動進攻',()=>{declareWar('GER','SOV',{call:true});if(alive('FIN')&&!atWar('FIN','SOV')&&!N_('FIN').fac&&N_('FIN').ai)declareWar('FIN','SOV',{silent:true})}],['暫緩',()=>{}]],0)}},
 {id:'usa',d:[1941,12,12],cond:()=>alive('GER')&&alive('USA')&&!atWar('USA','GER')&&!allied('USA','GER'),run(){
   ask('USA','對德宣戰','德國與義大利仍在歐洲作戰。美國要加入同盟國,對軸心國宣戰嗎?',[['加入同盟國',()=>{if(S.fac.AL&&!N_('USA').fac)joinFaction('USA','AL');if(!atWar('USA','GER'))declareWar('USA','GER',{call:true});if(alive('ITA')&&!atWar('USA','ITA')&&allied('ITA','GER'))declareWar('USA','ITA')}],['維持中立',()=>{}]],0)}},
];
const GER_EXPAND=new Set(['rhine','axis','anschluss','munich','prague','pact','weiss','weser','gelb','itawar','tripartite','yugo','barbarossa','usa','sovpol','baltic','bess']);
function eventBlocked(id){const G=N_('GER'),U=N_('SOV'),E=N_('ENG');if(G&&G.altGov&&GER_EXPAND.has(id))return true;if(U&&U.altCS&&id==='pact')return true;if(E&&E.altEarly&&(id==='munich'||id==='prague'))return true;const I=N_('ITA'),J=N_('JAP');if(I&&I.altStresa&&ITA_HIST.has(id))return true;if(J&&J.altPeace&&JAP_HIST.has(id))return true;return false}
const ITA_HIST=new Set(['axis','itawar','grc','albania']),JAP_HIST=new Set(['marco','indo1','indo2','pearl','embargo','tojo']);
function runEvents(){for(const ev of EVENTS.concat(PEOPLE_EVENTS,SCW_EVENTS)){if(S.fired[ev.id])continue;if(S.day<dayOf(...ev.d))continue;S.fired[ev.id]=true;if(eventBlocked(ev.id))continue;if(ev.cond())ev.run()}
  // 租借法案
  const d=dateOf(S.day);if(d.d===1&&alive('CHI')&&atWar('CHI','JAP')&&!N_('CHI')._aid){N_('CHI')._aid=1;N_('CHI').lend+=8;if(allied(S.player,'CHI'))log('蘇聯與美國開始援助中國抗戰(軍工產能增加)。','good')}
  if(d.d===1&&S.day>=dayOf(1941,3,11)){for(const t of['ENG','SOV'])if(alive(t)&&atWar(t,'GER')&&!N_(t)._lendBase){N_(t)._lendBase=1;N_(t).lend+=t==='ENG'?6:8;if(t===S.player||allied(S.player,t))log(`租借法案:${nm(t)}獲得美國援助。`,'good')}}}
// ask:如果該國由玩家操控,彈出選擇;否則 AI 選擇預設選項 def
function ask(tag,title,text,opts,def,informTag){if(!alive(tag))return;
  if(!N_(tag).ai){if(typeof showEvent==='function')showEvent(tag,title,text,opts);else opts[def][1]();return}
  opts[def][1]();if(informTag&&informTag===S.player)notify(title,`${nm(tag)}:${opts[def][0]}。`)}
function notify(title,text){log(title+':'+text,'big');if(typeof showEvent==='function')showEvent(null,title,text,[['了解',()=>{}]])}
