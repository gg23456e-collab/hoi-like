// 戰略資源與貿易、戰爭支持度與穩定度、天氣
'use strict';
const RES={oil:'石油',steel:'鋼鐵',rubber:'橡膠',tungsten:'鎢',chromium:'鉻'};
const RES_KEYS=Object.keys(RES);
// 產地:[資源, 經度, 緯度, 半徑(公里), 產量]
const RES_SITES=[
 ['oil',49.8,40.4,350,40],['oil',25.9,44.9,200,14],['oil',-97,32,700,55],['oil',-119,35.4,300,16],['oil',-66,9.5,450,24],['oil',-94,19,450,6],
 ['oil',49,31,350,18],['oil',44.4,35.5,300,8],['oil',103,-2,600,10],['oil',116,1,500,6],['oil',95,21,350,3],['oil',50,26,300,3],['oil',-61.3,10.4,150,2],
 ['oil',56,47,300,6],['oil',43,44,250,6],['oil',-63,-23,350,3],['oil',124,46,200,0],
 ['steel',7.2,51.4,180,24],['steel',18.5,50.3,180,9],['steel',6.6,49.3,150,5],['steel',6,49.2,170,22],['steel',20.3,67.8,250,18],['steel',15,60,250,6],
 ['steel',38,48,300,26],['steel',60,56,600,18],['steel',87,54,500,8],['steel',-1.8,53.5,300,18],['steel',-4,55.8,150,8],['steel',-81,41,600,55],
 ['steel',-87,46,500,25],['steel',123,41.5,300,14],['steel',113,37.8,400,6],['steel',114,30.6,200,4],['steel',130.9,33.9,300,5],['steel',86,23,400,7],
 ['steel',-3.5,43.3,200,5],['steel',14.4,50,250,7],['steel',4.5,50.5,150,6],['steel',21,48.5,200,3],['steel',-45,-20,500,6],['steel',115,-30,600,4],['steel',28,-26,400,5],
 ['steel',10.5,45.5,200,3],['steel',19,47,250,2],['steel',36,10,400,0],
 ['rubber',102,3.5,500,32],['rubber',104,-1,700,22],['rubber',111,-1,500,6],['rubber',106,11,350,5],['rubber',80.7,7,150,4],['rubber',100,14,350,3],['rubber',-60,-3,1200,3],['rubber',-10,6.5,250,4],['rubber',20,0,900,3],
 ['tungsten',115,25.8,500,20],['tungsten',-7.5,40.2,250,5],['tungsten',-6,42.5,200,2],['tungsten',97.5,19,300,4],['tungsten',127.5,37,300,3],['tungsten',-117,38,500,3],['tungsten',149,-34,400,1],['tungsten',-65,-17,400,3],
 ['chromium',32,39,500,14],['chromium',21,42,250,4],['chromium',30,-19,400,6],['chromium',120.5,15,300,3],['chromium',28,-25,400,6],['chromium',60,52,400,10],['chromium',22,39.5,200,2],['chromium',165.5,-21.3,200,4],['chromium',85,21,300,3],['chromium',-70,-28,400,1],
];
let PR=null;// 每省資源
function buildResources(){PR=P.slice(0,NL).map(()=>({}));
  for(const[r,lon,lat,rad,amt]of RES_SITES){if(!amt)continue;const ps=[];let tw=0;
    for(let i=0;i<NL;i++){const d=kmLL(lat,lon,P[i].lat,P[i].lon);if(d<=rad){const w=1-d/(rad*1.2);ps.push([i,w]);tw+=w}}
    if(!ps.length){let b=0,bd=1e9;for(let i=0;i<NL;i++){const d=kmLL(lat,lon,P[i].lat,P[i].lon);if(d<bd){bd=d;b=i}}ps.push([b,1]);tw=1}
    for(const[i,w]of ps)PR[i][r]=(PR[i][r]||0)+amt*w/tw}
  for(const o of PR)for(const k in o)o[k]=Math.round(o[k]*10)/10}
