// 電腦國家 AI 與歷史事件
'use strict';
/* 偵察到登陸時,順便說明玩家的海岸防線決議現在能不能用(只是文字) */
function coastDecTxt(x){if(x!==S.player||typeof DECISIONS==='undefined')return '';const N=N_(x);const o=[];for(const id in DECISIONS){const D=DECISIONS[id];if(!D.coast||!decUnlocked(N,id))continue;const c=decCheck(N,id);o.push(`「${D.n}」${c.ok?'現在可以執行':c.why}`)}return o.length?'海岸防線決議:'+o.join(';')+'。':''}
function isAI(t){return alive(t)&&N_(t).ai}
function aiTpl(N){const T=N.tpl&&N.tpl.arm;if(!T||N.tag===S.player)return;if(S.exp)return aiTplGen(N,T);if(has(N,'mech1')&&!T.b.mech){T.b={arm:4,mech:2,art:1}}else if(has(N,'mot1')&&!T.b.mot&&!T.b.mech){T.b={arm:4,mot:1,art:1}}}
function aiTick(N){aiTpl(N);
  if(S.day-(N._ll||-99)>30||lineFactories(N)!==availMil(N)){autoLines(N);N._ll=S.day}
  aiResearch(N);aiPeople(N);aiBuild(N);aiShips(N);aiTrain(N);if(typeof aiConvert==='function')aiConvert(N);aiDemob(N);
  aiHomeGuard(N);cityGuard(N);beachHead(N);aiArmor(N);aiReinforce(N);aiArmy(N);aiDecongest(N);capSpread(N);aiNavy(N);expForce(N);aiInvade(N);aiDiplo(N);
}
// 本土守備:交戰中的電腦國家保留守軍(守軍不參與前線分配)。首都一定至少留 1 個師(即使首都已是前線);只剩 3 省以下的國家每省至少 1 個師
// 島國(日本、英國等)的大國:照舊在首都與前 3 大沿海城市留守軍(本土另有依海軍強弱的守備)
// 其他國家(縱深防守):約全軍 10%,守首都與離敵境 2~6 步(第二道防線)的勝利點 ≥3 城市,依勝利點分配、每城至少 1 個師;
// 大國另外守前 3 大沿海城市(防登陸)。守軍所在城市變成前線後,守軍就地防守,不會被調走
// 殖民地守備(所有國家相同):海外勝利點 5 以上的港口,面對可能從海上打過來的大國時派守軍。
// 威脅:有海軍、3000 公里內控制沿海省份的大國;交戰中 3 師,意識形態不同且正在對我製造藉口或和我的盟友交戰 2 師,意識形態不同 1 師
// (勝利點 10 以下最多 2 師)。總數最多全軍 12%,依勝利點排序。史實參照:1941 年英國在馬來亞約 3~4 個師
function colonyWant(N){const tag=N.tag;if(N._cw&&S.day-N._cw.d<30)return N._cw.l;const l=[];
  const col=[];for(let i=0;i<NL;i++)if(S.prov[i].c===tag&&P[i].s.length&&PV[i]>=5&&colonial(tag,i))col.push(i);
  if(col.length){const th=[];for(const t of Object.keys(S.nations)){const T=N_(t);if(!T||!T.alive||!T.major||t===tag||allied(tag,t)||!S.fleets.some(f=>f.tag===t))continue;
      let lv=0;if(atWar(tag,t))lv=3;else if(T.ideo!==N.ideo)lv=(T.just&&T.just.tgt===tag)||T.war.some(e=>allied(tag,e)||e===tag)?2:1;if(!lv)continue;
      const cs=[];for(let i=0;i<NL;i++)if(S.prov[i].c===t&&P[i].s.length)cs.push(i);th.push([lv,cs])}
    const us=S.units.filter(u=>u.tag===tag).length;let budget=Math.floor(us*.12);
    for(const p of col.sort((a,b)=>PV[b]-PV[a])){let lv=0;for(const[v,cs]of th)if(v>lv&&cs.some(q=>km(q,p)<3000))lv=v;if(!lv)continue;const n=Math.min(lv,PV[p]>10?3:2,budget);if(n<=0)break;l.push([p,n]);budget-=n}}
  N._cw={d:S.day,l};return l}
// 派守軍:同一塊陸地走陸路;到不了的,由沿海港口的師經海路過去(途中的也算數,不會重複派)
function guardAssign(N,want){const tag=N.tag;const all=S.units.filter(u=>u.tag===tag);
  for(const u of all)if(u.hg!=null&&want.some(w=>w[0]===u.hg)&&u.p!==u.hg&&!u.sea&&!u.path.length&&u.att==null)u.hg=null;/* 卡住到不了的守軍釋放,重新派 */
  for(const[p,n]of want){let have=all.filter(u=>u.hg===p).length;
    while(have<n){const free=all.filter(u=>u.hg==null&&u.att==null&&!u.sea&&!u.path.length&&!hostileAdj(tag,u.p)&&!(u._stg>S.day))/* 電腦的部隊不靠集團軍調度:不在前線、沒在移動、沒在集結登陸的都可以派 */.sort((a,b)=>axGar(a)-axGar(b)||km(a.p,p)-km(b.p,p));let ok=false;
      for(const c of free.slice(0,12)){if(c.p===p){c.hg=p;c.path=[];ok=true;break}const path=findPath(tag,c.p,p,c.type,true);if(path&&path.length){c.hg=p;c.path=path;mvNote(c,'gd');ok=true;break}
        if(P[c.p].s.length&&orderSea(c,p,'gd')===true){c.hg=p;ok=true;break}}
      if(!ok)break;have++}}}
// 新版:受攻擊省份就近增援(所有電腦國家相同)。自己的省份被攻擊、敵方戰力比 1.2 以上時,從隔壁省份派閒置、組織度 60% 以上的師進去,
// 補到和攻方差不多的師數(每省一次最多 4 個,一國每天最多 8 個)。派出的師在原地留守 15 天,這段時間前線分配不調動它(避免來回走動把組織度跑空);
// 派兵的省份本身沒有被攻擊,接敵的省份至少留 2 個師
const AI_RF_MAXR=1.0,AI_RF_EARLY=5,AI_RF_PROV=4,AI_RF_DAY=8,AI_RF_ORG=.6,AI_RF_LOCK=15;
/* 就近增援(B 版):只在救得回來時才派。援軍移動後掘壕歸零,所以用「不含掘壕」的防禦力估算;加上援軍後戰力比能降到 1.0 以下才派,
   否則不派(讓守軍撤到下一道防線,避免更多師跟著撤退受損)。每場仗只派一批(最多 4 個師),只在開打 5 天內派。所有電腦國家同一規則。
   舊版(戰力比 1.2 以上就一直補)測試顯示撤退損失是不增援時的 4–8 倍。window.CAPT='noreinf' 關閉 */
function aiReinforce(N){if(!S.exp||!N.war.length||(typeof window!=='undefined'&&window.CAPT==='noreinf'))return;const tag=N.tag,weak=weakHold(N);
  const B0=N._rfB||(N._rfB={}),now=new Set();for(const b of S.battles||[])if(b.dt===tag){const k=b.E+':'+b.at;now.add(k);if(B0[k]==null)B0[k]=S.day}
  for(const k in B0)if(!now.has(k)&&!(B0[k]<0&&S.day+B0[k]<30))delete B0[k];/* 負數:這場已派過(記下派的日子,30 天內同一省不再派) */
  const hit=new Set();for(const b of S.battles||[])if(b.dt===tag||allied(tag,b.dt))hit.add(b.E);
  const powNoEntr=(u,E)=>{const e=u.entr;u.entr=0;const v=unitPow(u,E,false);u.entr=e;return v};
  const bs=(S.battles||[]).filter(b=>{const k=b.E+':'+b.at;return b.dt===tag&&S.prov[b.E].c===tag&&b.r>AI_RF_MAXR&&B0[k]>=0&&S.day-B0[k]<=AI_RF_EARLY}).sort((a,b)=>PV[b.E]-PV[a.E]||a.r-b.r);let left=AI_RF_DAY;
  for(const b of bs){if(left<=0)break;let need=Math.min(AI_RF_PROV,left,Math.max(0,provCap(b.E)-sideCount(tag,b.E)));if(need<=0)continue;
    const cand=[];for(const q of NB[b.E]){if(q>=NL||S.prov[q].c!==tag||hit.has(q))continue;const us=(S.at[q]||[]).filter(u=>!u.sea&&u.tag===tag);const keep=hostileAdj(tag,q)?2:0;
      const free=us.filter(u=>u.hg==null&&u.att==null&&!u.path.length&&u.org>=AI_RF_ORG&&!(u._rf>S.day)&&!(u._stg>S.day)&&!cgLock(u)&&!weak(u)).sort((x,y)=>y.org*y.str-x.org*x.str);
      for(const u of free.slice(0,Math.max(0,us.length-keep)))cand.push(u)}
    if(!cand.length)continue;cand.sort((x,y)=>powNoEntr(y,b.E)-powNoEntr(x,b.E));
    const cap=(b.wD||WIDTH[PT[b.E]]||8)*13;const cur=(S.at[b.E]||[]).filter(d=>!d.sea&&d.tag===tag).map(d=>[d,unitPow(d,b.E,false)]);const d0=capPow(cur.slice(),cap);if(d0<=0)continue;
    const go=[];let ok=false;for(const u of cand){if(go.length>=need)break;go.push(u);const d1=capPow(cur.concat(go.map(x=>[x,powNoEntr(x,b.E)])),cap);if(b.r*d0/d1<=AI_RF_MAXR){ok=true;break}}
    if(!ok)continue;/* 救不回來:不派 */
    for(const u of go){u.path=[b.E];u._rf=S.day+AI_RF_LOCK;u._rfP=b.E;left--;mvNote(u,'rf','盟友危急')}B0[b.E+':'+b.at]=-S.day;
    if(typeof window!=='undefined'&&window._RFLOG)window._RFLOG.push([S.day,b.E,go.length,+b.r.toFixed(2)])}}
// 沿海守備(新版,所有國家相同;島國照舊):交戰中的敵國有水面艦隊、3000 公里內控制沿海省份時,本土勝利點 3 以上、不在前線的沿海城市都派守軍,
// 每城 1 個師(勝利點 10 以上 2 個),依勝利點排序,總數最多全軍 5%(和縱深守軍的 10% 分開算)。取代原本「大國只守前 3 大沿海城市」。
// 史實參照:中國在福建、廣東留有地方部隊;日軍 1938 年大亞灣登陸面對第四戰區。window.CAPT='oldcoast' 回到舊版
function coastOn(){return S.exp&&!(typeof window!=='undefined'&&window.CAPT==='oldcoast')}
function bigOcc(tag,i){const q=S.prov[i];return q.c===tag&&!P[i].s.length&&q.an!==tag&&occupiedForeign(i)}
/* 開戰前的港口守備(電腦,所有國家相同):沒有和海軍國交戰時,附近如果有「可能的敵人」——意識形態不同、沒有同盟也沒有互不侵犯條約、有軍艦,而且本國或附屬國和我國陸地接壤的大國——
   在它 3000 公里內、勝利點 5 以上的沿海城市先留 1 師(10 以上 2 師),同樣最多全軍 5%。原本只在開戰後才派:1937/7 上海一個師都沒有,日本走上岸就拿下。CAPT=oldport 關閉 */
const PRE_PV=5;function portThreat(N){if(!S.exp||typeof window!=='undefined'&&window.CAPT==='oldport')return[];const tag=N.tag,R=new Set();const head=c=>{const X=N_(c);return X&&X.over?X.over:c};
  for(let i=0;i<NL;i++){if(S.prov[i].c!==tag)continue;for(const q of NB[i]){if(q>=NL)continue;const c=S.prov[q].c;if(c!==tag)R.add(head(c))}}
  return[...R].filter(h=>{const X=N_(h);return h!==tag&&N.over!==h&&X&&X.alive&&X.major&&X.ideo!==N.ideo&&!atWar(tag,h)&&!allied(tag,h)&&!hasNap(tag,h)&&S.fleets.some(f=>f.tag===h&&(f.ships.bb+f.ships.cl+f.ships.dd+f.ships.cv)>0)})}
/* 守大港(0.45,所有國家相同,島國也適用):和有海軍的國家交戰時,勝利點 10 以上的港口 4 師、5~9 的 2 師、3~4 的 1 師,總數最多全軍 10%(原本 2/1/1、5%,而且排進縱深守備名單的港口只剩 1 師,漢堡就是這樣)。
   已經有守軍的港口變成前線後,守軍留下。開戰前先守的港口(portThreat)不變。島國的港口守軍算進本土守備(homeGarrison),不重複保留。CAPT=oldpg 恢復 */
const PG_N=[4,2,1],PG_MAX=.1,PG_RAMP=60,PG_WT=50;
/* 0.48.2(所有國家相同):①和有海軍的國家交戰時,勝利點 HP_PV 以上的本土港口,敵國港口再遠也至少留 1 師,仍在全軍 10% 的總數內(原本 3000 公里內沒有敵國港口就完全不守,例如美國對德開戰時西岸和墨西哥灣都是 0 師)。CAPT=oldhp 恢復。
   ②敵軍從海上登陸、佔著我國本土時:總數上限改為全軍 HL_MAX,勝利點 HL_PV 以上的港口也留 1 師。CAPT=oldhl 恢復 */
const HP_PV=5,HL_MAX=.2,HL_PV=2;
function homeLanded(N){const tag=N.tag,C={};for(let i=0;i<NL;i++){if(P[i].tag!==tag||colonial(tag,i))continue;const c=S.prov[i].c;if(c===tag||!atWar(tag,c))continue;const X=N_(c);if(!X||X.capital==null)continue;const L=C[c]||(C[c]=friendComp(c));/* 和對方首都沒有陸路相連 = 從海上來的 */if(L[i]!==L[X.capital])return true}return false}
function pgOn(){return !!S.exp&&!(typeof window!=='undefined'&&window.CAPT==='oldpg')}
function coastWant(N,nU){const tag=N.tag;if(N._cst&&S.day-N._cst.d<10&&N._cst.n===nU)return N._cst.l;const l=[];N._cst={d:S.day,n:nU,l};let pg=pgOn();let budget=Math.round(nU*(pg?PG_MAX:.05));if(budget<=0)return l;let w0=1e9;/* 最早和有海軍的敵國開戰的日子 */
  const th=[];for(const t of N.war){const T=N_(t);if(!T||!T.alive||!S.fleets.some(f=>f.tag===t&&(f.ships.bb+f.ships.cl+f.ships.dd+f.ships.cv)>0))continue;
    {const d=(S.warStart||{})[[tag,t].sort().join('-')];if(d!=null)w0=Math.min(w0,d)/* 跟著宗主國參戰的國家沒有開戰日,不算 */}for(let i=0;i<NL;i++)if(S.prov[i].c===t&&P[i].s.length)th.push(i)}
  /* 布防要時間:世界緊張度不到 PG_WT 時,開戰頭 PG_RAMP 天照原本的數量(史實:1937 年 7 月上海只有保安隊);緊張度夠高時各國早已動員(1939 年),直接照新數量。CAPT=noramp 關閉 */if(pg&&window.CAPT!=='noramp'&&S.wt<PG_WT&&w0<1e9&&S.day-w0<PG_RAMP){pg=false;budget=Math.round(nU*.05)}N._cst.full=pg;const hl=pg&&window.CAPT!=='oldhl'&&homeLanded(N);if(hl)budget=Math.round(nU*HL_MAX);const hpOn=pg&&window.CAPT!=='oldhp';
  /* 佔領來的內陸大城市(勝利點 10 以上、和平併吞的不算):交戰國在 3000 公里內有省份時留 2 個師,和沿海城市共用全軍 5% 的上限。例如巴黎、華沙、基輔、南京。CAPT=oldocity 關閉 */
  const ic=[];if(!(typeof window!=='undefined'&&window.CAPT==='oldocity')){const en=[];for(let i=0;i<NL;i++)if(N.war.includes(S.prov[i].c))en.push(i);for(let i=0;i<NL;i++)if(PV[i]>=10&&bigOcc(tag,i)&&!hostileAdj(tag,i)&&en.some(q=>km(q,i)<3000))ic.push(i)}
  let pre=false;if(!th.length){if(pg)budget=Math.round(nU*.05);const pt=portThreat(N);if(pt.length){pre=true;for(let i=0;i<NL;i++)if(P[i].s.length&&pt.some(h=>S.prov[i].c===h||N_(S.prov[i].c)&&N_(S.prov[i].c).over===h))th.push(i)}}
  if(!th.length&&!ic.length)return l;
  const cs=ic.slice();const icS=new Set(ic);/* 佔領來的沿海城市也算(原本只守本國原有領土,法國投降後德國佔領的港口沒人守)。CAPT=oldcst2 恢復 */const occ=!(typeof window!=='undefined'&&window.CAPT==='oldcst2');const heldP=pg&&!pre?new Set(S.units.filter(u=>u.tag===tag&&u.hg!=null&&u.og==null).map(u=>u.hg)):null;for(let i=0;i<NL;i++)if((occ||P[i].tag===tag)&&S.prov[i].c===tag&&P[i].s.length&&PV[i]>=(pre?PRE_PV:hl&&P[i].tag===tag&&!colonial(tag,i)?HL_PV:3)&&i!==N.capital&&(!hostileAdj(tag,i)||heldP&&heldP.has(i)))cs.push(i);
  const hm=p=>pg&&!pre&&P[p].tag===tag&&!colonial(tag,p)?1:0;/* 先守本土港口,有剩的名額再守海外與佔領的(否則開羅一處就用完英國的名額) */const far=new Set();if(hpOn&&!pre)for(const p of cs)if(!icS.has(p)&&hm(p)&&PV[p]>=HP_PV&&!th.some(q=>km(q,p)<3000))far.add(p);for(const p of cs.sort((a,b)=>far.has(a)-far.has(b)||hm(b)-hm(a)||PV[b]-PV[a])){if(!icS.has(p)&&!far.has(p)&&!th.some(q=>km(q,p)<3000))continue;const n=Math.min(pre||far.has(p)?1:pg&&!icS.has(p)?PG_N[PV[p]>=10?0:PV[p]>=5?1:2]:PV[p]>=10?2:1,budget)/* 開戰前先守的港口一律 1 師;開戰後大城市照舊 2 師 */;if(n<=0)break;l.push([p,n]);budget-=n}
  return l}
// 戰時邊防(所有國家相同):和平時期的邊防分配在開戰後也保留一部分。對沒有交戰、沒有同盟、意識形態不同的大國鄰國(含它的附屬國),
// 在接壤的省份留下對方邊境兵力約 40% 的守軍(簽了互不侵犯條約 ×0.3),總數最多全軍 25%。附屬國(例如滿洲國)的邊境算宗主國的邊防。
// 史實參照:關東軍、蘇聯遠東軍、德國 1939 年留守西線。window.CAPT='oldbw' 關閉
/* 戰時邊境守備:相鄰敵軍的 40%,總量最多全軍 25%。v0.43 試過 25%/15% 並扣除附屬國部隊(CAPT=newbw),法國與中國戰局偏離史實,留到 v0.44 改成依威脅決定 */
const BW_OLD=()=>!(typeof window!=='undefined'&&window.CAPT==='newbw');const BW_NAP=.3;let BW_R=.25,BW_CAP=.15;
/* 集中攻勢:對某個敵國停滯 SP_STALL 天沒有佔到新省份時,選上一輪戰力比最高(至少 SP_MIN)但還不夠的目標,最多集中 SP_DAYS 天 */
const SP_STALL=20,SP_DAYS=45,SP_MIN=.5,SP_SAFE=.8,SP_TAKE=.5;
/* 集中攻勢的估計把超出戰場寬度的預備隊(縱深壓力)算進去,和實際戰鬥相同;原本出擊判斷只算寬度擠得下的師,集結再多兵戰力比也不會上升,集結 45 天後必定解散。CAPT=oldspd 恢復 */
function spDepth(us,capW,E){if(!depthOn())return 1;let w=0;for(const u of us)if(u.org>.3)w+=UT(u).w;return depthF(w-capW,capW,E)}
/* 集結解散後,這一帶(SP_CD_KM 公里內)SP_CD 天內不再選為集中攻勢的目標,改找別段。CAPT=oldspc 恢復 */
/* 次數限制(一國開始集結後 SP_NCD 天內不再集結)試過:莫斯科守住 22→18,拿掉;CAPT=newspn 開啟 */
/* 代價判斷:每天損失攻方約 ∝1/r、守方約 ∝r(battles),損失比≈1/r²;r 取 rr×1.25(need 含 1.25 餘裕)。預估攻方損失超過守方 SP_LOSS 倍的目標不選。CAPT=oldspl 恢復 */
const SP_NCD=120,SP_LOSS=1.5;function spCost(){return window.CAPT!=='oldspl'}function spLoss(rr){const r=Math.max(.01,rr*1.25);return 1/(r*r)}
const SP_CD=90,SP_CD_KM=250;function spCool(N,e){const C=N._spCD;if(!C)return false;for(const k in C)if(S.day-C[k]<SP_CD&&km(+k,e)<=SP_CD_KM)return true;return false}
/* 主攻方向(所有電腦國家相同,只改兵力分配與進攻順序,不加戰力,出兵門檻不變;CAPT=oldmf 關閉):
   不必等停滯,交戰時就從離前線 MF_R 格內、勝利點 MF_PV 以上的敵方城市選一個,勝利點 ÷ 格數最高的優先。
   原本只有停滯 20 天才會集中兵力,而且挑最好打的;日本開戰第一年約一半的進攻打在長城外與西北,一直有進展就一直不算停滯 */
const MF_PV=5,MF_R=3,MF_SW=1.3,MF_LOW=1,MF_SEA=6,MF_SEAT=10;/* 隔著海的地段:每 MF_SEAT 天最多 MF_SEA 個師走到港口,再照原本的海運規則運過去 */
function mfOn(){return S.exp&&!(typeof window!=='undefined'&&window.CAPT==='oldmf')}
/* 每個敵方省份離我方前線幾格(只經過敵方省份,前線旁邊是 1) */
function mfHops(tag,fr){return bfsHops(tag,fr,y=>atWar(tag,S.prov[y].c))}
/* ---------- 戰區計畫(0.53,所有電腦國家相同,只改兵力分配與進攻順序,不加戰力、不放寬出兵門檻;CAPT=oldth 關閉) ----------
   相連的前線算一區,太長的切開(每 TH_SEG 個前線省份多一個目標),一國最多 TH_MAX 區。每區選 TH_R 格內「勝利點 ÷ 格數」最高的城市當目標,
   選定後至少 TH_KEEP 天不換,除非已經打下或打不到。態勢看這一區最好打的那一省的戰力比(和開打同一套算法):TH_GO 以上進攻、TH_PREP 以上準備(先集結)、不到就防守。
   價值最高、不是防守的那一區是主要戰區,多出來的兵力先給它;每區留一部分師在前線後面 1~3 格當後備,不堆在首都 */
const TH_R=6,TH_MAX=4,TH_SEG=8,TH_GAP=4,TH_KEEP=60,TH_DAYS=5,TH_GO=1.3,TH_PREP=1,TH_HYS=.1,TH_RSV=.15,TH_BACK=3,TH_STK=4,TH_CD=3,TH_CNEAR=2,TH_CM=1.3,TH_CF=.5,TH_CH=20,TH_CT=20;
const thOn=()=>mfOn()&&window.CAPT!=='oldth';
const TH_D=new Map();/* 每個目標到各省的格數,每天重算,不存檔 */
function thDist(tag,e){const k=tag+'|'+e,o=TH_D.get(k);if(o&&o.S===S&&o.d===S.day)return o.D;const D=bfsHops(tag,[e],y=>atWar(tag,S.prov[y].c)||friendly(tag,y));TH_D.set(k,{S,d:S.day,D});return D}
function thBuild(N,fr){const tag=N.tag,O=N._th,frS=new Set(fr);
  const val=(d,i)=>d[i]>0&&d[i]<=TH_R&&PV[i]>=MF_PV&&atWar(tag,S.prov[i].c)&&(provInterest(tag,i)||PV[i]>=10)?PV[i]/d[i]:0;
  if(O&&O.S===S.gseed&&S.day-O.d<TH_DAYS&&fr.every(p=>O.z[p]!=null)&&O.L.every(t=>t.e==null||atWar(tag,S.prov[t.e].c)))return O;
  /* 用陸路相連的前線分組 */const seen=new Set(),G=[];for(const p of fr){if(seen.has(p))continue;const D=bfsHops(tag,[p],y=>friendly(tag,y)),g=fr.filter(q=>D[q]>=0);for(const q of g)seen.add(q);G.push(g)}
  const old=new Map((O&&O.L||[]).filter(t=>t.e!=null).map(t=>[t.e,t])),C=[];
  /* 同一座城市只給離它最近的那一塊前線 */const gd=G.map(g=>mfHops(tag,g)),own=(i,gi)=>{const v=val(gd[gi],i);return gd.every((d,k)=>k===gi||(k<gi?val(d,i)<v:val(d,i)<=v))};
  G.forEach((g,gi)=>{const d=gd[gi],l=[];for(let i=0;i<NL;i++){const v=val(d,i);if(v>0&&own(i,gi)){const o=old.get(i);l.push({e:i,v,gi,k:o&&S.day-o.d0<TH_KEEP?1:0,w:v*(o?MF_SW:1)})}}
    /* 還沒滿 60 天的目標先保留 */l.sort((a,b)=>b.k-a.k||b.w-a.w);const mx=Math.max(1,Math.ceil(g.length/TH_SEG)),pick=[];for(const x of l){if(pick.length>=mx)break;if(pick.length){const D=thDist(tag,x.e);if(pick.some(y=>D[y.e]>=0&&D[y.e]<TH_GAP))continue}pick.push(x)}C.push(...pick)});
  C.sort((a,b)=>b.k-a.k||b.w-a.w);const L=[],z={};for(const x of C.slice(0,TH_MAX)){const o=old.get(x.e);L.push({e:x.e,v:x.v,gi:x.gi,d0:o?o.d0:S.day,st:o?o.st:null,ps:[]})}
  G.forEach((g,gi)=>{const T=L.filter(t=>t.gi===gi);if(!T.length){/* 附近沒有重要目標:只防守 */const t={e:null,v:0,gi,d0:S.day,st:'def',ps:g.slice()};L.push(t);for(const p of g)z[p]=L.length-1;return}
    for(const p of g){let b=T[0],bd=1e9;for(const t of T){const x=thDist(tag,t.e)[p],y=x>=0?x:999;if(y<bd){bd=y;b=t}}b.ps.push(p);z[p]=b}});
  /* 沒有分到前線的目標去掉 */{const K=L.filter(t=>t.ps.length);L.length=0;L.push(...K);for(const p in z)if(typeof z[p]==='object')z[p]=L.indexOf(z[p]);for(let k=0;k<L.length;k++)if(L[k].e==null)for(const p of L[k].ps)z[p]=k}
  /* 這一區能用的師:區內 2 格的,加上後方用不到、還調得過來的(後方的只算給這一塊價值最高的戰區) */const mineL=S.units.filter(u=>u.tag===tag&&!u.sea&&u.hg==null&&u.str>.3);
  for(const t of L){if(t.e==null)continue;const D=bfsHops(tag,t.ps,y=>friendly(tag,y)),top=!L.some(x=>x!==t&&x.gi===t.gi&&x.v>t.v),us=mineL.filter(u=>D[u.p]>=0&&(D[u.p]<=2||top&&z[u.p]==null&&!cgLock(u)));
    /* 這一區對面最好打的那一省的戰力比(我方受戰場寬度限制,和真正開打同一套算法)。正面打不動時,旁邊還能推進就不算防守 */const ps=new Set(t.ps);t.r=0;t.rt=null;/* rt:目標城市本身的戰力比 */const seen=new Set();
    for(const p of t.ps)for(const x of NB[p]){if(x>=NL||seen.has(x)||!atWar(tag,S.prov[x].c)||!canStrike(tag,p,x))continue;seen.add(x);const k=NB[x].filter(q=>ps.has(q)&&canStrike(tag,q,x)).length;
      const w=Math.round((WIDTH[PT[x]]||8)*flankMult(tag,k,x))*13;const a=capPow(us.map(u=>{const c=Object.create(u);c.p=p;c.org=Math.max(.8,u.org);return[u,unitPow(c,x,true)]}),w)*zoneMod(tag,x,1),b=defEstPow(tag,x,null)*zoneMod(S.prov[x].c,x,1);const q=b>0?Math.min(9,a/b):a>0?9:0;t.r=Math.max(t.r,q);if(x===t.e)t.rt=q}
    /* 已經在進攻或準備的,掉到門檻以下 TH_HYS 才改,免得每幾天來回換 */const go=TH_GO-(t.st==='atk'?TH_HYS:0),pr=TH_PREP-(t.st&&t.st!=='def'?TH_HYS:0);t.st=t.r>=go?'atk':t.r>=pr?'prep':'def'}
  /* 主要戰區:選定後至少 TH_KEEP 天不換,兵力不夠(變成防守)也不換,先把兵補過去;除非已經打下或打不到。滿了以後,別區的價值要好很多才換,不因為兵力不夠而換。CAPT=oldmkeep 恢復 */const om=O&&O.S===S.gseed&&O.m!=null&&O.L[O.m]?O.L[O.m].e:null,kp=om!=null&&window.CAPT!=='oldmkeep'&&O.md!=null&&S.day-O.md<TH_KEEP?L.findIndex(t=>t.e===om):-1;let m=null,mv=0;if(kp>=0)m=kp;else L.forEach((t,k)=>{if(t.e==null||t.st==='def'&&S.prov[t.e].o!==tag&&!(t.e===om&&window.CAPT!=='oldmkeep'))return;const v=t.v*(t.e===om?MF_SW:1);if(v>mv){mv=v;m=k}});
  const me=m!=null?L[m].e:null;return N._th={S:S.gseed,d:S.day,L,z,m,md:me!=null&&me===om&&O.md!=null?O.md:S.day}}
/* 調往主要戰區的師(u._tr):TH_MOVE 天內不改派,到港就上船。目標換了、正在交戰、停在敵軍旁邊或上不了船就取消,回到一般分派 */
const TH_MOVE=60;
function thMove(N){const tag=N.tag,T=thOn()?N._th:null,t=T&&T.m!=null?T.L[T.m]:null;for(const u of S.units){if(u.tag!==tag||!u._tr)continue;
  if(u.sea||!t||S.day-u._tr.d>TH_MOVE||u._tr.e!==t.e||u.att!=null||hostileAdj(tag,u.p)&&!u.path.length&&S.day-u._tr.d>1){u._tr=null;continue}if(u.path.length)continue;
  const c=P[u.p].s.length?t.ps.filter(q=>P[q].s.length&&friendly(tag,q)&&S.sup[tag]&&S.sup[tag][q]>0).sort((a,b)=>km(a,t.e)-km(b,t.e))[0]:null;if(c==null||orderSea(u,c,'af','海運到前線')!==true)u._tr=null}}
/* 主要戰區需要幾個師:戰力比不到 TH_GO 時,照現在的師數按比例補到 TH_GO;已經到了就維持現在的師數,不再多拿 */
function thNeed(T,assigned){if(!T||T.m==null||window.CAPT==='oldmkeep')return 0;const t=T.L[T.m];let n=0;const r=t.rt!=null?t.rt:t.r;/* 看目標城市本身,不看附近最好打的省 */for(const p of t.ps)n+=assigned[p]||0;return r>=TH_GO?n:Math.ceil(Math.max(1,n)*TH_GO/Math.max(.25,r||0))}
const thOf=(N,p)=>{const T=N._th;return T&&T.z[p]!=null?T.L[T.z[p]]:null};
/* 先包圍再打:主要目標已經相鄰、但打不贏(目標城市的戰力比不到 TH_GO)時,目標旁邊還在敵人手上的省份也算進攻路上。CAPT=oldring 關閉 */
function thRing(N,e){const T=N._th,t=T&&T.m!=null?T.L[T.m]:null;return!!t&&t.e!=null&&t.rt!=null&&t.rt<TH_GO&&e!==t.e&&NB[t.e].includes(e)&&atWar(N.tag,S.prov[e].c)&&window.CAPT!=='oldring'}
/* 目標 e 在哪個戰區的進攻路上:主要戰區 3 分,其他不是防守的戰區 1.5 分 */
function thVal(N,e){const T=N._th;if(!T)return 0;if(thRing(N,e))return 3;let b=0;T.L.forEach((t,k)=>{if(t.e==null||t.st==='def'&&k!==T.m)return;const w=k===T.m?3:1.5;if(w<=b)return;const D=thDist(N.tag,t.e);if(D[e]<0)return;if(e===t.e){b=w;return}let m=1e9;for(const p of t.ps)if(D[p]>=0&&D[p]<m)m=D[p];if(D[e]<m)b=w});return b}
/* 值不值得打(所有電腦國家相同,沒有固定的出兵門檻):勝率 × 好處 > 打輸的機率 × 代價 才打。
   勝率:AW_T 是電腦對電腦 32 局的紀錄(估計戰力比 → 攻下的比例);估計 0.9 以下沒有紀錄,先不打。
   好處 = 1 + 勝利點 + 工廠數×TH_CF;在往主要目標的路上或收復本國領土 +1;包圍主要目標的省份再加目標價值的 AW_RING。
   代價 = AW_C + 出發地的危險程度(0~1,目標以外的相鄰敵軍最多能上陣的戰力 ÷ 我方守軍戰力,各出發地平均)×AW_D。
   回傳需要的戰力比(AW_C=8:2 分的普通省份約 1.25)。CAPT=oldatk 恢復固定 1.25 */
const AW_T=[[.9,.55],[1,.62],[1.25,.73],[1.5,.8],[2,.87],[3,.91],[5,.93]],AW_C=8,AW_D=8,AW_RING=.25;
const awVal=e=>{const q=S.prov[e];return PV[e]+TH_CF*(q.civ+q.mil+q.dock)};
function awGain(N,e){const T=N._th,m=T&&T.m!=null?T.L[T.m]:null;let v=1+awVal(e);if(S.prov[e].o===N.tag)v+=1;if(!m||m.e==null||e===m.e)return v;if(thRing(N,e))return v+awVal(m.e)*AW_RING;return S.prov[e].o!==N.tag&&thVal(N,e)===3?v+1:v}
function awRisk(tag,p,e){const l=[],xs=new Set();for(const x of NB[p])if(x<NL&&x!==e&&atWar(tag,S.prov[x].c))for(const u of S.at[x]||[])if(!u.sea&&atWar(tag,u.tag)){l.push([u,unitPow(u,p,true)]);xs.add(x)}if(!l.length)return 0;
  const en=capPow(l,Math.round((WIDTH[PT[p]]||8)*flankMult(l[0][0].tag,xs.size,p))*13);let df=0;for(const u of S.at[p]||[])if(!u.sea&&!atWar(tag,u.tag)&&!u.path.length)df+=unitPow(u,p,false);return Math.min(1,en/Math.max(.01,df))}
function awNeed(N,e,src,R){if(window.CAPT==='oldatk')return 1.25;let d=0;for(const p of src)d+=R[p+'_'+e]!=null?R[p+'_'+e]:(R[p+'_'+e]=awRisk(N.tag,p,e));d/=Math.max(1,src.length);
  const c=AW_C+AW_D*d,q=c/(awGain(N,e)+c);if(q<=AW_T[0][1])return AW_T[0][0];for(let i=1;i<AW_T.length;i++)if(q<=AW_T[i][1]){const[a,x]=AW_T[i-1],[b,y]=AW_T[i];return a+(b-a)*(q-x)/(y-x)}return AW_T[AW_T.length-1][0]}
/* 防守中的戰區不為進攻集結(收復自己的領土除外);原本就打得贏的零星進攻照舊 */
const thHold=(N,e,from)=>!!N._th&&S.prov[e].o!==N.tag&&from.length>0&&from.every(p=>{const t=thOf(N,p);return!!t&&t.st==='def'});
/* 後備:沒有空位的後方部隊(離前線超過 TH_BACK 格)走到前線後面 1~TH_BACK 格,每省最多 TH_STK 個師,主要戰區優先。首都至少留 2 個師 */
/* 後備守哪座城(所有電腦國家相同,沒有「幾分以上才守」的門檻):前線 TH_CD 格內的每個本國省份算分,高的先守。
   分數 = 丟了多痛(勝利點+工廠數×TH_CF) × 多危險。不除以要幾個師:除了以後,敵軍越多、城市越危險,分數反而越低(武漢就這樣被跳過)。
   多危險:附近前線省份「相鄰敵軍最多能上陣的戰力 ÷ 我方守軍戰力」(最高 1),每遠一格除以 2、3、4,取最大的。
   要幾個師:TH_CNEAR 格內的敵軍合起來、照戰場寬度最多能上陣的戰力 ×TH_CM。
   後備湊不到需要的一半就換下一座;TH_CH 天內選過的優先;總數不超過扣下來的後備(T.rsv)。前線上的城市只算比原本分配多出來的師。CAPT=oldthc 關閉 */
function thNear(c,k,ok){const D=new Map([[c,0]]);let q=[c];for(let d=1;d<=k;d++){const n=[];for(const p of q)for(const y of NB[p])if(y<NL&&!D.has(y)&&ok(y)){D.set(y,d);n.push(y)}q=n}return D}
function thCities(N,dF,desired,skip){const tag=N.tag,T=N._th;if(!T||!(T.rsv>0)||window.CAPT==='oldthc')return[];const L=[],fri=y=>friendly(tag,y),foe=x=>x<NL&&atWar(tag,S.prov[x].c);
  /* 敵軍從 xs 這些省份打 c:合起來最多能上陣的戰力;方向數只算和 c 相鄰的 */
  const enPow=(xs,c)=>{const l=[];for(const x of xs)for(const u of S.at[x]||[])if(!u.sea&&atWar(tag,u.tag))l.push([u,unitPow(u,c,true)]);if(!l.length)return 0;const k=Math.max(1,xs.filter(x=>NB[c].includes(x)).length);return capPow(l,Math.round((WIDTH[PT[c]]||8)*flankMult(l[0][0].tag,k,c))*13)};
  const byP={};for(const u of S.units)if(u.tag===tag&&!u.sea&&!u.path.length&&u.att==null)(byP[u.p]=byP[u.p]||[]).push(u);const smp=S.units.filter(u=>u.tag===tag&&!u.sea).slice(0,20);if(!smp.length)return[];
  const rat={},ratio=p=>{if(rat[p]!=null)return rat[p];const en=enPow(NB[p].filter(foe),p);let df=0;for(const u of S.at[p]||[])if(!u.sea&&friendly(tag,p)&&!atWar(tag,u.tag)&&!u.path.length)df+=unitPow(u,p,false);return rat[p]=en<=0?0:Math.min(1,en/Math.max(.01,df))};
  for(let c=0;c<NL;c++){if(S.prov[c].c!==tag||P[c].tag!==tag||c===N.capital||!(dF[c]>=0&&dF[c]<=TH_CD)||skip.has(c)||!(S.sup[tag]&&S.sup[tag][c]>0))continue;
    const q=S.prov[c],v=PV[c]+TH_CF*(q.civ+q.mil+q.dock);if(!(v>0))continue;
    const D=thNear(c,TH_CD,fri);let dg=0;const xs=new Set();for(const[p,d]of D){let hit=false;for(const x of NB[p])if(foe(x)){hit=true;if(d<TH_CNEAR)xs.add(x)}if(hit)dg=Math.max(dg,ratio(p)/(1+d))}if(dg<=0||!xs.size)continue;
    const me=byP[c]||[],g=me.length?me:smp,per=Math.max(.01,g.reduce((a,u)=>a+unitPow(u,c,false),0)/g.length),need=Math.min(provCap(c),Math.ceil(enPow([...xs],c)*TH_CM/per));if(!(need>0))continue;
    L.push({p:c,me,n:need,base:dF[c]===0?Math.floor(desired[c]||0):0,sc:v*dg})}
  /* TH_CH 天內選過的分數 ×TH_CM,不輕易換 */const O=N._thc||{},K={},held=c=>O[c.p]!=null&&S.day-O[c.p]<TH_CH;for(const c of L)if(held(c))c.sc*=TH_CM;L.sort((a,b)=>b.sc-a.sc);let left=Math.floor(T.rsv);const R=[];
  for(const c of L){if(left<=0)break;const add=Math.max(0,c.n-c.base);if(!add)continue;const g=Math.min(add,left);if(c.base+g<c.n/2)continue;c.n=c.base+g;left-=g;K[c.p]=held(c)?O[c.p]:S.day;R.push(c);
    /* 已經站在城裡的師留下(守軍身分的先算) */c.me.sort((a,b)=>(b.hg!=null)-(a.hg!=null)||(a.type==='arm')-(b.type==='arm')||b.org-a.org).slice(0,c.n).forEach(u=>{u._cg=S.day+4})}
  N._thc=K;return R}
function thRear(N,u,dF,dst,left){const tag=N.tag,T=N._th;const stk=u.p===N.capital?Math.max(TH_STK,Math.ceil((N._capK&&S.day-N._capK.d<=5?N._capK.n:0))):TH_STK;/* 前線後面 1~TH_BACK 格的省份(含首都)堆太多時,多的也分散到旁邊 */if(!T||dF[u.p]<1||dF[u.p]<=TH_BACK&&(left[u.p]||0)<=stk)return false;if(u.p===N.capital&&(left[u.p]||0)<=2)return false;
  if(!T.rc||T.rcD!==S.day){T.rcD=S.day;T.rc=[];const dm=T.m!=null?bfsHops(tag,T.L[T.m].ps,y=>friendly(tag,y)):null;for(let i=0;i<NL;i++)if(dF[i]>=1&&dF[i]<=TH_BACK&&S.prov[i].c===tag&&!hostileAdj(tag,i)&&S.sup[tag]&&S.sup[tag][i]>0)T.rc.push([i,dm&&dm[i]>=0&&dm[i]<=TH_BACK?1:0])}
  const dU=bfsHops(tag,[u.p],y=>friendly(tag,y));let b=-1,bs=-1e9;for(const[i,m]of T.rc){const n=dst[i]||0;if(i===u.p||dU[i]<0||n>=Math.min(TH_STK,provCap(i)))continue;const sc=m*4-n*2-dU[i]*.15+(P[i].s.length?0:.1);if(sc>bs){bs=sc;b=i}}
  if(b<0)return false;const path=findPath(tag,u.p,b,u.type,true);if(!path||!path.length)return false;left[u.p]--;u.path=path;mvNote(u,'af','戰區後備');dst[b]=(dst[b]||0)+1;return true}
function mainFocus(N,fr){if(!mfOn()||!fr.length){N._mf=null;return null}const tag=N.tag;
  if(thOn()){const T=thBuild(N,fr),t=T.m!=null?T.L[T.m]:null;if(!t){N._mf=null;return null}if(!N._mf||N._mf.e!==t.e)N._mf={e:t.e,d:S.day,c0:S.prov[t.e].c};N._mfD=thDist(tag,t.e);return N._mf}
  N._th=null;const d=mfHops(tag,fr);let b=-1,bv=0;
  const v=i=>d[i]>0&&d[i]<=MF_R&&PV[i]>=MF_PV&&atWar(tag,S.prov[i].c)&&(provInterest(tag,i)||PV[i]>=10)?PV[i]/d[i]:0;
  for(let i=0;i<NL;i++){const x=v(i);if(x>bv){bv=x;b=i}}
  const o=N._mf,ov=o?v(o.e):0;if(b<0){N._mf=null;return null}
  /* 原本的目標還在範圍內就不換,除非有好很多(MF_SW 倍)的 */if(!(ov>0&&bv<ov*MF_SW))if(!o||o.e!==b)N._mf={e:b,d:S.day,c0:S.prov[b].c};
  /* 離目標幾格:只往目標的方向推進 */N._mfD=bfsHops(tag,[N._mf.e],y=>atWar(tag,S.prov[y].c)||friendly(tag,y));return N._mf}
/* 主攻路上的省份:目標本身,或比現在的前線更靠近目標的下一格 */
function mfAxis(N,e,fr){const D=N._mfD;if(!N._mf||!D||D[e]<0)return false;if(e===N._mf.e||thOn()&&thRing(N,e))return true;let m=1e9;for(const p of fr)if(D[p]>=0&&D[p]<m)m=D[p];return D[e]<m}
/* 集中攻勢的玩家可見紀錄:目標是玩家或盟友控制的省份時,集結時發偵察報告,發動、解散、結果都寫進戰報(只是訊息,不影響電腦的決定) */
function spSee(c){return!!S.player&&(c===S.player||allied(S.player,c))}
/* 集結後沒有進攻的原因。戰力比和門檻同一個刻度(我方戰力 ÷ 守軍戰力的 1.25 倍);門檻看那個地方值不值得打(awNeed),每個省、每天都不同。舊存檔沒有記門檻,只寫戰力比 */
function spNoWhy(sp){const b=sp.bt,lo=x=>(Math.floor(x*100+1e-6)/100).toFixed(2),hi=x=>(Math.ceil(x*100-1e-6)/100).toFixed(2);if(b)return b[2]&&b[0]>b[1]?`(最高戰力比 ${lo(b[0])},已經超過 ${hi(b[1])} 的門檻,但它要先顧別的戰線)`:`(最接近的一次戰力比 ${lo(b[0])},這裡要超過 ${hi(b[1])} 才會打)`;
  return sp.mx!=null?`(最高戰力比 ${sp.mx.toFixed(2)})`:sp.no?'(它要先顧別的戰線)':''}
function spTrack(N){const tag=N.tag;if(!N._spR||!N._spR.length)return;N._spR=N._spR.filter(R=>{if(friendly(tag,R.e)){if(spSee(R.c0))log(`${nm(tag)}的集中攻勢打下了${pname(R.e)}(發動後 ${S.day-R.d} 天,投入 ${R.n} 師)。`,'bad','mil');return false}
  if(S.day-R.d>20){if(spSee(R.c0))log(`${nm(tag)}對${pname(R.e)}的集中攻勢沒有成功(發動後 20 天仍未攻下,投入 ${R.n} 師)。`,'good','mil');return false}return true})}/* 反擊機會(只是訊息):集中攻勢發動時,偵察報告提過的抽調地段如果守軍明顯變少(少 25% 以上、至少 2 師),而且和玩家控制的省份相鄰,通知玩家 */
/* 反擊機會的簡單評估:要塞等級,以及旁邊的我軍現在進攻的預估戰力比 */
function spOppTxt(q){const f=S.prov[q].fort||0,us=[];for(const x of NB[q])if(x<NL)for(const u of S.at[x]||[])if(u.tag===S.player&&!u.sea&&canStrike(u.tag,u.p,q))us.push(u);const v=us.length&&typeof attackPreview==='function'?attackPreview(S.player,us,q):null;
  const t=f?`那裡有 ${f} 級要塞。`:'';if(!v)return t;const r=v.r2!=null?Math.min(v.r,v.r2):v.r;return `${t}旁邊的我軍(${us.length} 師)全部進攻,預估戰力比約 ${r.toFixed(2)}${r<.6?',目前很難攻下,可以先當情報、集結更多兵力再打':r<1?',勝算偏低':',有機會攻下'}。`}
function spOpp(N){const sp=N._sp;if(!sp||!sp.src||!S.player||!spSee(sp.c0))return;const tag=N.tag;
  for(const[q,n0]of sp.src){if(S.prov[q].c!==tag&&!(N_(S.prov[q].c)&&N_(S.prov[q].c).over===tag))continue;const n1=(S.at[q]||[]).filter(u=>!u.sea&&atWar(S.player,u.tag)).length;
    if(!(n0-n1>=2&&n1<=n0*.75))continue;if(!NB[q].some(x=>x<NL&&S.prov[x].c===S.player))continue;
    const m=`反擊機會:${nm(tag)}軍把兵力集中到${pname(sp.e)}去了,${pname(q)}的守軍從約 ${n0} 師減到約 ${n1} 師,是集結以來最薄的時候。${spOppTxt(q)}可以到陸軍頁把集團軍的進攻目標設成${pname(q)},或選取師團直接下令。`;
    log(m,'good','mil');if(typeof window!=='undefined'&&window.autoPauseHit)window.autoPauseHit('opp',m,false,q)}}
function spOn(){return S.exp&&!(typeof window!=='undefined'&&window.CAPT==='oldsp')}
function bwOn(){return S.exp&&!(typeof window!=='undefined'&&window.CAPT==='oldbw')}
function borderWant(N,nU){const tag=N.tag;const wk=N.war.join();if(N._bw&&S.day-N._bw.d<10&&N._bw.n===nU&&N._bw.w===wk)return N._bw.l;const l=[];N._bw={d:S.day,n:nU,w:wk,l};
  const mineC=c=>c===tag||(N_(c)&&N_(c).over===tag);const head=c=>{const X=N_(c);return X&&X.over?X.over:c};
  const byX={};for(let i=0;i<NL;i++){if(!mineC(S.prov[i].c)||hostileAdj(tag,i))continue;
    for(const q of NB[i]){if(q>=NL)continue;const c=S.prov[q].c;if(mineC(c)||allied(tag,c))continue;const h=head(c),X=N_(h);if(!X||!X.alive||!X.major||atWar(tag,h)||allied(tag,h)||X.ideo===N.ideo)continue;
      const k=(S.at[q]||[]).filter(u=>!u.sea&&(u.tag===h||head(u.tag)===h)).length;if(!k)continue;const o=byX[h]=byX[h]||{q:new Map(),p:new Map()};o.q.set(q,k);o.p.set(i,(o.p.get(i)||0)+k)}}
  if(BW_OLD()){BW_R=.4;BW_CAP=.25}else{BW_R=.25;BW_CAP=.15}let budget=Math.floor(nU*BW_CAP);const add=new Map();
  /* 附屬國(例如滿洲國)在這段邊境上的部隊先算進守備,宗主國只補不足的部分;只在 CAPT=newbw 時使用 */const subN=p=>(S.at[p]||[]).filter(u=>!u.sea&&u.tag!==tag&&N_(u.tag)&&N_(u.tag).over===tag).length;
  for(const h in byX){const o=byX[h];let en=0;for(const k of o.q.values())en+=k;let sub=0;if(!BW_OLD())for(const p of o.p.keys())sub+=subN(p);const need=Math.round(en*BW_R*(hasNap(tag,h)?BW_NAP:1))-sub;if(need<=0)continue;
    let tw=0;for(const v of o.p.values())tw+=v;for(const[p,v]of o.p){const n=Math.min(budget,Math.max(1,Math.round(need*v/tw)));if(n<=0)break;add.set(p,(add.get(p)||0)+n);budget-=n}}
  for(const[p,n]of add)l.push([p,Math.min(n,provCap(p))]);return l}
/* 大國首都守軍(電腦,所有大國相同):戰爭中留全軍 5%,最少 2 師、最多 8 師。超過 2 師的部分只從不和敵軍接壤的後方調,不抽前線,也不佔縱深防守的 10% 名額。
   原本最多 2 師:德國全軍 167~236 師時柏林只有 2~3 師,從海上或空中過來就能直接拿下。CAPT=oldcapg 關閉 */
const CAPG_R=.05,CAPG_MAX=8;const capGuard=(N,n)=>N.major&&S.exp&&!(typeof window!=='undefined'&&window.CAPT==='oldcapg')?Math.max(2,Math.min(CAPG_MAX,Math.round(n*CAPG_R))):0;
/* 派 1 個師去守 p(所有國家相同):先選走陸路到得了、閒置又最近的;沒有的話,閒置的師改走海運(內陸目的地先運到最近的港口再走陸路);再沒有才抽正在移動或前線旁的師。都到不了就先空著,下次再試。
   原本沒有陸路也照樣指派,師會永遠停在原地(例如日本本土的師被派去守滿洲邊境)。CAPT=oldhgp 恢復 */
function hgSend(N,p,have,free){const tag=N.tag;const by=(a,b)=>axGar(a)-axGar(b)||km(a.p,p)-km(b.p,p);const hops=bfsHops(tag,[p],y=>friendly(tag,y));
  const walk=L=>{let k=0;for(const c of L){if(c.p===p){c.hg=p;c.path=[];mvNote(c,'hg');return true}if(hops[c.p]<0)continue;if(k++>=4)break;const path=findPath(tag,c.p,p,c.type,true);if(path&&path.length){c.hg=p;c.path=path;mvNote(c,'hg');return true}}return false};
  const idle=free.filter(u=>!u.path.length&&!hostileAdj(tag,u.p)).sort(by);if(walk(idle))return true;
  let k=0;for(const c of idle){if(!P[c.p].s.length)continue;if(k++>=3)break;if(P[p].s.length){if(orderSea(c,p,'hg')===true){c.hg=p;return true}}else{const q=inlandPort(c,p);if(q&&orderSea(c,q.p,'hg')===true){c.sea.then=p;c.hg=p;return true}}}
  if(p===N.capital&&have>=2){const c=free.find(u=>u.p===p);if(c){c.hg=p;c.path=[];mvNote(c,'hg');return true}}
  return walk(free.sort(by))}
/* 首都的閒置師分散到本土城市:新的師都在首都成軍,前線用不到時會一直堆在那裡(華盛頓 30 師、莫斯科 27 師)。首都留 CSP_KEEP 個(和首都預備隊取較大的),
   其餘在首都閒置滿 CSP_IDLE 天的,派到守軍不足的本土沿海城市與大城市(剛成軍、還在等命令或等船的先留給前線);敵人離首都 CSP_HOP 步以內時不動。所有電腦國家相同;CAPT=oldcsp 關閉 */
const CSP_KEEP=4,CSP_HOP=3,CSP_SEA=3,CSP_IN=2,CSP_IDLE=60;
function capSpread(N){if(!S.exp||window.CAPT==='oldcsp'||!N.ai||N.capital==null||(N._cspT||0)>S.day)return;N._cspT=S.day+7;const tag=N.tag,c=N.capital;if(S.prov[c].c!==tag)return;
  /* 每 7 天點名一次:連續點到的才算一直閒置 */for(const u of S.at[c]||[])if(u.tag===tag&&!u.sea&&!u.path.length&&u.att==null){if(u._csL==null||S.day-u._csL>10||S.day<u._csL)u._csD=S.day;u._csL=S.day}
  const L=(S.at[c]||[]).filter(u=>u.tag===tag&&!u.sea&&u.hg==null&&u.og==null&&!u.gar&&!u.man&&!u.path.length&&u.att==null&&!u.lent);const old=L.filter(u=>S.day-(u._csD==null?S.day:u._csD)>=CSP_IDLE);const crs=N._crs&&N._crs.v||0;
  let k=L.length-Math.max(CSP_KEEP,crs);if(k<=0)return;const d=bfsHops(tag,[c],y=>S.prov[y].c===tag);
  for(let i=0;i<NL;i++)if(d[i]>=0&&d[i]<=CSP_HOP&&hostileAdj(tag,i))return;
  const have={};for(const u of S.units)if(u.tag===tag&&!u.sea){const p=u.path.length?u.path[u.path.length-1]:u.p;have[p]=(have[p]||0)+1}
  const T=[];for(let i=0;i<NL;i++){if(i===c||P[i].tag!==tag||!(d[i]>0)||hostileAdj(tag,i))continue;const sea=P[i].s.length>0;if(PV[i]<(sea?2:4))continue;const w=(sea?CSP_SEA:CSP_IN)-(have[i]||0);if(w>0)T.push([i,w,PV[i]+(sea?3:0),have[i]||0])}
  k=Math.min(k,6);old.sort((a,b)=>axGar(a)-axGar(b)||b.org-a.org);for(const u of old){if(k<=0||!T.length)break;T.sort((a,b)=>a[3]-b[3]||b[2]-a[2]||d[a[0]]-d[b[0]]);const t=T[0],path=findPath(tag,c,t[0],u.type,true);if(!path||!path.length){T.shift();continue}
    u.path=path;mvNote(u,'cs');k--;t[1]--;t[3]++;if(t[1]<=0)T.shift()}}
/* 守備上限(0.49,所有國家相同):交戰時,首都、本土城市、沿海、海外港口、佔領區的守備合計最多全軍 GUARD_MAX。首都優先(首都需要的守軍不受上限影響);
   剩下的名額,佔領區有需要時留給它最多 GUARD_OCC,其餘給本土城市(每城先 1 個師,勝利點高的先補第 2 個)。只剩 3 省以下的國家不受限。CAPT=oldgm 關閉 */
const GUARD_MAX=.25,GUARD_OCC=.4;
function guardOn(){return !!S.exp&&!(typeof window!=='undefined'&&window.CAPT==='oldgm')}
function guardTrim(N,want,cw,nU){const tag=N.tag,T=Math.round(nU*GUARD_MAX);let own=0;for(let i=0;i<NL&&own<=3;i++)if(S.prov[i].c===tag)own++;if(own<=3)return null;
  let cap=0;const L=[];for(const l of[want,cw])for(const w of l)if(w[0]===N.capital)cap+=w[1];else if(w[1]>0)L.push({w,l,n:0});
  const R=Math.max(0,T-cap);const occ=typeof occGuardList==='function'?occGuardList(tag).reduce((a,p)=>a+Math.ceil(occNeed(p)-.01),0):0;
  let left=R-Math.min(occ,Math.round(R*GUARD_OCC));const sum=L.reduce((a,x)=>a+x.w[1],0);
  if(sum>left){const E=x=>rearEmpty(tag,x.w[0])?1:0;L.sort((a,b)=>E(b)-E(a)||PV[b.w[0]]-PV[a.w[0]]||a.w[0]-b.w[0]);for(let k=1,ok=true;ok&&left>0;k++){ok=false;for(const x of L)if(left>0&&x.w[1]>=k){x.n++;left--;ok=true}}
    const m=new Map(L.map(x=>[x.w,x.n]));for(const l of[want,cw])for(let k=l.length-1;k>=0;k--)if(m.has(l[k])){const n=m.get(l[k]);if(n)l[k][1]=n;else l.splice(k,1)}}
  const home=L.reduce((a,x)=>a+(sum>R-Math.min(occ,Math.round(R*GUARD_OCC))?x.n:x.w[1]),0);return Math.max(0,R-home)}
/* 後方大城留守(0.59,玩家的自動防禦和電腦相同):本土加上和平併入的地方;CAPT=oldrear 恢復成只算原有本土、玩家不留守 */
const rearOn=()=>!!S.exp&&!(typeof window!=='undefined'&&window.CAPT==='oldrear');
function rearOwn(tag,i){return S.prov[i].c===tag&&(P[i].tag===tag||rearOn()&&S.prov[i].an===tag)}
/* 空城:緊鄰敵軍、城裡沒有我方或盟軍的師的本土大城。前線沒有人守到這裡,所以也算進後方大城留守,而且先派(玩家和電腦相同);CAPT=oldempty 恢復 */
function rearEmpty(tag,i){return rearOn()&&!(typeof window!=='undefined'&&window.CAPT==='oldempty')&&hostileAdj(tag,i)&&!(S.at[i]||[]).some(u=>!u.sea&&(u.tag===tag||withus(tag,u.tag)))}
/* 打下的離島留一個師(0.82,所有國家相同):交戰國有艦隊時,佔領來、勝利點 ISLE_PV 以上、整塊陸地不超過 3 省的島,最後一個師不調走。
   只用本來就在島上的師,不從別處派,不佔港口守備的名額。原本名額先給本土港口,打下的島常常整省沒有人(例如義大利打下克里特四次、四次都走光)。CAPT=oldisle 關閉 */
const ISLE_PV=3;let _isl=null;const isleOn=()=>!!S.exp&&!(typeof window!=='undefined'&&window.CAPT==='oldisle');
function isles(){if(_isl)return _isl;const L=landId(),n={};for(let i=0;i<NL;i++)n[L[i]]=(n[L[i]]||0)+1;_isl=[];for(let i=0;i<NL;i++)if(n[L[i]]<=3&&PV[i]>=ISLE_PV)_isl.push(i);return _isl}
function isleList(tag){const N=N_(tag);if(!isleOn()||!N.war.length||!S.fleets.some(f=>atWar(tag,f.tag)&&navStr(f)>0))return[];const L=landId(),c=N.capital;return isles().filter(i=>S.prov[i].c===tag&&P[i].tag!==tag&&S.prov[i].an!==tag&&(c==null||L[c]!==L[i]))}
function isleHold(N){const tag=N.tag;for(const i of isleList(tag)){const L=(S.at[i]||[]).filter(u=>u.tag===tag&&!u.sea);if(!L.length||L.some(u=>u.hg===i))continue;
  const u=L.filter(u=>u.hg==null&&u.og==null&&!u.man&&!u.vol).sort((a,b)=>unitPow(a,i,false)-unitPow(b,i,false))[0];if(u){u.hg=i;u.path=[];u.att=null}}}
function aiHomeGuard(N){aiHomeGuard0(N);isleHold(N)}
function aiHomeGuard0(N){const tag=N.tag;const us=S.units.filter(u=>u.tag===tag&&!u.sea);const cw=S.exp?colonyWant(N):[];
  if(!N.war.length&&coastOn()){const h=new Set(cw.map(w=>w[0]));for(const w of coastWant(N,us.length))if(!h.has(w[0]))cw.push(w)}
  if(!N.war.length||us.length<2||(isIsland(N)&&!N.major)){const keep=new Set(cw.map(w=>w[0]));for(const u of us)if(!keep.has(u.hg)){u.hg=null;u.og=null}if(cw.length&&us.length>=2)guardAssign(N,cw);return}
  for(const u of us)if(u.hg!=null&&S.prov[u.hg].c!==tag&&!(bwOn()&&N_(S.prov[u.hg].c)&&N_(S.prov[u.hg].c).over===tag)){u.hg=null;u.og=null}
  const want=[];
  if(isIsland(N)){const cores=[];for(let i=0;i<NL;i++)if(P[i].tag===tag&&S.prov[i].c===tag&&!hostileAdj(tag,i))cores.push(i);
    if(cores.includes(N.capital))want.push([N.capital,Math.max(2,capGuard(N,us.length))]);
    let cwI=pgOn()&&coastOn()?coastWant(N,us.length):[];if(cwI.length&&!N._cst.full)cwI=[];N._pgN=Math.max(0,cwI.reduce((a,w)=>a+w[1],0)-3);if(cwI.length)want.push(...cwI);
    else for(const p of cores.filter(i=>P[i].s.length&&i!==N.capital).sort((a,b)=>PV[b]-PV[a]).slice(0,3))want.push([p,1])}
  else{let budget=Math.round(us.length*.1);
    const front=[];for(let i=0;i<NL;i++)if(friendly(tag,i)&&hostileAdj(tag,i))front.push(i);
    const dF=front.length?bfsHops(tag,front,y=>friendly(tag,y)):null;
    const held=new Set();for(const u of us)if(u.hg!=null)held.add(u.hg);
    const own=i=>rearOwn(tag,i);/* 0.59:和平併入的地方也算(例如雲南併入後的昆明、奧地利併入後的維也納) */
    const cand=new Set();
    for(let i=0;i<NL;i++){if(!own(i)||PV[i]<3)continue;
      if(held.has(i))cand.add(i);// 已經有守軍的城市(包括剛變成前線的)
      else if(!hostileAdj(tag,i)&&dF&&dF[i]>=1&&dF[i]<=5||rearEmpty(tag,i))cand.add(i)}
    const emp=new Set([...cand].filter(i=>rearEmpty(tag,i)));
    const COAST=coastOn();if(N.major&&!COAST)for(let i=0;i<NL;i++)if(own(i)&&P[i].s.length&&!hostileAdj(tag,i)&&PV[i]>=3)cand.add(i);
    if(own(N.capital)){const k=Math.max(1,Math.min(2,budget));want.push([N.capital,Math.max(k,capGuard(N,us.length))]);budget=Math.max(0,budget-k);cand.delete(N.capital)}
    // 只剩 3 省以下:每省至少 1 個師(不讓 AI 把家整個搬空)
    {const mine=[];for(let i=0;i<NL;i++)if(S.prov[i].c===tag&&i!==N.capital)mine.push(i);if(mine.length+(own(N.capital)?1:0)<=3&&us.length>mine.length+1)for(const i of mine){want.push([i,1]);cand.delete(i)}}
    // 沿海前 3 大(大國)只取前 3 個;其他照勝利點排序,預算不夠時取勝利點高的
    let list=[...cand].sort((a,b)=>emp.has(b)-emp.has(a)||PV[b]-PV[a]);
    if(N.major&&!COAST){const co=list.filter(i=>P[i].s.length&&!hostileAdj(tag,i)&&!(dF&&dF[i]>=1&&dF[i]<=5));const drop=new Set(co.slice(3));list=list.filter(i=>!drop.has(i))}
    list=list.slice(0,Math.max(0,budget));
    if(COAST){const cw0=coastWant(N,us.length);/* 縱深防守已經選到的佔領大城市改照這條規則給 2 個師,不重複計算 */{const ov=new Set(cw0.filter(w=>bigOcc(tag,w[0])).map(w=>w[0]));if(pgOn()&&N._cst&&N._cst.full)for(const w of cw0)ov.add(w[0]);if(ov.size)list=list.filter(i=>!ov.has(i))}const inL=new Set([...list,...want.map(w=>w[0])]);for(const w of cw0)if(!inL.has(w[0]))want.push(w)}
    if(list.length){const tv=list.reduce((a,i)=>a+PV[i],0);let left=budget-list.length;const n={};for(const i of list)n[i]=1;
      for(const i of list){const k=Math.floor(left*PV[i]/tv);n[i]+=k}let used=list.reduce((a,i)=>a+n[i],0);
      for(const i of list){if(used>=budget)break;n[i]++;used++}
      for(const i of list)want.push([i,n[i]])}}
  if(bwOn()){const bw=borderWant(N,us.length);const m=new Map(want.map(w=>[w[0],w]));for(const[p,n]of bw){const x=m.get(p);if(x)x[1]=Math.max(x[1],n);else want.push([p,n])}}
  // 殖民地守軍跟本土清單重複時,取較多的數量,統一用可以走海路的 guardAssign 派
  const cwm=new Map(cw.map(w=>[w[0],w[1]]));for(const x of want)if(cwm.has(x[0]))cwm.set(x[0],Math.max(cwm.get(x[0]),x[1]));
  for(let k=want.length-1;k>=0;k--)if(cwm.has(want[k][0]))want.splice(k,1);const cw2=[...cwm];const occCap=guardOn()?guardTrim(N,want,cw2,us.length):null;
  const wantSet=new Set([...want,...cw2].map(w=>w[0]));for(const u of us)if(u.hg!=null&&u.og==null&&!wantSet.has(u.hg))u.hg=null;/* 佔領區守軍(u.og)由 occGuardAssign 管 */
  /* 派了卻到不了、停在原地的守軍:釋放後重新派(原本名額算已補上,永遠不會動) */const HGP=!(typeof window!=='undefined'&&window.CAPT==='oldhgp');
  if(HGP)for(const u of us)if(u.hg!=null&&u.og==null&&u.p!==u.hg&&!u.path.length&&u.att==null)u.hg=null;
  // 每城多出來的守軍釋放
  for(const[p,n]of want){const h=us.filter(u=>u.hg===p);for(let k=n;k<h.length;k++)h[k].hg=null}
  for(const[p,n]of want){let have=us.filter(u=>u.hg===p).length;if(HGP&&have<n)have+=S.units.filter(u=>u.tag===tag&&u.sea&&u.hg===p).length;/* 還在海上的也算 */
    while(have<n){const free=us.filter(u=>u.hg==null&&u.att==null&&!u.sea&&(!cgLock(u)||u.p===p));if(HGP){if(!hgSend(N,p,have,free))break;have++;continue}const c=free.filter(u=>!u.path.length&&!hostileAdj(tag,u.p)).sort((a,b)=>axGar(a)-axGar(b)||km(a.p,p)-km(b.p,p))[0]||(p===N.capital&&have>=2?free.find(u=>u.p===p):free.sort((a,b)=>axGar(a)-axGar(b)||km(a.p,p)-km(b.p,p))[0]);
      if(!c)break;c.hg=p;c.path=c.p===p?[]:(findPath(tag,c.p,p,c.type,true)||[]);mvNote(c,'hg');have++}}
  if(cw2.length)guardAssign(N,cw2);
  /* 新版:佔領區守備(游擊隊切斷補給,見 resCut)。不從前線抽到只剩 1 個師;最多全軍 35% */
  if(S.exp&&typeof occGuardAssign==='function'&&window.CAPT!=='nocut'){const cnt={};for(const u of us)if(!u.sea)cnt[u.p]=(cnt[u.p]||0)+1;
    const pool=us.filter(u=>u.hg==null&&!(u._stg>S.day)&&(!hostileAdj(tag,u.p)||cnt[u.p]>=3));occGuardAssign(tag,pool,occCap!=null?Math.min(occCap,Math.floor(us.length*OCC_GUARD_MAX)):Math.floor(us.length*OCC_GUARD_MAX),false)}
  for(const u of us)if(u.hg!=null&&u.p!==u.hg&&!u.path.length&&u.att==null){const path=findPath(tag,u.p,u.hg,u.type,true);if(path){u.path=path;mvNote(u,'hg')}}}
const AI_LINE_PRI={inf:0,ind:1,arm:2,air:3,doc:4,nav:5};const AI_LINE_PRI_X={inf:0,doc:.5,ind:1,arm:2,air:3,nav:5};/* 新版:陸軍學說排在步兵裝備之後(1930 年代各國都在備戰;學說是陸戰最直接的加成) */
const T_ON=k=>!(typeof window!=='undefined'&&window.T_OFF&&window.T_OFF[k]);/* 測試用開關:window.T_OFF={ahead,slot,ares,afoc} 關掉單項(玩家看不到) */
const landWar=N=>N.war.some(e=>alive(e)&&borders(N.tag,e));/* 正在打陸戰:和交戰國陸地接壤 */
// 新版:電腦研究先看「有沒有用」與「局勢」,每一級約等於晚一年(所有國家同一套規則)
function aiResLv(N){const v={inf:0,ind:0,arm:0,air:0,doc:0,nav:0,noNav:false};if(!S.exp||!T_ON('ares'))return v;
  if(N.cDock<=0&&!S.fleets.some(f=>f.tag===N.tag))v.noNav=true;else if(N.cDock<8)v.nav+=2;
  let d=0,a=0;for(const u of S.units)if(u.tag===N.tag&&!u.sea){d++;if(u.type==='arm')a++}if(!d||a/d<.05)v.arm+=2;
  let pl=0;for(const k of AIR_KEYS)pl+=deployed(N,k)+(N.stock[k]||0);if(pl<50)v.air+=2;
  if(landWar(N)){v.inf-=1;v.doc-=(window.CAPT==='olddoc'?1:2)/* 陸戰中:陸軍學說排在同年份的其他科技前面(學說是陸戰最直接的加成) */}else if(!N.war.length)v.ind-=1;return v}
function aiResearch(N){const slots=mods(N).slots;let guard=0;let lv=null;
  while(N.res.length<slots&&guard++<5){const naval=N.cDock>=8;lv=lv||aiResLv(N);
    const PRI=S.exp&&window.CAPT!=='olddoc'?AI_LINE_PRI_X:AI_LINE_PRI;const sc=t=>t.y*3+(PRI[t.l]-(naval&&t.l==='nav'?4:0))*.6+(t.r.length?(lv[t.l]||0)*3:0);/* 每條線的第一項不往後排,不然永遠開始不了 */
    const dg=S.exp&&typeof aiDoc==='function'?aiDoc(N):null;/* 新版:陸軍學說只走一條路線 */const c=TECHS.filter(t=>techAvail(N,t.id)&&!(dg&&t.g&&t.g!==dg)&&!(lv.noNav&&t.l==='nav')).sort((a,b)=>sc(a)-sc(b));
    if(!c.length)break;N.res.push({id:c[0].id,prog:0})}}
// 建造選址的風險(所有國家共用):2 = 和交戰國接壤;1 = 離交戰國兩省以內,或和非盟國接壤(戰時可能變前線);0 = 後方。先選風險低的,再看勝利點
// 從首都(或替代部署點)經自己領土陸路連得到的省份;每天快取一次
let _HL={d:-1,s:null};function homeLand(tag){if(_HL.d!==S.day||_HL.s!==S){_HL={d:S.day,s:S}}if(_HL[tag])return _HL[tag];const N=N_(tag);const set=new Set();const c=deployProv(N);
  if(c!=null&&c>=0){set.add(c);const q=[c];while(q.length){const x=q.pop();for(const y of NB[x])if(y<NL&&!set.has(y)&&S.prov[y].c===tag){set.add(y);q.push(y)}}}return _HL[tag]=set}
function buildRisk(tag,i){/* 海外(陸路連不到首都)的省份:補給與防守都靠海運,至少算 1 */const far=!homeLand(tag).has(i);let r=far?1:0;for(const q of NB[i]){if(q>=NL)continue;const c=S.prov[q].c;if(atWar(tag,c))return 2;if(!friendly(tag,q))r=1;else if(r<1)for(const x of NB[q])if(x<NL&&atWar(tag,S.prov[x].c)){r=1;break}}return r}
/* 電腦戰時的選址(所有電腦國家):離同一塊大陸上的敵軍領土 300 公里內(和工廠內遷同一個距離)排到最後;沒有交戰的鄰國不算風險,只看離敵人多遠。隔海的敵人不算。和平時期照 buildRisk */
let _LM=null;function landMass(){if(_LM&&_LM.length===NL)return _LM;const L=new Array(NL).fill(-1);let k=0;for(let i=0;i<NL;i++){if(L[i]>=0)continue;const q=[i];L[i]=k;while(q.length){const x=q.pop();for(const y of NB[x])if(y<NL&&L[y]<0){L[y]=k;q.push(y)}}k++}return _LM=L}
function aiSiteCost(N,c){const tag=N.tag;if(!S.exp)return 0;if(!N.war.length||window.CAPT==='oldsite')return buildRisk(tag,c)*20;const L=landMass();for(let q=0;q<NL;q++)if(L[q]===L[c]&&atWar(tag,S.prov[q].c)&&km(c,q)<=300)return 100;return homeLand(tag).has(c)?0:20}
/* 電腦同時開幾個工地(所有國家相同):可用的民用工廠每 10 座一個(一個工地最多 10 座)。原本最多 3 個,超過 30 座的部分整天閒置(1936 年美國 49 座閒 19 座)。CAPT=oldsites 恢復 */
function aiSites(N){return S.exp&&window.CAPT!=='oldsites'?Math.max(1,Math.ceil(consCiv(N)/10)):Math.min(3,Math.ceil(N.cCiv/10))}
function aiBuild(N){if(N.cCiv<3)return;let guard=0;
  while(N.cons.length<aiSites(N)&&guard++<4){
    const early=S.day<dayOf(1938,6,1)&&!N.war.length;let b=early?(rh('bt',N.tag,S.day,guard)<.6?'civ':'mil'):'mil';if(b==='mil'&&typeof baCiv==='function'&&baCiv(N))b='civ';/* 欠帳時先養得起再說(billai.js) */
    if(N.major&&N.cDock>=6&&rh('bdk',N.tag,S.day,guard)<.18)b='dock';
    const cand=[];S.prov.forEach((q,i)=>{if(q.o===N.tag&&q.c===N.tag&&q.civ+q.mil+q.dock+N.cons.filter(c=>c.p===i).length<q.sl&&!hostileAdj(N.tag,i)&&(b!=='dock'||P[i].s.length))cand.push(i)});
    if(!cand.length)break;{const K=new Map(cand.map(i=>[i,PV[i]+(rh('bp',N.tag,S.day,guard,i)-.5)*6-aiSiteCost(N,i)]));cand.sort((a,b)=>K.get(b)-K.get(a))}N.cons.push({b,p:cand[0],prog:0,f:0})}}
function aiShips(N){if(ydOn())return aiYard(N);if(N.cDock<=0||N.ships.length)return;const can=k=>has(N,SHIPS[k].tech);
  const opts=N.major?['dd','ss','cl','dd',N.cDock>=12?'bb':'cl',N.tag==='ENG'?'cv':'ss']:['dd','ss'];
  const k=opts.filter(can);if(!k.length)return;N.ships.push({t:k[(rh('sh',N.tag,S.day,N.ships.length)*k.length)|0],prog:0,d:Math.min(10,N.cDock),rep:true})}
// 戰時缺員:全軍平均兵力低於 85%,而且庫存補不滿現有部隊時,AI 先補現有師團、不訓練新師團(所有 AI 國家適用)
const AI_REFILL_STR=.85;
function aiUnderstrength(N){if(!N.war.length)return false;let n=0,sum=0,mpNeed=0;const need={};
  for(const u of S.units){if(u.tag!==N.tag||u.sea)continue;n++;sum+=u.str;if(u.str<1){const tp=UT(u),f=1-u.str;mpNeed+=(tp.mp||0)*f;for(const k in tp.eq)if(!OPT_EQ[k])need[k]=(need[k]||0)+tp.eq[k]*f}}
  if(!n||sum/n>=AI_REFILL_STR)return false;if(S.exp&&window.CAPT!=='oldmpref'&&N.mp<mpNeed)return true;/* 人力不夠補滿現有的師:人力先留給補充 */for(const k in need)if((N.stock[k]||0)<need[k])return true;return false}
// 首都受威脅:首都或相鄰省份有交戰國的師
function capThreat(N){const c=N.capital;if(c==null||c<0)return false;return [c,...NB[c]].some(p=>p<NL&&(S.at[p]||[]).some(u=>!u.sea&&atWar(N.tag,u.tag)))}
/* 電腦超額動員時縮編(0.44.2,電腦,所有國家相同):超過門檻太多、工業懲罰超過 AI_MOB_CRISIS(20%,電腦本來就願意承受的上限)時,每 10 天解散後方最弱的步兵師,最多全軍 3%,降到上限以內為止。只在交戰中(平時的軍隊是開局的歷史配置,停戰後另有復員規則)。
   不動守軍、待命登陸、志願軍、精銳和緊鄰敵軍的師;人力與裝備照玩家解散的規則退回。原本電腦只會停止訓練:義大利丟掉殖民地後動員率 61%,軍工一直 −80%。CAPT=olddmb 關閉 */
const DMB_DAYS=10,DMB_R=.03;
function aiDemob(N){if(!S.exp||mobOld()||window.CAPT==='olddmb'||!N.war.length||S.day-(N._dmb||-99)<DMB_DAYS)return;const pen=x=>mobInfo(N,-x).pen;if(pen(0)<=AI_MOB_CRISIS)return;N._dmb=S.day;
  const us=S.units.filter(u=>u.tag===N.tag),max=Math.max(1,Math.round(us.length*DMB_R));if(us.length<=5)return;
  const L=us.filter(u=>!u.sea&&!u.cv&&u.type==='inf'&&u.hg==null&&u.og==null&&!u.vol&&!u.elite&&!u._xf&&!(u._stg>S.day)&&!(u._rf>S.day)&&!cgLock(u)&&!disbandWhy(u)).sort((a,b)=>a.str-b.str||a.id-b.id);
  const out=[];let x=0;for(const u of L){if(out.length>=max||pen(x)<=AI_MOB_CRISIS)break;out.push(u);x+=(UT(u).mp||0)*u.str}
  if(out.length){disbandUnits(N,out);N._dmbN=(N._dmbN||0)+out.length}}
function aiTrain(N){const war=N.war.length>0;let guard=0;if(aiUnderstrength(N))return;if(confCapped(N))return;/* 和會:中立小國軍隊上限 */
  const divs=S.units.filter(u=>u.tag===N.tag).length;if(typeof rdtCap==='function'&&rdtCap(N,divs))return;/* 答應裁軍的期間 */if(typeof yanCap==='function'&&yanCap(N))return;/* 聯合政府的一年 */
  /* 新版規則:電腦的擴軍判斷看動員率(和玩家同一條規則):平時不超過門檻,戰時練完後工業懲罰不超過 10% 才繼續練;不再有固定的同時訓練數與師數上限
     舊規則(CAPT='oldtrain' 對照用):同時訓練數平時 3、戰時 6、本土危急 15,師數上限 = 人力÷45 + 軍工廠×1.25(民主國家平時七折,戰時再加五成) */
  const mob=S.exp&&window.CAPT!=='oldtrain';
  const maxQ=war?(S.exp&&typeof homeDanger==='function'&&homeDanger(N)?15:6):3;
  let cap=Math.max(5,Math.round(N.mp/45+N.cMil*1.25));if(N.ideo==='dem'&&!war)cap=Math.round(cap*.7);
  while(N.train.filter(t=>!t.paid).length<1&&(mob||N.train.length<maxQ&&divs+N.train.length<cap+(war?Math.round(cap*.5):0))&&guard++<3){
    const arms=S.units.filter(u=>u.tag===N.tag&&(u.type==='arm'||u.cv&&u.cv.t==='arm')).length;
    const tk=S.exp?Object.keys(tplStats(N,'arm').eq).find(k=>TANK_EQ[k])||'tank':'tank';let t=(has(N,'arm1')&&(N.stock[tk]||0)>=70&&arms<divs/5)?armPick(N)||'inf':'inf';if(t==='inf'&&aiWantAt(N))t='p_at';else if(t==='inf'&&aiWantMtn(N,divs))t='p_mtn';else if(t==='inf'&&aiWantEng(N,divs))t='p_eng';const tp=tplStats(N,t);
    if(confCapped(N))break;if(N.mp<tp.mp+5)break;if(!canPay(N,tp,1))break;
    if(mob&&mobInfo(N,tp.mp).pen>(war&&!mobOld()&&(homeDanger(N)||capThreat(N))?AI_MOB_CRISIS:war?AI_MOB_WAR:0))break;
    N.train.push({t,days:tp.days,paid:false})}}
// 新版規則:電腦的山地師。有「山地與寒地裝備」且在打仗時,看前線對面的敵方省份有多少比例是山地或丘陵,新訓練的步兵師按這個比例(最多 30%)改練山地師(和玩家同一個範本)。CAPT='nomtnai' 關閉
function aiMtnShare(N){if(N._mtS&&S.day-N._mtS.d<30)return N._mtS.v;let n=0,m=0;const seen=new Set();
  for(let p=0;p<NL;p++){if(S.prov[p].c!==N.tag)continue;for(const q of NB[p]){if(q>=NL||seen.has(q))continue;const c=S.prov[q].c;if(!c||!atWar(N.tag,c))continue;seen.add(q);n++;if(PT[q]==='mountain'||PT[q]==='hills')m++}}
  const v=n?m/n:0;N._mtS={d:S.day,v};return v}
function aiWantMtn(N,divs){if(!S.exp||window.CAPT==='nomtnai'||N.tag===S.player||!N.war.length||!has(N,'mtn1')||!batOf('mtn'))return false;
  const sh=Math.min(.3,aiMtnShare(N));if(sh<.05)return false;N.tpl=N.tpl||defaultTpls();if(!N.tpl.p_mtn)N.tpl.p_mtn={n:'山地師',b:{mtn:5,art:1}};
  const cur=S.units.filter(u=>u.tag===N.tag&&(u.cv?u.cv.t:u.tp)==='p_mtn').length+N.train.filter(x=>x.t==='p_mtn').length;return cur<sh*divs}
// 電腦的工兵師:交戰前線對面有要塞的省份佔多少,就讓多少比例的新步兵師加編工兵連(最多三成);和玩家同一套工兵規則
function aiEngShare(N){if(N._enS&&S.day-N._enS.d<30)return N._enS.v;let n=0,m=0;const seen=new Set();
  for(let p=0;p<NL;p++){if(S.prov[p].c!==N.tag)continue;for(const q of NB[p]){if(q>=NL||seen.has(q))continue;const c=S.prov[q].c;if(!c||!atWar(N.tag,c))continue;seen.add(q);n++;if(S.prov[q].fort)m++}}
  const v=n?m/n:0;N._enS={d:S.day,v};return v}
function aiWantEng(N,divs){if(!engFortOn()||window.CAPT==='noengai'||N.tag===S.player||!N.war.length)return false;
  const sh=Math.min(.3,aiEngShare(N));if(sh<.05)return false;N.tpl=N.tpl||defaultTpls();if(!N.tpl.p_eng)N.tpl.p_eng={n:'步兵師(工兵)',b:Object.assign({},tplOf(N,'inf').b,{eng:1})};
  const cur=S.units.filter(u=>u.tag===N.tag&&(u.cv?u.cv.t:u.tp)==='p_eng').length+N.train.filter(x=>x.t==='p_eng').length;return cur<sh*divs}
/* 電腦的反戰車步兵師(0.105.0,所有電腦國家相同;CAPT=noatai 關閉)。原本每一國都研究到反戰車砲,卻沒有一個師使用。
   只看得到的敵軍:前線隔壁省份的裝甲師(後面一排算 NEAR_K)。不寫死比例,每個前線省份各自算:
   要幾個 = 排得上戰線的步兵師 × 讓平均穿甲追上對面裝甲需要的比例 × 對面戰線有多少是裝甲師;盟友在同一省的反戰車師先扣掉。
   總數決定新練和改編多少師(和山地師、工兵師同一個流程);派往前線時,反戰車師先去還缺的省份 */
const AT_D=new Map(),atIs=u=>(u.cv?u.cv.t:u.tp)==='p_at';
const atAiOn=()=>!!S.exp&&!(typeof window!=='undefined'&&window.CAPT==='noatai');
function atFront(N){const tag=N.tag,o=AT_D.get(tag);if(o&&o.S===S&&o.d===S.day)return o;const R={S,d:S.day,sum:0,need:{}};AT_D.set(tag,R);
  N.tpl=N.tpl||defaultTpls();if(!N.tpl.p_at)N.tpl.p_at={n:'反戰車步兵師',b:{inf:6,art:1,at:1}};if(!tplCanUse(N,N.tpl.p_at))return R;
  const a0=tplStats(N,'inf').ap,a1=tplStats(N,'p_at').ap,mine={};if(a1<=a0)return R;
  for(const u of S.units){if(u.sea||u.tag!==tag||UT(u).cat!=='inf')continue;const p=u.path.length?u.path[u.path.length-1]:u.p;const m=mine[p]=mine[p]||{n:0,at:0};m.n++;if(atIs(u))m.at++}
  for(const k in mine){const p=+k,wd=WIDTH[PT[p]]||8;let w=0,al=0;const r1=new Set(NB[p]),r2=new Set(),add=(q,f)=>{for(const u of S.at[q]||[])if(!u.sea&&u.org>.3&&atWar(tag,u.tag)){const t=UT(u);if(t.cat!=='arm')continue;w+=t.w*f;al+=(t.arml||6)*t.w*f}};
    for(const q of NB[p]){if(q>=NL||!atWar(tag,S.prov[q].c))continue;add(q,1);for(const y of NB[q])if(y<NL&&y!==p&&!r1.has(y)&&atWar(tag,S.prov[y].c))r2.add(y)}for(const y of r2)add(y,NEAR_K);
    if(!w)continue;const sh=Math.min(1,Math.max(0,(al/w-a0)/(a1-a0)));let ally=0;for(const u of S.at[p]||[])if(!u.sea&&u.tag!==tag&&withus(tag,u.tag)&&UT(u).cat==='inf'&&atIs(u))ally++;
    const n=Math.max(0,Math.ceil(Math.min(mine[k].n,wd)*sh*Math.min(1,w/(wd*13))-.25)-ally);if(!n)continue;R.sum+=n;if(n>mine[k].at)R.need[p]=n-mine[k].at}
  return R}
function aiWantAt(N){if(!atAiOn()||N.tag===S.player||!N.war.length||!has(N,'at1'))return false;const t=atFront(N).sum;if(!t)return false;
  return S.units.filter(u=>u.tag===N.tag&&atIs(u)).length+N.train.filter(x=>x.t==='p_at').length<t}
const AI_MOB_CRISIS=.2;/* 本土危急或首都受威脅:電腦也會超量動員,但只到產出 −20%(約超過門檻 8 點);玩家用同一套代價 */
const AI_MOB_WAR=0;/* 電腦戰時也是一有動員懲罰就停止訓練(B 方案,24 局測試通過);這是電腦的判斷習慣,不是規則 */
function enemyPowerAt(tag,p){let s=0;for(const u of S.at[p]||[])if(!u.sea&&atWar(tag,u.tag))s+=unitPow(u,p,false);return s}
// 登陸目標的防守兵力:目標本身加上陸路 R 格內的敵軍(上岸後很快會趕來增援);所有國家同一規則
function enemyPowerNear(tag,t,R){const seen=new Set([t]);let q=[t],s=enemyPowerAt(tag,t);for(let d=1;d<=R;d++){const nq=[];for(const x of q)for(const y of NB[x]){if(y>=NL||seen.has(y))continue;seen.add(y);nq.push(y);s+=enemyPowerAt(tag,y)}q=nq}return s}
// 和實際戰鬥一樣套用戰鬥寬度:只有排得進寬度的師團會上場
function capPow(list,cap){list.sort((x,y)=>y[1]-x[1]);let used=0,s=0,n=0;for(const[u,v]of list){const w=UT(u).w;if(n&&used+w>cap)continue;used+=w;s+=v;n++}return s}
// 敵軍從 x 進攻我方省份 q 的攻擊力(留守判斷用;要用敵方的攻擊數值與 q 的地形,不是敵方在 x 的防禦數值)
function enemyAtkPow(tag,x,q){const l=[];for(const u of S.at[x]||[])if(!u.sea&&atWar(tag,u.tag))l.push([u,unitPow(u,q,true)]);return capPow(l,(WIDTH[PT[q]]||8)*13)}
/* 進攻時留守要防的敵軍(所有國家相同):從 q 進攻 e 時,其他相鄰敵省最強一路的攻擊力,加上其餘各路合計的一半。
   原本只看最強一路,幾個方向一起夾擊就守不住(法國局:德軍打里昂,第戎只剩 2 師,被 13 師攻下)。先不啟用(8 局:滿洲國 7 局投降、重慶 3 局失守),延到 0.45;CAPT=newkeep 開啟 */
const KEEP_REST=.5;
function keepThr(tag,q,e){let mx=0,sum=0;for(const x of NB[q])if(x<NL&&x!==e&&atWar(tag,S.prov[x].c)){const v=enemyAtkPow(tag,x,q);sum+=v;if(v>mx)mx=v}
  return typeof window!=='undefined'&&window.CAPT==='newkeep'?mx+(sum-mx)*KEEP_REST:mx}
/* 進攻前的守軍估算(0.49,所有電腦國家相同):除了目標省內的守軍,旁邊省份「沒在打仗」的敵軍也算 NEAR_K(三分之一),因為開打後幾天內就會來增援。
   最多算到「他們全部都進來」的戰力(受戰場寬度限制)。旁邊的省份正被攻擊、正在進攻或移動去別處、組織度 30% 以下的師不算。空省份照原本的規則。CAPT=oldnr 關閉 */
const NEAR_K=1/3;
function nearOn(){return !!S.exp&&!(typeof window!=='undefined'&&window.CAPT==='oldnr')}
function defEstPow(tag,e,hit){const ds=enemyFrontPow(tag,e);if(ds<=0||!nearOn())return ds;const l=[];let r=0;for(const u of S.at[e]||[])if(!u.sea&&atWar(tag,u.tag))l.push([u,unitPow(u,e,false)]);
  for(const x of NB[e]){if(x>=NL||hit&&hit.has(x))continue;for(const u of S.at[x]||[]){if(u.sea||!atWar(tag,u.tag)||u.att!=null||u.org<=.3||u.path.length&&u.path[0]!==e||!friendly(u.tag,e))continue;const v=unitPow(u,e,false);l.push([u,v]);r+=v}}
  return r>0?Math.max(ds,Math.min(ds+r*NEAR_K,capPow(l,(WIDTH[PT[e]]||8)*13))):ds}
function enemyFrontPow(tag,p){const l=[];for(const u of S.at[p]||[])if(!u.sea&&atWar(tag,u.tag))l.push([u,unitPow(u,p,false)]);return capPow(l,(WIDTH[PT[p]]||8)*13)}
// 本土守備:島國(本土不和任何交戰國陸地相連)面對有海軍的敵人時,依敵我海軍強弱留 15%~40%;其他國家留 2 個師或 6%(取較少的)
function navPowOf(pred){let s=0;for(const f of S.fleets)if(pred(f.tag))for(const k of SHIP_KEYS)s+=(f.ships[k]||0)*SHIPS[k].pow;return s}
// 島國(本土和任何外國的陸地都不相連,例如日本、英國):敵軍登陸本土之後仍然是島國,不會因為本土省份被佔領就改判成大陸國家
function isIsland(N){const tag=N.tag;if(N._isl!=null)return N._isl;const home=bfsHops(tag,[N.capital],y=>S.prov[y].c===tag);let isl=true;
  for(let i=0;i<NL&&isl;i++){if(home[i]<0)continue;for(const q of NB[i])if(q<NL&&P[q].tag!==tag){isl=false;break}}
  return N._isl=isl}
/* 首都預備隊(所有國家相同):和兵力相當或更強的敵人陸上交戰、敵軍還離首都 3 個省份以上時,留約 12% 的師在首都附近(350 公里內),不送上前線。
   敵軍推進到離首都 2 個省份以內時解除,預備隊就近投入。史實參照:蘇聯大本營的第二梯隊、法國 1940 年的戰略預備隊。CAPT=oldres 關閉 */
const CRES_R=.12,CRES_KM=350,CRES_HOP=3/* 戰略縱深:首都離敵軍 4 個省份以上才保留(巴黎離德國太近,不留;莫斯科有縱深) */,CRES_RATIO=.8;
function capReserve(N,n,fr){if(!S.exp||window.CAPT==='oldres'||N.capital==null||S.prov[N.capital].c!==N.tag||n<20)return 0;const tag=N.tag;
  if(N._crs&&N._crs.d===S.day)return N._crs.v;let v=0;
  {let en=0;const seen=new Set();for(const p of fr)for(const q of NB[p]){if(q>=NL||seen.has(q))continue;seen.add(q);for(const u of S.at[q]||[])if(!u.sea&&atWar(tag,u.tag))en++}
   if(en>=n*CRES_RATIO){const d=bfsHops(tag,[N.capital],y=>y<NL);let mn=99;for(let i=0;i<NL;i++)if(d[i]>=0&&d[i]<mn&&atWar(tag,S.prov[i].c))mn=d[i];if(mn>CRES_HOP&&(mn<99||window.CAPT==='oldcrl'))v=Math.round(n*CRES_R)}}/* 0.53:敵軍從陸路走不到首都(島國)就不留,本土守備另外算。CAPT=oldcrl 恢復 */
  N._crs={d:S.day,v};return v}
function cresZone(N,p){return N.capital!=null&&S.prov[p].c===N.tag&&km(p,N.capital)<=CRES_KM}
/* 遠征軍上限(自己沒有前線、只在盟國領土作戰):可用兵力的 4 成,附屬國和一般國家相同(史實英國遠征軍約占陸軍 4 成)。CAPT=oldexp 回到舊版 25%(附屬國 35%) */
function expShare(tag){return OVERLORD[tag]?.35:.25}/* 0.44.0 試過 4 成(c45f):巴黎淪陷時間沒變,倫敦 2/24 淪陷、整體符合度下降,改回 */
function homeGarrison(N,n){const v=homeGarrison0(N,n);return pgOn()&&isIsland(N)?Math.max(0,v-(N._pgN||0)):v}/* 島國:港口守軍已經在守本土,從本土守備扣掉 */
function homeGarrison0(N,n){const tag=N.tag;const home=bfsHops(tag,[N.capital],y=>S.prov[y].c===tag);let coast=false;const isl=isIsland(N);
  for(let i=0;i<NL;i++){if(home[i]<0)continue;if(P[i].s.length)coast=true;for(const q of NB[i])if(q<NL&&atWar(tag,S.prov[q].c)&&!(isl&&P[q].tag===tag))return Math.min(2,Math.floor(n*.06))}
  if(!coast)return Math.min(2,Math.floor(n*.06));
  const en0=navPowOf(t=>atWar(tag,t));if(en0<=0)return isl?Math.ceil(n*.08):Math.min(2,Math.floor(n*.06));
  /* 只算離本土海岸 HG_KM 公里內的敵方艦隊(原本算全世界:日本一對美英開戰,40% 的師就鎖在本土)。提高馬上生效,降低要等 HG_HOLD 天,免得艦隊來回時守軍跟著進出。所有國家相同;CAPT=oldhg 恢復 */
  const nr=S.exp&&window.CAPT!=='oldhg';const fOf=en=>{const r=en/Math.max(1,navPowOf(t=>t===tag||allied(tag,t)));return r<=.5?.15:r>=1?.4:.15+(r-.5)/.5*.25};
  if(!nr)return Math.ceil(n*fOf(en0));
  let H=N._hg;if(!H||S.day-H.c>=5||S.day<H.c){const cs=[];for(let i=0;i<NL;i++)if(home[i]>=0&&P[i].s.length)cs.push(i);const zn={};let en=0;
    for(const g of S.fleets){if(!atWar(tag,g.tag))continue;if(zn[g.z]==null){const Q=SEA(g.z);zn[g.z]=cs.some(i=>kmLL(P[i].lat,P[i].lon,Q.lat,Q.lon)<=HG_KM)};if(zn[g.z])for(const k of SHIP_KEYS)en+=(g.ships[k]||0)*SHIPS[k].pow}
    const f=fOf(en);H=N._hg=!H||f>=H.f||S.day-H.d>=HG_HOLD||S.day<H.d?{f,d:S.day,c:S.day}:{f:H.f,d:H.d,c:S.day}}
  return Math.ceil(n*H.f)}
const HG_KM=3000,HG_HOLD=60;
// 進攻準備:N.plan={t:目標國,d:開始日}。電腦把與目標接壤的省份當成前線,事先集結部隊(還沒開戰,不會進攻)
function planTarget(N){const P0=N.plan;if(!P0)return null;if(N.over/* 傀儡國不能自行宣戰,不做進攻準備 */||!alive(P0.t)||atWar(N.tag,P0.t)||allied(N.tag,P0.t)){N.plan=null;return null}return P0.t}
function planPowAt(t,q){let s=0;for(const u of S.at[q]||[])if(!u.sea&&u.tag===t)s+=unitPow(u,q,false);return s}
// 邊境上的兵力占全國陸軍的比例
// 電腦開戰前看天氣:兩國邊境(我方這一側)有一半以上的省份是泥濘或冬季時不開戰(所有國家同一規則)
function planWxOK(N,t){let n=0,bad=0;for(let i=0;i<NL;i++){if(S.prov[i].c!==N.tag)continue;/* 只看自己控制的邊境;盟友在別的戰區(例如日本、滿洲對蘇聯)不算 */if(![...NB[i]].some(q=>q<NL&&S.prov[q].c===t))continue;n++;const w=weather(i);if(w==='mud'||w==='winter')bad++}return !n||bad*2<n}
function planReady(N){const t=planTarget(N);if(!t)return 0;const L=S.units.filter(u=>u.tag===N.tag&&!u.sea);if(!L.length)return 0;
  const near=new Set();for(let i=0;i<NL;i++)if(S.prov[i].c===t)for(const q of NB[i])if(friendly(N.tag,q))near.add(q);
  return L.filter(u=>near.has(u.p)).length/L.length}
// 測試版:超出省份補給上限時,把多出來的閒置師移到附近還有空位的己方或盟軍省份(交戰時優先移到非前線省份當預備隊)
function aiDecongest(N){if(!S.exp||window.CAPT==='noai')return;const tag=N.tag;const inc={};const idle=u=>!u.path.length&&u.att==null&&!u.sea&&u.hg==null&&!(u._stg>S.day)&&!cgLock(u)&&!rtHold(u);let moved=0;
  /* 空位依目的地計算(路上的己方和盟軍也算);超額只看停在省內的師,路過的不算(路過的會自己走掉,不必為它疏散)。CAPT=oldoth 恢復 */
  const goS=window.CAPT!=='oldoth',dst={},stay={};if(goS)for(const u of S.units){if(u.sea||!(u.tag===tag||withus(tag,u.tag)))continue;const go=u.path.length>0,d=go?u.path[u.path.length-1]:u.p;dst[d]=(dst[d]||0)+1;if(!go)stay[u.p]=(stay[u.p]||0)+1}
  const cnt=q=>goS?(stay[q]||0):sideCount(tag,q);const room=q=>provCap(q)-(goS?(dst[q]||0):sideCount(tag,q))-(inc[q]||0);const front=q=>NB[q].some(y=>y<NL&&atWar(tag,S.prov[y].c));
  const over=new Set();for(const u of S.units)if(u.tag===tag&&!u.sea&&!over.has(u.p)&&cnt(u.p)>provCap(u.p))over.add(u.p);
  for(const p of over){let k=cnt(p)-provCap(p);const here=(S.at[p]||[]).filter(u=>u.tag===tag&&idle(u)).sort((a,b)=>a.org-b.org);if(!here.length)continue;
    const d=bfsHops(tag,[p],y=>friendly(tag,y));const cand=[];const fp=N.war.length&&hostileAdj(tag,p);/* 前線省份(進攻集結):只往旁邊 2 格內、有空位的前線省份疏散,不往後方拉 */for(let i=0;i<NL;i++){if(!(d[i]>0))continue;if(fp){if(d[i]<=2&&hostileAdj(tag,i))cand.push(i)}else if(d[i]<=5&&(!hostileAdj(tag,i)||N.war.length===0))cand.push(i)}
    for(const u of here){if(k<=0||moved>=25)break;let best=-1,bs=-1e9;for(const q of cand){if(room(q)<1)continue;const sc=-d[q]-(N.war.length&&front(q)?3:0)+Math.min(3,room(q))*.2;if(sc>bs){bs=sc;best=q}}
      if(best<0)break;const path=findPath(tag,u.p,best,u.type,true);if(path&&path.length){u.path=path;mvNote(u,'dc','補給上限');inc[best]=(inc[best]||0)+1;k--;moved++}}}}
// 每天:電腦國家受挫的進攻停止(戰力比低於 0.35,或打滿 20 天仍低於 0.7;見 battleStalled。檢查在 aiArmy 每 4 天一次的規劃之外,每天做)
function aiStopBattles(){if(!S.exp||window.CAPT==='noastop'||window.CAPT==='nostop')return;for(const b of S.battles||[]){if(!battleStalled(b))continue;const N=N_(b.at);if(!N||!N.ai)continue;
  let hit=false;for(const u of b.us)if(u.tag===b.at&&u.att===b.E&&!u.man&&(inSupply(u)||b.r<.15)){/* 斷補給的部隊仍可突圍,但幾乎沒有勝算(0.15 以下)時也停 */u.att=null;u.path=[];hit=true}if(hit){N._stop=N._stop||{};N._stop[b.E]=S.day}}}
// 前線大城市的守軍下限(0.44,電腦,所有國家相同)。CAPT=oldcg 關閉
// 前線上勝利點 CG_PV 以上的本國城市:守軍至少是相鄰敵軍可攻擊戰力的 1 倍(首都 1.5 倍),換算成師數,最少 2 師,不超過省份補給上限;非首都城市合計最多全軍 CG_SHARE。
// 只算已經在城裡停留的師:下限以內的師不准調走,接防的人到了才能走。原本路上的師也算守軍,帳面有人、實際是空城(列寧格勒常被芬蘭直接走進去)
const CG_PV=9,CG_SHARE=.33,CGC_KM=500,CGC_R=.2;
const cgOn=()=>S.exp&&!(typeof window!=='undefined'&&window.CAPT==='oldcg');
const cgLock=u=>u._cg>=S.day;/* 不准調走(仍可從城裡進攻) */
const cgStay=u=>u._cga>=S.day;/* 最少的 2 師:也不參加進攻 */
function cityGuard(N){const tag=N.tag;N._cgN=null;for(const u of S.units)if(u.tag===tag&&u._cg!=null){u._cg=undefined;u._cga=undefined}/* 每次重算;期限留到下一次(4 天後)的守軍分派 */if(!cgOn()||!N.war.length)return;const L=[];let army=0;const by={};
  for(const u of S.units){if(u.tag!==tag)continue;army++;if(!u.sea&&!u.path.length)(by[u.p]=by[u.p]||[]).push(u)}
  for(let i=0;i<NL;i++){if(S.prov[i].c!==tag||P[i].tag!==tag||PV[i]<CG_PV&&i!==N.capital||!hostileAdj(tag,i))continue;
    let en=0;for(const x of NB[i])if(x<NL&&atWar(tag,S.prov[x].c))en+=enemyAtkPow(tag,x,i);const me=by[i]||[];
    let v=0,n=0;for(const u of me){v+=unitPow(u,i,false);n++}if(!n)for(const u of S.units){if(u.tag!==tag||u.sea)continue;v+=unitPow(u,i,false);if(++n>=20)break}const per=n?Math.max(.01,v/n):1;
    const cap=i===N.capital;L.push({p:i,cap,n:Math.min(Math.max(2,cap&&stkOn()&&scOn()?Math.min(provCap(i),stkMax(N,i)):provCap(i)),Math.max(2,Math.ceil(en*(cap?1.5:1)/per)))})}
  /* 首都還沒在前線、但附近(CGC_KM 公里內)的本土已有省份被敵軍佔領:首都也先留守軍,至少全軍 12%(2~8 師),敵軍更強時照擋得住最強一股的兵力(1.5 倍),最多全軍 CGC_R。
     原本敵軍到隔壁才有下限:大阪、名古屋先後被空降,東京 27 個師都被調去收復,首都只剩 2 師。CAPT=oldcgc 關閉 */
  {const c=N.capital;if(c!=null&&c>=0&&window.CAPT!=='oldcgc'&&S.prov[c].c===tag&&!hostileAdj(tag,c)){let en=-1;for(let i=0;i<NL;i++)if(P[i].tag===tag&&atWar(tag,S.prov[i].c)&&km(i,c)<=CGC_KM)en=Math.max(en,enemyAtkPow(tag,i,c));
    if(en>=0){const me=(by[c]||[]);let v=0,n=0;for(const u of me){v+=unitPow(u,c,false);n++}if(n){const k=Math.min(provCap(c),Math.max(2,Math.round(army*CGC_R)),Math.max(2,Math.min(CAPG_MAX,Math.round(army*CRES_R)),Math.ceil(en*1.5/Math.max(.01,v/n))));L.push({p:c,cap:true,n:k});N._capK={d:S.day,n:k}}}}}
  const o=L.filter(c=>!c.cap).sort((a,b)=>PV[b.p]-PV[a.p]);let left=Math.max(2*o.length,Math.floor(army*CG_SHARE));/* 勝利點高的先滿足;每城至少 2 師 */
  o.forEach((c,k)=>{c.n=Math.max(2,Math.min(c.n,left-2*(o.length-k-1)));left-=c.n});
  N._cgN={};for(const c of L){N._cgN[c.p]=c.n;/* 守軍身分的師先算,再來是閒置、組織度高的步兵 */
    const me=(by[c.p]||[]).filter(u=>u.att==null).sort((a,b)=>(b.hg!=null)-(a.hg!=null)||(a.type==='arm')-(b.type==='arm')||b.org-a.org);
    me.slice(0,c.n).forEach((u,k)=>{u._cg=S.day+4;if(k<2)u._cga=S.day+4});
    /* 換防先到再走(所有電腦國家相同):停留的守軍不到下限時,已經接到調令、但人還在城裡的師取消調動,留下來守城;接防的師到了才會再被調走。
       原本調令是敵軍還沒來時下的,山區要走三、四十天才出得了城,敵軍到了也照走(重慶 16 師裡有 5 師在離開)。撤出突出部、突圍、登陸、事件要求的撤離不取消。CAPT=oldstay 關閉 */
    let sh=c.n-(by[c.p]||[]).length;if(sh>0&&!(typeof window!=='undefined'&&window.CAPT==='oldstay')){
      const lv=(S.at[c.p]||[]).filter(u=>u.tag===tag&&!u.sea&&u.path.length&&u.att==null&&u.evD==null&&!(u._stg>S.day)&&!cgKeepGo(u)).sort((x,y)=>(x.hg!=null)-(y.hg!=null)||(x.type==='arm')-(y.type==='arm')||y.org*y.str-x.org*x.str);
      for(const u of lv){if(sh--<=0)break;u.path=[];u.prog=0;u._cg=S.day+4;if(typeof window!=='undefined'&&window.STAYLOG)STAYLOG(tag,c.p,u)}}}}
// 登陸後先站穩港口(0.44,電腦,所有國家相同)。CAPT=oldbh 關閉
// 登陸佔領港口後 BH_DAYS 天內:港口留 BH_KEEP 個師;其他師先打隔壁有港口的敵方省份,勝算不夠就在港口等,打下來或期滿才往內陸走。
// 原本登陸部隊三天內就全部往內陸走,隔壁的上海沒人打,港口也只剩 0~2 個師,被奪回後整批斷補給。史實:日軍 1937 年先打三個月上海才往南京
const BH_DAYS=30,BH_KEEP=3;
const bhOn=()=>S.exp&&!(typeof window!=='undefined'&&window.CAPT==='oldbh');
function bhMark(tag,p){const N=N_(tag);if(!N||!bhOn()||!P[p].s.length||!friendly(tag,p))return;(N._bh=N._bh||{})[p]=S.day}
function beachHead(N){if(!N._bh)return;const tag=N.tag;for(const k in N._bh){const p=+k;if(!bhOn()||!N.war.length||S.day-N._bh[k]>BH_DAYS||!friendly(tag,p)){delete N._bh[k];continue}
    const here=S.units.filter(u=>u.tag===tag&&u.p===p&&!u.sea&&!u.path.length&&u.att==null&&!u.man);if(!here.length)continue;
    here.sort((a,b)=>(a.type==='arm')-(b.type==='arm')||unitPow(b,p,false)-unitPow(a,p,false));const lock=u=>{u._cg=S.day+4;u._cga=S.day+4};here.slice(0,BH_KEEP).forEach(lock);const rest=here.slice(BH_KEEP);
    const T=NB[p].filter(e=>e<NL&&P[e].s.length&&atWar(tag,S.prov[e].c)&&canStrike(tag,p,e)).sort((a,b)=>PV[b]-PV[a]);if(!T.length)continue;
    /* 已經在打隔壁港口的師也算進寬度與兵力 */for(const e of T){const on=S.units.filter(u=>u.tag===tag&&!u.sea&&(u.att===e||u.path.length===1&&u.path[0]===e));const us=rest.filter(u=>u.org>.55&&u.str>.45&&!axNoFort(u,e)&&!(u._cg>=S.day));if(!us.length)continue;
      const capW=(WIDTH[PT[e]]||8)*13,all=on.concat(us),ap=capPow(all.map(u=>[u,unitPow(u,e,true)*zoneMod(tag,e,1)]),capW)*depthEst(all,capW,e),need=enemyFrontPow(tag,e)*zoneMod(S.prov[e].c,e,1)*1.25;if(ap<=need)continue;
      let w=0;for(const u of on)w+=UT(u).w;us.sort((a,b)=>unitPow(b,e,true)-unitPow(a,e,true));for(const u of us){if(w&&w+UT(u).w>capW*(depthOn()?2:1.3))break;w+=UT(u).w;u.path=[e];mvNote(u,'at','登陸後打隔壁港口')}break}
    rest.filter(u=>!u.path.length).forEach(lock)}}
const cgKeepGo=u=>{const l=u.mv&&u.mv[u.mv.length-1];return !!l&&(['bo','iv','pull','ev','dec'].includes(l.s)||l.s==='af'&&l.x==='前線調整')};
// 裝甲師的運用(0.44,電腦,所有國家相同)。CAPT=oldax 關閉
// 1. 守軍(後方城市、港口、邊境)優先派步兵;已經在當守軍的裝甲師,和後方閒置的步兵師換手。
// 2. 不參加對 AX_FORT 級以上要塞的進攻,留給步兵和砲兵;僵持太久的突破(stallOK)和集中攻勢除外。
// 3. 選出最適合裝甲的突破方向(平原、要塞低、離敵國首都近、守軍少;計畫要攻打的國家也算),把裝甲師和那裡的步兵師對調。對調不改變各省的師數,不會和前線分配互相拉扯。
// 史實參照:1940 年德軍把裝甲師集中在盧森堡、亞爾丁方向,馬奇諾防線正面只留步兵。
const AX_FORT=3,AX_PER=6,AX_MAX=4,AX_GAP=300,AX_KM=1500,AX_HOLD=20;
const axOn=()=>S.exp&&!(typeof window!=='undefined'&&window.CAPT==='oldax');
const axGar=u=>axOn()&&u.type==='arm'?1:0;
const axNoFort=(u,e)=>axOn()&&u.type==='arm'&&(S.prov[e].fort||0)>=AX_FORT;
function axTargets(N,n){const tag=N.tag,pt=planTarget(N),seen=new Set(),L=[];
  for(let i=0;i<NL;i++){if(!friendly(tag,i))continue;for(const e of NB[i]){if(e>=NL||seen.has(e))continue;const c=S.prov[e].c;const w=atWar(tag,c);if(!(w&&canStrike(tag,i,e)||pt&&c===pt))continue;seen.add(e);const f=S.prov[e].fort||0;if(f>=AX_FORT)continue;
    const T=TERRAIN[PT[e]],cap=N_(c)&&N_(c).capital;let d=0;for(const u of S.at[e]||[])if(!u.sea&&!friendly(tag,u.p)&&u.org>.2)d++;
    let v=T.arm*(1-.1*f)/(T.def*(1+.22*f))/(1+d/10);if(cap!=null&&cap>=0)v*=1+500/(200+km(e,cap));if(N._ax&&N._ax.l.includes(e))v*=1.3;/* 已選的方向優先,避免來回調動 */L.push([e,v])}}
  L.sort((a,b)=>b[1]-a[1]);const out=[];for(const[e]of L){if(out.length>=n)break;if(out.every(x=>km(x,e)>=AX_GAP))out.push(e)}return out}
function aiArmor(N){if(!axOn()||!N.war.length&&!planTarget(N))return;const tag=N.tag;const free=u=>!u.sea&&!u.path.length&&u.att==null&&!(u._stg>S.day)&&!(u._rf>S.day)&&!cgLock(u);
  const us=S.units.filter(u=>u.tag===tag&&!u.sea),arm=us.filter(u=>u.type==='arm');if(!arm.length)return;
  const go=(u,p,why)=>{const pa=findPath(tag,u.p,p,u.type,true);if(!pa||!pa.length)return false;u.path=pa;u.rd=null;mvNote(u,'ax',why);return true};
  /* 守軍換手:後方閒置步兵 → 守軍,裝甲師解除守軍身分 */
  for(const a of arm){if(a.hg==null||a.att!=null)continue;const c=us.filter(u=>u.type!=='arm'&&u.hg==null&&free(u)&&u.org>.3&&!hostileAdj(tag,u.p)&&km(u.p,a.hg)<AX_KM).sort((x,y)=>km(x.p,a.hg)-km(y.p,a.hg))[0];if(!c)continue;
    if(c.p!==a.hg&&!go(c,a.hg,'守軍換手'))continue;c.hg=a.hg;c.og=a.og;a.hg=null;a.og=null}
  const T=axTargets(N,Math.max(1,Math.min(AX_MAX,Math.floor(arm.length/AX_PER))));N._ax={d:S.day,l:T};if(!T.length)return;
  const slot=T.map(e=>{const st=NB[e].filter(q=>q<NL&&friendly(tag,q)&&!hostileAt(tag,q));const S0=new Set(st);let k=0;for(const a of arm){const d=a.path.length?a.path[a.path.length-1]:a.p;if(a.att===e||a.hg==null&&S0.has(d))k++}return{e,st,k,n:Math.ceil(arm.length/T.length)}});
  const near=new Set();for(const s of slot)for(const q of s.st)near.add(q);
  for(const a of arm){if(a.hg!=null||!free(a)||a.org<.55||near.has(a.p)||a._axD!=null&&S.day-a._axD<AX_HOLD)continue;
    for(const s of slot.filter(s=>s.k<s.n&&s.st.length&&km(a.p,s.e)<AX_KM).sort((x,y)=>km(a.p,x.e)-km(a.p,y.e))){let ok=false;
      for(const q of s.st.slice().sort((x,y)=>km(a.p,x)-km(a.p,y))){const c=(S.at[q]||[]).filter(u=>u.tag===tag&&u.type!=='arm'&&u.hg==null&&free(u)).sort((x,y)=>x.org-y.org)[0];const p0=a.p;
        if(!c&&sideCount(tag,q)>=provCap(q))continue;if(!go(a,q,'突破方向:'+pname(s.e)))continue;a._axD=S.day;if(c&&go(c,p0,'和裝甲師對調'))c._axD=S.day;s.k++;ok=true;break}
      if(ok)break}}}
// 後備接替(0.44,所有國家相同,玩家的集團軍也一樣):進攻中的師組織度低於 RL_OUT 就退下休整,由旁邊省份組織度 RL_IN 以上、閒置的師一換一補上。
// 原本打累的師一直佔著進攻名額(寬度上限連它們一起算),旁邊有後備也上不去,同一批師打到組織度耗盡為止。
// 只換不加:進攻的師數不變。同一省的後備優先(方向數不變);換上去之後那一省留下的兵力仍要擋得住其他敵軍(和發動進攻時的留守標準相同)。
// 快停止的進攻(battleStalled)不換;玩家手動下令的師不動,玩家只用同一個集團軍的後備,並遵守留守設定。CAPT=oldrl 關閉
const RL_OUT=.35,RL_IN=.7;
function relieveTired(){if(!S.exp||window.CAPT==='oldrl'||!(S.battles||[]).length)return;const on={};for(const u of S.units)if(u.att!=null&&!u.sea)(on[u.att]=on[u.att]||[]).push(u);
  for(const b of S.battles){const E=b.E;if(battleStalled(b))continue;const T={};for(const u of on[E]||[])if(u.att===E&&u.org<RL_OUT&&!u.man)(T[u.tag]=T[u.tag]||[]).push(u);
    for(const tag in T){const N=N_(tag);if(!N)continue;const pl=!N.ai,AM={};if(pl)for(const A of N.armies||[])AM[A.id]=A;const op=u=>u.lent&&u.lent.e===E?u.lent.a:u.army;
      const res=[],thr={},pw={},idle={};for(const q of NB[E]){if(q>=NL||!friendly(tag,q)||!canStrike(tag,q,E))continue;thr[q]=keepThr(tag,q,E)*.7;pw[q]=0;idle[q]={};
        for(const u of S.at[q]||[]){if(u.sea||u.tag!==tag)continue;const d=unitPow(u,q,false);pw[q]+=d;if(u.att!=null||u.path.length||u.man||u.gar||u.hg!=null||u._stg>S.day||!pl&&cgStay(u))continue;idle[q][u.army]=(idle[q][u.army]||0)+1;if(u.org>=RL_IN&&u.str>.45&&(pl||!axNoFort(u,E)))res.push([u,unitPow(u,E,true),d])}}
      if(!res.length)continue;res.sort((x,y)=>y[1]-x[1]);const by={};let n=0;
      for(const u of T[tag].sort((x,y)=>x.org-y.org)){const A=pl?AM[op(u)]:null;if(pl&&(!A||A.hold||A.obj==null))continue;
        const ok=r=>{const v=r[0],q=v.p;if(r.x||pl&&v.army!==A.id)return false;if(pl&&q!==u.p&&armyKeep(N,A)>=idle[q][v.army])return false;return pw[q]-r[2]>=thr[q]||thr[q]<=0};
        const r=res.find(r=>r[0].p===u.p&&ok(r))||res.find(ok);if(!r)continue;r.x=1;const v=r[0];pw[v.p]-=r[2];idle[v.p][v.army]--;
        u.att=null;u.path=[];v.path=[E];v.rd=null;v.prog=0;mvNote(v,'at',pl?A.n+'(接替)':'後備接替');n++;if(pl)by[A.id]=(by[A.id]||0)+1}
      if(n)window._RL=(window._RL||0)+n;
      for(const k in by)if(tag===S.player){const A=AM[k];A._rlL=A._rlL||{};if(!(S.day-(A._rlL[E]??-99)<10)){A._rlL[E]=S.day;log(`${A.n}進攻${pname(E)}:${by[k]} 個打累的師(組織度低於 ${Math.round(RL_OUT*100)}%)退下休整,由旁邊的後備接替。之後會繼續輪換,不再逐次通知。`,'','mil')}}}}}
// 守軍換班(0.55,所有國家相同,玩家的集團軍也一樣):正在挨打的省份,由隔壁組織度 RL_IN 以上、閒置的師一換一接替。
// 什麼時候出發由電腦估計:照這場仗每天掉多少組織度,算接班的師走到時守軍還剩多少,會低於 RL_OUT 就先出發(山路遠就早點走)。
// 原本只有進攻方會換班:守軍同一批人打到組織度耗盡,隔壁的師只在旁邊看。
// 接班的師先走過去,到了之後打累的才退到隔壁休整(不會先走空)。隔壁自己在挨打、或借出後擋不住那邊的敵軍(和進攻換班相同的留守標準)就不借。
// 手動下令、駐守的師不動;玩家只用同一個集團軍的師,並遵守留守設定。CAPT=nodrl 關閉
// 守軍換班的難易(0.55,所有國家相同):可以同時在路上的接班人數 = 打累的師數 × drFree,兩個比例相乘。
// 裝甲(drArm):1940 年法國有預備隊,但裝甲部隊推進太快,來不及調上去。1 − 攻方裝甲師比例 × DR_ARM,最低 0;山地的裝甲只算一半。例:13 個師裡 2 個裝甲約一半、5 個以上不能換
// 戰力比(drPress):被壓著打時抽不出人。當天戰鬥的攻守比(戰鬥視窗的「優勢」)1 以下全部、1.5 約一半、2 以上不能換,中間逐步減少;同一省有幾場時看最吃緊的一場。CAPT=nodrp 關閉
const DR_ARM=3;function drArm(E){let n=0,a=0;for(const u of S.units)if(u.att===E&&!u.sea){n++;if(u.type==='arm')a++}return n?Math.max(0,1-a/n*DR_ARM*(PT[E]==='mountain'?.5:1)):1}
function drPress(E){if(typeof window!=='undefined'&&window.CAPT==='nodrp')return 1;let r=0;for(const b of S.battles||[])if(b.E===E&&b.r>r)r=b.r;return Math.max(0,Math.min(1,2-r))}
const drFree=E=>drArm(E)*drPress(E);
function relieveGuard(){if(!S.exp||window.CAPT==='nodrl')return;const bt=new Set();for(const u of S.units)if(u.att!=null&&!u.sea)bt.add(u.att);if(!bt.size&&!(S._dr&&S._dr>0))return;
  const come={};let nd=0;for(const u of S.units){if(u._dr==null)continue;const E=u._dr;
    /* 到了:換一個最累的退到接班的師原本的省份(或隔壁沒有在挨打的省份) */
    if(u.sea||!friendly(u.tag,E)||!u.path.length&&u.p!==E||u.path.length&&u.path[u.path.length-1]!==E){u._dr=u._dq=undefined;continue}
    if(u.p!==E){(come[E+u.tag]=(come[E+u.tag]||0)+1);nd++;continue}
    const w=bt.has(E)?(S.at[E]||[]).filter(x=>x.tag===u.tag&&!x.sea&&x!==u&&x.att==null&&!x.path.length&&!x.man&&!x.gar&&x._dr==null&&x.org<RL_IN).sort((a,b)=>a.org-b.org)[0]:null;
    if(w){const q=[u._dq].concat(NB[E]).find(q=>q!=null&&q<NL&&friendly(u.tag,q)&&!bt.has(q)&&!(S.at[q]||[]).some(x=>!x.sea&&atWar(u.tag,x.tag)));if(q!=null){if(w.hg!=null&&u.hg==null){u.hg=w.hg;w.hg=null}w._cg=w._cga=undefined;w.path=[q];w.rd=null;mvNote(w,'dr','守軍換班,退下休整');window._DRL=(window._DRL||0)+1}}
    u._dr=u._dq=undefined}
  for(const E of bt){const T={};for(const u of S.at[E]||[])if(!u.sea&&u.att==null&&!u.path.length&&!u.man&&!u.gar&&u._dr==null){/* _ob:這場仗開打時的組織度,用來算每天掉多少 */const o=u._ob;if(!o||o.E!==E||S.day-o.l>2)u._ob={E,d:S.day,l:S.day,o:u.org};else o.l=S.day;if(u.org<RL_IN)(T[u.tag]=T[u.tag]||[]).push(u)}
    const free=drFree(E);if(free<=0)continue;
    for(const tag in T){const N=N_(tag);if(!N||!friendly(tag,E))continue;const pl=!N.ai,AM={};if(pl)for(const A of N.armies||[])AM[A.id]=A;
      let k=Math.floor(T[tag].length*free)-(come[E+tag]||0);if(k<=0)continue;const td={},left=(u,q,v)=>{const o=u._ob,rt=S.day>o.d?Math.max(0,(o.o-u.org)/(S.day-o.d)):0;const h=q+v.type;return u.org-rt*(td[h]=td[h]||travelDays(q,E,v.type))};const res=[],thr={},pw={},idle={};
      for(const q of NB[E]){if(q>=NL||!friendly(tag,q)||bt.has(q))continue;thr[q]=keepThr(tag,q,-1)*.7;pw[q]=0;idle[q]={};
        for(const u of S.at[q]||[]){if(u.sea||u.tag!==tag)continue;const d=unitPow(u,q,false);pw[q]+=d;if(u.att!=null||u.path.length||u.man||u.gar||u.hg!=null||u._dr!=null||u._stg>S.day||!pl&&cgStay(u))continue;idle[q][u.army]=(idle[q][u.army]||0)+1;if(u.org>=RL_IN&&u.str>.45)res.push([u,unitPow(u,E,false),d])}}
      if(!res.length)continue;res.sort((x,y)=>y[1]-x[1]);const by={};
      for(const u of T[tag].sort((x,y)=>x.org-y.org)){if(k<=0)break;const A=pl?AM[u.army]:null;if(pl&&!A)continue;
        const r=res.find(r=>{const v=r[0],q=v.p;if(r.x||pl&&v.army!==A.id||left(u,q,v)>=RL_OUT)return false;if(pl&&armyKeep(N,A)>=idle[q][v.army])return false;return pw[q]-r[2]>=thr[q]||thr[q]<=0});if(!r)continue;
        r.x=1;const v=r[0];pw[v.p]-=r[2];idle[v.p][v.army]--;v._dr=E;v._dq=v.p;v.path=[E];v.rd=null;v.prog=0;mvNote(v,'dr','守軍換班,接替'+pname(E));k--;nd++;if(pl)by[A.id]=(by[A.id]||0)+1}
      for(const i in by)if(tag===S.player){const A=AM[i];A._drL=A._drL||{};if(!(S.day-(A._drL[E]??-99)<10)){A._drL[E]=S.day;log(`${A.n}防守${pname(E)}:${by[i]} 個師從隔壁過去接班,到了之後,打累的師退下休整。之後會繼續輪換,不再逐次通知。`,'','mil')}}}}
  S._dr=nd}
// ---------- 利益原則(所有國家同一規則) ----------
// 主戰場:自己的本土、盟友的本土、交戰國的本土(含被敵軍佔領的任何國家本土)。殖民地之間的戰線是次要前線。
// 主戰場吃緊程度 H = 主戰場我方防守戰力 / 對面敵軍進攻戰力:H ≥ 1.5 有餘力;1.0~1.5 吃緊;< 1.0 危急(回到 1.2 才解除)。
// 次要前線只放守得住的兵力(對面敵軍進攻戰力的 1.2 倍);只有「有餘力」時才進攻次要前線上有價值的目標
// (自己缺、而且貿易買不到的資源,或勝利點 ≥ 10 的城市);危急時把次要前線多出來的兵叫回(每次最多 6 個師)。
// 協助盟友只去主戰場,不去盟友的次要前線。
function intOn(){return !(typeof window!=='undefined'&&window.CAPT==='noint')&&S.exp}
function homeTag(x){const t=P[x].tag;return t&&!colonial(t,x)?t:null}
// 敵人控制的別國本土:要經由敵控土地從陸路走得到敵國本土(該國自己控制的本土),才算主戰場
// (北法、波蘭是通往德國的路;被吞併的衣索比亞只連著義屬東非,走不到義大利本土)。每天每國算一次
function roadSet(tag){const N=N_(tag);if(N._roadD===S.day&&N._road)return N._road;const R=new Uint8Array(NL),Q=[];
  for(let i=0;i<NL;i++){const h=homeTag(i);if(h&&S.prov[i].c===h&&atWar(tag,h)){R[i]=1;Q.push(i)}}
  while(Q.length){const y=Q.pop();for(const z of NB[y])if(z<NL&&!R[z]&&atWar(tag,S.prov[z].c)){R[z]=1;Q.push(z)}}
  N._roadD=S.day;N._road=R;return R}
function provInterest(tag,x){const rel=t=>t&&(t===tag||allied(tag,t)||atWar(tag,t));const h=homeTag(x),q=S.prov[x];
  if(h&&(rel(h)||atWar(tag,q.c)&&roadSet(tag)[x]))return true;if(q.o&&q.o!==h&&!colonial(q.o,x)&&rel(q.o))return true;return false}
function resGap(N){const g={};for(const k of RES_KEYS){const sup=(N.rp?N.rp[k]:0)+((N.ri&&N.ri[k])||0)-((N.rx&&N.rx[k])||0);g[k]=Math.max(0,((N.rd&&N.rd[k])||0)-sup)}return g}
function provValueD(N,e){if(PV[e]>=10)return true;if(!PR||!PR[e])return false;const g=N._gap||resGap(N);let v=0;for(const k in PR[e])v+=Math.min(PR[e][k],g[k]||0);return v>=.5}
/* 石油與橡膠產地:自己的產量(不含進口,戰時進口會斷)不夠用時,敵方產地算主要目標,前線吃緊也照樣打。所有國家相同;CAPT=oldro 恢復 */
function resNeed(N){if(!S.exp||window.CAPT==='oldro')return null;if(N._rn&&N._rn.d===S.day)return N._rn.g;const g={};let any=false;for(const k of['oil','rubber']){g[k]=Math.max(0,((N.rd&&N.rd[k])||0)-((N.rp&&N.rp[k])||0));if(g[k]>=.5)any=true}N._rn={d:S.day,g:any?g:null};return N._rn.g}
function provOil(N,e){const g=PR&&PR[e]&&resNeed(N);if(!g)return false;let v=0;for(const k in g)v+=Math.min(PR[e][k]||0,g[k]);return v>=.5}
function aiInterest(N,fr,desired,threat,assigned){const tag=N.tag;const R={I:[],R:new Set(),dI:null,canAtk:()=>true};if(!intOn())return R;
  N._gap=resGap(N);
  const isI=p=>provInterest(tag,p)||NB[p].some(q=>q<NL&&atWar(tag,S.prov[q].c)&&provInterest(tag,q));
  for(const p of fr){if(isI(p))R.I.push(p);else R.R.add(p)}
  // 主戰場吃緊程度
  let our=0,en=0;for(const p of R.I){const l=[];for(const u of S.at[p]||[])if(!u.sea&&(u.tag===tag||withus(tag,u.tag)))l.push([u,unitPow(u,p,false)]);our+=capPow(l,(WIDTH[PT[p]]||8)*13);
    for(const x of NB[p])if(x<NL&&atWar(tag,S.prov[x].c))en+=enemyAtkPow(tag,x,p)}
  const H=en>0?our/en:99;const prev=N._rs;N._rs=H>=1.5?'ok':H<1?'crit':(prev==='crit'&&H<1.2?'crit':'tight');N._H=+H.toFixed(2);
  // 次要前線:盟友的不去;自己的只放守得住的兵力(有餘力且旁邊有價值目標時不限)
  const avgDef=p=>{let s=0,n=0;for(const u of S.at[p]||[])if(u.tag===tag&&!u.sea){s+=unitPow(u,p,false);n++}if(!n){const t=TPL.inf;return t.def*TERRAIN[PT[p]].def}return s/n};
  R.need={};let freed=0;
  for(const p of R.R){let ea=0;for(const x of NB[p])if(x<NL&&atWar(tag,S.prov[x].c))ea+=enemyAtkPow(tag,x,p);const nd=Math.max(1,Math.ceil(1.2*ea/Math.max(1,avgDef(p))));R.need[p]=nd;
    const c=S.prov[p].c;const ally=c!==tag&&!(N_(c)&&N_(c).over===tag);
    if(ally){freed+=desired[p];desired[p]=0;continue}
    if(N._rs==='ok'&&NB[p].some(q=>q<NL&&atWar(tag,S.prov[q].c)&&provValueD(N,q)))continue;
    if(desired[p]>nd){freed+=desired[p]-nd;desired[p]=nd}}
  if(freed>0&&R.I.length){let tw=0;for(const p of R.I)tw+=threat[p];if(tw>0)for(const p of R.I)desired[p]+=freed*threat[p]/tw}
  if(R.I.length)R.dI=bfsHops(tag,R.I,y=>friendly(tag,y));
  R.canAtk=e=>provInterest(tag,e)||provOil(N,e)||S.prov[e].o===tag||(N._rs==='ok'&&provValueD(N,e));
  return R}
// 海運前先看前線空位(所有國家相同):陸路相連的一段前線還缺幾個師,扣掉已經在附近等待和正在海運過去的師,還有空位才運。CAPT=oldsea 恢復
const SEA_WAIT=60;/* 海外的師等待超過幾天、附近前線仍沒有空位,就改派到其他有空位的前線 */
function seaVacOn(){return S.exp&&!(typeof window!=='undefined'&&window.CAPT==='oldsea')}
function seaVac(tag,fr,desired,assigned,neck,pocket,homeD){const comp=new Int16Array(NL).fill(-1),v=[];
  for(const p of fr){if(comp[p]<0){const h=bfsHops(tag,[p],y=>friendly(tag,y)),k=v.length;v.push(0);for(let i=0;i<NL;i++)if(h[i]>=0&&comp[i]<0)comp[i]=k}
    if(!neck.has(p)&&!pocket.has(p))v[comp[p]]+=Math.max(0,desired[p]-assigned[p])}
  for(const u of S.units){if(u.tag!==tag||u.hg!=null)continue;if(u.sea){const k=comp[u.sea.dst];if(k>=0&&!(homeD[u.sea.dst]>=0))v[k]--;continue}
    const d=u.path.length?u.path[u.path.length-1]:u.p;if(d in assigned||u.p in assigned||homeD[d]>=0)continue;const k=comp[d];if(k>=0)v[k]--}
  return{comp,v,has:p=>comp[p]>=0&&v[comp[p]]>=.5,take:p=>{if(comp[p]>=0)v[comp[p]]--}}}
// 危急時叫回:次要前線上超過守備需求的師、以及和主戰場陸路不相連的後方閒置師,每次最多 6 個,走陸路或海運到主戰場附近的港口
// 不危急時:只把留在盟友次要前線(盟友控制、和主戰場陸路不相連)的師慢慢撤回;盟友的次要前線本來就不派兵
// 同陣營中國勢力(自己以外、不是自己傀儡)控制的省份
function kinFront(tag,p){const c=S.prov[p].c;return c!==tag&&!(N_(c)&&N_(c).over===tag)&&CHN_SET.has(tag)&&CHN_SET.has(c)&&allied(tag,c)}
function aiRecall(N,mine,idle,INT,assigned,SV){if(!intOn()||!INT.I.length||!INT.dI)return;const tag=N.tag;const dI=INT.dI;let n=0;const crit=N._rs==='crit';
  const allyP=p=>{const c=S.prov[p].c;return c!==tag&&!(N_(c)&&N_(c).over===tag)};
  const over={};for(const p of INT.R)over[p]=allyP(p)?(assigned[p]||0):Math.max(0,(assigned[p]||0)-(INT.need[p]||1));
  const weak=weakHold(N);const cand=mine.filter(u=>idle(u)&&u.org>.3&&u.hg==null&&!weak(u)&&(crit||allyP(u.p)&&!(dI[u.p]>=0))&&(INT.R.has(u.p)?over[u.p]>0:!(dI[u.p]>=0)&&!NB[u.p].some(q=>q<NL&&atWar(tag,S.prov[q].c))));
  let ports=null;
  /* 島國:抽調不能讓本土守軍低於需要(否則本土增援又把它們運回去,部隊整天在海上來回) */
  let hD=null,spare=1e9;if(isIsland(N)&&!(typeof window!=='undefined'&&window.CAPT==='oldrecall')){hD=bfsHops(tag,[N.capital],y=>S.prov[y].c===tag);spare=mine.filter(u=>!u.sea&&hD[u.p]>=0).length-homeGarrison(N,mine.length)}
  /* 主戰場全在盟國領土(自己沒有前線,例如 1940 年的英國)時,危急抽調也照遠征軍的規則:海外(盟國領土與海運途中)的師最多約可用兵力的 4 成(expShare),和 aiArmy 同一標準。CAPT=oldexpd 恢復 */
  let expL=1e9,expN=0;if(S.exp&&window.CAPT!=='oldexpd'&&INT.I.every(allyP)){const abroad=x=>x!=null&&x<NL&&allyP(x)&&S.prov[x].c!==tag&&withus(tag,S.prov[x].c);
    expL=Math.max(2,Math.floor((mine.length-homeGarrison(N,mine.length))*(expShare(tag))));for(const u of S.units){if(u.tag!==tag||u.hg!=null)continue;if(u.sea?abroad(u.sea.dst):abroad(u.p))expN++}}
  for(const u of cand){if(n>=6)break;if(INT.R.has(u.p)){if(over[u.p]<=0)continue}if(expN>=expL&&!allyP(u.p))break;
    const atHome=!!hD&&hD[u.p]>=0;if(atHome&&spare<=0)continue;const n0=n;
    const dU=bfsHops(tag,[u.p],y=>friendly(tag,y));let best=-1,bd=1e9;for(const p of INT.I){if(dU[p]>=0&&dU[p]<bd){bd=dU[p];best=p}}
    if(best>=0&&kinFront(tag,best)&&!kinFront(tag,u.p)){if(!((N._kinLeft||0)>=1))continue;N._kinLeft--}
    if(best>=0){const path=findPath(tag,u.p,best,u.type,true);if(path&&path.length){u.path=path;mvNote(u,'rc');n++;if(INT.R.has(u.p))over[u.p]--;if(atHome)spare--;continue}}
    if(!P[u.p].s.length)continue;
    if(!ports){ports=[];for(let i=0;i<NL;i++){const c=S.prov[i].c;if((c===tag||withus(tag,c))&&P[i].s.length&&dI[i]>=0&&dI[i]<=6&&S.sup[tag]&&S.sup[tag][i]&&!hostileAdj(tag,i))ports.push(i)}}
    let pc=-1,pd=1e9;for(const i of ports){if(SV&&!SV.has(i))continue;/* 那段前線沒有空位 */const k=km(u.p,i)+dI[i]*300;if(k<pd){pd=k;pc=i}}
    if(pc>=0&&orderSea(u,pc,'rc')===true){n++;if(SV)SV.take(pc);if(INT.R.has(u.p))over[u.p]--;if(!allyP(u.p))expN++}
    if(atHome&&n>n0)spare--}
  if(n)N._recall=(N._recall||0)+n}
// 戰線僵局(所有國家同一規則):對某個敵國連續 120 天沒打下任何省份,就是僵局。
// 僵局時,若我方在和它接壤的戰線上總兵力達對面 1.5 倍,就集中強攻:進攻門檻從守軍 1.25 倍降到 1.0 倍,次要前線也可以打
// (史實上長期對峙後,佔優的一方會接受較大傷亡強攻,例如阿拉曼、卡西諾)。勝算過低就停止進攻的規則不變。
const STALL_D=120,STALL_RATIO=1.5,STALL_NEED=1.0;
function stallSince(N,x){const g=N._gain||(N._gain={});if(g[x]==null)g[x]=S.day;return S.day-g[x]}
function stallClean(N){const g=N._gain;if(!g)return;for(const k in g)if(!N.war.includes(k))delete g[k]}
function navStalled(N){if(!S.exp)return false;const w=N.war.filter(alive);return w.length>0&&w.every(x=>stallSince(N,x)>=STALL_D)}
// 只剩一條路時看出口(電腦,所有國家相同):佔來的省份只靠一個省連著時,看那個出口守不守得住旁邊的敵軍。
//   0 = 守得住(照常留兵、照常進攻);1 = 旁邊的敵軍打得贏(達到進攻門檻 1.25 倍):停止往外打,只留 2 師,其餘先退回出口;2 = 出口正在被打而且打不過:全部撤走。
//   本國領土與首都不適用。CAPT='noexit' 關閉
const EXIT_R=1.25,EXIT_KEEP=2,EXIT_NEW=15;/* 剛打下 15 天內的省不撤:讓攻勢有時間把缺口撐開(CAPT='exit0' 關閉) */
function exitRisk(tag,e){const A=[],D=[],dirs=new Set();let bat=false;for(const x of NB[e]){if(x>=NL)continue;for(const u of S.at[x]||[])if(!u.sea&&atWar(tag,u.tag)&&(u.att===e||u.org>.3)){A.push(u);dirs.add(x);if(u.att===e)bat=true}}
  if(!A.length)return 0;for(const u of S.at[e]||[])if(!u.sea&&(u.tag===tag||withus(tag,u.tag)))D.push(u);if(!D.length)return 1;
  const w=(WIDTH[PT[e]]||8),T=A[0].tag;const ap=widthPow(A,e,true,Math.round(w*flankMult(T,dirs.size,e))*13)*zoneMod(T,e,1),dp=widthPow(D,e,false,w*13)*zoneMod(tag,e,1);
  return ap>=dp*EXIT_R?(bat?2:1):0}
// 不擠在一省(0.45,電腦,所有國家相同;CAPT=oldstk 關閉):前線一省最多分配 STK_MAX 個本國師,多的分給其他前線;前線都滿了,就派到 STK_R 步內自己的空虛省份(少於 STK_N 師)當第二線。
// 例外:首都、旁邊就是準備進攻的國家(N.plan)的省、集中攻勢的集結地(見 SP_*)
const STK_MAX=15,STK_R=3,STK_N=2,STK_MV=8;
const stkOn=()=>S.exp&&!(typeof window!=='undefined'&&window.CAPT==='oldstk');
/* 首都原本完全例外,例如中國把 28 師擠在南京,真正上場的只有 9 師左右。現在最多 2 個戰場寬度(城市 16、平原 20)。CAPT=oldsc 恢復 */const scOn=()=>!(typeof window!=='undefined'&&window.CAPT==='oldsc');
const stkFree=(N,p,pt)=>!scOn()&&p===N.capital||!!pt&&NB[p].some(q=>q<NL&&S.prov[q].c===pt);const stkMax=(N,p)=>p===N.capital?(WIDTH[PT[p]]||8)*2:STK_MAX;
/* 分兵(0.49,所有電腦國家相同;CAPT=olddp 恢復照威脅比例分、一省最多 15 師):
   守:每省先放守得住的師數(相鄰敵軍一起進攻、受戰場寬度限制的攻擊力,後面一排的敵軍算三分之一,除以我方每師的防禦);守都不夠時照威脅比例分,每省不超過守得住的數目。
   攻:剩下的師挑打得贏的目標(價值 ÷ 需要的師數,高的先),把夠強的師送到旁邊,戰力比到 DP_WIN 就好(好打的目標用普通的師,最強的留給難打的);每 DP_DAYS 天檢查一次,還打得贏的目標保留原班人馬(最多 DP_KEEP 天)。
   其餘:先補各省的守軍(最多守得住的 1.5 倍),再補進攻集結地(不超過補給上限),還有剩就留在後方當預備隊 */
const DP_WIN=1.15,DP_DAYS=5,DP_HOP=25,DP_STAY=1.5,DP_KEEP=30;const DP_CAN=new Map();
const dpOn=()=>S.exp&&!(typeof window!=='undefined'&&window.CAPT==='olddp');
function dpHold(N,p,pt,per){const tag=N.tag,w=(WIDTH[PT[p]]||8)*13,l=[],r2=typeof window!=='undefined'&&window.CAPT==='olddp1'?null:new Set();let k=0,et=null;for(const x of NB[p]){if(x>=NL)continue;const c=S.prov[x].c,w0=atWar(tag,c),pl=pt&&c===pt;if(!w0&&!pl)continue;if(r2)for(const y of NB[x])if(y<NL&&y!==p&&!NB[p].includes(y))r2.add(y);let any=false;for(const u of S.at[x]||[])if(!u.sea&&u.org>.3&&(w0?atWar(tag,u.tag):u.tag===pt)){l.push([u,unitPow(u,p,true)]);any=true;et=et||u.tag}if(any)k++}
  /* 後面一排的敵軍:算 NEAR_K(三分之一),最多算到全部都上來的戰力(受戰場寬度限制)。正在打別的地方的不算 */const l2=[];if(r2)for(const y of r2){const c=S.prov[y].c,w0=atWar(tag,c);if(!w0&&!(pt&&c===pt))continue;for(const u of S.at[y]||[])if(!u.sea&&u.org>.3&&u.att==null&&(w0?atWar(tag,u.tag):u.tag===pt)){l2.push([u,unitPow(u,p,true)]);et=et||u.tag}}
  if(!l.length&&!l2.length)return 1;const cw=Math.round(w*flankMult(et,Math.max(1,k),p));let ap=l.length?capPow(l.slice(),cw):0;if(l2.length)ap=Math.max(ap,Math.min(ap+l2.reduce((a,x)=>a+x[1],0)*NEAR_K,capPow(l.concat(l2),cw)));ap*=zoneMod(et,p,1);let al=0;for(const u of S.at[p]||[])if(!u.sea&&u.tag!==tag&&withus(tag,u.tag)&&u.org>.3)al+=unitPow(u,p,false);
  const v=Math.max(.01,per*zoneMod(tag,p,1));return Math.max(1,Math.min(Math.ceil(Math.max(0,ap-al)/v),Math.ceil(w/13*1.3)))}
/* 目標 e 需要的師:夠贏的前提下用較普通的師(師數最多比全用最強的多 1/4 加 1);打不贏回傳 null。keep = 只檢查這批師現在夠不夠 */
function dpNeed(N,e,from,pool,pt,keep){const tag=N.tag,pl=pt&&S.prov[e].c===pt,k=from.length;const ds=(pl?capPow((S.at[e]||[]).filter(u=>!u.sea&&u.tag===pt).map(u=>[u,unitPow(u,e,false)]),(WIDTH[PT[e]]||8)*13):defEstPow(tag,e,null))*zoneMod(S.prov[e].c,e,1)*1.25*(keep?1:DP_WIN);
  const cw=Math.round((WIDTH[PT[e]]||8)*flankMult(tag,k,e))*13,zm=zoneMod(tag,e,1);const fs=new Set(from),L=[];for(const o of pool){const u=o.u;if(axNoFort(u,e))continue;const c=Object.create(u);c.p=from[0];c.org=Math.min(1,u.org+(o.h>2?.4:.25));/* 路上和等待時會恢復一些組織度 */const v=unitPow(c,e,true)*zm;L.push({u,c,v,k:v/Math.sqrt(UT(u).w||1)*(fs.has(u.p)?1.2:1)*(1-Math.min(.3,o.h*.01))})}
  L.sort((a,b)=>b.k-a.k);const run=(st,mx)=>{const us=[],pw=[];let w=0;for(let i=st;i<L.length&&us.length<mx;i++){const x=L[i];if(us.length>=2&&w>cw*2)break;us.push(x.u);pw.push([x.c,x.v]);w+=UT(x.u).w;if((us.length>=2||keep)&&capPow(pw.slice(),cw)*depthEst(pw.map(y=>y[0]),cw,e)>=ds)return us}return null};
  const b=run(0,99);if(!b||keep)return b;const mx=Math.ceil(b.length*1.25)+1;for(let st=Math.floor(L.length*.75);st>0;st=Math.floor(st*.7)){const r=run(st,mx);if(r)return r}return b}
/* noStg(0.50,所有電腦國家相同;CAPT=oldstg 關閉):瓶頸與口袋的省份不准再送兵,所以也不能當進攻的集結地;原本照樣選,被選中的師永遠出發不了,整場進攻等到過期 */
function dpPlan(N,fr,mine,usable,hold,oth,pt,ownC,noStg){const tag=N.tag,O=N._dp,bad=q=>!!noStg&&noStg.has(q);if(O&&S.day-O.d<DP_DAYS&&O.J.every(j=>!friendly(tag,j.e)&&j.q.every(x=>fr.includes(x[0])&&!bad(x[0]))))return O.J;
  const F=new Set(fr),can=DP_CAN.get(tag);let left=usable-fr.reduce((a,p)=>a+hold[p],0);const J=[],T=new Map(),used=new Set(),add={};
  for(const p of fr)for(const x of NB[p])if(x<NL&&!T.has(x)&&(atWar(tag,S.prov[x].c)?canStrike(tag,p,x):pt&&S.prov[x].c===pt)&&!(N._stop&&N._stop[x]!=null&&S.day-N._stop[x]<20)&&!(can&&can.S===S&&!can.f(x)))T.set(x,NB[x].filter(q=>F.has(q)&&!bad(q)&&(pt&&S.prov[x].c===pt||canStrike(tag,q,x))));
  if(noStg)for(const[x,l]of T)if(!l.length)T.delete(x);
  if(thOn())for(const[x,l]of T)if(!(pt&&S.prov[x].c===pt)&&thHold(N,x,l))T.delete(x);/* 防守中的戰區不集結 */
  if(left>=2&&T.size){const pool0=mine.filter(u=>u.str>.45),hp=new Map();const hops=from=>{const k=from.join();if(!hp.has(k))hp.set(k,bfsHops(tag,from,y=>friendly(tag,y)));return hp.get(k)};
    const val=e=>1+PV[e]*.3+(S.prov[e].o===tag?4:0)+(thOn()&&N._th?thVal(N,e):N._mf&&mfAxis(N,e,fr)?3:0)+(pt&&S.prov[e].c===pt?1:0);
    /* 還打得贏的準備照舊,不換人 */if(O)for(const j of O.J){if(left<2||!T.has(j.e)||j.q.some(x=>bad(+x[0]))||S.day-(j.d0??S.day)>DP_KEEP||!j.q.every(x=>F.has(x[0])))continue;const us=mine.filter(u=>j.at[u.id]!=null&&u.str>.45);if(us.length<2||us.length>left||!dpNeed(N,j.e,T.get(j.e),us.map(u=>({u,h:u.p===j.at[u.id]?3:0})),pt,true))continue;
      const at={},c={};for(const u of us){at[u.id]=j.at[u.id];c[j.at[u.id]]=(c[j.at[u.id]]||0)+1;used.add(u)}const q=Object.entries(c).map(([p,n])=>[+p,n]);for(const x of q)add[x[0]]=(add[x[0]]||0)+x[1];left-=us.length;J.push({e:j.e,n:us.length,q,at,d0:j.d0});T.delete(j.e)}
    const pick=e=>{const from=T.get(e),h=hops(from);return dpNeed(N,e,from,pool0.filter(u=>!used.has(u)&&u.att==null&&h[u.p]>=0&&h[u.p]<=DP_HOP).map(u=>({u,h:h[u.p]})),pt)};
    const C=[];for(const e of T.keys()){const us=pick(e);if(us)C.push([e,val(e)/us.length])}C.sort((a,b)=>b[1]-a[1]);
    for(const[e]of C){if(left<2)break;const us=pick(e);if(!us||us.length>left)continue;const q=T.get(e).map(p=>[p,Math.max(0,provCap(p)-(oth[p]||0)-Math.ceil(hold[p]/2)/* 準備進攻的師同時也在守 */-(add[p]||0)),0]);if(q.reduce((a,x)=>a+x[1],0)<us.length)continue;
      /* 已經在旁邊的留在原地,其他的平均分到各個方向 */const at={};for(const u of us){let x=q.find(x=>x[0]===u.p&&x[2]<x[1]);if(!x)x=q.filter(x=>x[2]<x[1]).sort((a,b)=>a[2]-b[2])[0];x[2]++;at[u.id]=x[0];used.add(u)}
      for(const x of q)add[x[0]]=(add[x[0]]||0)+x[2];left-=us.length;J.push({e,n:us.length,q:q.filter(x=>x[2]).map(x=>[x[0],x[2]]),at,d0:S.day})}}
  N._dp={d:S.day,J};return J}
function stkSpread(N,fr,desired,assigned,idle,pt){if(!stkOn())return;const tag=N.tag,stage=N._sp?new Set(NB[N._sp.e]):null;let dst=null,mv=0;
  for(const p of fr){if(mv>=STK_MV)break;let k=Math.floor((assigned[p]||0)-Math.max(stkMax(N,p),Math.ceil(desired[p]||0)));if(k<=0||stkFree(N,p,pt)||stage&&stage.has(p))continue;
    if(!dst){dst={};for(const u of S.units)if(u.tag===tag&&!u.sea){const d=u.path.length?u.path[u.path.length-1]:u.p;dst[d]=(dst[d]||0)+1}}
    const here=(S.at[p]||[]).filter(u=>u.tag===tag&&u.hg==null&&idle(u)).sort((a,b)=>a.org-b.org);if(!here.length)continue;
    const d=bfsHops(tag,[p],y=>friendly(tag,y));const cand=[];for(let i=0;i<NL;i++)if(d[i]>0&&d[i]<=STK_R&&S.prov[i].c===tag&&!hostileAdj(tag,i)&&(dst[i]||0)<STK_N)cand.push(i);
    const v=i=>PV[i]+(P[i].s.length?3:0)-d[i]*2-(dst[i]||0)*3;
    for(const u of here){if(k<=0||mv>=STK_MV)break;let b=-1;for(const i of cand)if((dst[i]||0)<STK_N&&(b<0||v(i)>v(b)))b=i;if(b<0)break;const path=findPath(tag,u.p,b,u.type,true);if(!path||!path.length){cand.splice(cand.indexOf(b),1);continue}
      u.path=path;mvNote(u,'dc','不擠在一省');dst[b]=(dst[b]||0)+1;assigned[p]--;k--;mv++}}}
/* 殘兵先補充(0.53,電腦,所有國家相同):兵力低於 WK_STR 的師不派往前線,留在後方有補給的地方補人;
   首都受威脅,或人力、裝備不夠補充時不限制(留在後方也補不起來)。已經在前線的師不動。CAPT=oldstrorg 恢復 */
const WK_STR=.3;
function weakHold(N){if(!S.exp||window.CAPT==='oldstrorg'||capThreat(N))return()=>false;const C={};return u=>{if(u.str>=WK_STR||!inSupply(u))return false;const k=u.tp||u.type;if(C[k]==null){const tp=UT(u);C[k]=N.mp>=(tp.mp||0)*.1&&canPay(N,tp,.1)}return C[k]}}
/* 在同一個目標旁邊的盟友一起算(所有電腦國家相同):自己打不贏時,把已經在旁邊、和對方交戰、沒有別的任務、扣掉留守的電腦盟友也算進來,打得贏就同一天一起進攻。
   只用已經在現場的師,不調動、不集結;玩家的師不算、不指揮。小國不會自己在國外發動進攻(原本的規則),但是大國帶頭時會跟著打。CAPT=nobeside 關閉 */
const besideOn=()=>!!S.exp&&!(typeof window!=='undefined'&&window.CAPT==='nobeside');
function besideUs(N,e,all,skip){const tag=N.tag,x=S.prov[e].c,out=[],on=[];
  for(const q of NB[e]){if(q>=NL||!friendly(tag,q))continue;const by={};
    for(const u of S.at[q]||[]){if(u.sea||u.tag===tag)continue;const X=N_(u.tag);if(!X||!X.ai||!allied(tag,u.tag)||!atWar(u.tag,x)||!canStrike(u.tag,q,e))continue;
      if(u.att===e||u.path.length===1&&u.path[0]===e){on.push(u);continue}
      if(skip&&skip(q)||X._stop&&X._stop[e]!=null&&S.day-X._stop[e]<20)continue;(by[u.tag]=by[u.tag]||[]).push(u)}
    for(const t in by){const here=by[t].filter(u=>!u.path.length&&u.att==null&&u.hg==null&&!u._tr&&!(u._stg>S.day)&&!(u._rf>S.day)&&!cgStay(u)&&!rtHold(u)&&u.org>.55&&u.str>.45&&(all||!axNoFort(u,e)));if(!here.length)continue;
      const thr=keepThr(t,q,e);here.sort((a,b)=>unitPow(a,q,false)/unitPow(a,e,true)-unitPow(b,q,false)/unitPow(b,e,true));
      let dk=0,keep=0;for(const u of S.at[q])if(u.tag===t&&!u.sea&&!here.includes(u))dk+=unitPow(u,q,false);while(keep<here.length&&thr>0&&dk<thr*.7){dk+=unitPow(here[here.length-1-keep],q,false);keep++}
      for(let k=0;k<here.length-keep;k++)out.push(here[k])}}
  return{out,on}}
function aiArmy(N){const tag=N.tag;const pt=planTarget(N);if(S.exp)stallClean(N);
  thMove(N);
  const mine=S.units.filter(u=>u.tag===tag&&!u.sea&&u.hg==null&&!u._tr&&!(u._rf>S.day&&(u.p===u._rfP||u.path[u.path.length-1]===u._rfP)&&S.prov[u._rfP].c===tag));/* 就近增援中的師(見 aiReinforce)暫不調動 */if(!mine.length)return;
  const idle0=u=>!u.path.length&&u.att==null&&!u.sea&&!(u._stg>S.day&&!hostileAdj(u.tag,u.p)),idle=u=>idle0(u)&&!cgLock(u)&&!rtHold(u);/* 前線大城市的守軍下限以內不准調走; 集結中準備登陸的師不調去前線 */
  if(N.war.length){
    // 攻勢受挫:戰力比低於 0.35(或打滿 20 天仍低於 0.7)的進攻停止,20 天內不再進攻該省(與玩家集團軍同一規則;斷補給的部隊在突圍,不受限)
    const stopOn=S.exp&&window.CAPT!=='noastop'&&window.CAPT!=='nostop';N._stop=N._stop||{};const stopped=e=>stopOn&&N._stop[e]!=null&&S.day-N._stop[e]<20;
    const front=[];for(let i=0;i<NL;i++){if(!friendly(tag,i))continue;if(NB[i].some(q=>(atWar(tag,S.prov[q].c)&&canStrike(tag,i,q))||(pt&&S.prov[q].c===pt)))front.push(i)}
    if(!front.length){aiPeacetime(N,mine,idle,true);return}
    // 附屬國(例如滿洲國)的省份也算成宗主國自己的前線
    /* 同一個國家分裂出來的勢力(目前只有中國各派系):同陣營勢力的前線也算自己的前線——守的是自己的國家,不是出國遠征 */
    const ownC=c=>c===tag||(N_(c)&&N_(c).over===tag)||(CHN_SET.has(tag)&&CHN_SET.has(c)&&allied(tag,c));
    let own=front.filter(p=>ownC(S.prov[p].c));
    // 若己方沒有前線,協助盟友前線(只取一部分)
    const fr=own.length?front:front;
    const threat={};let tt=0;for(const p of fr){let t=.6+PV[p]*.08;for(const q of NB[p]){if(atWar(tag,S.prov[q].c))t+=1+enemyPowerAt(tag,q)/15+(S.prov[q].o===tag?3+PV[q]*.3:0);else if(pt&&S.prov[q].c===pt)t+=1+planPowAt(pt,q)/15}if(!ownC(S.prov[p].c))t*=own.length?.25:1;threat[p]=t;tt+=t}
    const assigned={};for(const p of fr)assigned[p]=0;
    // 目的地是敵方省份(進攻中)的部隊,算在它目前所在的省份
    for(const u of mine){let d=u.path.length?u.path[u.path.length-1]:u.p;if(!(d in assigned)&&(u.att!=null||!friendly(tag,d)))d=u.p;if(d in assigned)assigned[d]++}
    const garrison=homeGarrison(N,mine.length);
    const cres=capReserve(N,mine.length,fr);let cresK=0;
    let usable=mine.length-garrison-cres;
    // 只協助盟友時,只派出遠征軍(約 4 成,expShare)
    if(!own.length)usable=Math.max(2,Math.floor(usable*(expShare(tag))));
    const desired={};for(const p of fr)desired[p]=Math.max(1,usable*threat[p]/tt);
    // 瓶頸與口袋(測試版):只剩 1 個友軍鄰省的前線省份(包圍圈快合攏)只留約一個戰場寬度的兵力,多的撤出;完全被包圍的省份不再送兵
    const fnb=p=>NB[p].filter(q=>q<NL&&friendly(tag,q)&&!hostileAt(tag,q)).length;
    /* 海上灘頭(所有國家相同):有港口、有補給、我方或盟友有水面艦隊時,補給和增援都走海路,不算口袋或瓶頸。
       原本只有多省口袋有這個例外,單省灘頭(例如日軍的上海)被當成「完全被包圍」,分到的兵力是 0,一直沒有增援。CAPT=oldbh 恢復 */
    const navyS=S.exp&&window.CAPT!=='oldbh'&&S.fleets.some(f=>(f.tag===tag||allied(tag,f.tag))&&(f.ships.bb+f.ships.cl+f.ships.dd+f.ships.cv)>0);const bh=p=>navyS&&P[p].s.length>0&&!(P[p].tag===tag||allied(tag,P[p].tag))&&!!(S.sup&&S.sup[tag]&&S.sup[tag][p]>0);
    const neck=new Set(),pocket=new Set();if(S.exp)for(const p of fr){const n=fnb(p);if(n<=1&&bh(p))continue;if(n===0)pocket.add(p);else if(n===1)neck.add(p)}const exP={};/* 兩省突出部的共同出口 */
    /* 兩省寬的突出部(所有國家相同):前線省份 p 和相鄰的友軍省份 q 合起來,對外只剩 1 個友軍出口時,兩省都當瓶頸處理(例如北平+天津,保定丟了以後只靠濟南),
       不必等到單一省份只剩一條路才撤;否則出口一斷,兩省裡堆的部隊會整批被包圍 */
    if(S.exp&&window.CAPT!=='nosal'){const frS=new Set(fr);const fN=p=>NB[p].filter(q=>q<NL&&friendly(tag,q)&&!hostileAt(tag,q));
      for(const p of fr){if(neck.has(p)||pocket.has(p))continue;const a=fN(p);
        for(const q of a){/* 其中一省是海上灘頭:海路就是出口,和單省灘頭相同(原本上海+杭州被當成突出部,分到的兵一直只有守備數)。CAPT=oldbh2 恢復 */if(window.CAPT!=='oldbh2'&&(bh(p)||bh(q)))continue;const ex=new Set();for(const x of a)if(x!==q)ex.add(x);for(const x of fN(q))if(x!==p)ex.add(x);
          if(ex.size<=1){neck.add(p);if(frS.has(q)&&!pocket.has(q))neck.add(q);if(ex.size)exP[p]=exP[q]=[...ex][0];break}}}}
    /* 多省包圍圈(所有國家相同):一塊連在一起的己方/盟友領土,陸路接不回首都(首都失守時接最大的一塊),又沒有海軍可以從港口接應時,整塊都算口袋(例如北平+天津一起被圍),套用口袋的突圍規則 */
    if(S.exp&&window.CAPT!=='oldpocket'&&fr.length){const comp=new Int32Array(NL).fill(-1),sz=[],port=[];let nc=0;
      for(let i=0;i<NL;i++){if(comp[i]>=0||!friendly(tag,i))continue;const st=[i];comp[i]=nc;let n=0,pt=false;while(st.length){const x=st.pop();n++;if(P[x].s.length)pt=true;for(const y of NB[x])if(y<NL&&comp[y]<0&&friendly(tag,y)){comp[y]=nc;st.push(y)}}sz.push(n);port.push(pt);nc++}
      let main=N.capital!=null&&N.capital<NL&&friendly(tag,N.capital)?comp[N.capital]:-1;if(main<0){let b=-1;for(let c=0;c<nc;c++)if(sz[c]>b){b=sz[c];main=c}}
      const navy=S.fleets.some(f=>(f.tag===tag||allied(tag,f.tag))&&(f.ships.bb+f.ships.cl+f.ships.dd+f.ships.cv)>0);
      for(const p of fr){const c=comp[p];if(c<0||c===main||navy&&port[c])continue;pocket.add(p);neck.delete(p)}}
    if(thOn())thBuild(N,fr);/* 戰區計畫:先分區、選目標,再分兵 */
    let dpF=null,dpJ=null,dpH=null;/* 分兵(見 DP_*):dpF = 每省不能再抽走的師數(守軍+準備進攻的師) */
    if(dpOn()){const al={};for(const p of fr)al[p]=0;for(const u of S.units){if(u.sea||u.tag===tag||u.str<.3||u.org<.2||!withus(tag,u.tag))continue;const d=u.path.length?u.path[u.path.length-1]:u.p;if(d in al)al[d]++}
      const hold=dpH={};let hs=0;for(const p of fr){let v=0,n=0;for(let i=0;i<mine.length;i+=Math.max(1,mine.length>>4)){v+=unitPow(mine[i],p,false);n++}const m=Math.max(1,provCap(p)-al[p]);hold[p]=Math.min(m,dpHold(N,p,pt,n?v/n:1));if(!ownC(S.prov[p].c))hold[p]=Math.min(hold[p],Math.max(1,Math.round(desired[p])));hs+=hold[p]}
      const fill=(room,wt,x)=>{for(let it=0;it<4&&x>.5;it++){let tw=0;for(const p of fr)if(room(p)>.01)tw+=wt(p);if(tw<=0)break;let g=0;for(const p of fr){const r=room(p);if(r<=.01)continue;const a=Math.min(r,x*wt(p)/tw);desired[p]+=a;g+=a}x-=g;if(g<.01)break}return x};
      if(hs>usable){for(const p of fr)desired[p]=Math.min(1,hold[p]);fill(p=>hold[p]-desired[p],p=>threat[p],usable-fr.length);/* 兵不夠守時也有下限:主攻集結、集中攻勢不能把別處抽到守備需求以下。CAPT=oldfloor 恢復(沒有下限,最多抽一半) */if(window.CAPT!=='oldfloor'){dpF={};for(const p of fr)dpF[p]=hold[p]}}
      else{dpJ=dpPlan(N,fr,mine,usable,hold,al,pt,ownC,window.CAPT==='oldstg'?null:new Set([...neck,...pocket]));dpF={};for(const p of fr)dpF[p]=hold[p];for(const j of dpJ)for(const[p,n]of j.q)if(p in dpF)dpF[p]+=n;for(const p of fr)dpF[p]=Math.min(dpF[p],Math.max(1,provCap(p)-al[p]));let x=usable;for(const p of fr){desired[p]=dpF[p];x-=dpF[p]}
        /* 後備先扣下來;多的兵力主要戰區加倍分 */const TH=thOn()&&own.length?N._th:null,wt=p=>threat[p]*(TH&&TH.m!=null&&TH.z[p]===TH.m?2:1);if(TH)x-=TH.rsv=Math.max(0,Math.min(x,usable*TH_RSV));
        /* 主要戰區先補到能進攻的師數,剩下的才分給其他地段 */if(TH&&TH.m!=null&&x>0){const inM=p=>TH.z[p]===TH.m&&!neck.has(p)&&!pocket.has(p);let h=0;for(const p of fr)if(inM(p))h+=desired[p];const nd=Math.max(0,thNeed(TH,assigned)-h);
          /* 不夠時,其他地段先讓出準備進攻的師,只留守備 */if(nd>x){let gx=0;for(const p of fr){if(inM(p))continue;const c=Math.min(desired[p]-hold[p],nd-x-gx);if(c>0){desired[p]-=c;dpF[p]-=c;gx+=c}}x+=gx}
          const g=Math.min(x,nd);if(g>.5)x-=g-fill(p=>inM(p)?provCap(p)-al[p]-desired[p]:0,p=>threat[p],g)}
        const st=new Set();for(const j of dpJ)for(const q of j.q)st.add(q[0]);const fS=y=>fill(p=>st.has(p)?provCap(p)-al[p]-desired[p]:0,wt,y*.6)+y*.4,fH=y=>fill(p=>Math.min(provCap(p)-al[p],dpF[p]+Math.ceil(hold[p]*(DP_STAY-1)))-desired[p],wt,y);if(window.CAPT==='olddp1')fH(fS(x));else fS(fH(x))}}
    {const kin=p=>kinFront(tag,p);let kd=0,ka=0;for(const p of fr)if(kin(p)){kd+=desired[p];ka+=assigned[p]}const kc=usable*.5;if(kd>kc)for(const p of fr)if(kin(p))desired[p]*=kc/kd;N._kinLeft=kc-ka/* 危急時抽調(aiRecall)也受這個上限 */}
    // 堆疊上限:一場戰鬥只有排得進寬度的師團會上場,多出來的分到其他前線
    // 測試版:改用省份補給上限,扣掉盟軍已在該省的師(同一陣營合計不超過上限)
    const oth={};if(S.exp){for(const p of fr)oth[p]=0;/* 盟軍依目的地計算:正在路上的也算(和玩家的集團軍相同)。只算已到的話,各國會同時往同一省派兵而超過上限。CAPT=oldoth 恢復 */const goS=window.CAPT!=='oldoth';for(const u of S.units){if(u.sea||u.tag===tag||u.str<.3||u.org<.2||!withus(tag,u.tag))continue;const d=goS&&u.path.length?u.path[u.path.length-1]:u.p;if(d in oth)oth[d]++}}/* 盟軍殘兵不算佔位(和玩家相同) */
    {const cap=p=>S.exp&&window.CAPT!=='noai'?Math.max(1,Math.min(provCap(p)-oth[p],stkOn()&&!dpOn()&&!stkFree(N,p,pt)?stkMax(N,p):1e9)):Math.max(4,Math.round((WIDTH[PT[p]]||8)*1.8));for(let it=0;it<3;it++){let ex=0,tw=0;for(const p of fr){const c=cap(p);if(desired[p]>c){ex+=desired[p]-c;desired[p]=c}else tw+=threat[p]}
      if(ex<.5||tw<=0)break;for(const p of fr)if(desired[p]<cap(p))desired[p]+=ex*threat[p]/tw}}
    const keepN=p=>Math.max(2,Math.round((WIDTH[PT[p]]||8)*.8));
    const XR={},XE={};if(S.exp&&window.CAPT!=='noexit')for(const p of neck){if(P[p].tag===tag||S.prov[p].an===tag||p===N.capital)continue;if(window.CAPT!=='exit0'&&S.prov[p].capD!=null&&S.day-S.prov[p].capD<EXIT_NEW)continue;const e=exP[p]!=null?exP[p]:NB[p].find(q=>q<NL&&friendly(tag,q)&&!hostileAt(tag,q));if(e==null)continue;XE[p]=e;XR[p]=exitRisk(tag,e);if(window.XLOG&&XR[p])XLOG(tag,p,e,XR[p])}
    const keepX=p=>XR[p]===2?0:XR[p]===1?Math.min(EXIT_KEEP,keepN(p)):keepN(p);
    for(const p of neck)desired[p]=Math.min(desired[p],keepX(p));for(const p of pocket)desired[p]=0;
    /* 同陣營中國勢力的前線:最多派出可用兵力的一半,另一半留守自己的地盤(史實:桂系、滇軍出省抗戰,老家仍留部隊) */
    /* 盟友快投降(投降進度過半;陸路走不到的遠方戰場三成)時,不再往它的領土送兵:到的時候多半已經亡國,部隊會被俘(例如 1939 年的波蘭) */
    if(S.exp){const sr={};const doom=c=>{if(sr[c]==null){const X=N_(c);const si=X&&X.alive?surrenderInfo(X):null;sr[c]=si?si.total/si.thr:0}return sr[c]};const dL=bfsHops(tag,mine.filter(u=>!u.sea&&S.prov[u.p].c===tag).map(u=>u.p).slice(0,1).concat(N.capital!=null?[N.capital]:[]),y=>friendly(tag,y));
      for(const p of fr){const c=S.prov[p].c;if(c===tag||!withus(tag,c))continue;if(doom(c)>=(dL[p]>=0?.5:.3))desired[p]=0}}
    /* 集中攻勢(所有國家相同):前線停滯時,把安全段多出來的兵力集中到最接近成功的進攻點(上一輪進攻計畫戰力比最高、但還不夠的目標;見 SP_*)。
       安全段:最近 30 天沒被進攻、現在也沒被進攻,而且相鄰敵軍的攻擊力不到我方守軍的 0.8 倍;每段最多抽一半;不抽瓶頸、口袋。CAPT=oldsp 關閉 */
    if(spOn())spTrack(N);
    const mf=mainFocus(N,fr);N._mfFrom=null;
    if(mf){const D=N._mfD;let m=1e9;for(const p of fr)if(D[p]>=0&&D[p]<m&&!neck.has(p)&&!pocket.has(p))m=D[p];
      const stage=fr.filter(p=>D[p]===m&&!neck.has(p)&&!pocket.has(p)),stS=new Set(stage);
      const capF=p=>Math.max(1,Math.min(provCap(p)-(oth[p]||0),stkOn()&&!dpOn()&&!stkFree(N,p,pt)?stkMax(N,p):1e9));let room=0;for(const q of stage)room+=Math.max(0,capF(q)-desired[q]);
      if(room>=1){const hit=new Set();for(const b of S.btLog||[])if(S.day-b.d1<=30&&b.dt===tag)hit.add(b.E);for(const p of fr)for(const x of NB[p])if(x<NL)for(const d of S.at[x]||[])if(!d.sea&&d.att===p&&atWar(tag,d.tag))hit.add(p);
        const my=p=>{let v=0,n=0;for(const u of S.at[p]||[])if(!u.sea&&u.tag===tag){v+=unitPow(u,p,false);n++}return[v,n]};const dS=bfsHops(tag,stage,y=>friendly(tag,y));
        /* 勝利點 MF_LOW 以下、對面也沒有更有價值省份的地段先抽,只留夠守的兵力;其他安全地段最多抽一半(和集中攻勢相同) */
        const low=p=>PV[p]<=MF_LOW&&NB[p].every(x=>x>=NL||!atWar(tag,S.prov[x].c)||PV[x]<=MF_LOW);
        /* 隔著海(例如滿洲和上海):我方或盟友有水面艦隊、集結地那一塊有補給的港口時,也可以抽 */let sea=false;if(navyS)for(let i=0;i<NL&&!sea;i++)if(dS[i]>=0&&dS[i]<=4&&P[i].s.length&&S.sup[tag]&&S.sup[tag][i])sea=true;
        const don=fr.filter(p=>(dS[p]>=0||sea)&&!stS.has(p)&&!neck.has(p)&&!pocket.has(p)&&!hit.has(p)&&ownC(S.prov[p].c)).map(p=>[p,low(p)]).sort((a,b)=>b[1]-a[1]||km(a[0],mf.e)-km(b[0],mf.e));let freed=0;
        for(const[p,lw]of don){if(freed>=room)break;let en=0;for(const x of NB[p])if(x<NL&&atWar(tag,S.prov[x].c))en+=enemyAtkPow(tag,x,p);const[v,n]=my(p);if(en>=v*SP_SAFE)continue;
          const keep=lw?Math.max(1,Math.ceil(1.2*en/Math.max(1,v/Math.max(1,n)))):desired[p]*(1-SP_TAKE);const cut=Math.min(desired[p]-(dpF?Math.max(keep,dpF[p]||0):keep),room-freed);if(cut<=0)continue;desired[p]-=cut;freed+=cut;(N._mfFrom=N._mfFrom||[]).push([p,cut,dS[p]<0])}
        if(freed>0)for(const q of stage)desired[q]+=freed*Math.max(0,capF(q)-desired[q])/room}}
    N._spFrom=null;
    if(spOn()&&N._sp){const e=N._sp.e;if(S.day-N._sp.d>SP_DAYS||!atWar(tag,S.prov[e].c)||friendly(tag,e)){if(S.day-N._sp.d>SP_DAYS&&window.CAPT!=='oldspc')(N._spCD=N._spCD||{})[e]=S.day;if(N._sp.n&&S.day-N._sp.d>SP_DAYS&&spSee(N._sp.c0)){/* 集結期間也可能由其他進攻計畫打過這裡:照實寫 */const now=S.units.some(u=>u.tag===tag&&u.att===e),hit=(S.btLog||[]).some(r=>r.E===e&&r.at===tag&&r.d1>=N._sp.d);log(`${nm(tag)}在${pname(e)}一帶的集結已經 ${SP_DAYS} 天,${now?'進攻還在進行,不再從其他地段增調部隊':hit?'期間進攻過但沒有攻下,已經解散':`沒有發動進攻,已經解散${spNoWhy(N._sp)}`}。這一帶 ${SP_CD} 天內不會再集結。`,now?'warn':'good','mil')};N._sp=null}else{
      const frS=new Set(fr),stage=NB[e].filter(q=>frS.has(q)&&canStrike(tag,q,e)&&!neck.has(q)&&!pocket.has(q));const capF=p=>Math.max(1,provCap(p)-(oth[p]||0));
      let room=0;for(const q of stage)room+=Math.max(0,capF(q)-desired[q]);
      if(room>=1){const stS=new Set(stage),hit=new Set();for(const b of S.btLog||[])if(S.day-b.d1<=30&&b.dt===tag)hit.add(b.E);
        for(const p of fr)for(const x of NB[p])if(x<NL)for(const d of S.at[x]||[])if(!d.sea&&d.att===p&&atWar(tag,d.tag))hit.add(p);
        const myP=p=>{let v=0;for(const u of S.at[p]||[])if(!u.sea&&u.tag===tag)v+=unitPow(u,p,false);return v};
        const dS=window.CAPT!=='oldspf'?bfsHops(tag,stage,y=>friendly(tag,y)):null;/* 只從陸路走得到集結地的地段抽(原本隔海的駐軍也算進去,例如多倫的集結從海德拉巴抽,兵根本過不來,那裡的守軍卻被減少)。CAPT=oldspf 恢復 */
        const don=fr.filter(p=>(!dS||dS[p]>=0)&&!stS.has(p)&&!neck.has(p)&&!pocket.has(p)&&!hit.has(p)&&ownC(S.prov[p].c)).sort((a,b)=>km(a,e)-km(b,e));let freed=0;
        for(const p of don){if(freed>=room)break;let en=0;for(const x of NB[p])if(x<NL&&atWar(tag,S.prov[x].c))en+=enemyAtkPow(tag,x,p);if(en>=myP(p)*SP_SAFE)continue;
          const cut=Math.min(desired[p]*SP_TAKE,dpF?desired[p]-(dpF[p]||0):1e9,room-freed);if(cut<=0)continue;desired[p]-=cut;freed+=cut;(N._spFrom=N._spFrom||[]).push([p,cut])}
        if(freed>0){for(const q of stage)desired[q]+=freed*Math.max(0,capF(q)-desired[q])/room;if(!N._sp.n){N._sp.n=Math.round(freed);if(spSee(N._sp.c0)){/* 師數用範圍(偵察不會知道確切數字);寫出兵力主要從哪裡抽走,玩家可以反過來打那裡 */const dL=bfsHops(tag,stage,y=>friendly(tag,y)),fL=(N._spFrom||[]).filter(x=>dL[x[0]]>=0);/* 只列陸路走得到集結地的抽調來源 */const n=Math.round(fL.reduce((a,x)=>a+x[1],0)),lo=Math.max(1,Math.round(n*.7)),hi=Math.max(lo+1,Math.round(n*1.3));
          const srcP=fL.slice().sort((a,b)=>b[1]-a[1]).slice(0,2).map(x=>x[0]);const src=srcP.map(pname);/* 記下抽調地段當時的師數:發動時再比一次,守軍明顯變少就通知玩家反擊機會 */N._sp.src=srcP.map(q=>[q,(S.at[q]||[]).filter(u=>!u.sea&&(S.player?atWar(S.player,u.tag):u.tag===tag)).length]);
          log(`偵察報告:${nm(tag)}軍正在${pname(e)}一帶集結,準備集中進攻${n>=1?`(估計從其他地段調來 ${lo}–${hi} 師${src.length?`,主要從${src.join('、')}一帶抽調,那裡的守軍可能變少`:''})`:''}。`,'warn','mil')}}}}}}
    const INT=aiInterest(N,fr,desired,threat,assigned);DP_CAN.set(tag,{S,f:INT.canAtk});/* 利益原則:主戰場/次要前線、主戰場是否吃緊 */
    /* 首都守軍下限(所有國家相同):首都在前線時,分配給首都的兵力至少是相鄰敵軍可攻擊戰力的 1.5 倍(換算成師數,不超過省份容量)。
       原本首都只照「威脅」比例分兵,鄰近敵軍少時守軍會被調去遠方戰線,敵軍集結後一擊就破(例如重慶)。CAPT=oldcapf 恢復 */
    if(S.exp&&window.CAPT!=='oldcapf'){const c=N.capital;if(c!=null&&c>=0&&c<NL&&c in desired&&!pocket.has(c)){let en=0;for(const x of NB[c])if(x<NL&&atWar(tag,S.prov[x].c))en+=enemyAtkPow(tag,x,c);
      if(en>0){let v=0,n=0;for(const u of mine)if(!u.sea&&S.prov[u.p].c===tag){v+=unitPow(u,c,false);n++;if(n>=40)break}const per=n?v/n:1;
        const need=Math.min(Math.max(1,provCap(c)-(oth[c]||0)),Math.ceil(en*1.5/Math.max(.01,per)));if(desired[c]<need)desired[c]=need;N._capK={d:S.day,n:need}}}}
    /* 前線大城市的守軍下限:分配的師數不低於下限 */if(N._cgN)for(const k in N._cgN){const c=+k;if(c!==N.capital&&c in desired&&!pocket.has(c)&&!neck.has(c)&&desired[c]<N._cgN[k])desired[c]=N._cgN[k]}
    if(neck.size){let out=0;for(const p of neck){/* 首都只剩一條退路時,撤兵仍要留下首都守軍下限(原本下限要 18 師、突出部撤兵卻同時把人調走,重慶因此從 23 師剩 4 師)。所有電腦國家相同;CAPT=oldneck 恢復 */const kp=p===N.capital&&S.exp&&window.CAPT!=='oldneck'?Math.max(keepX(p),desired[p]):keepX(p);let k=Math.floor(assigned[p]-kp);if(k<=0)continue;const exit=XE[p]!=null?XE[p]:NB[p].find(q=>q<NL&&friendly(tag,q)&&!hostileAt(tag,q));
      const here=(S.at[p]||[]).filter(u=>u.tag===tag&&idle0(u)).sort((a,b)=>a.org-b.org);
      for(const u of here){if(k<=0||out>40)break;let dest=exit;let bd=-1e9;if(!(XR[p]===1&&(S.at[exit]||[]).length<provCap(exit)))for(const q of fr){if(neck.has(q)||pocket.has(q)||desired[q]-assigned[q]<=0)continue;const sc=(desired[q]-assigned[q])-km(p,q)/400;if(sc>bd){bd=sc;dest=q}}
        if(dest==null)break;const path=findPath(tag,u.p,dest,u.type,true);if(path&&path.length){u.path=path;mvNote(u,'af','前線調整');assigned[p]--;if(dest in assigned)assigned[dest]++;k--;out++}}}}
    const dF=bfsHops(tag,fr,y=>friendly(tag,y));
    // 遠方戰場:和自己的前線不經陸路相連的盟友前線。有自己的前線時,派去的兵力最多佔全軍 15%
    const dO=own.length?bfsHops(tag,own,y=>friendly(tag,y)):null;const remote=p=>!!dO&&dO[p]<0;
    const rCap=own.length?Math.floor(mine.length*.15):1e9;let rA=0;if(dO)for(const p of fr)if(remote(p))rA+=assigned[p];
    const dN=dO?bfsHops(tag,fr.filter(p=>!remote(p)),y=>friendly(tag,y)):dF;
    let moved=0;const thC=thOn()&&own.length?thCities(N,dF,desired,new Set([...neck,...pocket])):[];
    // 後方閒置部隊上前線
    /* 準備進攻的師先出發:離開的省份至少留守得住的師數 */
    if(dpJ)for(const j of dpJ)for(const u of mine){const q=j.at[u.id];if(q==null||u.p===q||j.q.some(x=>x[0]===u.p)||!idle(u)||!(q in assigned)||neck.has(q)||pocket.has(q))continue;if(moved>40)break;if(u.p in assigned&&assigned[u.p]-1<Math.max(1,dpH[u.p]||0))continue;if(assigned[q]>=provCap(q)-(oth[q]||0))continue;
      const path=findPath(tag,u.p,q,u.type,true);if(!path||!path.length)continue;if(u.p in assigned)assigned[u.p]--;u.path=path;mvNote(u,'af','準備進攻');assigned[q]++;moved++}
    const dpU=u=>!!dpJ&&dpJ.some(j=>j.at[u.id]!=null&&j.q.some(x=>x[0]===u.p));
    const weak=weakHold(N);const back=mine.filter(u=>idle(u)&&!(u.p in assigned));
    // 本土:與首都相連的己方省份
    const homeD=bfsHops(tag,[N.capital],y=>S.prov[y].c===tag);let homeN=mine.filter(u=>homeD[u.p]>=0).length;
    /* 後備補到選定的城市:就近挑 TH_CT 天內走得到、沒有任務的後方師;首都預備隊、本土下限、殘兵不動 */
    for(const c of thC){let k=c.n-S.units.filter(u=>u.tag===tag&&(u.sea?u.sea.dst===c.p:u.path.length?u.path[u.path.length-1]===c.p:u.p===c.p)).length;if(k<=0)continue;const dC=bfsHops(tag,[c.p],y=>friendly(tag,y));
      for(const u of back.filter(u=>idle(u)&&dC[u.p]>0&&!weak(u)&&!(cres&&cresZone(N,u.p))).sort((a,b)=>dC[a.p]-dC[b.p])){if(k<=0||moved>40)break;if(homeD[u.p]>=0&&homeN<=garrison)break;const path=findPath(tag,u.p,c.p,u.type,true);if(path&&path.length){let t=0,x=u.p;for(const y of path){t+=travelDays(x,y,u.type);x=y}if(t>TH_CT)continue;u.path=path;mvNote(u,'af','守城');if(c.p in assigned)assigned[c.p]++;k--;moved++}}}
    let totA=0;for(const p in assigned)totA+=assigned[p];
    /* 已經海運出去、還沒到前線的遠征部隊(在海上往盟國領土,或在盟國領土的後方)也算已派出;原本只算前線省份,運到港口的師不算,於是每天繼續運,幾乎整支陸軍都被送走。CAPT=oldexpd 恢復 */
    if(S.exp&&window.CAPT!=='oldexpd'){const abroad=x=>x!=null&&x<NL&&S.prov[x].c!==tag&&withus(tag,S.prov[x].c)&&!ownC(S.prov[x].c);
      for(const u of S.units){if(u.tag!==tag||u.hg!=null)continue;if(u.sea){if(abroad(u.sea.dst))totA++}else if(!(u.p in assigned)&&abroad(u.p)&&!(u.path.length&&u.path[u.path.length-1] in assigned))totA++}}
    /* 遠征名額只管還沒出國的師(所有國家相同):已經在盟國領土後方的師本來就算在名額裡,照常分配前線。原本名額一滿就全部跳過,它們佔著自己的名額,一直停在後方(法國局:雷恩的 13 個流亡師兩年多沒動)。CAPT=oldquota 恢復 */
    const outQ=x=>S.exp&&window.CAPT!=='oldquota'&&window.CAPT!=='oldexpd'&&x<NL&&S.prov[x].c!==tag&&withus(tag,S.prov[x].c)&&!ownC(S.prov[x].c);
    const SV=seaVacOn()?seaVac(tag,fr,desired,assigned,neck,pocket,homeD):null;
    const thR=thOn()&&own.length&&N._th?(()=>{const dst={},left={};for(const u of mine){const d=u.path.length?u.path[u.path.length-1]:u.p;dst[d]=(dst[d]||0)+1;if(!u.path.length)left[u.p]=(left[u.p]||0)+1}return u=>{if(u.path.length||u.sea||!thRear(N,u,dF,dst,left))return false;moved++;return true}})():()=>false;
    for(const u of back){if(u.path.length)continue;if(cres&&cresK<cres&&cresZone(N,u.p)){cresK++;continue}/* 首都預備隊:留在首都附近 */if(homeD[u.p]>=0&&homeN<=garrison)continue;
      if(weak(u))continue;/* 殘兵先補充 */
      const out=outQ(u.p);if(!own.length&&totA>=usable&&!out)continue;
      if(moved>40)break;
      const dU=bfsHops(tag,[u.p],y=>friendly(tag,y)),atN=atAiOn()&&tag!==S.player&&atIs(u)?atFront(N).need:null;/* 反戰車師先去對面有裝甲師、還缺反戰車師的省份 */let best=-1,bs=-1e9;
      // 只送往還有空位的前線;全部滿了就留在後方當預備隊
      for(const p of fr){if(dU[p]<0||desired[p]-assigned[p]<.5)continue;if(remote(p)&&rA>=rCap)continue;if(kinFront(tag,p)&&!kinFront(tag,u.p)&&!((N._kinLeft||0)>=1))continue;/* 同陣營中國勢力前線的上限(逐省取整會超過) */const sc=(desired[p]-assigned[p])-dU[p]*.12+(atN&&atN[p]||0);if(sc>bs){bs=sc;best=p}}
      if(best>=0){const path=findPath(tag,u.p,best,u.type,true);if(path){u.path=path;mvNote(u,'af',atN&&atN[best]?'擋裝甲師':'分配前線');if(atN&&atN[best])atN[best]--;u._wt=null;if(SV&&homeD[u.p]>=0)SV.take(best);assigned[best]++;if(!out)totA++;moved++;if(kinFront(tag,best)&&!kinFront(tag,u.p))N._kinLeft--;if(remote(best))rA++;if(homeD[u.p]>=0&&homeD[best]<0)homeN--;continue}}
      /* 在海外等待的師:未滿 60 天留在原地;滿了就改派到其他有空位的前線,內陸的先走到最近的港口 */
      if(SV&&!(homeD[u.p]>=0)&&SV.comp[u.p]>=0/* 附近有前線才要等;所在地區沒有前線的師照舊馬上調走 */){if(u._wt==null||u._wp!==SV.comp[u.p]){u._wt=S.day;u._wp=SV.comp[u.p]}if(S.day-u._wt<SEA_WAIT){thR(u);continue}
        if(!P[u.p].s.length){if(!SV.v.some((x,k)=>x>=.5&&k!==SV.comp[u.p]))continue;let g=-1,gd=1e9;for(let i=0;i<NL;i++)if(dU[i]>0&&dU[i]<gd&&P[i].s.length&&S.sup[tag]&&S.sup[tag][i]&&!hostileAdj(tag,i)){gd=dU[i];g=i}
          if(g>=0){const path=findPath(tag,u.p,g,u.type,true);if(path&&path.length){u.path=path;mvNote(u,'af','到港口改派');moved++}}continue}}
      // 海運到最近前線的沿海省份
      // 先選 3000 公里內的港口(離前線步數少的優先,再看距離);近處沒有才往遠處送。遠方戰場受 15% 上限限制
      if(P[u.p].s.length&&(N._seaT||0)<S.day){let c=-1,cd=1e9,cR=false;const ocN=ocOn()&&!oversea(tag,u.p)&&ocRoom(tag)<=0;for(let i=0;i<NL;i++){if(S.prov[i].c!==tag&&!withus(tag,S.prov[i].c))continue;if(!P[i].s.length||dF[i]<0||dF[i]>4||neck.has(i)||pocket.has(i))continue;if(ocN&&oversea(tag,i))continue;/* 遠洋運力用完 */if(SV&&!SV.has(i))continue;/* 那段前線沒有空位 */if(kinFront(tag,i)&&!((N._kinLeft||0)>=1))continue;if(INT.dI&&!(INT.dI[i]>=0&&INT.dI[i]<=4))continue;/* 只運往主戰場附近的港口 */if(dU[i]>=0)continue;if(!(S.sup[tag]&&S.sup[tag][i]))continue;/* 只海運到有補給的省份 */
          const isR=!!dO&&(dN[i]<0||dN[i]>4);if(isR&&rA>=rCap)continue;const k=km(u.p,i);const sc=dF[i]+(k>3000?100:0)+k/1e5;if(sc<cd){cd=sc;c=i;cR=isR}}
        if(c>=0&&orderSea(u,c,'af','海運到前線')===true){if(SV)SV.take(c);u._wt=null;moved++;if(!out)totA++;if(kinFront(tag,c))N._kinLeft--;if(cR)rA++;if(homeD[u.p]>=0)homeN--;if(moved%6===0)N._seaT=S.day+20}}
      if(!u.sea)thR(u)}
    /* 首都預備隊不足:把還沒派出去的待命部隊調到首都附近(一次最多 8 個) */
    if(cres&&cresK<cres){let k=Math.min(cres-cresK,8);for(const u of back){if(k<=0)break;if(!idle(u)||u.path.length||cresZone(N,u.p))continue;const path=findPath(tag,u.p,N.capital,u.type,true);if(path&&path.length){u.path=path;mvNote(u,'af','首都預備隊');k--;cresK++}}}
    // 島國本土增援:本土守軍低於需要時,從後方或威脅最小的前線抽調待命部隊,經海路運回本土港口
    if(isIsland(N)&&homeN<garrison&&(N._islT||0)<=S.day){
      const ports=[];for(let i=0;i<NL;i++)if(homeD[i]>=0&&P[i].s.length&&S.sup[tag]&&S.sup[tag][i])ports.push(i);
      if(ports.length){ports.sort((a,b)=>homeD[a]-homeD[b]||PV[b]-PV[a]);
        const cand=mine.filter(u=>homeD[u.p]<0&&idle(u)&&P[u.p].s.length&&u.org>.5).sort((a,b)=>(threat[a.p]||0)-(threat[b.p]||0));
        let k=Math.min(garrison-homeN,6),sent=0;
        for(const u of cand){if(sent>=k)break;const dest=ports[sent%Math.min(3,ports.length)];if(orderSea(u,dest,'af','海運到前線')===true){sent++;homeN++}}
        N._islT=S.day+(sent?8:20)}}
    // 前線過剩調整(可跨戰區)
    let shifts=0;
    const deficit=()=>fr.filter(q=>desired[q]-assigned[q]>1).sort((x,y)=>(desired[y]-assigned[y])-(desired[x]-assigned[x]));
    for(const p of fr){if(shifts>30)break;if(assigned[p]<=desired[p]*1.3+1)continue;const here=(S.at[p]||[]).filter(u=>u.tag===tag&&idle(u)&&!dpU(u)&&!weak(u));let k=Math.floor(assigned[p]-desired[p]);
      for(const u of here){if(k<=0||shifts>30)break;const dl=deficit();if(!dl.length)break;let best=-1,bs=-1e9;for(const q of dl.slice(0,8)){const sc=(desired[q]-assigned[q])-dist(p,q)/400;if(sc>bs){bs=sc;best=q}}
        if(best<0)break;const path=findPath(tag,u.p,best,u.type,true);if(path){u.path=path;mvNote(u,'af','補強缺口');assigned[best]++;assigned[p]--;k--;shifts++}}}
    /* 陸路到不了主要戰區的地段,多的師可以搭船過去;已經在路上的算進缺口 */
    if(mf&&thOn()&&N._th&&N._th.m!=null&&navyS){const t=N._th.L[N._th.m],dm=bfsHops(tag,t.ps,y=>friendly(tag,y));let gap=0;for(const p of t.ps)gap+=Math.max(0,(desired[p]||0)-(assigned[p]||0));for(const u of S.units)if(u.tag===tag&&(u._tr&&!u.sea||u.sea&&dm[u.sea.dst]>=0))gap--;
      if(gap>=2){const F=N._mfFrom=N._mfFrom||[];for(const p of fr)if(!(dm[p]>=0)&&!neck.has(p)&&!pocket.has(p)&&!F.some(x=>x[0]===p)&&assigned[p]-desired[p]>=1)F.push([p,assigned[p]-desired[p],true])}}
    if(mf&&N._mfFrom&&(N._mfT||0)<=S.day){let k=MF_SEA;for(const[p,,sea]of N._mfFrom){if(!sea||k<=0)continue;let n=Math.floor(assigned[p]-desired[p]);if(n<=0)continue;const dP=bfsHops(tag,[p],y=>friendly(tag,y));let g=-1,gd=1e9;for(let i=0;i<NL;i++)if(dP[i]>=0&&dP[i]<gd&&P[i].s.length&&S.sup[tag]&&S.sup[tag][i]&&!hostileAdj(tag,i)){gd=dP[i];g=i}if(g<0)continue;
        for(const u of(S.at[p]||[]).filter(u=>u.tag===tag&&idle(u)&&u.org>.5).sort((a,b)=>b.org-a.org)){if(n<=0||k<=0)break;const path=findPath(tag,u.p,g,u.type,true);if(!path||!path.length)break;u.path=path;if(thOn()&&N._th&&N._th.m!=null)u._tr={d:S.day,e:N._th.L[N._th.m].e};mvNote(u,'af','調往主攻方向');assigned[p]--;n--;k--}}if(k<MF_SEA)N._mfT=S.day+MF_SEAT}
    // 後方被突破:就近調兵收復本土(玩家勾選「自動收復本土」時用同一套規則)
    aiRecall(N,mine,idle,INT,assigned,seaVacOn()?seaVac(tag,fr,desired,assigned,neck,pocket,homeD):null);
    stkSpread(N,fr,desired,assigned,idle,pt);
    rtTrack(N);const resp=retakeHome(N,mine,e=>stopped(e)||rtStopped(N,e),{gather:window.CAPT!=='oldrtai'});/* 電腦:兵力足夠才派、一次一處,先到隔壁集合再一起進攻(0.56,見 rtStrike);連續 3 次收不回就暫停這一省 180 天(和玩家相同) */
    // 突圍(測試版):完全被包圍的省份,兵力夠時往最接近己方主要戰線的方向進攻,打開缺口
    if(pocket.size){const main=fr.filter(p=>!pocket.has(p)&&!neck.has(p));const dM=main.length?bfsHops(tag,main,()=>true):null;
      for(const p of pocket){const here=(S.at[p]||[]).filter(u=>u.tag===tag&&idle0(u)&&u.org>.3);if(!here.length)continue;
        const ex=NB[p].filter(q=>q<NL&&atWar(tag,S.prov[q].c)&&canStrike(tag,p,q));if(!ex.length)continue;
        const q=brkPick(tag,p,ex,dM);if(q<0)continue;
        const{ap,dp}=brkOdds(tag,q,here);
        if(ap>dp*.8)for(const u of here){u.path=[q];mvNote(u,'bo')}}}
    // 進攻
    const targets=new Set();for(const p of fr)for(const q of NB[p])if(atWar(tag,S.prov[q].c)&&canStrike(tag,p,q)&&!stopped(q))targets.add(q);
    const used=new Set();const plans=[];
    const sxC={};const stallOK=x=>{if(!S.exp||window.CAPT==='nostall')return false;if(sxC[x]!=null)return sxC[x];if(stallSince(N,x)<STALL_D)return sxC[x]=false;
      let my=0,en=0;const seenE=new Set();for(const p of fr){let adj=false;for(const q of NB[p])if(q<NL&&S.prov[q].c===x){adj=true;if(!seenE.has(q)){seenE.add(q);for(const d of S.at[q]||[])if(!d.sea&&atWar(tag,d.tag))en+=unitPow(d,q,false)}}
        if(adj)for(const u of S.at[p]||[])if(!u.sea&&u.tag===tag)my+=unitPow(u,p,false)}
      return sxC[x]=en>0&&my>=en*STALL_RATIO};
    /* 戰線僵局的兵力比:和電腦盟友一起算 */const sxJ={};const stallJ=x=>{if(!besideOn()||!S.exp||window.CAPT==='nostall')return false;if(sxJ[x]!=null)return sxJ[x];if(stallSince(N,x)<STALL_D)return sxJ[x]=false;let my=0,en=0;const seen=new Set();
      for(const p of fr){let adj=false;for(const q of NB[p])if(q<NL&&S.prov[q].c===x){adj=true;if(!seen.has(q)){seen.add(q);for(const d of S.at[q]||[])if(!d.sea&&atWar(tag,d.tag))en+=unitPow(d,q,false)}}
        if(adj)for(const u of S.at[p]||[])if(!u.sea&&(u.tag===tag||allied(tag,u.tag)&&N_(u.tag).ai&&atWar(u.tag,x)))my+=unitPow(u,p,false)}
      return sxJ[x]=en>0&&my>=en*STALL_RATIO};
    const hitP=new Set();if(nearOn())for(const u of S.units)if(u.att!=null&&!u.sea)hitP.add(u.att);
    for(const e of targets){const sx=stallOK(S.prov[e].c);const jo=!INT.canAtk(e)&&!sx;if(jo&&!stallJ(S.prov[e].c)){if(N._sp&&N._sp.e===e)N._sp.no=1;continue}const sj=sx||stallJ(S.prov[e].c);const ds=defEstPow(tag,e,hitP);let ap=0;const us=[];const spT0=spOn()&&N._sp&&N._sp.e===e;
      for(const q of NB[e]){if(!friendly(tag,q)||!canStrike(tag,q,e))continue;if(XR[q]&&S.prov[e].o!==tag&&!NB[XE[q]].includes(e))continue;/* 出口快守不住:不再往外打(可以打出口旁邊的敵軍) */const here=(S.at[q]||[]).filter(u=>u.tag===tag&&idle0(u)&&!cgStay(u)&&!resp.has(u)&&u.org>.55&&u.str>.45&&(sx||spT0||!axNoFort(u,e)));
        // 留守:足以擋住其他相鄰敵軍的兵力
        const thr=keepThr(tag,q,e);
        here.sort((a,b)=>unitPow(a,q,false)/unitPow(a,e,true)-unitPow(b,q,false)/unitPow(b,e,true));
        let dk=0,keep=0;const others=(S.at[q]||[]).filter(u=>u.tag===tag&&!here.includes(u));for(const u of others)dk+=unitPow(u,q,false);
        while(keep<here.length&&thr>0&&dk<thr*.7){dk+=unitPow(here[here.length-1-keep],q,false);keep++}
        for(let k=0;k<here.length-keep;k++){us.push(here[k]);ap+=unitPow(here[k],e,true)}}
      if(!us.length)continue;plans.push({e,ds,ap,us,sx,jo,sj,mf:mf&&mfAxis(N,e,fr)?1:0,score:(ap+.1)/(ds+.1)/(1+.35*(S.prov[e].fort||0))+PV[e]*.02+(S.prov[e].o===tag?4:0)})}
    /* 主攻方向的進攻先分兵(打得動才打,打不動的師照舊留給其他目標) */plans.sort((a,b)=>b.mf-a.mf||b.score-a.score);
    const DG=window.DIAG&&tag===(window.DIAGT||'JAP')?(S.dg=S.dg||{n:0,tg:0,pl:0,sent:0,rat:[],emptyT:0,rej:[]}):null;/* 測試用診斷,不影響遊戲 */if(DG){DG.n++;DG.tg+=targets.size;DG.pl+=plans.length}
    /* 已經在進攻或正在開往同一目標的師也算進寬度上限(否則每天加派,閒置的師全擠進同一場仗) */
    const pile=S.exp&&window.CAPT!=='oldpile';const onE={};if(pile)for(const u of mine){if(u.sea)continue;const t=u.att!=null?u.att:(u.path.length===1?u.path[0]:null);if(t==null||!targets.has(t))continue;(onE[t]=onE[t]||[]).push(u)}
    let spC=null;const awR={};
    for(const pl of plans){let us=pl.us.filter(u=>!used.has(u));if(!us.length)continue;
      if(!N.major&&S.prov[pl.e].o!==tag&&!NB[pl.e].some(q=>P[q].tag===tag))continue;
      if(pl.ds<=0){if(pl.jo)continue;const u=us.sort((a,b)=>(b.type==='arm')-(a.type==='arm'))[0];
        /* 空省份:隔壁的敵軍走一步就能回防時不派單獨一個師進去(抵達時常已有大軍,變成 0.04 的自殺攻擊) */if(S.exp){let nb=0;for(const x of NB[pl.e])if(x<NL&&!friendly(tag,x))nb=Math.max(nb,enemyFrontPow(tag,x));if(nb>unitPow(u,pl.e,true)*2)continue}
        u.path=[pl.e];mvNote(u,'at','空省份');used.add(u);if(DG)DG.emptyT++;continue}
      const zm=zoneMod(tag,pl.e,1),dirs=new Set(us.map(u=>u.p)).size;let capW=Math.round((WIDTH[PT[pl.e]]||8)*flankMult(tag,dirs,pl.e))*13,ex=pile&&onE[pl.e]||[];const spT=spOn()&&N._sp&&N._sp.e===pl.e&&window.CAPT!=='oldspd';const dK=spT?spDepth(us.concat(ex),capW,pl.e):depthEst(us.concat(ex),capW,pl.e);let ap=capPow(us.concat(ex).map(u=>[u,unitPow(u,pl.e,true)*zm]),capW)*dK;/* 縱深壓力:超出寬度的預備隊 */
      const dsz=pl.ds*zoneMod(S.prov[pl.e].c,pl.e,1),aw=awNeed(N,pl.e,[...new Set(us.map(u=>u.p))],awR),need0=dsz*(pl.sx?Math.min(STALL_NEED,aw):aw);let need=pl.jo?1e18:need0;if(window.AWDBG)window.AWDBG(tag,pl.e,aw,ap/Math.max(1,dsz),us);if(DG&&CHN_SET.has(S.prov[pl.e].c))DG.rat.push(ap/Math.max(1,need));
      if(spT){const rr=ap/Math.max(1,dsz*1.25);if(!(N._sp.mx>=rr))N._sp.mx=rr;/* 戰報用:離門檻最近的那一天 [戰力比, 那天的門檻(同一個刻度), 是不是因為顧著別的戰線才沒打] */{const th=need0/Math.max(1,dsz*1.25),b=N._sp.bt;if(!b||rr/th>b[0]/b[1])N._sp.bt=[rr,th,pl.jo?1:0]}}if(DG&&ap<=need)DG.rej.push([pl.e,+(ap/Math.max(1,need)).toFixed(2),us.length,dirs]);
      if(ap<=need&&!pl.sx){const rr=ap/Math.max(1,dsz*1.25);if(rr>=SP_MIN&&rr<1&&(!spC||rr>spC.r)&&!spCool(N,pl.e)&&!(spCost()&&spLoss(rr)>SP_LOSS))spC={e:pl.e,r:rr}}
      let jn=false;if(ap<=need&&besideOn()&&!spT){const{out,on}=besideUs(N,pl.e,pl.sj,q=>XR[q]&&S.prov[pl.e].o!==tag&&!NB[XE[q]].includes(pl.e));
        if(out.length||on.length){const U=us.concat(out),X=ex.concat(on),W=Math.round((WIDTH[PT[pl.e]]||8)*flankMult(tag,new Set(U.concat(X).map(u=>u.p)).size,pl.e))*13,A=capPow(U.concat(X).map(u=>[u,unitPow(u,pl.e,true)*zm]),W)*depthEst(U.concat(X),W,pl.e),aj=awNeed(N,pl.e,[...new Set(U.map(u=>u.p))],awR),nj=dsz*(pl.sj?Math.min(STALL_NEED,aj):aj);
          if(A>nj){jn=true;us=U;ex=X;capW=W;ap=A;need=nj}}}
      if(ap>need){
        // 測試版:每個目標只派到約戰場寬度的 1.3 倍,多的師留給其他目標(避免全部擠在同一處、超出寬度白白排隊)
        let go=us;if(S.exp){const cm=depthOn()&&(DEPTH_AI||spT)?2:1.3;/* 集中攻勢:預備隊也一起派(估計已經算了它們的縱深壓力) *//* 縱深壓力:預備隊有用,最多派到 2 倍寬度 */const sorted=us.map(u=>[u,unitPow(u,pl.e,true)]).sort((x,y)=>y[1]-x[1]);let w=0;for(const u of ex)w+=UT(u).w;go=[];if(ex.length&&w>=capW*cm)continue;for(const[u]of sorted){const uw=UT(u).w;if((go.length||ex.length)&&w+uw>capW*cm)continue;go.push(u);w+=uw}}
        for(const u of go){u.path=[pl.e];used.add(u);mvNote(u,'at',jn?'和旁邊的盟友一起進攻':pl.sx?'集中攻勢':'')}if(DG)DG.sent++;if(jn&&window.BSLOG)window.BSLOG(tag,pl.e,go,ap/Math.max(1,dsz));if(go.length&&window.ATKLOG)atkLogPred(tag,pl.e,ap/Math.max(1,pl.ds*zoneMod(S.prov[pl.e].c,pl.e,1)),jn?'ai-beside':pl.sx?'ai-stall':'ai',dK);if(go.length&&N._sp&&N._sp.e===pl.e){if(N._sp.n){(N._spR=N._spR||[]).push({e:pl.e,d:S.day,n:go.length,c0:N._sp.c0});if(spSee(N._sp.c0))log(`${nm(tag)}在${pname(pl.e)}發動集中攻勢(${go.length} 師)。`,'warn','mil');spOpp(N)}N._sp=null}}}
    if(spOn()&&spC&&!N._sp&&!(window.CAPT==='newspn'&&S.day-(N._spN??-1e9)<SP_NCD)&&stallSince(N,S.prov[spC.e].c)>=SP_STALL){N._sp={e:spC.e,d:S.day,c0:S.prov[spC.e].c};N._spN=S.day;if(window.DIAG)(S.spLog=S.spLog||[]).push([tag,S.day,spC.e,+spC.r.toFixed(2)])}
  }else aiPeacetime(N,mine,idle,false);
}
// 後方被突破:從 7 步內待命中的部隊就近調兵收復本土(最多同時 6 省);電腦每天執行,玩家勾選「自動收復本土」時也用這套
// 收復的勝算估算(玩家與電腦同一套,和電腦進攻計畫一樣算):守軍加上正在開進的敵軍;攻方寬度看實際的夾擊方向數
// us:會參加進攻的部隊;還沒到目標旁的(在路上)算一個方向
// o.near(只有玩家的自動收復用):旁邊省份待命的敵軍也算進守方(開打後幾天內會增援,只補到戰場寬度)
function retakeOdds(tag,b,us,o={}){const inc=[];for(const q of NB[b])for(const d of S.at[q]||[])if(!d.sea&&atWar(tag,d.tag)&&d.path.length===1&&d.path[0]===b)inc.push(d);
  const nr=[];if(o.near)for(const q of NB[b]){if(q>=NL)continue;for(const d of S.at[q]||[])if(!d.sea&&atWar(tag,d.tag)&&!inc.includes(d)&&d.att==null&&d.org>.3)nr.push(d)}
  const D=(S.at[b]||[]).filter(d=>!d.sea&&atWar(tag,d.tag)).concat(inc,nr);const cap=(WIDTH[PT[b]]||8)*13;
  const dirs=Math.max(1,new Set(us.map(u=>NB[b].includes(u.p)?u.p:-1)).size);const N=N_(tag);
  const wA=Math.round((WIDTH[PT[b]]||8)*flankMult(N.tag,dirs,b))*13;
  const dp=D.length?withDefOrg(D,etaTo(us,b),()=>widthPow(D,b,false,cap))*zoneMod(S.prov[b].c,b,1):0;/* 守軍走到時已恢復的組織度 */const ap=us.length?widthPow(us,b,true,wA)*zoneMod(tag,b,1)*depthEst(us,wA,b):0;return{ap,dp,nD:D.length-nr.length,nNear:nr.length,wA}}
/* 突圍前的估算(所有國家相同):和實際戰鬥同一套算法,算進夾擊方向、制空權、正在開進的敵軍。原本固定當成 1.5 倍寬度、不算制空權,估 0.8 以上、開打只有 0.5。CAPT=oldbo 恢復 */
function brkOdds(tag,q,here){if(typeof window!=='undefined'&&window.CAPT==='oldbo'){const cap=(WIDTH[PT[q]]||8)*13;return{ap:widthPow(here,q,true,cap*1.5),dp:widthPow((S.at[q]||[]).filter(d=>!d.sea&&atWar(tag,d.tag)),q,false,cap)}}return retakeOdds(tag,q,here)}
// 每一省的收復紀錄(玩家的自動收復與電腦相同):進攻中(on)、失敗次數(f)、收復日(won)、暫停日(give)。連續 3 次收不回(進攻失敗或得而復失)就暫停這一省 180 天;日誌只寫給玩家
function rtTrack(N){const tag=N.tag,me=tag===S.player;N._rt=N._rt||{};const RT=N._rt;
  // 每一省的自動收復紀錄:進攻中(on)、失敗次數(f)、收復日(won)、暫停日(give)。連續 3 次收不回來(進攻失敗或得而復失)就暫停這一省 180 天
  for(const k of Object.keys(RT)){const b=+k,R=RT[k];const lost=!friendly(tag,b)&&atWar(tag,S.prov[b].c);
    if(S.prov[b].o!==tag){delete RT[k];continue}
    const fail=why=>{R.f=(R.f||0)+1;R.lastF=S.day;/* 人力幾乎用完(補不回損失)時,失敗 1 次就停 */const dry=(N.mp||0)<10;if(R.f>=(dry?1:3)){R.give=S.day;if(!me)return;const m=`自動收復本土:${dry?`人力幾乎用完(剩 ${Math.floor(N.mp||0)}k,補不回損失),這次`:`已經連續 ${R.f} 次`}收不回${pname(b)}(${why}),暫停自動收復這一省 180 天。這一省需要集團軍級的兵力:可以把它設成集團軍的進攻目標,收復後由集團軍守住。附近敵軍多時,可以多路同時進攻分散敵方的預備隊、加強這一帶的制空權,或自己設定進攻目標。`;log(m,'warn','mil');if(typeof window!=='undefined'&&window.autoPauseHit&&!(typeof homeExile==='function'&&homeExile(N)))window.autoPauseHit('home',m,false,b)}};
    if(R.on!=null){if(!lost){R.on=null;R.won=S.day}
      else if(!S.units.some(u=>u.tag===tag&&(u.att===b||(u.path.length&&u.path[u.path.length-1]===b)))){R.on=null;if(me)log(`自動收復本土:${pname(b)}的進攻沒有成功${R.r!=null?`(下令時勝算 ${R.r.toFixed(1)})`:''}。`,'','mil');fail('進攻失敗')}}
    else if(R.won!=null&&lost){if(me)log(`${pname(b)}得而復失(收復後 ${S.day-R.won} 天又被奪回)。`,'warn','mil');R.won=null;fail('收復後又被奪回')}
    else if(R.won!=null&&S.day-R.won>=60){R.f=0;R.won=null}/* 守住 60 天:重新計算 */
    if(R.give!=null&&S.day-R.give>=180){R.give=null;R.f=0}}
  return RT}
const rtStopped=(N,e)=>{const R=N._rt&&N._rt[e];return !!R&&(R.give!=null||(R.lastF!=null&&S.day-R.lastF<20))};
// 被登陸先回防(電腦,所有國家相同;CAPT=oldhd 關閉):敵軍在本土登陸時(homeThreat 的孤立敵佔區),最多同時收復 HD_MAX 個省;
// 待命的師不夠就抽前線的師,前線省份至少留 HD_KEEP 個師,派去收復的師合計不超過全軍 HD_CAP。和敵國陸上戰線相連的失地照原本規則
// 「被登陸」只算靠海、而且整塊都是 HD_DAYS 天內丟的敵佔區;佔了更久的(例如 1938 年的上海)和內陸被突破的照原本規則一次收復一處
const HD_MAX=3,HD_KEEP=10,HD_CAP=.2,HD_DAYS=120;
function landedHome(N){if(!S.exp||window.CAPT==='oldhd')return new Set();const v=homeThreat(N);return new Set(v&&v.pv||[])}
/* 電腦收復失土先集合再打(0.56,所有國家相同;判斷和玩家的自動收復 playerRetake 相同;CAPT=oldrtai 關閉):
   派去的師先到失地隔壁的我方省份等;還有援軍在 3 步以內就先不打。把隔壁會來增援的敵軍也算進去,勝算 1.2 以上才一起進攻,每失敗一次多要五成(1.2 → 1.8 → 2.4)。
   隔壁前線的師有多的也一起打(先留夠擋住其他敵軍的)。沒有守軍、隔壁也沒有敵軍時直接收回。剛被登陸的省份照原本的規則。
   原本各自直接走進失地,一個一個送:中國約四分之一的進攻開打戰力比不到 0.5,成功率 3~5%。
   回傳 {省份:'busy' 等待或進攻中 | 'short' 集合了但不夠強} */
const RT_HOLD=5;/* 電腦的陸軍 4 天左右才安排一次:保留到下一次 */
const rtHold=u=>u._rtH>=S.day;
const rtAct=(u,b)=>u._rtB===b&&S.day-(u._rtD||0)<40;
const rtNeed=(N,b)=>1.2*(1+.5*((N._rt&&N._rt[b]&&N._rt[b].f)||0));
function rtStrike(N,mine,stopped,LH,resp){const tag=N.tag,st={},G={};for(const u of mine)if(u._rtB!=null&&!LH.has(u._rtB)&&rtAct(u,u._rtB)&&!u.sea)(G[u._rtB]=G[u._rtB]||[]).push(u);
  const hold=L=>{for(const u of L){u._rtH=S.day+RT_HOLD;resp.add(u)}};
  for(const k in G){const b=+k,L=G[k];if(S.prov[b].o!==tag||!atWar(tag,S.prov[b].c)||stopped(b)){for(const u of L)if(!u.path.length){u._rtB=null;u._rtH=0}continue}
    if(L.some(u=>u.att===b||u.path.length&&u.path[u.path.length-1]===b)){st[b]='busy';continue}
    const held=L.filter(u=>!u.path.length&&u.att==null&&NB[b].includes(u.p)&&friendly(tag,u.p)),way=L.filter(u=>u.path.length);if(!held.length){if(way.length)st[b]='busy';continue}
    if(way.some(u=>u.path.length<=3)){hold(held);st[b]='busy';continue}
    const us=[],ok=u=>u.org>.55&&u.str>.4&&!cgStay(u);for(const q of NB[b]){if(q>=NL||!friendly(tag,q)||!canStrike(tag,q,b))continue;const all=(S.at[q]||[]).filter(u=>u.tag===tag&&!u.sea);
      const fr=all.filter(u=>!held.includes(u)&&mine.includes(u)&&!u.path.length&&u.att==null&&!cgLock(u)&&!rtHold(u)&&!(u._stg>S.day)&&!resp.has(u)&&ok(u)).sort((x,y)=>unitPow(y,b,true)-unitPow(x,b,true));
      us.push(...held.filter(u=>u.p===q&&ok(u)));const thr=keepThr(tag,q,b);let dk=0;for(const u of all)if(!held.includes(u)&&!fr.includes(u)&&u.att==null&&!u.path.length)dk+=unitPow(u,q,false);
      while(fr.length&&thr>0&&dk<thr*.7)dk+=unitPow(fr.pop(),q,false);us.push(...fr)}
    /* 已經在打這一省的我軍一起算 */const on=S.units.filter(u=>u.tag===tag&&u.att===b);
    if(us.length){const O=retakeOdds(tag,b,us.concat(on)),O2=retakeOdds(tag,b,us.concat(on),{near:true}),nd=rtNeed(N,b);
      if((!O.nD||O.ap>O.dp*nd)&&(!O2.nNear||O2.ap>O2.dp*nd)){const go=[];let w=0;for(const u of on)w+=UT(u).w;const empty=!O.nD&&!O2.nNear;
        for(const u of us.sort((x,y)=>unitPow(y,b,true)-unitPow(x,b,true))){const uw=UT(u).w;if(go.length&&(empty||w+uw>O.wA))continue;go.push(u);w+=uw}
        for(const u of go){u.path=[b];u._rtB=b;u._rtD=S.day;resp.add(u);mvNote(u,'rt','本土'+pname(b)+'被佔')}
        const R=(N._rt=N._rt||{})[b]=N._rt[b]||{f:0};R.on=S.day;R.r=O.nD?+(O2.ap/Math.max(.1,O2.dp)).toFixed(2):null;if(window.ATKLOG&&O2.nD)atkLogPred(tag,b,O2.ap/Math.max(.1,O2.dp),'rt',1);
        hold(held.filter(u=>!go.includes(u)));st[b]='busy';continue}}
    /* 組織度還在恢復、恢復後就夠強:等 */const O3=retakeOdds(tag,b,held.concat(us.filter(u=>!held.includes(u)),on),{near:true});hold(held);st[b]=held.some(u=>!ok(u))&&O3.ap>O3.dp*rtNeed(N,b)?'busy':'short';if(st[b]==='short'&&way.length)st[b]='busy'}
  return st}
function retakeHome(N,mine,stopped,opt={}){const tag=N.tag;const LH=opt.stage?new Set():landedHome(N);let hdB=LH.size?Math.floor(mine.length*HD_CAP)-mine.filter(u=>u._rtB!=null&&LH.has(u._rtB)&&S.day-(u._rtD||0)<40&&(u.path.length||u.att!=null)).length:0;
    // 被佔的本國省份:首都最優先,其次勝利點高的、30 天內剛失守的
    const breach=[];for(let i=0;i<NL;i++){const q=S.prov[i];if(q.o===tag&&atWar(tag,q.c))breach.push(i)}
    // 旁邊還有我方省份的(還收得回來、也最急)優先,30 天內剛失守的再加;深在敵後的排最後(要靠前線推進才收得回)
    const edge=i=>NB[i].some(q=>q<NL&&friendly(tag,q));
    const pri=i=>(i===N.capital?99:0)+PV[i]+(S.day-(S.prov[i].capD||-99)<30?5:0)+(edge(i)?10:-50);breach.sort((a,b)=>pri(b)-pri(a));
    const resp=new Set();resp.none=[];resp.weak=[];const gt=!!opt.gather,RS=gt?rtStrike(N,mine,stopped,LH,resp):{};/* 集合了還是不夠強、也沒有兵可以再派:放回去做別的事 */const letGo=b=>{if(gt)for(const u of mine)if(u._rtB===b&&!u.path.length&&u.att==null){u._rtB=null;u._rtH=0;resp.delete(u)}};let rb=0;const max=opt.max||1;
    for(const b of breach){const ld=LH.has(b);if(rb>=(ld?Math.max(max,HD_MAX):max)){if(LH.size)continue;break}/* 剛被登陸的省:先前零星反攻受挫的 20 天冷卻,兵力足夠時可以提早解除(連續收不回的 180 天暫停照舊) */const sx=stopped(b);if(sx&&(!ld||rtStopped(N,b)))continue;
      // 防守戰力和實際戰鬥一樣算:戰場寬度、地形、要塞、空優,加上正在開進的敵軍;攻方寬度看夾擊方向數
      const O0=retakeOdds(tag,b,[],{near:true}),ds=O0.dp;const nf=gt&&!ld?Math.max(1.3,rtNeed(N,b)+.1):1.3,need=ds*nf+.5;/* 旁邊省份可以增援的敵軍也算進去(只補到戰場寬度) */
      const pw=us=>retakeOdds(tag,b,us).ap;
      // 已經在旁邊或正在前往的我方部隊(避免每隔幾天又補派一批)
      const act=u=>u._rtB===b&&S.day-(u._rtD||0)<40;
      const near=[];for(const q of NB[b])for(const u of (S.at[q]||[]))if(u.tag===tag&&!u.sea)near.push(u);
      for(const u of mine)if(u.path.length&&!near.includes(u)&&(u.path[u.path.length-1]===b||NB[b].includes(u.path[u.path.length-1])&&act(u)))near.push(u);
      if(ld){/* 剛被登陸的省:旁邊能出動的師合起來夠強,就一起進攻(不等 20 天冷卻);不夠就等增援到旁邊集合,不讓先到的師單獨上去 */
        const go=near.filter(u=>mine.includes(u)&&!u.path.length&&u.att==null&&!u.sea&&u.org>.55&&!cgStay(u)&&!resp.has(u)&&NB[b].includes(u.p)&&canStrike(tag,u.p,b));
        if(go.length&&pw(go)>need){for(const u of go){u.path=[b];u._rtB=b;u._rtD=S.day;resp.add(u);mvNote(u,'rt','本土'+pname(b)+'被佔')}if(N._stop)delete N._stop[b];const R=(N._rt=N._rt||{})[b]=N._rt[b]||{f:0};if(R.on==null){R.on=S.day;R.r=null}rb++;continue}}
      const en=gt&&!ld?RS[b]==='busy':mine.some(u=>act(u)&&(u.path.length||NB[b].includes(u.p)));if(en){rb++;continue}/* 這一處已經在收復中:一次只收復一處 */
      if(gt&&RS[b]==='short'){/* 只算集合好的師(前線的師要守自己的省) */near.length=0;for(const u of mine)if(act(u)&&!u.path.length&&NB[b].includes(u.p))near.push(u)}
      if(pw(near)>need){if(RS[b]==='short')letGo(b);continue}
      const dB=bfsHops(tag,[b],y=>friendly(tag,y)||y===b);
      // 只從待命中的部隊挑選;不抽主要前線的師(所在省份旁邊有敵方本來的領土)
      const onFront=x=>NB[x].some(q=>q<NL&&S.prov[q].o!==tag&&atWar(tag,S.prov[q].c));
      // 正在前往較不重要失地(優先度低 5 以上)、還沒開打的師,可以改派到這裡
      const reroute=u=>u.path.length&&u._rtB!=null&&u._rtB!==b&&S.day-(u._rtD||0)<40&&pri(u._rtB)+5<=pri(b);
      /* 首都守軍下限也適用於收復失地:首都的師只抽超過下限的部分(見 aiArmy 的首都守軍下限) */
      let capFree=1e9;{const K=N._capK,c=N.capital;if(K&&S.day-K.d<=1&&c!=null&&c>=0)capFree=(S.at[c]||[]).filter(u=>u.tag===tag&&!u.sea&&!u.path.length).length-K.n}
      const cand=mine.filter(u=>!resp.has(u)&&dB[u.p]>0&&dB[u.p]<=7&&u.att==null&&(!u.path.length||reroute(u))&&u.org>.4&&!(gt&&(rtHold(u)||near.includes(u)))&&!onFront(u.p)&&(u.p!==N.capital||capFree-->0)).sort((x,y)=>dB[x.p]-dB[y.p]);
      if(ld){/* 前線的師排在待命的師後面,每省抽到剩 HD_KEEP 為止 */const stay={},ex=[];for(const u of mine)if(!u.path.length&&u.att==null&&!resp.has(u))stay[u.p]=(stay[u.p]||0)+1;
        for(const u of mine)if(!resp.has(u)&&dB[u.p]>0&&dB[u.p]<=7&&u.att==null&&!u.path.length&&u.org>.4&&u.p!==N.capital&&onFront(u.p)&&stay[u.p]>HD_KEEP){stay[u.p]--;ex.push(u)}
        cand.push(...ex.sort((x,y)=>dB[x.p]-dB[y.p]));cand.length=Math.max(0,Math.min(cand.length,hdB))}
      if(!cand.length){letGo(b);resp.none.push(b);continue}
      // 兵力足夠才派:由近到遠挑到夠為止;全部加起來還不夠就不派(不再零星送兵)
      const pick=[];for(const u of cand){pick.push(u);if(pw(near.concat(pick))>need)break}
      if(!(pw(near.concat(pick))>need)){letGo(b);resp.weak.push([b,need/Math.max(1,pw(near.concat(pick))),{n:near.length+pick.length,nD:O0.nD,nNear:O0.nNear}]);continue}
      // 玩家集結點:失地旁所有己方省份,每省不超過補給上限(同陣營已在或正前往的師都算),滿了就換一省;全滿就原地等
      let slots=null;const stg=opt.stage||ld||gt&&(O0.nD>0||O0.nNear>0);if(stg){slots=NB[b].filter(x=>x<NL&&friendly(tag,x)).map(x=>{let k=0;for(const v of S.at[x]||[])if(!v.sea&&(v.tag===tag||allied(tag,v.tag)))k++;for(const v of mine)if(v.path.length&&v.path[v.path.length-1]===x)k++;return{x,k,cap:provCap(x)}})}
      let n=0;for(const u of pick){let path;
        if(stg){if(NB[b].includes(u.p)&&friendly(tag,u.p)){resp.add(u);u._rtB=b;u._rtD=S.day;n++;continue}
          let best=null;for(const sl of slots){if(sl.k>=sl.cap)continue;const pp=findPath(tag,u.p,sl.x,u.type,true);if(pp&&pp.length&&(!best||pp.length<best[1].length))best=[sl,pp]}
          if(!best)continue;best[0].k++;path=best[1]}
        else{path=findPath(tag,u.p,b,u.type,true);/* 不穿過其他敵佔省份 */if(!path||!path.length)continue}
        u.path=path;u._rtB=b;u._rtD=S.day;resp.add(u);mvNote(u,'rt','本土'+pname(b)+'被佔');n++;if(ld)hdB--}
      if(n){rb++;if(!stg){const R=(N._rt=N._rt||{})[b]=(N._rt||{})[b]||{f:0};if(R.on==null){R.on=S.day;R.r=null}}}}
  return resp}
const PLAN_W=3,MARCO_PREP=40;
function aiPeacetime(N,mine,idle,assist){const tag=N.tag;if(S.day-(N._pd||-99)<20)return;N._pd=S.day;
  const w={};let tw=0;const pl=window.CAPT==='oldplan'?null:planTarget(N);
  // 日本把滿洲國邊境當自己的邊防(關東軍),避免開戰時大陸上沒有部隊
  const own=c=>c===tag||(tag==='JAP'&&c==='MAN');
  for(let i=0;i<NL;i++){if(!own(S.prov[i].c))continue;let s=0;for(const q of NB[i]){const c=S.prov[q].c;if(own(c)||allied(tag,c))continue;const X=N_(c);if(!X)continue;s+=(X.major?3:1)*(X.ideo!==N.ideo?1.5:1)*(atWar(tag,c)||c===N.plan?.t?3:1)*(hasNap(tag,c)&&c!==N.plan?.t?.3:1)}
    if(i===N.capital)s+=2;s=Math.min(s,5);
    /* 準備進攻(N.plan)的目標旁邊:上限之後再加重,否則和其他邊境一樣是 5,集結不起來(所有電腦國家同一規則;CAPT=oldplan 恢復) */
    if(pl&&NB[i].some(q=>q<NL&&S.prov[q].c===pl))s*=PLAN_W;if(s>0){w[i]=s;tw+=s}}
  if(!tw)return;const want={};for(const k in w)want[k]=mine.length*w[k]/tw;
  const have={};for(const u of mine){const d=u.path.length?u.path[u.path.length-1]:u.p;have[d]=(have[d]||0)+1}
  let moved=0;
  for(const u of mine){if(!idle(u)||moved>25)continue;const cur=u.p;if(want[cur]&&have[cur]<=want[cur]+.5)continue;
    let best=-1,bs=.6;for(const k in want){const d=want[k]-(have[k]||0);const sc=d-dist(cur,+k)/900;if(sc>bs){bs=sc;best=+k}}
    if(best>=0){const path=findPath(tag,cur,best,u.type,true);if(path&&path.length){u.path=path;mvNote(u,'pt');have[best]=(have[best]||0)+1;have[cur]--;moved++}
      // 沒有陸路(例如日本本土到滿洲):從港口海運到離目標最近的己方港口
      else if(P[cur].s.length&&(N._pseaT||0)<=S.day){let port=-1,pd=1e9;for(let i=0;i<NL;i++){if(!own(S.prov[i].c)||!P[i].s.length)continue;const d=dist(i,best);if(d<pd){pd=d;port=i}}
        if(port>=0&&port!==cur&&pd<1500&&orderSea(u,port,'pt')===true){have[best]=(have[best]||0)+1;have[cur]--;moved++;if(moved%4===0)N._pseaT=S.day+15}}}}}
// 電腦的艦隊:同一海域、沒有在航行的同類艦隊(潛艇 / 水面)合併成一支,避免地圖上滿是單艘船的艦隊
function aiMergeFleets(tag){const by=new Map();let mg=false;
  for(const f of S.fleets){if(f.tag!==tag||f.path.length)continue;const k=f.z+(isSubFleet(f)?'s':'f');const g=by.get(k);if(!g){by.set(k,f);continue}
    for(const s of SHIP_KEYS){g.ships[s]+=f.ships[s];g.dmg[s]=(g.dmg[s]||0)+(f.dmg[s]||0)}f.ships={dd:0,cl:0,bb:0,cv:0,ss:0};if(!f.det){delete g.det;if(f._inv>(g._inv||0))g._inv=f._inv}/* 追擊小隊和主力合併後就是主力 */mg=true}
  if(mg)S.fleets=S.fleets.filter(f=>SHIP_KEYS.some(k=>f.ships[k]>0))}
const AI_SUB_GROUP=4,AI_SUB_WAIT=60;
/* 海軍航線安全(所有國家相同;CAPT=oldnav 恢復):艦隊航線上(含出發海域與航線旁一格)最強的敵方水面艦隊戰力,相鄰海域算四成 */
function navSafeOn(){return S.exp&&!(typeof window!=='undefined'&&window.CAPT==='oldnav')}
function fleetPathEnemy(f,z){const g={z:f.z,tag:f.tag,path:[]};if(!orderFleet(g,z))return Infinity;const zs=new Set([f.z,...g.path]);for(const x of [...zs])for(const y of SEA(x).n)zs.add(y);/* 航線旁一格也看:敵方艦隊幾天內就能趕到 */let m=0;for(const x of zs){const v=seaControl(f.tag,x).en;if(v>m)m=v}return m}
/* 回家繞路(所有國家相同;CAPT=noback 關閉):最短的航線被強敵擋住時,找一條避得開的路回來。經過的每片海域(敵艦就在那裡算全部,在隔壁算四成)都要打得過,
   門檻和其他出航一樣是 1.3 倍。只用在回防;出去打仗照舊連隔壁的敵艦都算全部。原本只看最短的一條,英國主力在亞得里亞海停了兩年多。找不到回傳 null */
function fleetBack(f,z){if(!S.exp||typeof window!=='undefined'&&window.CAPT==='noback'||f.z===z)return null;const my=navStr(f),ok=y=>my>seaControl(f.tag,y).en*1.3;const prev=new Map([[f.z,-1]]),q=[f.z];
  for(let i=0;i<q.length&&!prev.has(z);i++)for(const y of seaNb(q[i],f.tag))if(!prev.has(y)&&ok(y)){prev.set(y,q[i]);q.push(y)}
  if(!prev.has(z))return null;const r=[];for(let x=z;x!==f.z;x=prev.get(x))r.push(x);return r.reverse()}
// 回防:最短的路安全就走最短的,否則繞路。回傳有沒有出發
function fleetGoBack(f,z){if(!navSafeOn()||navStr(f)>fleetPathEnemy(f,z)*1.3)return orderFleet(f,z);const r=fleetBack(f,z);if(!r)return false;f.path=r;f.prog=0;return true}
// 艦隊活動範圍:離我國控制的港口 3 個海域以內(盟國港口不算)
function navRange(N){const tag=N.tag;if(N._navR&&N._navR.d===S.day)return N._navR.dz;const dz=new Map();const q=[];S.prov.forEach((x,i)=>{if(x.c===tag)for(const z of P[i].s)if(!dz.has(z)){dz.set(z,0);q.push(z)}});
  for(let k=0;k<q.length;k++){const z=q[k],d=dz.get(z);if(d>=3)continue;for(const y of seaNb(z,tag))if(!dz.has(y)){dz.set(y,d+1);q.push(y)}}Object.defineProperty(N,'_navR',{value:{d:S.day,dz},writable:true,configurable:true,enumerable:false});return dz}
// 本土受威脅(所有國家相同;CAPT=oldhome 關閉):
// 1. 敵軍登陸本土:本土(和首都相連的本國原有領土)裡有一塊敵佔區,整塊都在本土裡面(不是陸上戰線推進來的),回傳它的沿岸海域 bz
// 2. 本土海域(本國控制、勝利點 ≥5 的沿岸省份旁)的敵方水面艦隊,達到我國水面艦隊總戰力的 30%(至少 30)
// 受威脅時主力艦隊不接登陸任務,已經出發的取消
function homeOn(){return S.exp&&!(typeof window!=='undefined'&&window.CAPT==='oldhome')}
function homeThreat(N){if(!homeOn())return null;const tag=N.tag;if(N._hT&&N._hT.d===S.day)return N._hT.v;let v=null;
  const c=N.capital;if(c!=null&&c>=0){const home=bfsHops(tag,[c],y=>P[y].tag===tag);const seen=new Uint8Array(NL);const bz=new Set(),pv=[];
    for(let p=0;p<NL;p++){if(home[p]<0||seen[p]||!atWar(tag,S.prov[p].c))continue;const st=[p];seen[p]=1;const comp=[p];let inside=true;
      while(st.length){const x=st.pop();for(const y of NB[x]){if(y>=NL||seen[y]||!atWar(tag,S.prov[y].c))continue;seen[y]=1;if(home[y]<0){inside=false;continue}st.push(y);comp.push(y)}}
      if(inside&&comp.some(x=>(S.at[x]||[]).some(u=>!u.sea&&atWar(tag,u.tag)))){const nw=comp.some(x=>P[x].s.length)&&comp.every(x=>S.prov[x].capD!=null&&S.day-S.prov[x].capD<=HD_DAYS);/* pv:剛被登陸的省份(見 landedHome) */for(const x of comp){if(nw)pv.push(x);for(const z of P[x].s)bz.add(z)}}}
    let own=0;for(const f of S.fleets)if(f.tag===tag)own+=surfStr(f);const hz=new Set();S.prov.forEach((q,i)=>{if(q.o===tag&&q.c===tag&&PV[i]>=5&&home[i]>=0)for(const z of P[i].s)hz.add(z)});
    let en=0;for(const f of S.fleets)if(hz.has(f.z)&&atWar(tag,f.tag))en+=surfStr(f);
    if(bz.size||en>=Math.max(30,own*.3))v={bz:[...bz],en,pv}}
  Object.defineProperty(N,'_hT',{value:{d:S.day,v},writable:true,configurable:true,enumerable:false});return v}
// 出門前先看家裡守不守得住(電腦,所有國家相同;CAPT=oldleave 關閉):艦隊 f 開到 z 以後,比它更早到得了本土的敵方水面艦隊,留在本土附近的艦隊擋不擋得住。
// 只算活動範圍涵蓋我國本土海域的敵國;f 留下來也擋不住的,照常出門。原本英國主力去亞得里亞海,被義大利艦隊堵住回不來,德國就上岸了
const hzCache=()=>{const c=S._hzC;if(c&&c.d===S.day)return c;const v={d:S.day,m:{}};Object.defineProperty(S,'_hzC',{value:v,writable:true,configurable:true,enumerable:false});return v};
function homeSeas(N){const c=hzCache(),k='z'+N.tag;if(c.m[k])return c.m[k];const s=new Set(),cp=N.capital;if(cp!=null&&cp>=0){const h=bfsHops(N.tag,[cp],y=>P[y].tag===N.tag);S.prov.forEach((q,i)=>{if(q.o===N.tag&&q.c===N.tag&&PV[i]>=5&&h[i]>=0)for(const z of P[i].s)s.add(z)})}return c.m[k]=s}
/* 每片海域離 N 本土海域幾格(照 tag 走得通的航線) */function homeSeaDist(N,tag){const c=hzCache(),k=N.tag+'>'+tag;if(c.m[k])return c.m[k];const d=new Map(),q=[];for(const z of homeSeas(N)){d.set(z,0);q.push(z)}for(let i=0;i<q.length;i++){const v=d.get(q[i]);for(const y of seaNb(q[i],tag))if(!d.has(y)){d.set(y,v+1);q.push(y)}}return c.m[k]=d}
function homeCovered(N,f,z){if(!S.exp||typeof window!=='undefined'&&window.CAPT==='oldleave')return true;const H=homeSeas(N);if(!H.size)return true;const tag=N.tag,my=homeSeaDist(N,tag),D=x=>my.has(x)?my.get(x):99,to=D(z);if(!to)return true;
  const E=[];for(const g of S.fleets){if(!atWar(tag,g.tag)||isSubFleet(g))continue;const X=N_(g.tag);if(!X)continue;const r=navRange(X);if(![...H].some(y=>r.has(y)))continue;const d=homeSeaDist(N,g.tag).get(g.z);if(d!=null&&d<to)E.push([d,surfStr(g)])}
  if(!E.length)return true;E.sort((a,b)=>a[0]-b[0]);const mine=S.fleets.filter(g=>g.tag===tag&&g!==f&&!isSubFleet(g)).map(g=>[D(g.path.length?g.path[g.path.length-1]:g.z),surfStr(g)]),me=surfStr(f);let en=0;
  for(const [d,v] of E){en+=v;let own=0;for(const [a,b] of mine)if(a<=d)own+=b;if(own<en&&own+me>=en)return false}return true}
/* 追擊小隊(0.85.0,所有國家相同;CAPT=olddet 恢復整支去追):追小船時不必整支艦隊出動。需要的戰力 = 目標附近與航線上敵方戰力的 DET_X 倍;不到這支艦隊的 DET_R,就從小船開始挑出一支小隊去,主力留在原地。
   f.det = 目標海域;打完或目標跑掉就回主力那裡(主力在航行就回母港)合併。同一個目標只派一支 */
const DET_X=2,DET_R=1/3;
const detOn=()=>S.exp&&!(typeof window!=='undefined'&&window.CAPT==='olddet');
const detEn=(tag,z)=>{let en=0;for(const g of S.fleets)if(g.z===z&&atWar(tag,g.tag))en+=navStr(g);return en};
/* 這片海域已經有小隊去追,而且打得贏 */function detCover(tag,z,en){return S.fleets.some(g=>g.tag===tag&&g.det===z&&navStr(g)>en*1.3)}
/* 派出小隊;不適合(要用到三分之一以上、航線走不通)回傳 false,由整支艦隊去 */
function detSend(f,z){const need=Math.max(detEn(f.tag,z),seaControl(f.tag,z).en,fleetPathEnemy(f,z))*DET_X,my=navStr(f);if(!(need>0)||need>my*DET_R)return false;
  let raw=0;for(const k of SHIP_KEYS)raw+=f.ships[k]*SHIPS[k].pow;const mul=my/raw,take={dd:0,cl:0,bb:0,cv:0,ss:0};let got=0;
  for(const k of['dd','cl','bb','cv'])while(got<need&&take[k]<f.ships[k]){take[k]++;got+=SHIPS[k].pow*mul}
  if(got<need||got>my*DET_R*1.5)return false;const g=addFleet(f.tag,f.z,take,f.mis);
  for(const k of SHIP_KEYS)if(take[k]){const d=(f.dmg[k]||0)*take[k]/f.ships[k];g.dmg[k]=d;f.dmg[k]-=d;f.ships[k]-=take[k]}
  if(!orderFleet(g,z)){for(const k of SHIP_KEYS){f.ships[k]+=g.ships[k];f.dmg[k]+=g.dmg[k]}S.fleets=S.fleets.filter(x=>x!==g);return false}
  g.det=z;return true}
/* 小隊停著的時候:眼前的敵艦打得贏就打完,否則回主力那裡。回傳 true = 這一天處理完了 */
function detDay(N,f){const en=detEn(f.tag,f.z);if(en>0&&navStr(f)>en*1.3)return true;f.det=-1;/* 任務結束,只剩歸隊 */
  const m=S.fleets.find(x=>x.id===N._hMain),to=m&&!m.path.length?m.z:N.homeZone;if(to==null)return false;if(f.z===to)return en<=0;return fleetGoBack(f,to)}
/* 0.99 電腦的潛艇也看敵機(所有國家相同;CAPT=oldsubair 關閉):照目前的敵機,停在 z 30 天內會損失兩成以上就不去;和 fleetAirDanger 同一個標準,同海域的友軍艦隊一起分攤 */
function subAirOn(){return !nvOld()&&window.CAPT!=='oldsubair'}
/* 潛艇挑哪一片(0.108.0,所有電腦國家相同;CAPT=oldsubz 恢復成最近的):先找最近的安全敵國沿海,決定要打哪一國的商船;
   再從同一國的安全沿海裡,挑 30 天預估損失最少的(對商船的作用只看那一國沿海總共有幾艘潛艇,停在哪片都一樣)。
   損失 = 敵機的傷害 ÷ 自己的血量,加上敵方水面艦隊的壓力(兩者都除以各自「不去」的標準);路上經過的海域也算。
   已經在安全的海域時:換過去 30 天內至少少沉一艘才換 */
const subPickOn=()=>!!S.exp&&!(typeof window!=='undefined'&&window.CAPT==='oldsubz');
function subLoss(f,z,C){if(C.has(z))return C.get(z);const hp=fleetHP(f),n=S.fleets.filter(g=>g!==f&&g.z===z&&allied(f.tag,g.tag)).length+1,v=(hp>0?navBmbDay(f.tag,z)/n*30/(hp*.2):0)+Math.max(0,seaControl(f.tag,z).en)/Math.max(.1,navStr(f));C.set(z,v);return v}
function subPick(N,f,tz,safe){const tag=f.tag,here=tz.has(f.z)&&safe(f.z),D=new Map([[f.z,0]]),pv=new Map(),q=[f.z],L=[];let hit=here?f.z:-1;if(here)L.push(f.z);
  for(let i=0;i<q.length;i++)for(const y of seaNb(q[i],tag))if(!D.has(y)){D.set(y,D.get(q[i])+1);pv.set(y,q[i]);q.push(y);if(tz.has(y)&&safe(y)){if(hit<0)hit=y;L.push(y)}}
  if(hit<0)return -1;const own=z=>new Set(SEA(z).p.map(p=>S.prov[p].c).filter(c=>atWar(tag,c))),x0=[...own(hit)].sort((a,b)=>(N_(b).vp||0)-(N_(a).vp||0)||(a<b?-1:1))[0],C=new Map(),cost=z=>{let v=subLoss(f,z,C);for(let y=pv.get(z);y!=null&&y!==f.z;y=pv.get(y))v+=subLoss(f,y,C)*1.6/30;return v};
  let b=hit,bv=cost(hit);for(const z of L)if(z!==hit&&own(z).has(x0)){const v=cost(z);if(v<bv-1e-9){b=z;bv=v}}
  if(here&&b!==f.z&&(cost(f.z)-bv)*.2*f.ships.ss<1)return f.z;return b}
function subAirBad(f,z){if(!subAirOn())return false;const d=navBmbDay(f.tag,z);if(!(d>0))return false;const hp=fleetHP(f),n=S.fleets.filter(g=>g!==f&&g.z===z&&allied(f.tag,g.tag)).length+1;return hp>0&&d/n*30>=hp*.2}
function aiNavy(N){const tag=N.tag;aiMergeFleets(tag);const fl=S.fleets.filter(f=>f.tag===tag);if(!fl.length)return;
  {let m=null,mv=0;for(const f of fl)if(!isSubFleet(f)){const v=surfStr(f);if(v>mv){mv=v;m=f}}N._hMain=m?m.id:null;if(m&&homeThreat(N))for(const f of fl)f._inv=0}
  for(const f of fl){if(f.path.length){/* 主力航行途中,家裡變得守不住:掉頭 */if(S.exp&&N.war.length&&N._hMain===f.id&&N.homeZone!=null&&f.path[f.path.length-1]!==N.homeZone&&!homeCovered(N,f,f.path[f.path.length-1])&&fleetGoBack(f,N.homeZone))f._inv=0;continue}
    if(N.war.length){
      if(isSubFleet(f)){// 潛艇破交:找敵方沿海海域
        // 新潛艇先在母港集結:湊滿 4 艘,或等滿 60 天才出港
        if(f.z===N.homeZone&&f.ships.ss<AI_SUB_GROUP){if(f.hold==null)f.hold=S.day;if(S.day-f.hold<AI_SUB_WAIT)continue}f.hold=null;
        const tz=new Set();S.prov.forEach((q,i)=>{if(atWar(tag,q.c))for(const z of P[i].s)tz.add(z)});
        /* 潛艇破交避開敵方主力(所有國家相同):目標海域的敵方水面艦隊(相鄰海域算四成)比這支潛艇艦隊強時不去;已經在這種海域就換一個目標,沒有就回母港。史實的 U 艇去大西洋打商船,不闖進敵方艦隊的錨地 */
        const air=new Map(),safe=z=>{if(navSafeOn()&&seaControl(tag,z).en>navStr(f))return false;if(!air.has(z))air.set(z,subAirBad(f,z));return !air.get(z)};
        if(subPickOn()){const t=subPick(N,f,tz,safe);if(t===f.z)continue;if(t>=0){orderFleet(f,t);continue}if(!safe(f.z)&&N.homeZone!=null&&f.z!==N.homeZone)orderFleet(f,N.homeZone);continue}
        if(tz.has(f.z)&&safe(f.z))continue;const prev=new Map([[f.z,-1]]);const q=[f.z];let hit=-1;
        for(let i=0;i<q.length&&hit<0;i++){for(const y of seaNb(q[i],tag))if(!prev.has(y)){prev.set(y,q[i]);q.push(y);if(tz.has(y)&&safe(y)){hit=y;break}}}
        if(hit>=0)orderFleet(f,hit);else if((navSafeOn()||subAirOn())&&!safe(f.z)&&N.homeZone!=null&&f.z!==N.homeZone)orderFleet(f,N.homeZone);continue}
      if(f.det!=null){if(N._hMain===f.id||!detOn())delete f.det;/* 主力沒了:自己就是主力 */else if(detDay(N,f))continue}
      const my=navStr(f);let cand=[f.z,...seaNb(f.z,tag)];
      /* 活動範圍:離我國控制的港口(我國沿海省份旁的海域)3 個海域以內(盟國港口不算:法國投降後德國控制大西洋沿岸,義大利艦隊就能一路開到英國);範圍外的不追,已經在範圍外就回母港(史實義大利艦隊不出地中海) */
      if(S.exp){const dz=navRange(N);cand=cand.filter(z=>dz.has(z));if(!dz.has(f.z)&&N.homeZone!=null&&!(f._inv>S.day)){/* 為登陸去爭制海權的艦隊 90 天內不叫回(原本一出範圍就被叫回母港,來回空跑) */let en=0;for(const g of S.fleets)if(g.z===f.z&&atWar(tag,g.tag))en+=navStr(g);if(!en){orderFleet(f,N.homeZone);continue}}}
      /* 本土受威脅(敵軍在本土登陸、或敵方艦隊逼近本土海域):主力艦隊回防,去切斷登陸場的海上航線(所有國家相同;CAPT=oldhome 關閉) */
      if(S.exp&&N._hMain===f.id){const HT=homeThreat(N);if(HT&&HT.bz.length&&!HT.bz.includes(f.z)){let bz=-1,bv=1e9;for(const z of HT.bz){const v=seaControl(tag,z).en;if(v<bv){bv=v;bz=z}}
        if(bz>=0&&my>bv*1.3&&fleetGoBack(f,bz))continue}}
      /* 主力在外面,家裡變得守不住:先回來,不等敵人上岸 */
      if(S.exp&&N._hMain===f.id&&N.homeZone!=null&&f.z!==N.homeZone&&!homeCovered(N,f,f.z)&&fleetGoBack(f,N.homeZone)){f._inv=0;continue}
      // 本土海域防禦:敵艦接近本土沿岸時出擊
      const homeZ=new Set();S.prov.forEach((q,i)=>{if(q.o===tag&&q.c===tag&&PV[i]>=5)for(const z of P[i].s)homeZ.add(z)});
      for(const g of S.fleets)if(atWar(tag,g.tag)&&homeZ.has(g.z))cand.push(g.z);
      /* homeZ 也含新加坡這類遠方領土,所以要等全部加完才檢查 */if(N._hMain===f.id){const hcv=new Map();cand=cand.filter(z=>{if(z===f.z)return true;if(!hcv.has(z))hcv.set(z,homeCovered(N,f,z));return hcv.get(z)})}
      let best=-1,bs=0;const dOn=detOn()&&f.det==null;
      /* 主動攻擊落單的敵艦時,也要打得過目標附近(相鄰海域四成)與航線上的敵方主力,不追進敵方主力艦隊旁邊(所有國家相同;CAPT=oldnav 恢復) */
      if(f.det==null)for(const z of cand){let en=0;for(const g of S.fleets)if(g.z===z&&atWar(tag,g.tag))en+=navStr(g);if(dOn&&z!==f.z&&en>0&&detCover(tag,z,en))continue;if(en>0&&my>en*1.3&&en>bs&&(!navSafeOn()||my>Math.max(seaControl(tag,z).en,fleetPathEnemy(f,z))*1.3)){bs=en;best=z}}
      if(best>=0&&best!==f.z){if(!(dOn&&detSend(f,best)))orderFleet(f,best);continue}
      const here=seaControl(tag,f.z);if(here.en>here.mine*1.2){
        /* 打不過時退到本國沿岸最安全的海域(所有國家相同;CAPT=oldnav 恢復):原本只會退回母港,母港本身被敵方主力壓著時(例如 1939 年的斯卡格拉克海峽)就留在原地被打光 */
        if(navSafeOn()&&N._navR){let bz=-1,bv=here.en;for(const [z,d] of N._navR.dz){if(d!==0||z===f.z)continue;const v=Math.max(seaControl(tag,z).en,fleetPathEnemy(f,z)*.5);if(v<bv){bv=v;bz=z}}if(bz>=0){orderFleet(f,bz);continue}}
        if(N.homeZone!=null&&f.z!==N.homeZone)orderFleet(f,N.homeZone)}}
    else if(N.homeZone!=null&&f.z!==N.homeZone&&!isSubFleet(f)){/* 和平時留在原地 */}}}
function aiDiplo(N){if(!N.fac)return;const f=S.fac[N.fac];if(!f||f.leader!==N.tag)return;
  // 邀請正在與我方敵人作戰的國家
  for(const X of Object.values(S.nations)){if(!X.alive||X.fac||!X.ai)continue;if((N.pp||0)<INVITE_PP)break;if(X.war.some(e=>atWar(N.tag,e))&&aiAcceptInvite(X.tag,N.fac)){payInvite(N,X.tag);joinFaction(X.tag,N.fac)}}
  // AI 間長期戰爭的和談(小國)
}

function enemyNear(tag,z){const w=new Map([[z,1]]);for(const y of SEA(z).n){w.set(y,1);for(const x of SEA(y).n)if(!w.has(x))w.set(x,.5)}let s=0;for(const f of S.fleets)if(w.has(f.z)&&atWar(tag,f.tag))s+=surfStr(f)*w.get(f.z);return s}
// 兩棲登陸:與敵國沒有陸地接觸時嘗試
// 登陸(新版,測試開關 oldinv 回到舊版):
// 1. 「已有陸地接觸就不登陸」只看登陸點附近 3 格,不再因為敵國在世界另一端和盟軍接壤就整國不登陸
// 2. 所有交戰國的候選登陸點一起比較:主要國家、離敵國首都近、城市價值高的優先,守軍少只是其中一項(原本照宣戰順序,先找到的就去)
// 3. 部隊離目標太遠(6 個海域內不到 3 個師)時,先把閒置的師運到離目標最近的友方港口集結,之後從那裡出發
// 只算走得過去的陸地(自己、盟友、交戰國);中立國不能穿過(原本日軍在金邊,隔著中立的暹羅也算和新加坡有陸地接觸)。CAPT=oldln 恢復
function landNear(tag,t,R){const neu=S.exp&&!(typeof window!=='undefined'&&window.CAPT==='oldln');const seen=new Set([t]);let q=[t];for(let d=1;d<=R&&q.length;d++){const nq=[];for(const x of q)for(const y of NB[x]){if(y>=NL||seen.has(y))continue;seen.add(y);if(friendly(tag,y))return true;if(neu&&!atWar(tag,S.prov[y].c))continue;nq.push(y)}q=nq}return false}
function invValue(tag,t,ds){const X=N_(S.prov[t].c);let v=(PV[t]+2)*(X&&X.major?2:1)*(X&&X.over?.5:1);if(X&&X.capital!=null&&X.capital>=0&&km(t,X.capital)<700)v*=1.5;return v/(ds+20)}
// 登陸要面對的守軍:目標省全算,旁邊一圈算一半(幾天內能趕到);兩圈外的不算(所有國家同一規則)
function invDef(tag,t){let s=enemyPowerAt(tag,t);for(const q of NB[t])if(q<NL)s+=.5*enemyPowerAt(tag,q);return s}
const INV_NEAR=2500;
/* 遠征軍(大國、所有國家相同):還有打得到的石油、橡膠產地時,保留全軍 15%(最多 12 個師)集結在離目標最近的友方港口,只用來登陸;沒有目標就解散。CAPT=oldxf 關閉 */
const XF_R=.15,XF_MAX=12,XF_KM=2500;
/* 只選去得了的目標(0.49,所有國家相同;CAPT=oldxt 恢復):條件和真正登陸時一樣——目標離集結港 6 個海域以內;目標附近的海在我方艦隊活動範圍,或已經有制海權;
   而且至少 3 個師走得到集結港(陸路,或海路 12 個海域以內)。原本只看直線距離和盟友港口,德國會選「從台北登陸西貢」,部隊在東普魯士等了一年多 */
const XF_SEA=6,XF_GO=12;
function xfTarget(N){const tag=N.tag;if(!resNeed(N))return null;const chk=!(typeof window!=='undefined'&&window.CAPT==='oldxt');const pt=[];for(let i=0;i<NL;i++)if(P[i].s.length&&friendly(tag,i)&&!hostileAdj(tag,i)&&S.sup[tag]&&S.sup[tag][i])pt.push(i);let b=null;
  const fdz=chk?navRange(N):null,rc={};const reach=sp=>{if(rc[sp]!=null)return rc[sp];const h=bfsHops(tag,[sp],y=>friendly(tag,y)),dz=seaDistTo(sp,tag),pk={};const portOK=p=>P[p].s.some(z=>dz.has(z)&&dz.get(z)<XF_GO);let n=0;
    for(const u of S.units){if(n>=3)break;if(u.tag!==tag||u.sea||u.hg!=null||u.type!=='inf')continue;if(h[u.p]>=0&&h[u.p]<=25){n++;continue}let q=u.p;if(!P[q].s.length){if(pk[q]==null){let g=-1,gd=1e9;for(let i=0;i<NL;i++)if(P[i].s.length&&friendly(tag,i)&&!hostileAdj(tag,i)){const d=km(i,q);if(d<gd){gd=d;g=i}}pk[q]=g}q=pk[q]}if(q>=0&&portOK(q))n++}
    return rc[sp]=n>=3};
  for(let t=0;t<NL;t++){if(!atWar(tag,S.prov[t].c)||!P[t].s.length||PV[t]<3||!xfNear(N,t)||landNear(tag,t,3))continue;if(xnOn()&&N._xfNo&&N._xfNo[t]>S.day)continue;
    if(chk&&!P[t].s.some(z=>{if(fdz.has(z))return true;const sc=seaControl(tag,z);return sc.mine>0&&sc.mine>=enemyNear(tag,z)*1.5}))continue;
    const dz=chk?seaDistTo(t,tag):null;let sp=-1,sd=1e9;for(const i of pt){const d=km(i,t);if(d>=sd||d>XF_KM)continue;if(chk&&(!P[i].s.some(z=>dz.has(z)&&dz.get(z)<XF_SEA)||!reach(i)))continue;sd=d;sp=i}
    if(sp<0)continue;const v=(PV[t]+5)/(sd+500);if((!b||v>b.v)&&(!xnOn()||N._xfB&&N._xfB.t===t||xfNav(N,t)))b={t,sp,v}}
  return b}
/* 產地本身,或旁邊就是產地的沿海城市 */function xfNear(N,t){return provOil(N,t)||NB[t].some(q=>q<NL&&atWar(N.tag,S.prov[q].c)&&provOil(N,q))}
/* 遠征軍的目標拿不拿得到制海權(0.49,所有國家相同;CAPT=oldxn 恢復):2=已經有;1=主力艦隊打得贏目標海域與沿途的敵艦(出航同一個標準:多三成,戰線僵持時多一成半);0=都不行。
   本土受威脅時主力要留守,也算搶不到 */
const XF_WAIT=60,XF_NO=90,XF_BAD=15;/* 連續 XF_BAD 天都搶不到才放棄:敵艦偶爾經過本土,主力留守幾天就回來了 */const xnOn=()=>!(typeof window!=='undefined'&&(window.CAPT==='oldxn'||window.CAPT==='oldxt'));
function xfNav(N,t){const tag=N.tag;if(P[t].s.some(z=>{const sc=seaControl(tag,z);return sc.mine>0&&sc.mine>=enemyNear(tag,z)*1.5}))return 2;if(homeThreat(N))return 0;
  const f=S.fleets.filter(f=>f.tag===tag&&!isSubFleet(f)).sort((a,b)=>navStr(b)-navStr(a))[0];if(!f)return 0;const dz=navRange(N),z=P[t].s.find(z=>dz.has(z)&&homeCovered(N,f,z));if(z==null)return 0;
  const fx=navStalled(N)?1.15:1.3,me=navStr(f);let en=0;for(const g of S.fleets)if(g.z===z&&atWar(tag,g.tag))en+=navStr(g);return me>en*fx&&(f.z===z||!navSafeOn()||me>fleetPathEnemy(f,z)*fx)?1:0}
function expForce(N){if(!S.exp||window.CAPT==='oldxf'||!N.major)return;const tag=N.tag,all=S.units.filter(u=>u.tag===tag&&!u.sea),F=all.filter(u=>u._xf);
  /* 等待中的目標:搶不到制海權,或已經有 3 個師在集結港一帶等了 XF_WAIT 天還沒出發,就放棄,XF_NO 天內不再選它 */
  if(xnOn()&&N._xfT!=null&&F.length){const t=N._xfT,no=N._xfNo||(N._xfNo={});for(const k in no)if(no[k]<=S.day)delete no[k];
    if(F.filter(u=>!u.path.length&&P[u.p].s.length).length>=3){if(!N._xfW||N._xfW.t!==t)N._xfW={t,d:S.day}}else N._xfW=null;
    if(xfNav(N,t))N._xfB=null;else if(!N._xfB||N._xfB.t!==t)N._xfB={t,d:S.day};
    if(N._xfB&&S.day-N._xfB.d>=XF_BAD||N._xfW&&S.day-N._xfW.d>=XF_WAIT){no[t]=S.day+XF_NO;N._xfW=N._xfB=null}}
  const T=N.war.length&&S.fleets.some(f=>f.tag===tag&&!isSubFleet(f))?xfTarget(N):null;
  if(!T){for(const u of F){u._xf=null;u._stg=0}N._xfT=null;return}N._xfT=T.t;const cap=Math.min(XF_MAX,Math.floor(all.length*XF_R));
  /* 已經上岸、正在和敵軍接觸的師交還陸軍 */let n=0;for(const u of F){if(hostileAdj(tag,u.p)&&!u.path.length||u.str<.4){u._xf=null;u._stg=0}else{u._stg=S.day+30;n++}}
  n+=S.units.filter(u=>u.tag===tag&&u.sea&&u._xf).length;const go=u=>{if(u.p===T.sp)return true;const pa=findPath(tag,u.p,T.sp,u.type,true);if(pa&&pa.length&&pa.length<=25){u.path=pa;mvNote(u,'iv','遠征軍集結');return true}
    if(P[u.p].s.length){const rt=seaRoute(u.p,T.sp,tag);if(rt&&rt.length<=12)return orderSea(u,T.sp,'iv','遠征軍集結')===true;return false}
    /* 內陸的師先走到最近的己方港口,下一次再上船 */let b=-1,bd=1e9;for(let i=0;i<NL;i++)if(P[i].s.length&&friendly(tag,i)&&!hostileAdj(tag,i)){const d=km(i,u.p);if(d<bd){bd=d;b=i}}if(b<0)return false;const p2=findPath(tag,u.p,b,u.type,true);if(!p2||!p2.length)return false;u.path=p2;mvNote(u,'iv','遠征軍集結');return true};
  /* 已編入、還沒到集結港的師繼續前進;離集結港 800 公里內、已在沿海的就地待命 */for(const u of F)if(u._xf&&!u.path.length&&u.att==null&&u.p!==T.sp&&(!P[u.p].s.length||km(u.p,T.sp)>800)&&!go(u)&&xnOn()){u._xf=null;u._stg=0;n--}/* 換了目標之後去不了新集結港的師歸隊 */
  if(n>=cap)return;let hD=null,spare=1e9;if(isIsland(N)){const mine=all.filter(u=>u.hg==null);hD=bfsHops(tag,[N.capital],y=>S.prov[y].c===tag);spare=mine.filter(u=>hD[u.p]>=0&&!u._xf).length-homeGarrison(N,mine.length)}
  const cnt={};for(const u of all)cnt[u.p]=(cnt[u.p]||0)+1;const took={};let k=0;
  const L=all.filter(u=>!u._xf&&u.type==='inf'&&u.hg==null&&!u.path.length&&u.att==null&&!(u._stg>S.day)&&!cgLock(u)&&u.str>.7&&u.org>.6).map(u=>[u,(hostileAdj(tag,u.p)?3000:0)+km(u.p,T.sp)]).sort((a,b)=>a[1]-b[1]);
  for(const [u] of L){if(n>=cap||k>=4)break;const fr=hostileAdj(tag,u.p);const c=cnt[u.p],tk=took[u.p]||0;if(fr&&(tk>=Math.floor(c*.3)||c-tk<=2))continue;if(hD&&hD[u.p]>=0&&spare<=0)continue;const p0=u.p;if(!go(u))continue;u._xf=1;u._stg=S.day+30;took[p0]=tk+1;if(hD&&hD[p0]>=0)spare--;n++;k++}}
function aiInvade(N){if(typeof window!=='undefined'&&window.CAPT==='oldinv')return aiInvadeOld(N);
  if(!N.major||!N.war.length||S.day<(N._invT||0))return;N._invT=S.day+45;const tag=N.tag;
  const fleets=S.fleets.filter(f=>f.tag===tag&&!isSubFleet(f));if(!fleets.length)return;
  const invOff=!S.exp||window.CAPT==='noinv'||window.CAPT==='noboth',lim=invOff?9:6;
  const src=S.units.filter(u=>u.tag===tag&&!u.sea&&u.hg==null&&!u.path.length&&u.att==null&&P[u.p].s.length&&!hostileAdj(tag,u.p)&&u.str>.7&&u.org>.7);
  /* 島國:本土必須留守的師不算可登陸兵力(否則「附近有兵」卻一個都派不出去,也不會從前線抽兵集結) */if(S.exp&&window.CAPT!=='oldsrc'&&isIsland(N)){const mine=S.units.filter(u=>u.tag===tag&&!u.sea&&u.hg==null);const h0=bfsHops(tag,[N.capital],y=>S.prov[y].c===tag);let sp0=mine.filter(u=>h0[u.p]>=0).length-homeGarrison(N,mine.length);for(let i=src.length-1;i>=0;i--)if(h0[src[i].p]>=0){if(sp0>0)sp0--;else src.splice(i,1)}}
  const ocR=ocRoom(tag);/* 遠洋運力剩下幾個師:用完時只有已在海外的師能登陸 */
  let best=null,blocked=null,needSea=null,needNear=null;
  /* 派艦隊與集結的目標,優先選離我方(含盟友)港口 INV_NEAR 公里內的,同一級再比價值(原本日本艦隊為了孟買開去阿拉伯海,馬尼拉附近沒有制海權)。所有國家相同;CAPT=oldnear 恢復 */
  const nrOn=S.exp&&window.CAPT!=='oldnear';let fp=null;const nearP=t=>{if(!nrOn)return 0;if(!fp){fp=[];for(let i=0;i<NL;i++)if(P[i].s.length&&friendly(tag,i))fp.push(i)}return fp.some(i=>km(i,t)<=INV_NEAR)?1:0};
  const better=(t,val,o)=>{if(!o)return true;const a=nearP(t);return a!==o.nr?a>o.nr:val>o.val};
  /* 登陸派艦隊也只到艦隊活動範圍(離本國控制港口 3 個海域)內;本土受威脅時主力不接登陸任務(所有國家相同;CAPT=oldfr 恢復) */
  const frOn=S.exp&&window.CAPT!=='oldfr';const fdz=frOn?navRange(N):null;const mainF=[...fleets].sort((a,b)=>navStr(b)-navStr(a))[0],hcC=new Map(),hc=z=>{if(!hcC.has(z))hcC.set(z,homeCovered(N,mainF,z));return hcC.get(z)};const zOK=z=>(!fdz||fdz.has(z))&&hc(z);const fOK=t=>P[t].s.some(zOK);
  // 艦隊只去離本國控制的港口 8 個海域以內的目標(運兵船到得了、艦隊有補給;盟國港口不算,同艦隊活動範圍的理由);不會跑到半個地球外的北極海(所有國家相同)
  let ports=null;const portNear=(t,dz)=>{if(!S.exp||window.CAPT==='nofar')return true;if(!ports){ports=[];for(let i=0;i<NL;i++){const c=S.prov[i].c;if(P[i].s.length&&c===tag)ports.push(i)}}
    dz=dz||seaDistTo(t,tag);for(const i of ports)for(const a of P[i].s){const v=dz.get(a);if(v!=null&&v<=8)return true}return false};
  for(const x of N.war){if(!alive(x))continue;
    // 登陸目標必須是勝利點 ≥3 的城市(佔領後可成為補給來源),否則上岸的部隊永遠沒有補給
    for(let t=0;t<NL;t++){if(S.prov[t].c!==x||!P[t].s.length||PV[t]<3)continue;if(landNear(tag,t,3))continue;if(!intOn()?false:!(provInterest(tag,t)||xfNear(N,t)||N._rs==='ok'&&provValueD(N,t)))continue;/* 利益原則:只登陸有利益的地方 */
      const ds=window.CAPT==='inv351'?enemyPowerAt(tag,t):window.CAPT==='inv2ring'?enemyPowerNear(tag,t,2):invDef(tag,t);const val=invValue(tag,t,ds);
      const z=P[t].s.find(z=>{const sc=seaControl(tag,z);return sc.mine>0&&sc.mine>=enemyNear(tag,z)*1.5});
      if(z==null){if(better(t,val,needSea)&&portNear(t)&&fOK(t))needSea={t,val,nr:nearP(t)};continue}
      // 航線從離目標最近的可用部隊算起
      const dz=seaDistTo(t,tag);const near=[];const ocT=ocOn()&&ocR<=0&&oversea(tag,t);for(const u of src){if(ocT&&!oversea(tag,u.p))continue;let d=99;for(const a of P[u.p].s){const v=dz.get(a);if(v!=null&&v<d)d=v}if(d+1<=lim)near.push([u,d])}
      if(near.length<3){if(better(t,val,needNear)&&portNear(t,dz))needNear={t,val,dz,nr:nearP(t)};continue}
      near.sort((a,b)=>a[1]-b[1]);const rt=seaRoute(near[0][0].p,t,tag);if(!rt||rt.length>lim)continue;
      if(!invOff){if(convoyOld()){if(rt.some(zz=>{const c=seaControl(tag,zz);return c.en>c.mine}))continue}
        else{const rw=routeWorst(tag,rt);/* 估計途中損失超過 37.5% 就不去(等於原本的 1.5 倍) */if(rw.ls>.375+1e-9){const bz=rw.z;if(!blocked||val>blocked.val)blocked={z:bz,val};continue}}}
      /* 只在估計打得下的目標裡挑(否則每次都挑價值最高、守軍最多的目標,算完打不過就整次放棄) */if(S.exp&&window.CAPT!=='invbest'&&ds>0){const ap8=near.map(([u])=>unitPow(u,t,true)).sort((a,b)=>b-a).slice(0,8).reduce((a,b)=>a+b,0)*.5;if(ap8<=ds*1.1)continue}
      if(!best||val>best.val)best={t,ds,val,us:near.map(x=>x[0]),from:near[0][0].p,rt,x}}}
  if(best){const cand=best.us;cand.sort((a,b)=>unitPow(b,best.t,true)-unitPow(a,best.t,true));let ap=0;const go=[];
    /* 島國:登陸不能讓本土守軍低於需要 */let hD=null,spare=1e9;if(S.exp&&isIsland(N)){const mine=S.units.filter(u=>u.tag===tag&&!u.sea&&u.hg==null);hD=bfsHops(tag,[N.capital],y=>S.prov[y].c===tag);spare=mine.filter(u=>hD[u.p]>=0).length-homeGarrison(N,mine.length)}
    const ocB=ocOn()&&oversea(tag,best.t);let ocL=ocR;for(const u of cand){if(go.length>=8)break;if(ocB&&!oversea(tag,u.p)){if(ocL<=0)continue;ocL--}if(hD&&hD[u.p]>=0){if(spare<=0)continue;spare--}go.push(u);ap+=unitPow(u,best.t,true)*.5}
    if(ap>best.ds*1.1||best.ds===0){for(const u of go){u._stg=0;u._xf=null;orderSea(u,best.t,'iv')}const x=best.x;if(go.some(u=>u.sea)&&(x===S.player||allied(S.player,x))){{const LW=S.landWarn=S.landWarn||{};LW[x]={p:best.t,d:S.day}}log(`偵察報告:${nm(tag)}的部隊正從${pname(best.from)}一帶出發,準備登陸${pname(best.t)}!預定航線:${best.rt.map(z=>SEA(z).name).join(' → ')}。在航線上部署比護航更強的艦隊可以攔截(潛艇算一半)。${coastDecTxt(x)}`,'warn');if(x===S.player&&typeof window!=='undefined'&&window.autoPauseHit)window.autoPauseHit('inv',`偵察報告:${nm(tag)}準備登陸${pname(best.t)}(${nm(x)})`,false,best.t)}return}}
  // 前進集結:最想打的目標附近沒有足夠部隊時,把閒置的師運到離目標最近的友方港口(所有國家同一規則)
  if(needNear&&!invOff&&(N._stgT||0)<=S.day){const dz=needNear.dz;let sp=-1,sd=99;
    for(let i=0;i<NL;i++){const c=S.prov[i].c;if(c!==tag&&!withus(tag,c))continue;if(!P[i].s.length||hostileAdj(tag,i)||!(S.sup[tag]&&S.sup[tag][i]))continue;let d=99;for(const a of P[i].s){const v=dz.get(a);if(v!=null&&v<d)d=v}
      if(d+1>lim-1)continue;if(d<sd||(d===sd&&PV[i]>PV[sp])){sd=d;sp=i}}
    if(sp>=0){let n=0;const far=src.filter(u=>u.p!==sp&&!(u._stg>S.day)).sort((a,b)=>km(a.p,sp)-km(b.p,sp));
      /* 第二戰場:陸上戰線僵持 120 天以上時,前線閒置的師也可以抽來集結(每省最多抽四成、至少留 2 個師;所有國家同一規則)
         史實:華北受阻後的上海、杭州灣、大亞灣登陸 */
      if(S.exp&&window.CAPT!=='no2nd'&&far.length<8&&N.war.some(x=>alive(x)&&stallSince(N,x)>=STALL_D)){const by={};
        for(const u of S.units){if(u.tag!==tag||u.sea||u.hg!=null||u.path.length||u.att!=null||u._stg>S.day||cgLock(u)||!hostileAdj(tag,u.p)||u.str<=.7||u.org<=.7)continue;(by[u.p]=by[u.p]||[]).push(u)}
        const pool=[];for(const k in by){const L=by[k],all=(S.at[+k]||[]).filter(x=>x.tag===tag&&!x.sea).length;const take=Math.min(Math.floor(all*.4),all-2);if(take>0)pool.push(...L.slice(0,take))}
        pool.sort((a,b)=>km(a.p,sp)-km(b.p,sp));for(const u of pool){if(far.length>=8)break;far.push(u)}}
      /* 集結的航程最多 12 個海域:遠洋運兵要有沿途的補給與護航,不會從東京繞半個地球運到羅馬再登陸英國(所有國家相同) */
      for(const u of far){if(n>=8)break;
        if(!P[u.p].s.length){/* 內陸的師(前線抽來的)走陸路到集結港 */const path=findPath(tag,u.p,sp,u.type,true);if(path&&path.length){u.path=path;mvNote(u,'iv','集結港');u._stg=S.day+120;n++}continue}
        const rt=seaRoute(u.p,sp,tag);if(!rt||rt.length>12)continue;if(orderSea(u,sp,'iv','集結港')===true){u._stg=S.day+120;n++}}
      if(n){N._stgT=S.day+60;if(S.player&&tag!==S.player&&atWar(S.player,tag)&&(intelOn(S.player,tag)||N_(S.player).ultra===tag))log(`情報:${nm(tag)}正在${pname(sp)}集結部隊,可能準備渡海登陸。`,'warn')}}}
  // 派主力艦隊:打得贏就先清航線上最危險的海域,否則去最想登陸的目標附近建立制海權
  const f=fleets.sort((a,b)=>navStr(b)-navStr(a))[0];if(f.path.length)return;if(frOn&&homeThreat(N))return;
  const fx=navStalled(N)?1.15:1.3;/* 戰線僵局時願意打勢均力敵一點的海戰 */
  /* 出航前看整條航線(不只目的地):沿途最強的敵方水面艦隊也要打得過(所有國家相同;CAPT=oldnav 恢復) */
  const pathOK=z=>!navSafeOn()||navStr(f)>fleetPathEnemy(f,z)*fx;
  if(blocked&&!convoyOld()&&f.z!==blocked.z&&zOK(blocked.z)&&navStr(f)>seaEnemyAt(tag,blocked.z)*fx&&pathOK(blocked.z)){orderFleet(f,blocked.z);f._inv=S.day+90;N._invT=S.day+12;return}
  /* 部隊正在往集結港時,艦隊留在那個目標附近守住制海權,不換去下一個目標 */const hold=nrOn&&needNear&&needNear.nr&&(N._stgT||0)>S.day&&fOK(needNear.t);
  const tg=hold?needNear:needSea||(needNear&&fOK(needNear.t)?needNear:null);if(!tg)return;const z=P[tg.t].s.find(zOK)??P[tg.t].s[0];if(!hc(z))return;let en=0;for(const g of S.fleets)if(g.z===z&&atWar(tag,g.tag))en+=navStr(g);
  if(f.z!==z&&navStr(f)>en*fx&&pathOK(z)){orderFleet(f,z);f._inv=S.day+90;N._invT=S.day+12}}
function aiInvadeOld(N){if(!N.major||!N.war.length||S.day<(N._invT||0))return;N._invT=S.day+45;const tag=N.tag;
  const fleets=S.fleets.filter(f=>f.tag===tag&&!isSubFleet(f));if(!fleets.length)return;
  for(const x of N.war){if(!alive(x))continue;
    let contact=false;for(let i=0;i<NL&&!contact;i++){if(S.prov[i].c!==x)continue;for(const q of NB[i])if(friendly(tag,q)){contact=true;break}}
    if(contact)continue;
    // 登陸目標必須是勝利點 ≥3 的城市(佔領後可成為補給來源),否則上岸的部隊永遠沒有補給
    const coast=[];for(let i=0;i<NL;i++)if(S.prov[i].c===x&&P[i].s.length&&PV[i]>=3)coast.push(i);if(!coast.length)continue;
    const src=S.units.filter(u=>u.tag===tag&&!u.sea&&u.hg==null&&!u.path.length&&u.att==null&&P[u.p].s.length&&!hostileAdj(tag,u.p)&&u.str>.7&&u.org>.7);
    if(src.length<3)continue;
    let best=null,blocked=null;const invOff=!S.exp||window.CAPT==='noinv'||window.CAPT==='noboth',lim=invOff?9:6;
    for(const t of coast){const ds=enemyPowerAt(tag,t);const z=P[t].s.find(z=>{const sc=seaControl(tag,z);return sc.mine>0&&sc.mine>=enemyNear(tag,z)*1.5});
      if(z==null)continue;
      // 航線從離目標最近的可用部隊算起(原本用清單第一支,可能在另一個大洋,例如美國東岸的師去算對日本的航線)
      const dz=seaDistTo(t,tag);const near=[];for(const u of src){let d=99;for(const a of P[u.p].s){const v=dz.get(a);if(v!=null&&v<d)d=v}if(d+1<=lim)near.push([u,d])}
      if(near.length<3)continue;near.sort((a,b)=>a[1]-b[1]);const rt=seaRoute(near[0][0].p,t,tag);
      // 測試版:航線最多 6 個海域(原本 9,可以繞過半個非洲登陸開普敦);沿途每個海域敵方艦隊都不能比我方強(原本只看登陸海域)
      if(!rt||rt.length>lim)continue;
      // 新規則:估計途中損失 37.5% 以內的航線可以接受(和玩家同一條算式);被擋下時記住航線上最危險的海域,之後派主力艦隊去清場
      if(!invOff){if(convoyOld()){if(rt.some(zz=>{const c=seaControl(tag,zz);return c.en>c.mine}))continue}
        else{const rw=routeWorst(tag,rt);/* 估計途中損失超過 37.5% 就不去(等於原本的 1.5 倍) */if(rw.ls>.375+1e-9){const bz=rw.z;if(!blocked||ds<blocked.ds)blocked={z:bz,ds};continue}}}const sc=ds-PV[t]*.5;if(!best||sc<best.sc)best={t,ds,sc,us:near.map(x=>x[0]),from:near[0][0].p,rt}}
    if(!best){// 派主力艦隊去目標附近海域
      const f=fleets.sort((a,b)=>navStr(b)-navStr(a))[0];if(f.path.length)continue;
      // 打得贏才去清航線;打不贏就照舊去登陸點附近建立制海權(原本打不贏就整支艦隊留在母港不動)
      if(blocked&&!convoyOld()&&f.z!==blocked.z&&navStr(f)>seaEnemyAt(tag,blocked.z)*1.3){orderFleet(f,blocked.z);N._invT=S.day+12;continue}
      const t=coast.sort((a,b)=>enemyPowerAt(tag,a)-enemyPowerAt(tag,b))[0];const z=P[t].s[0];let en=0;for(const g of S.fleets)if(g.z===z&&atWar(tag,g.tag))en+=navStr(g);
      if(navStr(f)>en*1.3){orderFleet(f,z);N._invT=S.day+12}continue}
    const cand=best.us;cand.sort((a,b)=>unitPow(b,best.t,true)-unitPow(a,best.t,true));let ap=0;const go=[];
    for(const u of cand){if(go.length>=8)break;go.push(u);ap+=unitPow(u,best.t,true)*.5}
    if(ap>best.ds*1.1||best.ds===0){for(const u of go)orderSea(u,best.t,'iv');if(go.some(u=>u.sea)&&(x===S.player||allied(S.player,x)))log(`偵察報告:${nm(tag)}的部隊正從${pname(best.from)}一帶出發,準備登陸${pname(best.t)}!預定航線:${best.rt.map(z=>SEA(z).name).join(' → ')}。在航線上部署比護航更強的艦隊可以攔截(潛艇算一半)。${coastDecTxt(x)}`,'warn')}
    break}}
// ---------- 歷史事件 ----------
const EVENTS=[
 {id:'eth',d:[1936,5,5],cond:()=>alive('ETH')&&alive('ITA')&&atWar('ITA','ETH')&&(S.exp||N_('ETH').ai&&N_('ITA').ai)/* 新規則:玩家也適用(攻下首都就結束) */,run(){annex('ITA','ETH','義大利軍攻陷阿迪斯阿貝巴,衣索比亞被併入義屬東非。')}},
 {id:'xian',d:[1936,12,12],cond:()=>alive('CHI')&&!S.fac.CN,run(){
   S.fac.CN={n:'中國統一戰線',leader:'CHI',m:[],c:'#5a7fc0'};const go=t=>{if(alive(t)&&!N_(t).fac)joinFaction(t,'CN')};go('CHI');
   const ans=[];for(const t of['PRC','SHX','GXC','YUN','XSM'])if(alive(t)&&!N_(t).fac){ask(t,'西安事變','張學良在西安扣押蔣中正,要求停止內戰、一致抗日。要加入國共合作的統一戰線嗎?',[['加入統一戰線',()=>go(t)],['保持獨立',()=>{}]],0);if(N_(t).ai)ans.push(nm(t)+(N_(t).fac==='CN'?'加入':'保持獨立'))}
   /* 各方的回覆合併成一則通知,不要連跳好幾個視窗 */if(S.player==='CHI'&&ans.length)notify('西安事變',`各方回覆:${ans.join('、')}。`);
   if(S.player!=='CHI')notify('西安事變','蔣中正在西安被扣押後同意停止剿共,國共兩黨與各地軍閥組成抗日統一戰線。')}},
 {id:'marco',d:[1937,7,7],cond:()=>alive('JAP')&&alive('CHI')&&!atWar('JAP','CHI'),run(){
   ask('JAP','盧溝橋事變','北平郊外的盧溝橋發生衝突。要藉機對中國發動全面戰爭嗎?'+warWho('JAP','CHI'),[['全面侵華',()=>declareWar('JAP','CHI',{call:true})],['就地解決',()=>{const m='盧溝橋的衝突就地解決,日本和中國沒有開戰。',me=S.player==='JAP'||S.player==='CHI';log(m,me?'big':'');if(me&&typeof chron==='function')chron(m,'dip')}]],0,'CHI')}},
/* 1937 年底日中沒有開戰:只有文字,沒有數值(玩家是日本或中國時) */
 {id:'quietwinter',d:[1937,12,15],cond:()=>S.exp&&alive('JAP')&&alive('CHI')&&!atWar('JAP','CHI')&&!(S.warStart&&S.warStart['CHI-JAP']!=null)&&(S.player==='JAP'||S.player==='CHI'),run(){
   if(typeof chron==='function')chron('北平的冬天:華北無異狀。這一年,日本和中國沒有開戰。','dip');
   notify('北平的冬天',S.player==='JAP'?'北平下雪了。盧溝橋上照常有人趕著驢車過橋,駐屯軍的哨兵縮著脖子換崗。\n\n參謀本部送來一份例行報告:「華北無異狀。」石原莞爾看完,放回桌上:「今年最好的一份報告,就是這一份。」\n\n沒有人會為沒有發生的戰爭辦慶祝會。':'北平下雪了。盧溝橋上照常有人趕著驢車過橋,城裡的學校照常上課。\n\n前線送來一份例行報告:「平津無異狀。」\n\n沒有人知道這樣的冬天還有幾個。')}},
 {id:'indo1',d:[1940,9,22],cond:()=>alive('JAP')&&alive('VIC')&&(S.exp||atWar('JAP','CHI')),run(){
   const l=[];for(let i=0;i<NL;i++)if(S.prov[i].o==='VIC'&&S.prov[i].c==='VIC'&&P[i].lon>100&&P[i].lon<110&&P[i].lat>17&&P[i].lat<24)l.push(i);if(!l.length)return;
   ask('JAP','進駐北部法屬印度支那','切斷援華的滇越鐵路:要求維琪法國允許日軍進駐北部印度支那?',[['提出要求',()=>ask('VIC','日本的要求','日本要求進駐北部印度支那。維琪法國無力抵抗。',[['接受',()=>{cede(l,'JAP');log('日軍進駐北部法屬印度支那。','big')}],['拒絕',()=>declareWar('JAP','VIC')]],0)],['不要',()=>{}]],0)}},
 {id:'indo2',d:[1941,7,28],cond:()=>alive('JAP')&&alive('VIC'),run(){
   const l=[];for(let i=0;i<NL;i++)if(S.prov[i].o==='VIC'&&S.prov[i].c==='VIC'&&P[i].lon>100&&P[i].lon<110&&P[i].lat<24&&P[i].lat>8)l.push(i);if(!l.length)return;
   ask('JAP','進駐南部法屬印度支那','取得進攻東南亞的跳板:要求進駐南部印度支那?'+(alive('USA')&&!atWar('USA','JAP')?'(美國將實施石油禁運)':''),[['提出要求',()=>{cede(l,'JAP');S.wt+=5;log('日軍進駐南部法屬印度支那'+(alive('USA')&&!atWar('USA','JAP')?',美國凍結日本資產並實施石油禁運。':'。'),'big')}],['不要',()=>{}]],0)}},
 {id:'pearl',d:[1941,12,7],cond:()=>alive('JAP')&&alive('USA')&&!atWar('JAP','USA')&&!allied('JAP','USA'),run(){
   ask('JAP','偷襲珍珠港','聯合艦隊已就位。要同時偷襲珍珠港並進攻英美荷在東南亞的屬地嗎?',[['發動攻擊',()=>{
     declareWar('JAP','USA');for(const t of['ENG','NET'])if(alive(t)&&!atWar('JAP',t))declareWar('JAP',t);
     // 珍珠港奇襲:美軍太平洋艦隊受創
     const pz=provByCity('珍珠港');if(pz>=0)for(const f of S.fleets)if(f.tag==='USA'&&P[pz].s.includes(f.z)){f.ships.bb=Math.floor(f.ships.bb*.3);f.ships.cl=Math.floor(f.ships.cl*.7);f.ships.dd=Math.floor(f.ships.dd*.8)}
     if(S.fac.AL&&!N_('USA').fac)joinFaction('USA','AL');
     if(alive('GER')&&!atWar('GER','USA'))ask('GER','對美宣戰','日本已經攻擊美國。德國要履行盟約對美國宣戰嗎?',[['宣戰',()=>{declareWar('GER','USA');axisUsaAsk()}],['不要',()=>{}]],0);
     notify('珍珠港事件','日本偷襲珍珠港,美國太平洋艦隊損失慘重。美國正式對日宣戰,太平洋戰爭爆發。')}],['不要',()=>{}]],0,'USA')}},
 {id:'rhine',d:[1936,3,7],cond:()=>alive('GER'),run(){S.wt+=4;notify('萊茵蘭再軍事化','德軍開進萊茵蘭非軍事區。英法沒有作出軍事回應,歐洲的緊張局勢升高。')}},
 {id:'axis',d:[1936,11,1],cond:()=>alive('GER')&&alive('ITA')&&!N_('ITA').fac&&S.fac.AX,run(){
   ask('ITA','羅馬—柏林軸心','德國提議與義大利建立軸心同盟。義大利要加入軸心國嗎?',[['加入軸心國',()=>joinFaction('ITA','AX')],['保持獨立',()=>{}]],0,'GER')}},
 {id:'anschluss',d:[1938,3,12],cond:()=>alive('GER')&&alive('AUS')&&!atWar('GER','AUS'),run(){
   ask('GER','德奧合併','德國可以要求併入奧地利。要這麼做嗎?',[['併入奧地利',()=>{
     ultGo('GER','AUS')}],['暫時不要',()=>{}]],0)}},
 {id:'munich',d:[1938,9,30],cond:()=>alive('GER')&&alive('CZE')&&!atWar('GER','CZE'),run(){
   const sud=sudeten();
   const doIt=()=>{cede(sud,'GER');if(window.CAPT!=='oldczmp')for(const i of sud)S.prov[i].an='GER';/* 史實:蘇台德的德裔居民被徵召入伍 */S.fired.munichOK=true;S.wt+=6;log('慕尼黑協定:蘇台德地區割讓給德國。','big')};
   ask('GER','蘇台德危機','德國可以要求捷克斯洛伐克割讓蘇台德地區。要提出要求嗎?',[['提出要求',()=>{
     const ap=['ENG','FRA'].find(t=>alive(t)&&!N_(t).ai);
     if(ap)ask(ap,'慕尼黑會議','德國要求取得蘇台德地區。是否同意以換取和平?',[['同意',()=>{if(!N_('CZE').ai)ask('CZE','慕尼黑協定','列強決定把蘇台德割讓給德國。你要接受嗎?'+ultNote('GER','CZE'),[['接受',doIt],['拒絕並抵抗',()=>declareWar('GER','CZE')]],0);else doIt()}],['拒絕,保證捷克獨立',()=>{N_(ap).guar.push('CZE');log(`${nm(ap)}保證捷克斯洛伐克的獨立。`,'big')}]],0);
     else if(!N_('CZE').ai)ask('CZE','慕尼黑協定','英法同意把蘇台德割讓給德國。你要接受嗎?'+ultNote('GER','CZE'),[['接受',doIt],['拒絕並抵抗',()=>declareWar('GER','CZE')]],0);
     else doIt()}],['放棄要求',()=>{}]],0)}},
 {id:'prague',d:[1939,3,15],cond:()=>alive('GER')&&alive('CZE')&&!atWar('GER','CZE')&&annexOK('GER','CZE')&&S.fired.munichOK,run(){
   ask('GER','佔領捷克',`德國可以佔領捷克斯洛伐克的剩餘部分。${Object.values(S.nations).some(n=>n.alive&&n.guar.includes('CZE'))?'\n後果:已有國家保證捷克獨立('+Object.values(S.nations).filter(n=>n.alive&&n.guar.includes('CZE')).map(n=>nm(n.tag)).join('、')+(backOn()?')。它們會先決定要不要替捷克撐腰:有人撐腰的話,你再決定退讓或開戰。':'),選擇佔領會直接對捷克宣戰,保證國會一起參戰。'):'\n後果:捷克會收到最後通牒,屈服就整個併入德國;若選擇抵抗則會開戰。'}要行動嗎?`,[['佔領',()=>{
     const g=Object.values(S.nations).some(n=>n.alive&&n.guar.includes('CZE'));
     if(g&&!backOn())declareWar('GER','CZE');else ultGo('GER','CZE')}],['暫不行動',()=>{}]],0)}},
 {id:'guarPOL',d:[1939,3,31],cond:()=>alive('POL')&&S.plDz!=='yes'/* 波蘭把但澤給了德國 */&&!allied('GER','POL')&&!N_('POL').over/* 已經是別國的附屬國:沒有獨立可以保證 */,run(){for(const t of['ENG','FRA'])if(alive(t)&&!N_(t).guar.includes('POL')&&!allied(t,'POL'))ask(t,'保證波蘭獨立',alive('GER')&&atWar(t,'GER')?'德國的擴張威脅到波蘭。我國已經在和德國作戰,這份保證是表明立場:別的國家進攻波蘭時,我國也會參戰。要保證波蘭的獨立嗎?':'德國的擴張威脅到波蘭。要保證波蘭的獨立嗎?(德國若進攻波蘭,你會自動參戰)',[['提供保證',()=>{N_(t).guar.push('POL');log(`${nm(t)}保證波蘭的獨立。`,'big')}],['不要',()=>{}]],0)}},
 {id:'albania',d:[1939,4,7],cond:()=>alive('ITA')&&alive('ALB')&&!atWar('ITA','ALB')&&annexOK('ITA','ALB'),run(){
   ask('ITA','入侵阿爾巴尼亞','義大利可以出兵阿爾巴尼亞。要行動嗎?',[['出兵',()=>ultGo('ITA','ALB')],['不要',()=>{}]],0)}},
 {id:'pact',d:[1939,8,23],cond:()=>alive('GER')&&alive('SOV')&&!atWar('GER','SOV')&&!allied('SOV','ENG')&&!allied('SOV','FRA'),run(){
   const go=()=>{S.fired.pactOK=true;S.wt+=5;log('德蘇互不侵犯條約簽署,秘密議定書劃分了東歐勢力範圍。','big')};
   if(!N_('GER').ai)ask('GER','德蘇互不侵犯條約','與蘇聯簽訂互不侵犯條約並劃分東歐勢力範圍?',[['簽署',()=>{if(!N_('SOV').ai)ask('SOV','德蘇互不侵犯條約','德國提議簽署互不侵犯條約並劃分東歐。',[['簽署',go],['拒絕',()=>{}]],0);else go()}],['不要',()=>{}]],0);
   else ask('SOV','德蘇互不侵犯條約','德國提議簽署互不侵犯條約並劃分東歐勢力範圍。',[['簽署',go],['拒絕',()=>{}]],0)}},
 {id:'weiss',d:[1939,9,1],cond:()=>alive('GER')&&alive('POL')&&!atWar('GER','POL')&&!everWar('GER','POL')&&!allied('GER','POL')/* 波蘭往西邊靠 */,run(){
   ask('GER','白色方案','進攻波蘭的計畫已就緒。英法可能因此參戰。要發動進攻嗎?'+warWho('GER','POL'),[['進攻波蘭',()=>declareWar('GER','POL')],['暫緩',()=>{}]],0)}},
 {id:'sovpol',d:[1939,9,17],cond:()=>S.fired.pactOK&&alive('SOV')&&alive('POL')&&atWar('GER','POL')&&!atWar('SOV','POL')&&!allied('SOV','POL')/* 波蘭往東邊靠 */,run(){
   ask('SOV','進軍波蘭東部','依照秘密議定書,蘇聯可以進軍波蘭東部。要行動嗎?(選「進軍」會對波蘭宣戰。你的集團軍不會自己越境:要替集團軍設定進攻目標,才會進入波蘭)'+warWho('SOV','POL'),[['進軍',()=>{declareWar('SOV','POL');if(S.player==='SOV')log('已對波蘭宣戰。集團軍不會自己越境:請在陸軍分頁替集團軍設定進攻目標(例如波蘭東部的城市),部隊才會進入波蘭;波蘭投降時,誰佔領的土地就歸誰。','warn')}],['不要',()=>{}]],0)}},
 {id:'winter',d:[1939,11,30],cond:()=>alive('SOV')&&alive('FIN')&&!atWar('SOV','FIN')&&!N_('FIN').fac,run(){
   ask('SOV','冬季戰爭','芬蘭拒絕了領土交換的要求。要進攻芬蘭嗎?'+warWho('SOV','FIN'),[['進攻',()=>declareWar('SOV','FIN')],['不要',()=>{}]],0)}},
 {id:'winterpeace',d:[1940,3,13],cond:()=>atWar('SOV','FIN')&&alive('FIN')&&alive('SOV'),run(){
   const go=()=>makePeace('SOV','FIN',true);
   if(!N_('FIN').ai)ask('FIN','莫斯科和約','蘇聯提議停戰,依戰況開和談(佔優勢的一方用談判點換對方的地,沒換走的地歸還)。要接受嗎?',[['接受',go],['繼續戰鬥',()=>{}]],0);
   else if(!N_('SOV').ai)ask('SOV','莫斯科和約','芬蘭願意停戰,依戰況開和談(佔優勢的一方用談判點換對方的地,沒換走的地歸還)。要接受嗎?',[['接受',go],['繼續戰鬥',()=>{}]],0);else go()}},
 {id:'weser',d:[1940,4,9],cond:()=>alive('GER')&&(atWar('GER','ENG')||atWar('GER','FRA'))&&alive('NOR')&&!everWar('GER','NOR'),run(){
   ask('GER','威悉演習','進攻丹麥與挪威,確保瑞典鐵礦的運輸?\n後果:德國會對丹麥與挪威宣戰。'+warWho('GER','DEN','NOR'),[['進攻',()=>{if(alive('DEN'))declareWar('GER','DEN');declareWar('GER','NOR')}],['不要',()=>{}]],0)}},
 {id:'gelb',d:[1940,5,10],cond:()=>alive('GER')&&atWar('GER','FRA'),run(){
   ask('GER','黃色方案',`經由荷蘭、比利時、盧森堡繞過馬其諾防線進攻法國?\n後果:德國會對荷蘭、比利時、盧森堡宣戰${S.exp?((N_('GER').spirits||[]).some(s=>SPIRITS[s.id]&&SPIRITS[s.id].blitz)?',並獲得 120 天的「閃擊攻勢」:裝甲師進攻 +60%,步兵不受影響。':'。目前沒有「閃擊戰」精神,不會有進攻加成(完成國策「機動戰的實踐」可以取得)。'):',並獲得 120 天閃電戰加成(進攻力 +30%,裝甲 +50%)。'}`+warWho('GER','NET','BEL','LUX'),[['進攻低地國家',()=>{for(const t of['NET','BEL','LUX'])if(alive(t))declareWar('GER',t);S.blitz=S.blitz||{};S.blitz.GER=S.day+120;if(!S.exp)log('閃電戰:德軍進攻力 +30%(裝甲 +50%),持續 120 天。','warn')}],['不要',()=>{}]],0)}},
 {id:'itawar',d:[1940,6,10],cond:()=>alive('ITA')&&alive('GER')&&allied('ITA','GER')&&['FRA','ENG'].some(t=>alive(t)&&atWar('GER',t)&&!atWar('ITA',t))/* 已經和英法交戰(例如玩家自己宣戰)就不再問 */,run(){
   ask('ITA','義大利參戰',(!alive('FRA')||surrenderInfo(N_('FRA')).capLost||surrenderInfo(N_('FRA')).total>=surrenderInfo(N_('FRA')).thr*.3?'德國在西線節節勝利。':'德國和英法的戰爭已經打了一年,還沒有分出勝負。')+'義大利要對英法宣戰嗎?'+warWho('ITA',...['FRA','ENG'].filter(t=>atWar('GER',t))),[['宣戰',()=>{for(const t of['FRA','ENG'])if(alive(t)&&atWar('GER',t))declareWar('ITA',t)}],['保持中立',()=>{}]],0)}},
 {id:'grc',d:[1940,10,28],cond:()=>alive('ITA')&&alive('GRE')&&!atWar('ITA','GRE')&&N_('ITA').war.length>0,run(){
   ask('ITA','進攻希臘','從阿爾巴尼亞進攻希臘?'+warWho('ITA','GRE'),[['進攻',()=>declareWar('ITA','GRE',{call:'nb'})],['不要',()=>{}]],0)}},
 {id:'tripartite',d:[1940,11,20],cond:()=>S.fac.AX&&alive('GER'),run(){
   for(const t of['HUN','ROM','BUL'])if(alive(t)&&!N_(t).fac&&!atWar(t,'GER')&&!N_(t).war.length)ask(t,'三國同盟條約','德國邀請你加入軸心國。'+(t===S.player?nbNote(t,'AX'):''),[['加入',()=>joinFaction(t,'AX')],['拒絕',()=>{}]],0)}},
 {id:'baltic',d:[1940,6,15],cond:()=>S.fired.pactOK&&alive('SOV'),run(){
   for(const t of['EST','LAT','LIT'])if(alive(t)&&!N_(t).fac&&!N_(t).war.length&&!atWar('SOV',t))ask('SOV',`兼併${nm(t)}`,`依照勢力範圍劃分,要求${nm(t)}併入蘇聯?`,[['提出要求',()=>ultGo('SOV',t)],['不要',()=>{}]],0)}},
 {id:'bess',d:[1940,6,28],cond:()=>S.fired.pactOK&&alive('SOV')&&alive('ROM')&&!atWar('SOV','ROM')&&!allied('ROM','GER'),run(){
   const l=[];for(let i=0;i<NL;i++)if(S.prov[i].o==='ROM'&&((P[i].lon>27.4&&P[i].lat>45.6)||(P[i].lat>47.6&&P[i].lon>25.2)))l.push(i);/* 比薩拉比亞在多瑙河口以北:加拉茨、康斯坦察是羅馬尼亞本土 */
   ask('SOV','比薩拉比亞','要求羅馬尼亞割讓比薩拉比亞與北布科維納?',[['提出要求',()=>ask('ROM','蘇聯的最後通牒',bessTxt(l),[['接受',()=>{cede(l,'SOV');log('羅馬尼亞割讓比薩拉比亞給蘇聯。','big')}],['拒絕',()=>declareWar('SOV','ROM')]],0)],['不要',()=>{}]],0)}},
 {id:'yugo',d:[1941,4,6],cond:()=>alive('GER')&&alive('YUG')&&!atWar('GER','YUG')&&!everWar('GER','YUG')&&N_('GER').war.length>0&&alive('ITA')&&allied('ITA','GER')/* 巴爾幹戰役是為了救援義大利:義大利和德國同陣營才觸發 */,run(){
   ask('GER','進攻南斯拉夫','南斯拉夫發生反德政變。要進攻南斯拉夫(並支援義大利對希臘的作戰)嗎?'+warWho('GER','YUG','GRE'),[['進攻',()=>{declareWar('GER','YUG',{call:true});if(alive('GRE')&&!atWar('GER','GRE'))declareWar('GER','GRE',{call:'nb'})}],['不要',()=>{}]],0)}},
 {id:'barbarossa',d:[1941,6,22],cond:()=>alive('GER')&&alive('SOV')&&!atWar('GER','SOV')&&!everWar('GER','SOV'),run(){
   ask('GER','巴巴羅薩行動','對蘇聯發動全面進攻?'+warWho('GER','SOV'),[['發動進攻',()=>{declareWar('GER','SOV',{call:true});if(alive('FIN')&&!atWar('FIN','SOV')&&!N_('FIN').fac&&N_('FIN').ai)declareWar('FIN','SOV',{silent:true})}],['暫緩',()=>{}]],0)}},
 {id:'usa',d:[1941,12,12],cond:()=>alive('GER')&&alive('USA')&&!atWar('USA','GER')&&!allied('USA','GER')&&(!S.exp||window.CAPT==='oldusa'||atWar('USA','JAP')&&allied('JAP','GER')||!!(S.firedD&&S.firedD.usa_atl>0))/* 新規則:美日已開戰且日德同陣營(德國依盟約對美宣戰),或美國走了「大西洋護航」路線,才觸發 */,run(){
   ask('USA','對德宣戰','德國與義大利仍在歐洲作戰。美國要加入同盟國,對軸心國宣戰嗎?',[['加入同盟國',()=>{if(S.fac.AL&&!N_('USA').fac)joinFaction('USA','AL');if(!atWar('USA','GER'))declareWar('USA','GER',{call:true});if(alive('ITA')&&!atWar('USA','ITA')&&allied('ITA','GER'))declareWar('USA','ITA')}],['維持中立',()=>{}]],0)}},
];
/* 德國對美國宣戰後,德國陣營裡已經和同盟國交戰的大國也要各自表態(史實:義大利同一天對美宣戰)。日本自己開戰,不問(0.47;CAPT=oldusa2 恢復) */
function axisUsaAsk(){if(window.CAPT==='oldusa2'||!alive('USA')||!atWar('GER','USA'))return;const f=factionOf('GER');if(!f)return;for(const t of f.m.slice()){const X=N_(t);if(t==='GER'||t==='JAP'||!X||!X.alive||!X.major||X.over||atWar(t,'USA')||allied(t,'USA')||!X.war.length)continue;
  ask(t,'對美宣戰',`德國已經對美國宣戰。${nm(t)}要跟著對美國宣戰嗎?\n\n宣戰:美國成為敵國,可能在我國的戰場登陸。\n不要:和美國維持和平,德國不會追究。`,[['宣戰',()=>declareWar(t,'USA')],['不要',()=>{}]],0,'GER')}}
/* 比薩拉比亞的最後通牒:寫清楚要交出哪些省份、接受和拒絕各會怎樣 */
function bessTxt(l){const f=l.reduce((a,i)=>a+S.prov[i].civ+S.prov[i].mil+S.prov[i].dock,0),n=S.units.filter(u=>u.tag==='ROM'&&!u.sea&&l.includes(u.p)).length,w=l.filter(i=>S.prov[i].fort>0).length;
  return `蘇聯要求割讓比薩拉比亞與北布科維納。\n\n・要交出的省份:${l.slice().sort((a,b)=>PV[b]-PV[a]).map(pname).join('、')}(${l.length} 省,勝利點 ${l.reduce((a,i)=>a+PV[i],0)}${f?`,工廠 ${f} 座`:''}${w?`,${w} 省有要塞`:''})。\n・接受:這些省份立刻歸蘇聯,工廠和要塞一起交出去${n?`;駐在那裡的 ${n} 個師撤回國內`:''}。\n・拒絕:蘇聯立刻向我國宣戰。`+ultNote('SOV','ROM')}
// 兩國曾經交戰過(例如波蘭投降後被扶植成傀儡,又「活」了過來):開戰類事件不再觸發
const everWar=(a,b)=>!!(S.warStart&&S.warStart[[a,b].sort().join('-')]!=null);
// 慕尼黑協定割讓的範圍:波希米亞北部邊境(庫特納霍拉)與北摩拉維亞(俄斯特拉發)。布拉格、布爾諾留給捷克(史實 1939/3 才被佔領)
const SUDETEN=['庫特納霍拉','俄斯特拉發'];
function sudeten(){const L=[];for(let i=0;i<NL;i++)if(P[i].tag==='CZE'&&SUDETEN.includes(pname(i))&&S.prov[i].o==='CZE'&&S.prov[i].c==='CZE')L.push(i);return L}
const GER_EXPAND=new Set(['rhine','axis','anschluss','munich','prague','pact','weiss','weser','gelb','itawar','tripartite','yugo','barbarossa','usa','sovpol','baltic','bess']);
/* 傀儡國的擴張事件:一開始就取消,不再跑觸發條件(原本最後才檢查,投降後的德國還在準備進攻波蘭,1941/5/1 起每天出錯) */
function subjBlocked(id){const o=t=>{const N=N_(t);return !!(N&&N.over)};return o('GER')&&GER_EXPAND.has(id)&&id!=='usa'||o('ITA')&&ITA_HIST.has(id)||o('JAP')&&JAP_HIST.has(id)||o('SOV')&&SOV_HIST.has(id)}
function eventBlocked(id){const G=N_('GER'),U=N_('SOV'),E=N_('ENG');
  // 傀儡國不會再觸發自己的擴張事件(例如投降後成為傀儡的德國對南斯拉夫宣戰)
  if(subjBlocked(id))return true;
  if(G&&G.altGov&&GER_EXPAND.has(id))return true;if(U&&(U.altCS||allied('SOV','ENG')||allied('SOV','FRA'))&&(id==='pact'||id==='sovpol'))return true;/* 蘇聯已加入英法陣營(集體安全或大同盟):不簽德蘇條約、不進攻波蘭 */if(E&&E.altEarly&&(id==='munich'||id==='prague'))return true;const I=N_('ITA'),J=N_('JAP');if(I&&I.altStresa&&ITA_HIST.has(id))return true;if(J&&J.altPeace&&JAP_HIST.has(id))return true;return false}
const ITA_HIST=new Set(['axis','itawar','grc','albania']),JAP_HIST=new Set(['marco','shanghai','indo1','indo2','pearl','embargo','tojo']),SOV_HIST=new Set(['sovpol','winter','baltic','bess']);
const EV_ERR=new Set();
function evErr(ev,e){if(EV_ERR.has(ev.id))return;EV_ERR.add(ev.id);if(typeof loopErr==='function')loopErr(e);else console.error(e)}
function runEvents(){S.firedD=S.firedD||{};
  // 舊版:巴巴羅薩的固定日期前 120 天,電腦操控的德國開始在蘇聯邊境集結
  if(!S.exp&&!S.fired.barbarossa){const G=N_('GER');if(G&&G.alive&&G.ai&&!G.plan&&S.day>=dayOf(1941,6,22)-120&&alive('SOV')&&!atWar('GER','SOV')&&!eventBlocked('barbarossa'))G.plan={t:'SOV',d:S.day}}
  /* 盧溝橋事變前 MARCO_PREP 天,電腦操控的日本開始在中國邊境集結;事變不會發生或就地解決時取消 */
  if(window.CAPT!=='oldplan'){const J=N_('JAP'),d=dayOf(1937,7,7);if(J&&J.alive&&J.ai){if(!S.fired.marco){if(S.day>=d-MARCO_PREP&&!eventBlocked('marco')&&alive('CHI')&&!atWar('JAP','CHI')){if(!J.plan)J.plan={t:'CHI',d:S.day}}else if(J.plan&&J.plan.t==='CHI')J.plan=null}else if(J.plan&&J.plan.t==='CHI'&&!atWar('JAP','CHI'))J.plan=null}}
  for(const ev of EVENTS.concat(PEOPLE_EVENTS,SCW_EVENTS,S.exp?EXP_EVENTS:[])){if(S.fired[ev.id])continue;
    const X=S.exp&&(EVX[ev.id]||ev.x);if(X){/* 一個事件出錯:照樣暫停並告訴玩家,但當天其他事件、自動存檔和畫面更新繼續 */try{runEventX(ev,X)}catch(e){evErr(ev,e)}continue}
    if(S.day<dayOf(...ev.d))continue;S.fired[ev.id]=true;if(eventBlocked(ev.id)){S.firedD[ev.id]=-1;continue}if(ev.cond()){S.firedD[ev.id]=S.day;ev.run()}else S.firedD[ev.id]=-1}
  // 租借法案
  const d=dateOf(S.day);if(d.d===1&&!S.exp&&alive('CHI')&&atWar('CHI','JAP')&&!N_('CHI')._aid){N_('CHI')._aid=1;N_('CHI').lend+=8;if(allied(S.player,'CHI'))log('蘇聯與美國開始援助中國抗戰(軍工產能增加)。','good')}
  if(d.d===1&&!S.exp&&S.day>=dayOf(1941,3,11)){for(const t of['ENG','SOV'])if(alive(t)&&atWar(t,'GER')&&!N_(t)._lendBase){N_(t)._lendBase=1;N_(t).lend+=t==='ENG'?6:8;if(t===S.player||allied(S.player,t))log(`租借法案:${nm(t)}獲得美國援助。`,'good')}}}
// ---------- 實驗模式:條件觸發的歷史事件 ----------
// ev.x = {early:[年,月,日] 最早日期, trig:(mo)=>bool 觸發門檻(mo=過了最早日期幾個月,用來逐步放寬),
//         byFocus:true 只由國策或決議觸發(fireEvent), lapse:()=>bool 前提永久消失時放棄}
// ev.cond() 是前提:不成立就等待(不會像舊版一樣錯過日期就永遠不發生)
/* 電腦開新戰線前先算帳(0.45,所有國家相同):已經在和大國交戰時,進攻中立國會多出來的敵人(目標、它的陣營、保證國、附屬國)超過自己總師數的 AIWAR_MAX,就先不打,每 30 天重算。
   目標是大國的進攻(巴巴羅薩、珍珠港)另有條件,不受這裡限制;玩家自己決定。CAPT=oldwarn 恢復 */
const AIWAR_MAX=.3,AIWAR_EV={weiss:['GER',['POL']],winter:['SOV',['FIN']],weser:['GER',['DEN','NOR']],gelb:['GER',['NET','BEL','LUX']],grc:['ITA',['GRE']],yugo:['GER',['YUG','GRE']]};
function newFoes(a,ts){const F=new Set();for(const b of ts){if(!alive(b)||atWar(a,b)||allied(a,b))continue;F.add(b);const fb=factionOf(b);if(fb)for(const m of fb.m)if(alive(m)&&warRelevant(m,a))F.add(m);for(const N of Object.values(S.nations))if(N.alive&&N.guar.includes(b))F.add(N.tag)}
  for(const N of Object.values(S.nations))if(N.alive&&N.over&&F.has(N.over))F.add(N.tag);return[...F].filter(t=>t!==a&&!atWar(t,a)&&!allied(t,a)&&!hasNap(t,a))}
function aiWarWorth(a,ts){const A=N_(a);if(!A||!A.ai||!S.exp||window.CAPT==='oldwarn'||!A.war.some(e=>alive(e)&&N_(e).major))return true;const k=ts.join(),C=A.wwC=A.wwC||{};if(C[k]&&S.day-C[k].d<30)return C[k].ok;
  const n={};for(const u of S.units)n[u.tag]=(n[u.tag]||0)+1;const foe=newFoes(a,ts).reduce((s,t)=>s+(n[t]||0),0);C[k]={d:S.day,ok:foe<=(n[a]||0)*AIWAR_MAX,foe,own:n[a]||0};return C[k].ok}
function runEventX(ev,x){if(subjBlocked(ev.id)){S.fired[ev.id]=true;S.firedD[ev.id]=-1;return}
  if(x.early&&S.day<dayOf(...x.early)&&!(x.pre&&x.pre()))return;/* pre:條件已經成立時不必等到 early 日期 */
  if(x.lapse&&x.lapse()){S.fired[ev.id]=true;S.firedD[ev.id]=-1;return}
  if(x.byFocus&&!(S.evReq&&S.evReq[ev.id]!=null))return;
  if(!ev.cond())return;
  const mo=x.early?(S.day-dayOf(...x.early))/30:0;if(x.trig&&!x.trig(mo))return;
  {const w=AIWAR_EV[ev.id];if(w&&!aiWarWorth(w[0],w[1]))return}
  S.fired[ev.id]=true;if(eventBlocked(ev.id)){S.firedD[ev.id]=-1;return}S.firedD[ev.id]=S.day;(x.run||ev.run).call(ev)}
// 由國策或決議要求觸發事件:未到最早日期或前提未成立時會等待
function fireEvent(id){S.evReq=S.evReq||{};if(S.evReq[id]==null)S.evReq[id]=S.day}
// ask:如果該國由玩家操控,彈出選擇;否則 AI 選擇預設選項 def
function ask(tag,title,text,opts,def,informTag){if(!alive(tag))return;
  if(!N_(tag).ai){if(typeof showEvent==='function')showEvent(tag,title,text,opts);else opts[def][1]();return}
  opts[def][1]();if(informTag&&informTag===S.player)notify(title,`${nm(tag)}:${opts[def][0]}。`)}
// 某一國的事件:不是玩家本國時,標題前加上國名(例如「蘇聯:邊境的潰敗」),免得玩家以為是自己出事
function notifyT(tag,title,text){if(tag&&tag!==S.player){/* 別國的事件:寫進日誌並在側邊提示,不用全螢幕視窗打斷玩家 */const t=nm(tag)+':'+title;log(t+':'+text,'big');return}notify(title,text)}
function notify(title,text){log(title+':'+text,'big');if(typeof showEvent==='function')showEvent(null,title,text,[['了解',()=>{}]])}
