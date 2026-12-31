// 決議:花政治點數執行的動作(實驗模式)。由國策解鎖(fx ['decision',id])或 open:true 時只看條件。
'use strict';
// 欄位:
//   n 名稱(有目標時可為函式 t=>名稱)、d 說明、cat 分類
//   cost 政治點數、cd 冷卻天數(cdN:N=>天數 可依國策改變)、once 只能執行一次
//   open true = 不需要解鎖;否則要由國策解鎖
//   vis 何時顯示(條件)、avail 何時可執行(條件)
//   targets (N)=>[國家代碼...]:每個目標各一個決議(例如邀請各軍閥)
//   fx 效果清單,或 (t)=>效果清單(有目標時)
//   ai (N,t)=>是否執行(AI 用;省略則 AI 不用)
const DEC_CAT={war:'戰爭',pol:'內政',dip:'外交',eco:'經濟'};
const DECISIONS={
  war_mob:{n:'戰時總動員',d:'徵召後備役,短期內大量增加人力,但民眾生活受到衝擊。',cat:'war',cost:50,cd:365,open:true,
    vis:CND.atWar(),avail:CND.all(CND.atWar(),CND.ws(.4)),
    note:(t,N)=>N?`現在執行會得到 ${(mpNow(N)*3).toFixed(1)}k 人力。`:'',
    fx:[['fn','人力 +3 個月的徵兵量',N=>{N.mp+=mpNow(N)*3}],['stab',-.03]],
    ai:N=>N.mp<mpNow(N)*2},
  // 穩定度:有期限的精神提高目標值(期間再執行只重設期限,不疊加)。中國用特色版「賑濟委員會」
  calm:{n:'安撫民心',d:'減稅、救濟與平價糧食,讓民眾對政府恢復信心。180 天內穩定度目標值 +5%,期滿後慢慢回落;期間再執行只會重設期限,不會疊加。',cat:'pol',cost:50,cd:180,open:true,
    vis:{f:N=>N.tag!=='CHI',t:'不是中華民國'},avail:{f:N=>(N.stab||0)<.8,t:'穩定度低於 80%'},
    fx:[['spirit','calm',180]],
    ai:N=>window.CAPT!=='nocalm'&&(N.stab||0)<.5&&(N.pp||0)>150},
  war_prop:{n:'戰爭宣傳',d:'動員媒體,讓民眾為可能的戰爭做好準備。',cat:'pol',cost:40,cd:180,open:true,
    vis:CND.tension(15),avail:CND.all(CND.tension(15),{f:N=>window.CAPT==='oldwp'||(N.ws||0)<.995,t:'戰爭支持還沒滿(100% 時再宣傳也沒有效果)',v:N=>`${Math.round((N.ws||0)*100)}%`}),
    fx:[['ws',.05]],
    ai:N=>(N.ws||0)<.4&&S.wt>=25},
  // 戰時通用決議:讓中後期累積的政治點數有地方用;電腦怎麼選見 dec58.js 的 ppSpend(這裡的 300 點只在 CAPT=oldpp 用)
  emer_prod:{n:'緊急生產',d:'工廠延長班次、暫停民生訂單。90 天內軍工產出 +15%;工人過勞、物資配給更緊,穩定度立刻 −2%。',cat:'eco',cost:50,cd:180,open:true,
    vis:CND.atWar(),avail:CND.atWar(),fx:[['spirit','dec_prod',90],['stab',-.02]],
    ai:N=>(N.pp||0)>=300&&N.lines.some(l=>l.f>0)},
  fast_train:{n:'加速訓練',d:'縮短新兵訓練課程。90 天內師團訓練速度 +25%。',cat:'war',cost:50,cd:180,open:true,
    vis:CND.atWar(),avail:CND.atWar(),fx:[['spirit','dec_train',90]],
    ai:N=>(N.pp||0)>=300&&N.train.filter(t=>t.paid).length>=2},
  requisition:{n:'戰略物資徵用',d:'徵收民間庫存、擴大國內開採。180 天內鋼鐵 +6,另外執行時最缺的一種資源 +3(都不缺時是石油)。',cat:'eco',cost:40,cd:180,open:true,
    vis:CND.atWar(),avail:CND.atWar(),
    note:(t,N)=>{const k=reqPick(N);return `這次會徵用:${RES[k]}(${N.rr&&N.rr[k]<1?`目前供應只夠需求的 ${Math.round(N.rr[k]*100)}%,是最缺的一種`:'目前沒有短缺,預設徵用石油'})`},
    fx:[['spirit','dec_req',180],['fn','最缺的另一種資源 +3(180 天)',N=>{addSpirit(N,'dec_req_'+reqPick(N),180)}]],
    ai:N=>(N.pp||0)>=300&&N.rr&&Object.values(N.rr).some(r=>r<.9)},
  war_bonds:{n:'戰爭公債',d:'發行公債,讓民眾為戰爭出一份力。戰爭支持 +3%、穩定度 +2%。',cat:'pol',cost:40,cd:180,open:true,
    vis:CND.atWar(),avail:CND.atWar(),fx:[['ws',.03],['stab',.02]],
    ai:N=>(N.pp||0)>=300&&((N.ws||0)<.8||(N.stab||0)<.8)},
};
// 價格:costN(N,t) 依狀況計算(例如依要蓋的省份數),否則用固定的 cost
function decCost(N,D,t){return D.costN?D.costN(N,t):D.cost||0}
// 決議下的要塞工程:排在建造佇列最前面,建造速度 +bst,直到完工(要塞本身還是要花建造量)
function decFortSpots(N,ps){return ps.filter(i=>S.prov[i].c===N.tag&&(S.prov[i].fort||0)+N.cons.filter(c=>c.p===i&&c.b==='fort').length<3)}
function decQueueForts(N,ps,tag,bst,quiet){ps=decFortSpots(N,ps);for(const p of ps.slice().reverse())N.cons.unshift({b:'fort',p,prog:0,f:0,bst:bst||.5,dec:tag});
  if(!quiet&&N.tag===S.player&&ps.length)log(`已排入 ${ps.length} 項要塞工程(${ps.slice(0,6).map(pname).join('、')}${ps.length>6?'等':''}),排在建造佇列最前面,建造速度 +${Math.round((bst||.5)*100)}%。`,'good');return ps}
