// 中後期國策共用的規則與工具(八國共用;設計稿見 docs/*中後期國策大綱.md)
'use strict';
// ---------- 新規則 ----------
// 經濟戰(英國「經濟戰部」、日本「封鎖中國沿海」、義大利「封鎖蘇伊士」、法國「封鎖德國」):
// 和擁有 ecoWar 的國家交戰時,進口占用的民用工廠 +ecoWar。多個敵國都有時取最大值,不疊加
function ecoWarOn(N,r){if(!S.exp||!N.war.length)return 0;let v=0;for(const t of N.war){const X=N_(t);if(!X||!X.alive)continue;const e=mods(X).ecoWar||0;if(e>v)v=e;
    /* 有對象或資源限制的經濟戰(國家精神的 eco:{tags,res,v}):經濟戰部只針對鎢、鉻;封鎖德國只對德國;封鎖蘇伊士只對英國 */
    for(const s of X.spirits||[]){const E=SPIRITS[s.id]&&SPIRITS[s.id].eco;if(!E||!E.v)continue;if(E.tags&&!E.tags.includes(N.tag))continue;if(E.res&&!(r&&E.res.includes(r)))continue;if(E.v>v)v=E.v}}return v}
// 封鎖切斷海上援助(eco.lend):封鎖中國沿海 → 中國外援軍工 −2。多國取最大值
function ecoLend(N){if(!S.exp||!N.war.length)return 0;let v=0;for(const t of N.war){const X=N_(t);if(!X||!X.alive)continue;for(const s of X.spirits||[]){const E=SPIRITS[s.id]&&SPIRITS[s.id].eco;if(E&&E.lend&&(!E.tags||E.tags.includes(N.tag))&&E.lend>v)v=E.lend}}return v}
// 抵抗支援(英國「特別行動處」、美國「戰略情報局」):原主是擁有 soe 的國家本身或其盟友、而且該國正和佔領國交戰時,
// 佔領省份的抵抗成長 ×(1+soe)。英美同時有時不疊加,取最大值。每天快取一次
let _soeD=-1,_soeL=[];
function soeMul(core,occ){if(_soeD!==S.day){_soeD=S.day;_soeL=Object.values(S.nations).filter(X=>X.alive&&(mods(X).soe||0)>0)}
  let v=0;for(const X of _soeL){if((X.tag===core||allied(X.tag,core))&&atWar(X.tag,occ)){const s=mods(X).soe;if(s>v)v=s}}return 1+v}

// 特殊效果的說明文字(精神面板)
Object.assign(SPIRITS,{l_noret:{n:'沒有退路',d:'停戰提議被拒絕,對方要求無條件投降。國內知道只能打到底。',m:{ws:.05}}});
Object.assign(SPIRIT_TXT,{
  supStep:x=>`補給距離少算 ${x} 格`,
  hubOwn:x=>`收復本國或盟國的城市,補給中心啟用時間 −${Math.round(x*100)}%`,hubChi:x=>`在中國境內佔領的城市,補給中心開始運作的時間 −${Math.round(x*100)}%`,hubPort:x=>`佔領或收復的沿海城市,補給中心啟用時間 −${Math.round(x*100)}%`,hubFull:x=>`佔領的外國城市,補給中心完全修好的時間 −${Math.round(x*100)}%`,hubFullSov:x=>`蘇聯領土上佔領的城市,補給中心完全修好的時間 −${Math.round(x*100)}%(240 天 → ${Math.round(240*(1-x))} 天)`,
  hubFast:x=>`佔領或收復的城市,補給中心開始運作的時間 −${Math.round(x*100)}%`,
  paraOrg:()=>'空降時組織度損失減半',
  decCd:x=>`決議冷卻時間 −${Math.round(x*100)}%`,
  soe:x=>`原主是本國或盟友的被佔領省份,抵抗成長 +${Math.round(x*100)}%(英美同類效果不疊加)`,
  capHalf:()=>'首都失守時,投降計算的「首都」項目減半',
  ecoWar:x=>`和本國交戰的國家,進口占用的民用工廠 +${Math.round(x*100)}%(多國同類效果取最大值)`,
});