// 生產線每座工廠需要的資源
const RES_NEED={inf:{steel:.4},art:{steel:.5,tungsten:.15},tank:{steel:.6,chromium:.3,oil:.3},mtank:{steel:.7,chromium:.35,oil:.3},htank:{steel:.9,chromium:.45,oil:.3},ftr:{steel:.2,rubber:.2,oil:.2},bmb:{steel:.25,rubber:.2,oil:.25},cas:{steel:.2,rubber:.2,oil:.2},nav:{steel:.2,rubber:.2,oil:.2},trp:{rubber:.2,oil:.1},mot:{steel:.3,rubber:.3,oil:.1}};
const DOCK_NEED={steel:.5,chromium:.15};
const TRADE_UNIT=4,CIV_PER=8;// 每 8 單位資源需要 1 座民用工廠
function resProd(N,raw){const o={};for(const k of RES_KEYS)o[k]=0;
  for(let i=0;i<NL;i++){const q=S.prov[i];if(q.c!==N.tag)continue;const f=q.o===N.tag||P[i].tag===N.tag?1:.5;for(const k in PR[i])o[k]+=PR[i][k]*f}
  if(S.resSup)for(const r of S.resSup){if(r.until<=S.day||r.rta&&atWar(r.from,r.to))continue;if(r.to===N.tag)o[r.k]+=r.amt;if(r.from===N.tag)o[r.k]=Math.max(0,o[r.k]-r.amt)}/* 和會:資源供應 */
  if(has(N,'steel1'))o.steel*=1.2;if(has(N,'steel2'))o.steel*=1.2;if(has(N,'rare')){o.chromium*=1.2;o.tungsten*=1.2}if(has(N,'oil1'))o.oil*=1.2;
  if(has(N,'synth')){const sx=has(N,'synth2')?2:1;/* 合成燃料 II:上限加倍 */o.oil+=Math.min(12*sx,N.cCiv*.12);o.rubber+=Math.min(6*sx,N.cCiv*.06)}
  if(typeof bwSteel==='function')o.steel+=bwSteel(N);
  {const m=mods(N);for(const k of RES_KEYS){const v=m['add_'+k];if(v)o[k]=v<0&&window.CAPT!=='oldpay'?Math.max(Math.min(o[k],0),o[k]+v):o[k]+v}}/* 國家精神給的資源;要交出去的(例如用鎢砂還貸款)最多交到產量歸零。CAPT=oldpay 恢復 */
  if(!raw&&typeof tribRes==='function')tribRes(N,o);/* 傀儡國的徵收 */
  return o}
function fuelNeed(N){let arm=0;for(const u of S.units)if(u.tag===N.tag&&u.type==='arm')arm++;let pl=0;for(const k of AIR_KEYS)pl+=deployed(N,k);let nv=0;for(const f of S.fleets)if(f.tag===N.tag)nv+=navStr(f);nv/=fleetOil(N);/* 用油照船的數量算,不因為缺油變弱就少用(否則越缺油用得越少,需求會來回跳) */
  return (arm*.12*(has(N,'rel1')?.8:1)+pl/300+nv/250)*(has(N,'fuel')?.85:1)/* 燃料效率 */}
function resDemand(N){const o={};for(const k of RES_KEYS)o[k]=0;
  for(const l of N.lines){const nd=RES_NEED[l.eq];if(!nd||!l.f)continue;for(const k in nd)o[k]+=nd[k]*l.f}
  const docks=Math.min(N.cDock,N.ships.reduce((a,s)=>a+(s.d||5),0));for(const k in DOCK_NEED)o[k]+=DOCK_NEED[k]*docks;
  o.oil+=fuelNeed(N);return o}
