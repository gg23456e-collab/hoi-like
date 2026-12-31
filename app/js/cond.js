// 條件庫:國策、決議、事件共用。每個條件是 {f:(N)=>bool, t:'說明文字'}
'use strict';
const CND={
  // 戰爭
  atWar:()=>({f:N=>N.war.length>0,t:'交戰中'}),
  peace:()=>({f:N=>!N.war.length,t:'和平時期'}),
  atWarWith:t=>({f:N=>atWar(N.tag,t),t:`與${nm(t)}交戰中`,off:()=>`已經沒有和${nm(t)}交戰`,v:N=>allied(N.tag,t)?'同一陣營的盟友,不會交戰':''}),
  warMajor:(days=0)=>({f:N=>days?warDaysWithMajor(N)>=days:N.war.some(e=>N_(e)&&N_(e).major),t:days?`與大國交戰滿 ${days} 天`:'與大國交戰中',v:days?N=>`${warDaysWithMajor(N)} 天`:null}),
  tension:x=>({f:()=>S.wt>=x,t:`世界緊張度 ${x}% 以上`,v:()=>`${Math.floor(S.wt)}%`}),
  // 國內
  stab:x=>({f:N=>(N.stab||0)>=x,t:`穩定度 ${Math.round(x*100)}% 以上`,v:N=>`${Math.round((N.stab||0)*100)}%`}),
  ws:x=>({f:N=>(N.ws||0)>=x,t:`戰爭支持 ${Math.round(x*100)}% 以上`,v:N=>`${Math.round((N.ws||0)*100)}%`}),
  spirit:id=>({f:N=>hasSpirit(N,id),t:`擁有精神「${SPIRITS[id]?SPIRITS[id].n:id}」`}),
  noSpirit:id=>({f:N=>!hasSpirit(N,id),t:`沒有精神「${SPIRITS[id]?SPIRITS[id].n:id}」`}),
  pp:x=>({f:N=>(N.pp||0)>=x,t:`政治點數 ${x} 以上`,v:N=>`${Math.floor(N.pp||0)}`}),
  // 實力
  mil:n=>({f:N=>N.cMil>=n,t:`軍工廠 ${n} 座以上`,v:N=>`${N.cMil} 座`}),
  civ:n=>({f:N=>N.cCiv>=n,t:`民用工廠 ${n} 座以上`,v:N=>`${N.cCiv} 座`}),
  dock:n=>({f:N=>N.cDock>=n,t:`造船廠 ${n} 座以上`,v:N=>`${N.cDock} 座`}),
  divs:n=>({f:N=>S.units.filter(u=>u.tag===N.tag).length>=n,t:`師團 ${n} 個以上`,v:N=>`${S.units.filter(u=>u.tag===N.tag).length} 個`}),
  // 領土
  controls:city=>({f:N=>{const p=provByCity(city);return p>=0&&(S.prov[p].c===N.tag||allied(N.tag,S.prov[p].c))},t:`我方控制${city}`,off:()=>`我方失去了${city}`}),
  // 戰況(每月記錄一次,比較 180 天前後;門檻是本國勝利點總數的比例,大小國都適用)
  warGood:()=>({f:N=>{const w=warTrend(N);return !!w&&warDaysWithMajor(N)>0&&w.gain>=.05&&(window.CAPT==='oldgood'?w.lost<=0:w.lost<.05)&&!homeDanger(N)},t:'攻勢有利:和大國交戰中,過去 180 天佔領的敵方勝利點增加(本國總數的 5% 以上),同期失去的本國領土不到 5%,且本土沒有危急',k:'good'}),
  stalemate:()=>({f:N=>{const w=warTrend(N);return !!w&&warDaysWithMajor(N)>=365&&Math.abs(w.gain)<.05&&Math.abs(w.lost)<.05&&!homeDanger(N)},t:'陷入僵局:和大國交戰滿 1 年,過去 180 天雙方勝利點變化都很小(本國總數的 5% 以內)',k:'still'}),
  homeDanger:()=>({f:N=>homeDanger(N),t:'本土危急:本國本土(不含殖民地)的勝利點被敵方佔領 5% 以上',k:'home',v:N=>`${N.hOwn>0?Math.round(N.hLost/N.hOwn*100):0}%`}),
  lostVP:x=>({f:N=>N.vpOwn>0&&N.vpLost/N.vpOwn>=x,t:`失去 ${Math.round(x*100)}% 以上的勝利點`,v:N=>`${N.vpOwn>0?Math.round(N.vpLost/N.vpOwn*100):0}%`}),
  // 外交
  inFaction:()=>({f:N=>!!N.fac,t:'已加入陣營'}),
  noFaction:()=>({f:N=>!N.fac,t:'未加入陣營'}),
  alive:t=>({f:()=>alive(t),t:`${nm(t)}存在`}),
  gone:t=>({f:()=>!alive(t),t:`${nm(t)}已不存在`}),
  borders:t=>({f:N=>alive(t)&&neighborTags(N).includes(t),t:`與${nm(t)}接壤`}),
  allied:t=>({f:N=>alive(t)&&allied(N.tag,t),t:`與${nm(t)}同陣營`}),
  // 進度
  focus:(id,name)=>({f:N=>!!(N.focus&&N.focus.done.includes(id)),t:`完成國策「${name||id}」`,fid:id}),
  tech:id=>({f:N=>has(N,id),t:`完成研究「${TECH[id]?TECH[id].n:id}」`}),
  // 組合
  not:c=>({f:N=>!c.f(N),t:`不是:${c.t}`}),
  all:(...cs)=>({f:N=>cs.every(c=>c.f(N)),t:cs.map(c=>c.cs&&c.j!==',且'?`(${c.t})`:c.t).join(',且'),cs,j:',且'}),/* 「或」與「且」混用時加括號,讀得出先後 */
  any:(...cs)=>({f:N=>cs.some(c=>c.f(N)),t:cs.map(c=>c.cs&&c.j!==',或'?`(${c.t})`:c.t).join(',或'),cs,j:',或'}),
};
// 條件說明加上目前的值,例如「與大國交戰滿 180 天(目前 120 天)」;已達成的不加
function condText(c,N){if(!c)return '';try{if(c.cs)return c.cs.map(x=>x.cs&&x.j!==c.j?`(${condText(x,N)})`:condText(x,N)).join(c.j);if(c.v&&N&&!c.f(N)){const v=c.v(N);if(v!=='')return `${c.t}(目前 ${v})`}}catch(e){}return c.t}
/* 還沒達成的部分,寫成幾個短句(國策卡片第一行用;完整條件照樣列在下面)。「或」的條件挑最接近達成的兩種寫 */
function condShort(c,N,k=2){const L=condMiss(c,N);return L.slice(0,k).join('、')+(L.length>k?`${k>1?' ':''}等 ${L.length} 項`:'')}
function condMiss(c,N){if(condOK(c,N))return[];if(c.ps)return c.ps.flatMap(x=>condMiss(x,N));
  if(c.cs&&c.j===',或'){const O=c.cs.map(x=>condMiss(x,N)).sort((a,b)=>a.length-b.length||a.join('').length-b.join('').length);const T=O.slice(0,2).map(a=>a[0]+(a.length>1?'…':''));return[T.join(' 或 ')+(O.length>2?' 或其他':'')]}
  if(c.cs)return[...new Set(c.cs.flatMap(x=>condMiss(x,N)))];
  let t=c.t;const m=/^(攻勢有利|陷入僵局|本土危急):/.exec(t);if(m)t=m[1];else t=t.replace(/\([^()]*\)/g,'').replace(/;.*$/,'');
  try{if(c.v){const v=c.v(N);if(v!==''&&v!=null&&String(v).length<=12&&!/ 年$/.test(v)/* 今年幾年畫面上就有 */)t+=`(目前 ${v})`}}catch(e){}return[t]}