// ---------- 國策送師(共通規則 6) ----------
// 師種照史實選範本;都是精銳(攻防 +15%,有番號);數量 = 本國軍工廠 × 10 天產出 ÷ 每師裝備成本,最少 2 個
const LATE_TPL={
  inf:{n:'步兵師',b:{inf:5,art:1}},
  gar:{n:'守備師',b:{inf:4}},
  hinf:{n:'重步兵師',b:{inf:6,art:2,eng:1}},
  mot:{n:'摩托化師',b:{mot:6,art:1},tech:'mot1'},
  mech:{n:'機械化師',b:{mech:6,arm:2},tech:'mech1'},
  arm:{n:'裝甲師',b:{arm:4,inf:1,art:1},tech:'arm1'},
};
const LATE_DIV_DAYS=10,LATE_DIV_MIN=2,LATE_DIV_MAX=12;
function lateTplKey(N,kind){let k=LATE_TPL[kind]?kind:'inf';if(LATE_TPL[k].tech&&!has(N,LATE_TPL[k].tech))k=k==='mech'?(has(N,'mot1')?'mot':'inf'):'inf';return 'lt_'+k}
/* 範本名稱加「(國策)」,和玩家自己的「步兵師」分得出來(原本同名,存檔時會被改成「步兵師 2」) */
function lateTplId(N,kind){const id=lateTplKey(N,kind),k=id.slice(3);N.tpl=N.tpl||defaultTpls();if(!N.tpl[id])N.tpl[id]={n:LATE_TPL[k].n+'(國策)',b:{...LATE_TPL[k].b}};return id}
function lateDivCost(N,id){const T=tplStats(N,id);let c=0;for(const k in T.eq)c+=(T.eq[k]||0)*(EQ[k]?EQ[k].cost:1);return Math.max(1,c)}
function lateDivN(N,kind){const k0=lateTplKey(N,kind);const had=!!(N.tpl&&N.tpl[k0]);const id=lateTplId(N,kind);const n=Math.max(LATE_DIV_MIN,Math.min(LATE_DIV_MAX,Math.round((N.cMil||0)*LATE_DIV_DAYS/lateDivCost(N,id))));/* 只是估計(例如國策卡片的預估師數)時,不留下沒有部隊用的範本 */if(!had&&!S.units.some(u=>u.tag===N.tag&&u.tp===id))delete N.tpl[id];return n}
// city:部署的城市(不在手上時放首都);nm:番號
function lateDivs(N,kind,nmx,city){const id=lateTplId(N,kind);const n=lateDivN(N,kind);let p=-1;
  if(city){const c=provByCity(city);if(c>=0&&S.prov[c].c===N.tag)p=c}if(p<0)p=deployProv(N);if(p<0)return 0;
  const m=confFit(N,n);if(!m)return 0;const cat=tplStats(N,id).cat;for(let i=0;i<m;i++){const u=addUnit(N.tag,cat,p,1,.8,id);u.elite=true;u.nm=nmx;genGift(N,u)}
  if(N.tag===S.player)log(`${nmx}:${m} 個精銳${(LATE_TPL[id.slice(3)]||{}).n||'師'}在${pname(p)}成軍。`,'good')/* 寫兵種名稱,不寫範本名稱(範本可能被改名成「步兵師 2」) */;return m}
// 國策送的師不從庫存扣人力,但士兵仍算在役:寫出完成後的動員率與軍工產出
function giftMobTxt(N,n,mp){if(!S.exp||typeof mobInfo!=='function'||!N||!(n>0))return '';const a=mobInfo(N),b=mobInfo(N,n*mp),P=x=>(x*100).toFixed(1).replace(/\.0$/,'')+'%';
  return `仍計入動員率(完成後約 ${P(a.r)} → ${P(b.r)},門檻 ${P(a.thr)}${b.mult<.995?`;軍工產出 ${P(a.mult)} → ${P(b.mult)}`:',不影響產出'})`}