// 不和「敵人的盟友」貿易(所有國家相同,買賣雙方都算):任一方正和對方的盟友交戰就不成交,原有的合約也停止;兩國之間有互不侵犯條約(例如蘇日)時照常。CAPT='oldally' 恢復
function tradeFoe(a,b){if(window.CAPT==='oldally')return false;const A=N_(a),B=N_(b);if(!A||!B||(typeof hasNap==='function'&&hasNap(a,b)))return false;return A.war.some(e=>alive(e)&&allied(b,e))||B.war.some(e=>alive(e)&&allied(a,e))}
// 每 5 天重算:資源平衡、滿足率
function resTick(){const NS=Object.values(S.nations).filter(n=>n.alive);
  const stopT={};for(const N of NS){N.trade=(N.trade||[]).filter(t=>{if(!alive(t.from)||atWar(N.tag,t.from)||embargoed(t.from,N.tag)||!(t.amt>0))return false;if(!tradeFoe(N.tag,t.from))return true;
      const o=N.tag===S.player?t.from:t.from===S.player?N.tag:null;if(o)(stopT[o]=stopT[o]||[]).push((o===N.tag?'出口':'進口')+RES[t.r]);return false});N.rp=resProd(N);N.rd=resDemand(N);grvCut(N)}
  if(Object.keys(stopT).length)log(`貿易停止:${Object.entries(stopT).map(([o,l])=>`${nm(o)}(${[...new Set(l)].join('、')})`).join('、')}。雙方有一方正和對方的盟友交戰,不再貿易。`,'warn');
  // 測試版:出口國的產量掉了(產地被佔領等),出口合約要跟著縮減:先顧自己的需求,剩下的才能出口;從最新簽的合約開始減量,買方之後會改找別的賣家
  if(S.exp&&window.CAPT!=='oldexp'){const by={};for(const N of NS)for(const t of N.trade){const k=t.from+'|'+t.r;(by[k]=by[k]||[]).push([N,t])}
    for(const k in by){const [from,r]=k.split('|');const X=N_(from);if(!X||!X.rp)continue;const avail=Math.max(0,X.rp[r]-X.rd[r]);let tot=by[k].reduce((a,x)=>a+x[1].amt,0);if(tot<=avail+.05)continue;
      const l=by[k].sort((a,b)=>(b[1].d||0)-(a[1].d||0));for(const [N,t] of l){if(tot<=avail+.05)break;const cut=Math.min(t.amt,tot-avail);t.amt-=cut;tot-=cut;
        if(N.tag===S.player&&cut>=.5)log(`${nm(from)}的${RES[r]}產量下降,只能減少出口:你從${nm(from)}進口的${RES[r]}減少 ${cut.toFixed(1)}(自動貿易會改找其他賣家)。`,'warn');
        if(from===S.player&&cut>=.5)log(`本國${RES[r]}產量不足以供應出口,對${nm(N.tag)}的${RES[r]}出口自動減少 ${cut.toFixed(1)},優先滿足自己的需求。`,'warn')}}
    for(const N of NS)N.trade=N.trade.filter(t=>t.amt>.01)}
  const exp={};for(const N of NS)for(const t of N.trade){exp[t.from]=exp[t.from]||{};exp[t.from][t.r]=(exp[t.from][t.r]||0)+t.amt}
  for(const N of NS){const imp={};for(const t of N.trade)imp[t.r]=(imp[t.r]||0)+t.amt*(1-(N.raid||0))*blkGot(N,t);
    N.rx=exp[N.tag]||{};N.ri=imp;N.rr={};
    for(const k of RES_KEYS){const sup=N.rp[k]+(imp[k]||0)-(N.rx[k]||0);N.rr[k]=N.rd[k]>0?clamp((sup+(k==='oil'?oilDraw(N,sup):0))/N.rd[k],0,1):1}
    if(N._oaD!==S.day&&S.day%5===0){N._oaD=S.day;N.oilAvg=N.oilAvg==null?1:N.oilAvg*.95+N.rr.oil*.05}/* 石油供應比的長期平均(每 5 天更新一次,約 3 個月):國策條件看長期缺油,不看開局或貿易換手時的短暫斷油 */
    {const ic=mods(N).impCost||0;N.tradeCiv=Math.ceil(N.trade.reduce((a,t)=>a+t.amt*Math.max(.3,1+ic+ecoWarOn(N,t.r)+tradeUp(N,t.from)),0)/CIV_PER)};/* 經濟戰可以只針對某些資源,所以逐筆算 *//* impCost:進口占用民用工廠的增減(國家精神) */
    N.exportCiv=Math.floor(Object.values(N.rx).reduce((a,b)=>a+b,0)/CIV_PER/2)}}