// 國策的要塞:每一級各排一項工程(上限 3 級,已排的也算),建造速度 +100%(國策已經花了時間);要塞本身仍要花建造量
function focusQueueForts(N,ps,lv,what){if(window.CAPT==='oldfort'){/* 測試用:國策要塞直接蓋好(舊規則) */let n=0;for(const i of ps)if(S.prov[i].c===N.tag){const a=Math.min(3,(S.prov[i].fort||0)+lv);n+=a-(S.prov[i].fort||0);S.prov[i].fort=a}return n}let n=0;for(let k=0;k<lv;k++)n+=decQueueForts(N,ps,'focus',1,true).length;
  if(N.tag===S.player)log(n?`${what||'國策'}:已排入 ${n} 項要塞工程,排在建造佇列最前面(可以自己往後調),建造速度 +100%。`:`${what||'國策'}:這些省份的要塞已經是 3 級或已在建造中。`,n?'good':'warn');return n}
// 省份可能屬於附庸(例如滿洲國、菲律賓):由控制那一省的國家排工程
function focusFortsAt(N,ps,lv,what){const by={};for(const i of ps){const c=S.prov[i].c;(by[c]=by[c]||[]).push(i)}let n=0;for(const c in by){const X=N_(c);if(X&&X.alive)n+=focusQueueForts(X,by[c],lv,what)}return n}
function decFortBusy(N,tag){return N.cons.some(c=>c.dec===tag)}
// 決議組建的師:跟正常訓練一樣從庫存扣裝備與人力(只省下訓練時間);不夠時以不滿編成軍(最少一成)
function decDiv(N,n,p){const tp=N.tpl&&N.tpl.inf?tplStats(N,'inf'):{eq:{inf:100,art:12},mp:10};const out=[];if(p==null)p=deployProv(N);if(p<0)return out;n=confFit(N,n);let short=false;
  for(let i=0;i<n;i++){let f=1;for(const[k,v]of Object.entries(tp.eq))if(!OPT_EQ[k]&&v>0)f=Math.min(f,(N.stock[k]||0)/v);if(tp.mp>0)f=Math.min(f,(N.mp||0)/tp.mp);f=Math.max(0,f);
    let gs=null;const a0=N.stock.art||0;if(f>0){gs=pay(N,tp,f,'tr');N.mp=Math.max(0,(N.mp||0)-tp.mp*f)}if(f<1)short=true;{const nu=addUnit(N.tag,'inf',p,Math.max(.1,f),.8,'inf');if(gs&&Object.keys(gs).length)nu.g=gs;if(tp.eq.art&&ayOn())aySet(nu,Math.min(1,a0/(tp.eq.art*Math.max(.1,f))));out.push(nu)}}
  if(short&&N.tag===S.player)log(`裝備或人力不夠,新組建的師未滿編,之後會從庫存慢慢補齊。`,'warn');rebuildIndex();return out}