function lateMobTxt(N,kind){const k0=lateTplKey(N,kind),had=!!(N.tpl&&N.tpl[k0]),id=lateTplId(N,kind),mp=tplStats(N,id).mp||0;if(!had&&!S.units.some(u=>u.tag===N.tag&&u.tp===id))delete N.tpl[id];return giftMobTxt(N,lateDivN(N,kind),mp)}
const LATE_DIV_TXT=(kind,nmx,city)=>`送精銳${LATE_TPL[kind]?LATE_TPL[kind].n:'步兵師'}「${nmx}」(攻防 +15%;數量 = 軍工廠 × ${LATE_DIV_DAYS} 天產出 ÷ 每師裝備成本,${LATE_DIV_MIN}~${LATE_DIV_MAX} 個${(()=>{try{const P0=typeof S!=='undefined'&&S.player&&N_(S.player);return P0?`,以目前產能約 ${lateDivN(P0,kind)} 個,實際照完成那天的產能計算`:''}catch(e){return ''}})()};裝備為本國目前最新代數,不從庫存扣裝備與人力,但${(()=>{try{return S.player&&lateMobTxt(N_(S.player),kind)}catch(e){return ''}})()||'仍計入動員率'}${LATE_TPL[kind]&&LATE_TPL[kind].tech?`;還沒有對應科技時改給步兵師`:''})${city?`,部署在${city}(不在手上時放在首都;首都失守時改在不和敵軍接壤、價值最高的本國省份)`:''}`;
// 國策效果寫法:['ldiv','hinf','X 部隊','昆明']
EFX.ldiv={t:(k,nmx,city)=>LATE_DIV_TXT(k,nmx,city),run:(N,k,nmx,city)=>lateDivs(N,k,nmx,city)};

// ---------- 其他共用效果 ----------
// 指定城市排要塞:['lfort',['巴黎','漢斯'],2](只排還在自己手上的)
EFX.lfort={t:(cs,lv)=>`${cs.join('、')}(還在本國手上的)各排 ${lv} 級要塞工程(排在建造佇列最前面,可以自己往後調;建造速度 +100%;要塞本身仍要花建造量)`,
  run:(N,cs,lv)=>{const ps=cs.map(provByCity).filter(p=>p>=0&&S.prov[p].c===N.tag);if(ps.length)focusQueueForts(N,ps,lv,'國策要塞')}};

// ---------- 中後期國策樹的版面(八國同一套,避免重疊) ----------
// spec:{y0, entry:{...}, shared:[...], routes:[{n:'路線名', cond:條件, items:[...]}]}
// 版面:入口在第 y0 列;下一列是三條路線的第一項與共通國策(這幾項連線到入口);
// 每條路線佔 2 欄,其餘項目排在第一項下方(條件裡含「完成入口國策」,不畫線,避免線條穿過卡片)。
// 前期國策的前置一律寫成條件(CND.focus),不畫跨樹的長線。
/* 條件裡一定要完成的國策(只看「且」) */
const lateReq=c=>!c?[]:c.fid?[c.fid]:c.cs&&c.j===',且'?c.cs.flatMap(lateReq):[];
function lateTree(spec){const out=[];const E=spec.entry,y0=spec.y0;let ai=spec.ai0||60;
  const RX=[0,2.5,5],SX=[8,9,10];const W=11;
  out.push({...E,late:1,x:(W-1)/2,y:y0,ai:E.ai!=null?E.ai:ai++});
  const eDone=CND.focus(E.id,E.n);
  (spec.shared||[]).forEach((f,i)=>out.push({...f,late:1,x:SX[i%3],y:y0+1+Math.floor(i/3),req:i<3?[E.id]:undefined,...(i<3?{}:{avail:f.avail?CND.all(eDone,f.avail):eDone})/* 第 4 項起排在下一列,不畫線 */,route:'共通',ai:f.ai!=null?f.ai:ai++}));
  spec.routes.forEach((R,ri)=>{const h0=R.items[0];R.items.forEach((f,k)=>{const head=k===0;let av;
      let rw;if(head)av=f.avail?CND.all(R.cond,f.avail):R.cond;
      else{/* 路線條件只在第一項寫完整,其餘寫「路線已開放」,卡片才不會擠滿重複的文字 *//* 前置是同一條路線裡的國策、而且已經做完:路線收起了也能接著選(CAPT=oldrt 關閉) */const up=lateReq(f.avail).filter(id=>R.items.some(z=>z.id===id)),went=N=>up.length>0&&window.CAPT!=='oldrt'&&up.every(id=>N.focus&&N.focus.done.includes(id));rw=went;const rt={f:N=>eDone.f(N)&&(R.cond.f(N)||went(N)),t:`「${R.n}」路線的條件:${R.cond.t}${up.length?'(前一項已經完成就不再看)':''}`,ps:[eDone,R.cond]}/* 直接寫路線條件:原本寫「條件見第一項」,第一項另有自己的條件(例如藍色方案要和蘇聯交戰),玩家會以為整條路線都要 */;av=f.avail?CND.all(rt,f.avail):rt}
    out.push({...f,late:1,x:RX[ri]+(k%2),y:y0+1+Math.floor(k/2),req:head?[E.id]:undefined,avail:av,route:R.n,rcond:R.cond,rwent:rw/* 前一項做完了,路線收起也能選(route.js) */,theater:f.theater||R.theater,ai:f.ai!=null?f.ai:ai++})})});
  return out}