function lineResMult(N,eq){const nd=RES_NEED[eq];if(!nd||!N.rr)return 1;let r=1;for(const k in nd)r=Math.min(r,N.rr[k]);const rp=mods(N).resPen||0;if(rp)r=1-(1-r)*(1-Math.min(1,rp));/* resPen:缺資源懲罰減輕 */return .3+.7*r}
function dockResMult(N){if(!N.rr)return 1;let r=1;for(const k in DOCK_NEED)r=Math.min(r,N.rr[k]);return .3+.7*r}
function fuelMult(N){if(!N||!N.rr)return 1;return .75+.25*N.rr.oil}
/* 艦隊缺油(0.93):跟裝甲師、飛機同一條規則,完全沒有石油時戰力剩 75%。所有國家相同。CAPT=oldfoil 關閉 */
const fleetOil=N=>S.exp&&window.CAPT!=='oldfoil'?fuelMult(N):1;
function fleetOilTxt(f){const k=fleetOil(N_(f.tag));return k<.995?`缺油(戰力少 ${Math.round((1-k)*100)}%)`:''}
// 可出口量
function surplus(N,k){if(!N.rp)return 0;return N.rp[k]-N.rd[k]-((N.rx&&N.rx[k])||0)}
function bestSeller(N,k,amt){let bu=0,best=null,bv=(amt||TRADE_UNIT)-.01;for(const X of Object.values(S.nations)){if(!X.alive||X.tag===N.tag||atWar(N.tag,X.tag))continue;if(window.CAPT==='oldally'?X.fac&&N.fac&&X.fac!==N.fac&&N.war.some(e=>allied(X.tag,e)):tradeFoe(N.tag,X.tag))continue;if(embargoed(X.tag,N.tag))continue;const s=surplus(X,k);if(grvOn()){/* 先找最便宜的,一樣便宜再找餘量多的 */if(s<=(amt||TRADE_UNIT)-.01||sellRoom(X.tag,N,k)<(amt||TRADE_UNIT)-.01)continue;const u=tradeUp(N,X.tag);if(!best||u<bu-1e-9||Math.abs(u-bu)<=1e-9&&s>bv){best=X;bu=u;bv=s}continue}if(s>bv){bv=s;best=X}}return best}
function embargoed(seller,buyer){return !!(S.embargo&&S.embargo[seller]&&S.embargo[seller].includes(buyer))}
function addImport(N,k,amt){amt=amt||TRADE_UNIT;const X=bestSeller(N,k,amt);if(!X)return `找不到有多餘${RES[k]}可以出口的國家。`;
  if(N.cCiv-(N.tradeCiv||0)<2)return '民用工廠不足,無法再增加進口。';
  let t=N.trade.find(x=>x.from===X.tag&&x.r===k);if(!t){t={from:X.tag,r:k,amt:0};N.trade.push(t)}t.amt+=amt;t.d=S.day;
  resTick();return true}
function removeImport(N,k){const l=N.trade.filter(t=>t.r===k);if(!l.length)return;const t=l[l.length-1];t.amt-=TRADE_UNIT;if(t.amt<=0)N.trade=N.trade.filter(x=>x!==t);resTick()}
function aiTrade(N){if(!N.rd)return;
  // 取消多餘的進口
  // 測試版:多出 1 單位就減量(原本要多出 8 單位才取消,沒用到的進口一直佔著世界市場)
  const newT=S.exp&&window.CAPT!=='oldtrade';
  for(const k of RES_KEYS){const sup=N.rp[k]+((N.ri&&N.ri[k])||0);const ex=sup-N.rd[k];if(newT?ex>=1:ex>TRADE_UNIT*2){const l=N.trade.filter(t=>t.r===k);if(l.length){const t=l[0];t.amt-=newT?Math.min(t.amt,Math.floor(ex)):TRADE_UNIT;if(t.amt<=0)N.trade=N.trade.filter(x=>x!==t)}}}
  // 補足短缺:缺口 0.25 以上就進口;每種資源每次最多加 5 筆;貿易占用的民用工廠不超過 30%
  // 沒補足的原因記在 N.tradeWhy,貿易頁顯示
  N.tradeWhy={};
  for(const k of RES_KEYS){for(let n=0;n<5;n++){const sup=N.rp[k]+((N.ri&&N.ri[k])||0)-((N.rx&&N.rx[k])||0);if(N.rd[k]-sup<.25)break;
    if((N.tradeCiv||0)>N.cCiv*.3){N.tradeWhy[k]=`貿易已占用 ${Math.round(N.tradeCiv||0)} 座民用工廠,達到自動貿易的上限(30%)。可以手動增加進口。`;break}
    // 測試版:依缺口大小下單(缺 1 買 1,最多 4);原本一律 4 單位,小國缺 1 也買 4,把世界市場鎖住
    let am=newT?Math.min(TRADE_UNIT,Math.max(1,Math.ceil(N.rd[k]-sup))):TRADE_UNIT;/* 沒有一國賣得出這麼多時,改成小量分批買 */if(newT&&window.CAPT!=='oldally')while(am>.25&&!bestSeller(N,k,am))am=am>2?2:am/2;const r=addImport(N,k,am);if(r!==true){N.tradeWhy[k]=r;break}}}}