function condOK(c,N){try{return !c||c.f(N)}catch(e){console.error(e);return false}}

// ---------- 戰況紀錄 ----------
// N._vh:每月一筆 [佔領的敵方勝利點, 失去的本國勝利點],只留最近 8 筆
function warStateTick(){for(const N of Object.values(S.nations)){if(!N.alive||!N.major)continue;let g=0;
  for(let i=0;i<NL;i++){const q=S.prov[i];if(q.c===N.tag&&P[i].tag!==N.tag&&N_(P[i].tag)&&!allied(N.tag,P[i].tag))g+=PV[i]}
  (N._vh=N._vh||[]).push([g,N.vpLost||0]);if(N._vh.length>8)N._vh.shift()}}
function warTrend(N){const h=N._vh;if(!h||h.length<7)return null;const a=h[h.length-7],b=h[h.length-1],o=Math.max(1,N.vpOwn||1);return{gain:(b[0]-a[0])/o,lost:(b[1]-a[1])/o}}
// 只看「敵方實際控制」的本國核心勝利點(原本只要有一個敵軍師站在本國核心省份上就算,德國 1940 年初、1941 年就常被誤判為危急)
function homeDanger(N){return N.hOwn>0&&N.hLost/N.hOwn>=.05}/* 只算本土,不算殖民地 */
