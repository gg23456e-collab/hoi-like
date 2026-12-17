// 戰鬥過程量測(BSTAT=1 時由 rec.js 注入頁面;只記錄,不改任何遊戲計算)。結果在 _R.bs,用 node bstat.js <資料夾> 彙整。
// 量的東西:
//  b   每場陸戰一筆:[地形, 開始日, 天數, 攻方勝(1/0), 開打戰力比, 守方總倍率, 守方陣地倍率, 攻方總倍率, 要塞等級, 攻方師數, 守方師數, 攻方, 守方, 方向數]
//      守方總倍率 = unitPow(守) ÷ (防禦 × 兵力 × 組織度係數 × 裝備代數),即地形、工事、要塞、國家精神、將領、補給、天氣…全部乘起來
//      守方陣地倍率 = 地形 × 工事 × 要塞 ÷ 攻方天險係數(只算「陣地」本身)
//  mon 每月新開戰場數(依攻方)
//  eng 每 5 天抽樣:各大國陸軍師數、在前線省份的師數、正在交戰的師數、寬度內實際上場的師數、後方閒置師數
//  q   前線省份「沒有戰鬥」的連續天數(結束時記一筆,只記 ≥30 天)
//  dc  師團被殲滅的原因
(()=>{const B=_R.bs={v:1,b:[],mon:{},eng:{},q:[],dc:{}};
const MAJ=['GER','SOV','ENG','FRA','JAP','CHI','USA','ITA'];const G=t=>CHN_SET.has(t)?'CHN':t;const r2=x=>Math.round(x*100)/100;
const base=(u,att)=>{const t=UT(u);return (att?t.atk:t.def)*u.str*(.55+.45*u.org)*(t.gw&&typeof genMult==='function'?genMult(u,t,att):1)};
const live=new Map();const qs=new Map();
const ob=window.battles;window.battles=function(){const r=ob.apply(this,arguments);const now=new Set();const touched=new Set();
  for(const b of S.battles||[]){const k=b.E+'|'+b.at;now.add(k);touched.add(b.E);for(const p of b.from||[])touched.add(p);
    if(live.has(k)){live.get(k).nA=Math.max(live.get(k).nA,b.nAall);continue}
    const E=b.E,fort=S.prov[E].fort||0;let dm=0,pm=0,am=0;
    for(const d of b.ds){const bs=base(d,false);dm+=bs>0?unitPow(d,E,false)/bs:1;pm+=TERRAIN[PT[E]].def*(1+.25*(d.entr||0))*(1+.22*fort*(1+(mods(N_(d.tag)).fortDef||0)))}
    let bar=0;for(const a of b.us){const bs=base(a,true);am+=bs>0?unitPow(a,E,true)/bs:1;bar+=barMult(a.p,E)}
    const nd=Math.max(1,b.ds.length),na=Math.max(1,b.us.length);
    live.set(k,{E,d0:S.day,r0:b.r,dm:dm/nd,pm:pm/nd/Math.max(.1,bar/na),am:am/na,fort,nA:b.nAall,nD:b.nDall,at:b.at,dt:b.dt,dirs:b.dirs});
    const x=dateOf(S.day),mk=x.y+'/'+x.m,g=G(b.at);const o=B.mon[mk]=B.mon[mk]||{};o[g]=(o[g]||0)+1}
  for(const[k,t]of live){if(now.has(k))continue;live.delete(k);const c=S.prov[t.E].c;
    const won=c===t.at||allied(t.at,c)||!(S.at[t.E]||[]).some(d=>!d.sea&&atWar(t.at,d.tag));
    B.b.push([PT[t.E],t.d0,S.day-t.d0,won?1:0,r2(t.r0),r2(t.dm),r2(t.pm),r2(t.am),t.fort,t.nA,t.nD,G(t.at),G(t.dt),t.dirs])}
  // 前線省份沒有戰鬥的連續天數
  const fr=new Set();for(let p=0;p<NL;p++){const c=S.prov[p].c;if(!c)continue;for(const q of NB[p])if(q<NL&&S.prov[q].c&&atWar(c,S.prov[q].c)){fr.add(p);break}}
  for(const[p,s]of qs){if(!fr.has(p)||touched.has(p)||s.c!==S.prov[p].c){if(S.day-s.d>=30)B.q.push([G(s.c),S.day-s.d,PT[p]]);qs.delete(p)}}
  for(const p of fr)if(!qs.has(p)&&!touched.has(p))qs.set(p,{d:S.day,c:S.prov[p].c});
  {const x=dateOf(S.day);if(x.d===1&&x.m===1){const o={};for(const u of S.units)if(u.tp==='p_mtn'){const g=G(u.tag);o[g]=(o[g]||0)+1}(B.mtn=B.mtn||{})[x.y]=o}}/* 山地師數量 */
  // 每 5 天抽樣前線投入比例
  if(S.day%5===0){const inW=new Set(),inB=new Set();for(const b of S.battles||[]){for(const u of b.us)inW.add(u);for(const u of b.ds)inW.add(u);for(const u of S.at[b.E]||[])if(!u.sea)inB.add(u)}
    for(const u of S.units)if(u.att!=null)inB.add(u);
    for(const t of MAJ){const N=N_(t);if(!N||!N.alive||!N.war||!N.war.length)continue;const o=B.eng[t]=B.eng[t]||{n:0,tot:0,fr:0,inb:0,inw:0,rear:0};o.n++;
      for(const u of S.units){if(u.tag!==t||u.sea)continue;o.tot++;if(fr.has(u.p))o.fr++;if(inB.has(u))o.inb++;if(inW.has(u))o.inw++;if(!fr.has(u.p)&&!u.path.length&&u.att==null)o.rear++}}}
  return r};
window._bsEnd=()=>{for(const[p,s]of qs)if(S.day-s.d>=30)B.q.push([G(s.c),S.day-s.d,PT[p],1]);for(const t of Object.keys(S.nations||{})){const N=S.nations[t];if(N&&N.stat&&(N.stat.brk||N.stat.seaEv)){(B.esc=B.esc||{})[G(t)]=[(B.esc[G(t)]||[0,0])[0]+(N.stat.brk||0),(B.esc[G(t)]||[0,0])[1]+(N.stat.seaEv||0)]}}};
// 殲滅原因(和 retreat-1217 的分類相同)
{const ocs=window.computeSupply;window.computeSupply=function(){const r=ocs.apply(this,arguments);for(const u of S.units){if(u.sea)continue;if(!inSupply(u)){if(u._oos==null)u._oos=S.day}else u._oos=null}return r}}
{const orr=window.retreat;window.retreat=function(d,by){let why=null;if(!d.sea&&d.rtd!==S.day){const again=d.rtd!=null&&S.day-d.rtd<5;const ins=inSupply(d);const fr=NB[d.p].filter(q=>q<NL&&friendly(d.tag,q)&&!hostileAt(d.tag,q));
    if(again&&!ins){const od=d._oos==null?0:S.day-d._oos;why='斷補給再被擊退:'+(od<=2?'斷0-2天':od<=6?'斷3-6天':'斷7天以上')}else if(!fr.length)why=ins?'四面無路(有補給)':'四面無路(斷補給)';
    else if(again){const atk=new Set();for(const u of S.units)if(u.att!=null&&atWar(d.tag,u.tag))atk.add(u.att);if(fr.every(q=>atk.has(q)))why='有補給但鄰省都在交戰'}}
  const r=orr.apply(this,arguments);if(d.dead){const o=B.dc[G(d.tag)]=B.dc[G(d.tag)]||{};const k=why||'其他';o[k]=(o[k]||0)+1}return r}}
})()