// ---------- 戰爭支持度與穩定度 ----------
const WS0={fas:.65,com:.5,dem:.25,neu:.35},ST0={fas:.65,com:.6,dem:.7,neu:.55};
const WS_OVR={GER:.6,ENG:.3,FRA:.22,USA:.12,JAP:.6,CHI:.55,SOV:.5,POL:.5,FIN:.5},ST_OVR={FRA:.5,SOV:.5,CHI:.4,SPA:.3,PRC:.6,ITA:.6,ROM:.5,YUG:.45,GRE:.5};
function initMorale(N){N.ws=WS_OVR[N.tag]!=null?WS_OVR[N.tag]:WS0[N.ideo]||.4;N.stab=ST_OVR[N.tag]!=null?ST_OVR[N.tag]:ST0[N.ideo]||.55;N.weary=0;N._lost=0;N.lowStab=0}
// 戰爭支持與穩定度的「目標值」組成(每天往目標移動差距的 1.2% / 1%);介面上的明細也用這裡
function moraleParts(N){const war=N.war.length>0;const attacked=war&&N.war.some(e=>{const st=S.warStart[[e,N.tag].sort().join('-')];return st!=null&&N_(e)&&N_(e).just==null})&&N.vpLost>0;
  const lostF=N.vpOwn>0?N.vpLost/N.vpOwn:0;const m=mods(N);const tw=[],ts=[];
  tw.push([`基礎值(${WS_OVR[N.tag]!=null?nm(N.tag)+'的國家設定':'依政體'})`,WS_OVR[N.tag]!=null?WS_OVR[N.tag]:WS0[N.ideo]||.4]);tw.push(['世界緊張度',N.ideo==='dem'?S.wt*.005:S.wt*.002]);
  if(war)tw.push(['交戰中',.12]);if(attacked)tw.push(['遭到攻擊、失去領土',.12]);tw.push(['戰爭疲勞',-N.weary*.5]);if(!S.exp&&N.ltr==='堅持到底')tw.push(['領袖:堅持到底',.15]);for(const x of modSources(N,'ws'))tw.push(x);
  ts.push([`基礎值(${ST_OVR[N.tag]!=null?nm(N.tag)+'的國家設定':'依政體'})`,ST_OVR[N.tag]!=null?ST_OVR[N.tag]:ST0[N.ideo]||.55]);if(!S.exp&&advHired(N).some(a=>a.role==='pol'))ts.push(['政治顧問',.06]);
  ts.push(['戰爭疲勞',-N.weary*.4]);{const x=typeof mobOver==='function'?mobOver(N):0;if(x>=.5)ts.push([`超量動員(超過門檻 ${x.toFixed(0)} 點)`,-x*.01])}{const k=smxFade(N);ts.push([`失去勝利點(${Math.round(lostF*100)}%${k<1?`,停戰後已經退了 ${Math.round((1-k)*100)}%`:''})`,-lostF*.5*k])}if(war&&N.ws<.3)ts.push(['戰時戰爭支持低於 30%',-.1]);if(war&&(N.ideo==='fas'||N.ideo==='com'))ts.push(['威權政體戰時團結',.04]);
  if(!S.exp&&N.tag==='SOV'&&S.day<PURGE_END&&!N.unpurge)ts.push(['大清洗',-.08]);for(const x of modSources(N,'stab'))ts.push(x);
  if(typeof tribLv==='function'&&tribLv(N))ts.push([`向${nm(N.over)}進貢(${TRIB[tribLv(N)].n})`,-TRIB[tribLv(N)].st]);
  return {tw,ts}}