// ---------- 共用條件 ----------
function warDaysWith(N,t){const st=S.warStart&&S.warStart[[t,N.tag].sort().join('-')];return atWar(N.tag,t)&&st!=null?S.day-st:0}
const L_WAR=(t,days)=>({f:N=>warDaysWith(N,t)>=days,t:`與${nm(t)}交戰滿 ${days} 天`,off:()=>`已經沒有和${nm(t)}交戰`,v:N=>{const d=warDaysWith(N,t);return allied(N.tag,t)?'同一陣營的盟友,不會交戰':d<0?`沒有與${nm(t)}交戰`:`${d} 天`}});
const L_YEAR=y=>({f:()=>dateOf(S.day).y>=y,t:`${y} 年以後`,v:()=>`${dateOf(S.day).y} 年`});
const L_FELL=t=>({f:()=>!alive(t)||!!(N_(t)&&N_(t).capSI),t:`${nm(t)}已投降`});
const L_ENEMY_CTRL=(...cs)=>({f:N=>cs.some(c=>{const p=provByCity(c);return p>=0&&atWar(N.tag,S.prov[p].c)}),t:`敵人控制${cs.join('或')}`,/* 路線提醒用:寫出真的在敵人手上的城市 */on:N=>`敵人佔領了${cs.filter(c=>{const p=provByCity(c);return p>=0&&atWar(N.tag,S.prov[p].c)}).join('、')}`,off:()=>`${cs.join('、')}${cs.length>1?'都':''}不在敵人手上了`});
const L_OWN=c=>({f:N=>{const p=provByCity(c);return p>=0&&S.prov[p].c===N.tag},t:`本國控制${c}`,off:()=>`我國失去了${c}`});
const L_CTRL_ANY=(...cs)=>({f:N=>cs.some(c=>{const p=provByCity(c);return p>=0&&(S.prov[p].c===N.tag||allied(N.tag,S.prov[p].c))}),t:`我方控制${cs.join('或')}`,on:N=>`我方控制了${cs.filter(c=>{const p=provByCity(c);return p>=0&&(S.prov[p].c===N.tag||allied(N.tag,S.prov[p].c))}).join('、')}`,off:()=>`我方失去了${cs.join('和')}`});
// 在離首都 minKm 以外、自己擁有的省份蓋工廠(避開本土的轟炸;英國「帝國工業」)
function buildAway(N,k,n,minKm){const c=N.capital;const ps=[];S.prov.forEach((q,i)=>{if(i<NL&&q.c===N.tag&&q.o===N.tag&&!hostileAdj(N.tag,i)&&(c==null||km(i,c)>=minKm))ps.push(i)});
  if(!ps.length){FX.build(N,k,n);return}ps.sort((a,b)=>PV[b]-PV[a]);const used=[];for(let j=0;j<n;j++){const i=ps[j%ps.length];const q=S.prov[i];if(q.civ+q.mil+q.dock>=q.sl)q.sl++;q[k]++;used.push(i)}
  refreshAll();if(N.tag===S.player)log(`${{civ:'民用工廠',mil:'軍工廠',dock:'造船廠'}[k]} +${n}(蓋在${[...new Set(used.map(pname))].join('、')})。`,'good')}