/* 會組建新師的決議:和會的軍隊上限滿了就不能用 */const DEC_DIV=new Set(['el_hg','ger_waffenss','ger_volks','ita_mvsn_mob','il_arm','jl_giyu','sov_militia','fra_colconsc','fl_arm','cl_mil']);
function decKey(id,t){return t?id+':'+t:id}
function decUnlocked(N,id){const D=DECISIONS[id];return D&&(D.open||(N.decUnl&&N.decUnl.includes(id)))}
function decFx(D,t){return typeof D.fx==='function'?D.fx(t):D.fx||[]}
function decName(D,t){return typeof D.n==='function'?D.n(t):D.n}
// 回傳 {ok, why}
// 戰略物資徵用:選最缺的資源(都不缺時選石油)
function reqPick(N){const ks=['oil','rubber','tungsten','chromium'];let k='oil',lo=2;for(const x of ks){const r=N.rr?N.rr[x]:1;if(r<lo){lo=r;k=x}}return lo>=1?'oil':k}
function decCheck(N,id,t){const D=DECISIONS[id];if(!D)return{ok:false,why:'不存在'};
  if(!decUnlocked(N,id))return{ok:false,why:'尚未解鎖'};
  if(D.once&&(N.decDone||[]).includes(decKey(id,t)))return{ok:false,why:'已經執行過'};
  /* 先看條件再看冷卻:條件已經不可能達成(例如援助已達上限)時,不要只寫「冷卻中」讓人以為之後還能按 */
  if(D.avail&&!condOK(D.avail,N))return{ok:false,why:'條件未達成:'+condText(D.avail,N)};
  if(DEC_DIV.has(id)&&confCapped(N))return{ok:false,why:`和會約定軍隊不能超過 ${N.armyCap.n} 個師(到${dstr(N.armyCap.until)})`};
  if(D.tok){const w=D.tok(N,t);if(w!==true)return{ok:false,why:w}}/* 個別目標的條件(例如這段邊境要塞已滿) */
  const cd=(N.decCd||{})[decKey(id,t)];if(cd&&S.day<cd)return{ok:false,why:`冷卻中,還要 ${cd-S.day} 天`};
  {const c=decCost(N,D,t);if((N.pp||0)<c)return{ok:false,why:`政治點數不足(需要 ${c},目前 ${Math.floor(N.pp||0)})`}}
  return{ok:true}}
function execDecision(N,id,t){const c=decCheck(N,id,t);if(!c.ok)return c.why;const D=DECISIONS[id];
  N.pp-=decCost(N,D,t);const k=decKey(id,t);if(D.cd){N.decCd=N.decCd||{};N.decCd[k]=S.day+decCdDays(N,D)}if(D.once){N.decDone=N.decDone||[];N.decDone.push(k);(N.decDoneD=N.decDoneD||{})[k]=S.day}
  fxRun(N,decFx(D,t));if(N.tag===S.player)log(`執行決議:${decName(D,t)}。`,'good');return true}
// 目前要顯示的決議:[{id,t,D}]
function decList(N){const out=[];for(const[id,D]of Object.entries(DECISIONS)){if(!decUnlocked(N,id))continue;if(D.vis&&!condOK(D.vis,N))continue;
  const ts=D.targets?D.targets(N):[null];for(const t of ts){if(D.once&&(N.decDone||[]).includes(decKey(id,t)))continue;out.push({id,t,D})}}return out}
// 介面用:剛執行過的「只能一次」決議保留在原位 30 天(顯示已執行),避免清單上移、下一次點到別的項目
function decListUI(N){const out=[];const dd=N.decDoneD||{};for(const[id,D]of Object.entries(DECISIONS)){if(!decUnlocked(N,id))continue;
  const ts=D.targets?D.targets(N):[null];const recent=Object.keys(dd).filter(k=>(k===id||k.startsWith(id+':'))&&S.day-dd[k]<30);
  if(D.vis&&!condOK(D.vis,N)&&!recent.length)continue;const seen=new Set();
  for(const t of ts){const k=decKey(id,t);seen.add(k);if(D.once&&(N.decDone||[]).includes(k)){if(recent.includes(k))out.push({id,t,D,done:true});continue}out.push({id,t,D})}
  for(const k of recent)if(!seen.has(k)){const t=k.includes(':')?k.slice(id.length+1):null;out.push({id,t,D,done:true})}
  /* 有對象的決議目前一個對象都沒有:仍顯示成灰色,寫出原因(免得以為決議不見了) */
  if(D.targets&&!ts.length&&!seen.size&&!recent.length&&!(D.once&&(N.decDone||[]).some(k=>k.startsWith(id+':'))))out.push({id,t:null,D,none:true})}return out}