// 修正值的來源(穩定度、戰爭支持等):逐項列出精神、領袖、顧問各加減多少,總和與 mods(N) 一致
function modSources(N,key){const out=[];const add=(n,v)=>{if(v&&Math.abs(v)>=.0005)out.push([n,v])};
  if(p2On(N)){const lt=LTRAIT2[N.ltr];if(lt){let v=(lt.m&&lt.m[key])||0;if(lt.mf){const x=lt.mf(N);v+=(x&&x[key])||0}add('領袖 '+N.leader+(N.ltr?'('+ltrNm(N)+')':''),v)}
    for(const a of p2Hired(N)){let v=(a.m&&a.m[key])||0;if(a.mf){const x=a.mf(N);v+=(x&&x[key])||0}
      if(a.sp)for(const[id,dv]of Object.entries(a.sp)){const D=SPIRITS[id];if(D&&hasSpirit(N,id)&&typeof D.m[key]==='number')v+=D.m[key]*dv}add('顧問 '+a.n,v)}}
  else{const lt=leaderTrait(N);if(lt)add('領袖 '+N.leader,lt.m[key]||0);for(const a of advHired(N))add('顧問 '+a.n,ADV_TRAIT[a.tr].m[key]||0)}
  for(const s of N.spirits||[]){const D=SPIRITS[s.id];if(!D)continue;const{dm,lv}=spiritEff(N,s);if(typeof dm[key]==='number')add('精神「'+D.n+'」'+(s.id==='purge'&&lv<spiritLvEff(s)-.001?`(已消退 ${Math.round((1-purgeFade(N))*100)}%)`:''),dm[key]*lv)}
  const tot=out.reduce((a,x)=>a+x[1],0),all=mods(N)[key]||0;if(Math.abs(all-tot)>=.0005)add('其他',all-tot);return out}
/* 0.92:傷亡 → 戰爭疲勞(所有國家相同;CAPT=oldcas 關閉)。每傷亡可動員人口的 1%,疲勞 +1%。人口用開戰時和現在較多的那個,丟了土地不會讓比例暴增 */
const CAS_W=1;
function casWear(N){const c=N.stat.mpLoss||0,d=N.casL==null?0:Math.max(0,c-N.casL);N.casL=c;
  if(!N.war.length)N.casPop=null;else if(N.casPop==null)N.casPop=mobPop(N);
  if(!S.exp||window.CAPT==='oldcas'||!(d>0))return 0;const pop=Math.max(N.casPop||0,mobPop(N));return pop>0?CAS_W*d/pop:0}
function moraleDay(N){if(N.ws==null)initMorale(N);
  const lost=N.stat.lostDiv-(N._lost||0);N._lost=N.stat.lostDiv;N.weary=clamp((N.weary||0)*.998+lost*.004+N.bombDmg*.002+casWear(N),0,1);
  const mp=moraleParts(N);let tw=0,ts=0;for(const x of mp.tw)tw+=x[1];for(const x of mp.ts)ts+=x[1];
  N.ws=clamp(N.ws+(clamp(tw,.02,1)-N.ws)*.012,0,1);N.stab=clamp(N.stab+(clamp(ts,0,1)-N.stab)*.01,0,1);
  if(coupStab(N)<.15){N.lowStab=(N.lowStab||0)+1;if(N.lowStab===1&&N.tag===S.player&&!coupSafe(N)){const m=coupTell(N);log(m,'bad');if(typeof window!=='undefined'&&window.autoPauseHit&&apOnce('coup',90))window.autoPauseHit('coup',m,false)}
    if(N.lowStab>COUP_D&&rh('coup',N.tag,S.day)<COUP_P&&!coupSafe(N))coup(N)}else N.lowStab=0}