// 經海路把最多 n 個閒置的沿海師團送到某城市(決議用;敵方艦隊可以攔截)
function seaLift(N,city,n){const t=provByCity(city);if(t<0)return 0;let k=0;const src={};
  /* 不派走所在省份最後一個我方師(例如新加坡唯一的守軍) */const left=p=>(S.at[p]||[]).filter(d=>d.tag===N.tag&&!d.sea).length;
  for(const u of S.units){if(k>=n)break;if(u.tag!==N.tag||u.sea||u.path.length||u.att!=null||u.hg!=null||!P[u.p].s.length||hostileAdj(N.tag,u.p)||u.p===t||left(u.p)<=1)continue;const p0=u.p;if(orderSea(u,t,'dec','前往'+city)===true){k++;src[p0]=(src[p0]||0)+1}}
  if(N.tag===S.player)log(k?`${k} 個師啟程前往${city}:${Object.keys(src).map(p=>`${pname(+p)} ${src[p]} 師`).join('、')}(各省最後一個守軍不會被派走)。`:`沒有可以派往${city}的閒置沿海部隊(各省最後一個守軍不會被派走)。`,k?'good':'warn');return k}

// ---------- 每月 ----------
const LATE_MONTHLY=[];
function lateMonthly(){for(const f of LATE_MONTHLY){try{f()}catch(e){console.error('中後期每月錯誤',e)}}}
// 依控制的城市數量調整精神等級(日本「南方油田復舊」;跟德國「高加索油田」同一種做法)
/* 國策卡片寫出現在會拿到多少(per:每處的石油) */function lateCtrlNow(N,cities,per){const h=cities.filter(c=>{const p=provByCity(c);return p>=0&&(S.prov[p].c===N.tag||allied(N.tag,S.prov[p].c))});return h.length?`目前我方控制 ${h.length} 處(${h.join('、')}):石油 +${h.length*per}`:'目前我方控制 0 處:現在完成,石油 +0'}
function lateCtrlSpirit(N,id,cities,why){let n=0;for(const c of cities){const p=provByCity(c);if(p>=0&&(S.prov[p].c===N.tag||allied(N.tag,S.prov[p].c)))n++}
  const s=(N.spirits||[]).find(x=>x.id===id),lv=n/cities.length;
  if(n){if(!s)addSpirit(N,id,0,lv);else if(s.lv!==lv){s.lv=lv;N._m=null}}else if(s)removeSpirit(N,id,why||'失去控制')}

