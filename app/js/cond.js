// 條件庫:國策、決議、事件共用。每個條件是 {f:(N)=>bool, t:'說明文字'}
'use strict';
const CND={
  // 戰爭
  atWar:()=>({f:N=>N.war.length>0,t:'交戰中'}),
  peace:()=>({f:N=>!N.war.length,t:'和平時期'}),
  atWarWith:t=>({f:N=>atWar(N.tag,t),t:`與${nm(t)}交戰中`}),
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
  controls:city=>({f:N=>{const p=provByCity(city);return p>=0&&(S.prov[p].c===N.tag||allied(N.tag,S.prov[p].c))},t:`我方控制${city}`}),
  lostVP:x=>({f:N=>N.vpOwn>0&&N.vpLost/N.vpOwn>=x,t:`失去 ${Math.round(x*100)}% 以上的勝利點`,v:N=>`${N.vpOwn>0?Math.round(N.vpLost/N.vpOwn*100):0}%`}),
  // 外交
  inFaction:()=>({f:N=>!!N.fac,t:'已加入陣營'}),
  noFaction:()=>({f:N=>!N.fac,t:'未加入陣營'}),
  alive:t=>({f:()=>alive(t),t:`${nm(t)}存在`}),
  gone:t=>({f:()=>!alive(t),t:`${nm(t)}已不存在`}),
  borders:t=>({f:N=>alive(t)&&neighborTags(N).includes(t),t:`與${nm(t)}接壤`}),
  allied:t=>({f:N=>alive(t)&&allied(N.tag,t),t:`與${nm(t)}同陣營`}),
  // 進度
  focus:(id,name)=>({f:N=>!!(N.focus&&N.focus.done.includes(id)),t:`完成國策「${name||id}」`}),
  tech:id=>({f:N=>has(N,id),t:`完成研究「${TECH[id]?TECH[id].n:id}」`}),
  // 組合
  not:c=>({f:N=>!c.f(N),t:`不是:${c.t}`}),
  all:(...cs)=>({f:N=>cs.every(c=>c.f(N)),t:cs.map(c=>c.t).join(',且'),cs,j:',且'}),
  any:(...cs)=>({f:N=>cs.some(c=>c.f(N)),t:cs.map(c=>c.t).join(',或'),cs,j:',或'}),
};
// 條件說明加上目前的值,例如「與大國交戰滿 180 天(目前 120 天)」;已達成的不加
function condText(c,N){if(!c)return '';try{if(c.cs)return c.cs.map(x=>condText(x,N)).join(c.j);if(c.v&&N&&!c.f(N))return `${c.t}(目前 ${c.v(N)})`}catch(e){}return c.t}
function condOK(c,N){try{return !c||c.f(N)}catch(e){console.error(e);return false}}