/* 政變看的穩定度:和投降一樣,不再算「失去勝利點」造成的穩定度下降(失地已經直接算在投降進度裡,這裡不重複扣),所有國家相同 */
function coupStab(N){return Math.min(1,(N.stab||0)+N.vpLost/Math.max(1,N.vpOwn)*.5)}
/* 低穩定超過 COUP_D 天後,每天 COUP_P 的機率政變 */const COUP_D=90,COUP_P=.01;
/* 軍政府期間、西班牙內戰的雙方不會政變 */const coupSafe=N=>hasSpirit(N,'junta')||!!(S.scw&&(N.tag==='SPA'||N.tag==='NSP'));
/* 現在把穩定度壓低最多的一項(失去勝利點不算,政變本來就不看它) */function coupWhy(N){const L=moraleParts(N).ts.filter(x=>x[1]<0&&!x[0].startsWith('失去勝利點')).sort((a,b)=>a[1]-b[1]);return L.length?`最大的原因是${L[0][0]}(${Math.round(L[0][1]*100)}%)`.replace('-','−'):''}
function coupRule(N){const n=N.lowStab||0,p=Math.round(COUP_P*100);return n<=COUP_D?`再 ${COUP_D+1-n} 天還沒回升,之後每天有 ${p}% 的機率政變`:`低穩定已經 ${n} 天,現在每天有 ${p}% 的機率政變`}
function coupTell(N){const w=coupWhy(N);return `國內穩定度低於 15%。${coupRule(N)}。${w?w+'。':''}`}
/* 是不是帳單壓垮的:照穩定度的目標算,扣掉帳單就不會低到政變的程度 */
function coupBill(N){const s=(N.spirits||[]).find(x=>x.id==='bill');if(!s||typeof BILL==='undefined')return false;const v=moraleParts(N).ts.reduce((a,x)=>a+x[1],0)+N.vpLost/Math.max(1,N.vpOwn)*.5;return v<.15&&v-BILL.STB*s.lv>=.15}
/* 政變的代價(所有國家相同):穩定度只回到 COUP.ST,三分之一的將領離開,「軍政府」兩年。玩家可以接手繼續,或到此結束。CAPT=oldcoup 恢復 */
const COUP={ST:.3,GEN:1/3,DAYS:730};
const COUP_T={win:'軍隊沒有輸過一場仗。會計室的燈,是最後一盞熄掉的。',bill:'軍火每個月都準時送到。薪水沒有。',war:'那天早上收音機沒有播戰報,只播音樂。中午換了一個聲音,說從今天起不打了。',peace:'早班電車照常開。車上的人看見政府大樓換了衛兵,沒有人說話。'};
function coupTxt(N,bk,ws){const st=N.stat||{};return COUP_T[bk?(st.ret||0)+(st.lostDiv||0)===0&&coreLost(N)===0?'win':'bill':ws.length?'war':'peace']}
function coupGens(N){if(typeof gensOf!=='function')return[];const L=gensOf(N.tag).filter(g=>p2GenUsable(g)).sort((a,b)=>rh('cpg',a.id,S.day)-rh('cpg',b.id,S.day)),out=L.slice(0,Math.floor(L.length*COUP.GEN));for(const g of out)g.gone='政變後離開軍隊';for(const g of out)p2Handover(N,g,'離開',true);return out}
function coupAsk(N,o){if(!(N.tag===S.player&&typeof showEvent==='function'))return;const L=[];if(o.ws.length)L.push(`和${o.ws.map(nm).join('、')}停戰`);if(o.fac)L.push(`退出${o.fac}`);L.push(`穩定度回到 ${Math.round(COUP.ST*100)}%,政治點數歸零`,`「軍政府」兩年:穩定度 −${Math.round(-SPIRITS.junta.m.stab*100)}%`);
  if(o.gs.length)L.push(`離開的將領:${o.gs.map(g=>g.n).join('、')}`);if(o.debt)L.push('舊政府欠的擴軍帳單作廢');
  const end=()=>{S.over=true;S.speed=0;showGameOver(o.txt,{h:'政府垮台了',sub:'這一局的回顧'})};
  showEvent(N.tag,'政變',`軍事委員會接管了政府。${o.bk?`擴軍的帳單欠了 ${o.bk} 點,發不出薪水。`:''}

${L.map(x=>'・'+x).join('\n')}

你可以接手軍事委員會,帶著這些後果繼續;也可以讓這一局停在這裡。`,[['接手軍事委員會',()=>{}],['到此結束',end]])}
function coup(N){if(window.CAPT==='oldcoup')return coup0(N);const o={ws:N.war.filter(alive),fac:N.fac&&S.fac[N.fac]?S.fac[N.fac].n:'',debt:!!(N.bill&&N.bill.d+N.bill.mf>0),bk:coupBill(N)?Math.round(N.bill.d):0};o.txt=coupTxt(N,o.bk,o.ws);
  coup0(N);if(N.tag===S.player){S.cpP={d:S.day,bk:o.bk};if(typeof chron==='function')chron(`政府垮台,軍事委員會接管。${o.bk?`擴軍的帳單欠了 ${o.bk} 點。`:''}`,'loss')}N.stab=COUP.ST;addSpirit(N,'junta',COUP.DAYS);o.gs=coupGens(N);if(o.gs.length&&N.tag===S.player)log(`政變後離開的將領:${o.gs.map(g=>g.n).join('、')}。`,'warn','ppl');coupAsk(N,o)}