// AI:每 10 天考慮一次
function aiDecisions(N){if(N.war.length&&typeof ppSpend==='function'&&ppOn())return ppSpend(N);for(const{id,t,D}of decList(N)){if(!D.ai)continue;if(!decCheck(N,id,t).ok)continue;try{if(D.ai(N,t))execDecision(N,id,t)}catch(e){console.error(e)}}}

// 冷卻天數:有 cdN 時依國家狀態(例如完成國策後減半)
function decCdDays(N,D){const c=D.cdN?D.cdN(N):D.cd;const r=S.exp?Math.min(.75,mods(N).decCd||0):0;/* 國策:決議冷卻縮短 */return r?Math.max(1,Math.round(c*(1-r))):c}

// 人力不足時還能做的事(玩家提醒用):給人力的決議、對佔領我方本土的敵國支援抵抗運動
function mpShort(N){return N.alive&&N.war.length>0&&(N.mp||0)<Math.max(5,mpMonthly(N))}
function mpHelp(N){const out=[];
  for(const{id,t,D}of decList(N)){const fx=decFx(D,t);const txt=typeof fxText==='function'?fxText(fx):'';if(!/人力/.test(txt)&&!fx.some(f=>f[0]==='mp'))continue;
    const c=decCheck(N,id,t);out.push(`決議「${decName(D,t)}」${c.ok?'現在可以執行':`(${c.why})`}`)}
  const occ=new Map();for(let i=0;i<NL;i++){const q=S.prov[i];if(P[i].tag===N.tag&&q.c!==N.tag&&atWar(N.tag,q.c)&&occupiedForeign(i))occ.set(q.c,(occ.get(q.c)||0)+1)}
  if(occ.size){const[e,n]=[...occ].sort((a,b)=>b[1]-a[1])[0];const sp=typeof spyOf==='function'?spyOf(N):{ag:0,ops:[]};
    out.push(`情報:對${nm(e)}進行「支援抵抗運動」(${nm(e)}佔領了我方本土 ${n} 個省份;抵抗度高時佔領軍會流失兵力,起義成功的省份會回到我方並多一個游擊師)${sp.ag-sp.ops.length>0?'':sp.ag<SPY_MAX?',需要先招募特工(政治點數 '+SPY_COST+')':',目前特工都在執行任務'}`)}
  return out}
function mpNotify(N){if(!mpShort(N)){N._mpN=null;return}if(N._mpN!=null&&S.day-N._mpN<120)return;N._mpN=S.day;const h=mpHelp(N);
  const g=mpTarget(N),lost=N.mpm?Math.round((1-g/N.mpm)*100):0;
  log(`人力快用完了(剩 ${Math.floor(N.mp)}k,每月 +${mpMonthly(N)}k${lost>0?';'+mpLostTxt(N,lost):''}),新的師團訓練不了,戰損也補不回來。${h.length?'還可以:'+h.join(';')+'。':''}也可以把軍工產能轉去不需要人力的空軍與海軍,或收復本土恢復人力。`,'warn')}
// 玩家用過的決議冷卻結束、而且現在可以執行時提醒一次(例如殖民地徵兵:忘了按就少拿人力)
function decCdNotify(N){if(!N.decCd)return;for(const k in N.decCd){if(N.decCd[k]!==S.day)continue;const i=k.indexOf(':');const id=i<0?k:k.slice(0,i),t=i<0?null:k.slice(i+1);const D=DECISIONS[id];if(!D)continue;
  if(D.targets&&t!=null&&!D.targets(N).includes(t))continue;const c=decCheck(N,id,t);const pp=!c.ok&&/^政治點數不足/.test(c.why||'');if(!c.ok&&!pp)continue;const n=decName(D,t);
  const m=`決議「${n}」冷卻結束,${pp?`可以再執行(目前${c.why})`:'可以再執行了'}`;log(m+'。','good');if(typeof window!=='undefined'&&window.autoPauseHit)window.autoPauseHit('dec',m)}}