// ---------- 停戰(共通規則 7b:國策一定成功,對方可以拒絕) ----------
// o:{to:[問的國家], title, why(給對方看的條件), inReg:i=>撤出的省份, keep:[戰爭繼續的國家], after:N=>{}}
// 電腦控制的對方看自己划不划算:自己本土危急(撐不下去),或提議國停戰後會倒戈(o.defect,義大利)才接受;否則要求無條件投降
// 被拒絕:提議國獲得「沒有退路」(戰爭支持 +5%,一年)
/* o.restore:對方佔領的本國領土(省份條件 restore(i))一起歸還,不照一般和約「佔領區歸佔領者」 */
function lateArmistice(N,o){const keep=o.keep||[];let any=false;const back=[];/* 歸還領土的國家也一起停戰 */
  const withdraw=T=>{const by={};for(let i=0;i<NL;i++){const q=S.prov[i];if(q.c!==N.tag||!o.inReg(i))continue;const k=P[i].tag;if(k===N.tag)continue;(by[k]=by[k]||[]).push(i)}
    for(const[k,ps]of Object.entries(by)){if(alive(k)){for(const i of ps)S.prov[i].c=k}else reviveNation(k,ps,null,'dem',T.fac||null);back.push(k)}};
  /* 玩家自己決定:陣營裡別的國家接受停戰,不會替玩家(和玩家的附屬國)答應。hOK:null = 還沒回答 */
  const hm=S.player,H=hm&&N_(hm),hu=H&&H.alive&&!H.ai&&hm!==N.tag&&!(H.over&&alive(H.over))&&atWar(N.tag,hm)&&!keep.includes(hm)?hm:null;let hOK=null,last=null;
  const mineH=x=>!!hu&&(x===hu||!!N_(x)&&N_(x).over===hu),skip=x=>hOK!==true&&mineH(x);
  const no=t=>{log(`${nm(t)}拒絕了${nm(N.tag)}的停戰提議,要求無條件投降。${nm(N.tag)}獲得精神「沒有退路」。`,'big');addSpirit(N,'l_noret',365)};
  /* only:只算玩家和玩家的附屬國(玩家不是被提議的國家,只是同陣營) */
  const acc=(t,only)=>{const T=N_(t);if(!any){withdraw(T);any=true}last=t;
    const inc=c=>!skip(c)&&(only?mineH(c):c===t||back.includes(c)||T.fac&&N_(c)&&N_(c).fac===T.fac||N_(c)&&N_(c).over===t);
    if(o.restore)for(let i=0;i<NL;i++){const c=S.prov[i].c;if(o.restore(i)&&c!==N.tag&&atWar(N.tag,c)&&!keep.includes(c)&&inc(c)){S.prov[i].c=N.tag;S.prov[i].o=N.tag}}
    for(const X of [...N.war])if(!keep.includes(X)&&inc(X)&&atWar(N.tag,X))makePeace(N.tag,X,false,true);
    refreshAll();log(`${nm(t)}接受了${nm(N.tag)}的停戰提議。`,'big')};
  const ask1=t=>{const T=N_(t);if(!T||!T.alive||skip(t)||!atWar(N.tag,t))return;if(homeDanger(T)||o.defect)acc(t);else no(t)};
  /* 全部答覆完才決定停戰後的去向;之後還停在中立國領土上的部隊移到最近的我方省份 */
  const fin=()=>{if(!any)return;if(o.after)o.after(N,last);else nearSweep()};
  const askH=(yes,nay)=>ask(hu,o.title,o.why+'\n\n同陣營的其他國家各自決定;拒絕的話,我國(和我國的附屬國)會繼續和'+nm(N.tag)+'作戰。',[['接受',yes],['拒絕(要求無條件投降)',nay]],0,N.tag);
  const rest=()=>{for(const t of o.to)ask1(t)};
  if(hu&&o.to.includes(hu)){askH(()=>{hOK=true;acc(hu);rest();fin()},()=>{hOK=false;no(hu);rest();fin()});return}
  rest();
  if(hu&&any&&H.fac&&N_(last).fac===H.fac){askH(()=>{hOK=true;acc(hu,true);fin()},()=>{hOK=false;no(hu);fin()});return}
  fin()}

// 付費動員(國民義勇隊、全民武裝):照常扣裝備與人力,每次使用軍工產出 −5%(精神等級疊加)
function lateMobDiv(N,sid,name,n){const u=decDiv(N,n||2,deployProv(N));const s=(N.spirits||[]).find(x=>x.id===sid);if(s)setSpiritLv(N,sid,(s.lv==null?1:s.lv)+1);else addSpirit(N,sid,0,1);
  if(N.tag===S.player)log(`${name}:${u.length} 個師成軍。`,u.length?'good':'warn');return u.length}