function coup0(N){const bk=coupBill(N)?Math.round(N.bill.d):0,cw=bk||window.CAPT==='oldcoupw'?'':coupWhy(N);N.lowStab=0;N.stab=.45;N.ws=Math.max(0,N.ws-.15);N.pp=0;N.ltr=null;N.leader='軍事委員會';N.noLd=1;/* 政變後不照戰前的名單換回原本的領袖(所有國家相同) */N._m=null;
  const ws=N.war.slice(),hadF=!!N.fac;for(const e of ws)if(alive(e))makePeace(N.tag,e,true);if(N.fac)leaveFaction(N.tag);
  /* 沒有在打仗、也沒有陣營的國家(例如投降後的中立小國)不寫「退出戰爭」 */log(`${nm(N.tag)}爆發政變!軍事委員會接管政府${ws.length?',退出戰爭':''}${hadF?',退出陣營':''}${ws.length||hadF?'並保持中立':''}。${bk?`擴軍的帳單欠了 ${bk} 點,發不出薪水。軍隊還在,國庫先空了。`:cw?`${cw}。`:''}`,'big');
  /* 和投降相同:原本的政府垮了,欠條作廢,不算還清。CAPT=oldcoupb 恢復 */const B=N.bill;if(B&&window.CAPT!=='oldcoupb'){const had=B.d+B.mf>0;B.d=0;B.mx=0;B.mf=0;if(hasSpirit(N,'bill'))removeSpirit(N,'bill','政變,舊政府的欠款作廢');if(had&&N.tag===S.player)log('我國發生政變,舊政府欠的擴軍帳單作廢。','')}}
function stabMult(N){return N.stab==null?1:.75+.25*Math.min(1,N.stab/.5)}
function wsOrg(N){return N.ws==null?1:.7+.3*Math.min(1,N.ws/.5)}
function wsMP(N){return N.ws==null?1:.6+.8*N.ws}
// ---------- 天氣 ----------
function weather(p){const d=dateOf(S.day),m=d.m,dd=d.d,q=P[p];
  if((m===12||m<=2)&&q.lat>48&&q.lon>23)return 'winter';
  if(q.lat>46&&q.lon>20&&q.lon<70&&((m===3&&dd>=15)||m===4||(m===10&&dd>=15)||m===11))return 'mud';
  if(m>=6&&m<=9&&q.lon>68&&q.lon<125&&q.lat>5&&q.lat<32)return 'monsoon';
  if((m===7||m===8)&&PT[p]==='desert')return 'heat';
  return null}
const WINTER_ATT=.003/* 冬季非戰鬥損耗:每天兵力 0.3% */;
const WX={winter:{n:'嚴冬',c:'#e8eef2',d:'進攻 −40%(冬季作戰將領除外),組織恢復減半;在本土以外作戰的部隊每天損失 0.3% 兵力(缺補給加倍)'},mud:{n:'泥濘期',c:'#7a5a3a',d:'行軍速度 −50%,進攻 −20%'},monsoon:{n:'雨季',c:'#3c7f86',d:'行軍速度 −35%,進攻 −15%,空軍效果減半'},heat:{n:'酷暑',c:'#d88a3a',d:'進攻 −10%,組織恢復 −20%'}};
function wxMove(p){const w=weather(p);return w==='mud'?.5:w==='monsoon'?.65:1}
function wxAtk(p){const w=weather(p);return w==='mud'?.8:w==='monsoon'?.85:w==='heat'?.9:1}
