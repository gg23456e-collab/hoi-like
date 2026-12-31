// 小國試玩回報的小功能(0.78.30):不要了的省份、志願軍的位置和損失、最後通牒誰會參戰、援助等於幾天產量、撤港口提醒、手動指揮忘了交還、沒有生產線。
// 全部只和玩家有關,電腦的行為不變。
'use strict';
/* ---------- 這個省不要了:自動防禦不派兵、不留守、不自動收復。所有國家的玩家相同,電腦沒有這個設定 ---------- */
function skipDef(tag,p){if(tag!==S.player)return false;const N=N_(tag);return !!(N&&N.skipP&&N.skipP[p]&&p!==N.capital)}
function skipToggle(N,p){const M=N.skipP=N.skipP||{};if(M[p]){delete M[p];return`${pname(p)}恢復防守,自動防禦會照常派兵。`}M[p]=1;
  /* 自動防禦派來留守的師一起放回去 */for(const u of S.units)if(u.tag===N.tag&&u.og===p){u.og=null;u.ogk=null;u.gar=false}
  return`自動防禦不再派兵守${pname(p)},失守也不會自動收復。`}
function skipHTML(p){const N=S.player&&N_(S.player),q=S.prov[p];if(!N||!N.alive||!N.autoDef||p===N.capital||q.c!==N.tag&&q.o!==N.tag)return'';const on=skipDef(N.tag,p);if(!on&&q.c!==N.tag&&!atWar(N.tag,q.c))return'';
  return`<div class="btns"><button class="sm" data-act="pskip" title="自動防禦不派兵到這裡、不留守,失守也不自動收復。你自己下的命令照常。隨時可以改回來">${on?'恢復防守':'這個省不要了'}</button></div>${on?'<div class="small mut">自動防禦不派兵守這裡。</div>':''}`}
/* ---------- 志願軍:在哪裡、剩多少兵力、損失幾個師 ---------- */
function volLost(d){const M=S.volL=S.volL||{},k=d.vol+'>'+d.tag;M[k]=(M[k]||0)+1;if(d.vol===S.player)log(`派往${nm(d.tag)}的志願軍有一個師在${pname(d.p)}被殲滅。`,'bad','mil')}
function volHTML(t){const me=S.player,us=S.units.filter(u=>u.vol===me&&u.tag===t),l=(S.volL||{})[me+'>'+t]||0;if(!us.length&&!l)return'';const by={};for(const u of us){const k=u.sea?-1:u.p;(by[k]=by[k]||[]).push(u)}
  const L=Object.entries(by).map(([p,a])=>`${+p<0?'海上':pname(+p)} ${a.length} 個師(兵力 ${Math.round(a.reduce((s,u)=>s+u.str,0)/a.length*100)}%)`);
  return`<div class="small mut" style="flex-basis:100%">我國的志願軍:${L.length?L.join('、'):'已經沒有部隊在這裡'}${l?`;被殲滅 ${l} 個師`:''}</div>`}
/* ---------- 最後通牒:開戰的話誰會一起打(和宣戰時同一套規則) ---------- */
function ultNote(a,b){if(b!==S.player)return'';const p=callPlan(a,b),L=[...new Set(p.now.concat(p.es.filter(t=>atWar(t,a))))].filter(t=>t!==a&&t!==b&&alive(t)&&!allied(t,a));
  const o=p.opt.filter(t=>!L.includes(t));return`\n\n${L.length?`開戰的話,${L.slice(0,4).map(nm).join('、')}${L.length>4?` 等 ${L.length} 國`:''}會一起打${nm(a)}。`:`開戰的話,目前沒有國家會和我國一起打${nm(a)}。`}${o.length?`${o.slice(0,3).map(nm).join('、')}可能之後才參戰。`:''}`}
/* 要不要撐腰:我國的盟友哪些不會跟著打 */
function bkPalTxt(t,a,b){const f=factionOf(t);if(!f)return'';const now=callPlan(a,b).now,L=f.m.filter(x=>x!==t&&x!==b&&alive(x)&&N_(x).over!==t&&!now.includes(x)&&!atWar(x,a)&&!allied(x,a));return L.length?`\n・我國的盟友${L.slice(0,3).map(nm).join('、')}${L.length>3?` 等 ${L.length} 國`:''}不會自動一起參戰。`:''}
/* ---------- 送的裝備等於對方幾天的產量(算法和每日生產相同) ---------- */
function eqDay(N,k){const m=mods(N),b=(1-N.raid)*(1-N.bombDmg)*stabMult(N)*mobMult(N);let s=0;for(const l of N.lines||[])if(l.f&&l.eq===k)s+=l.f*l.eff*b*lineResMult(N,l.eq)*(1+(m.milOut||0)+(AIR_EQ[l.eq]?(m.airOut||0):(m.nonAirOut||0)))/eqCost(N,l.eq,m,l.g);return s}
function aidDayTxt(T,k,n){if(availMil(T)<1)return` · ${nm(T.tag)}沒有軍工廠,自己做不出來`;const d=eqDay(T,k);if(d<.01)return` · ${nm(T.tag)}現在沒有生產${EQ[k].n}`;
  const x=d<10?d.toFixed(1):Math.round(d);return` · ${nm(T.tag)}自己每天約做 ${x}${n>0?`,送 ${Math.floor(n)} 約等於它 ${Math.max(1,Math.round(n/d))} 天的產量`:''}`}
/* ---------- 把最後一個港口或唯一入口的守軍調走,而援助還在路上 ---------- */
function portLeave(us,to){const me=S.player;if(!S.aidQ||!N_(me).war.length)return'';const L=S.aidQ.filter(a=>a.t===me&&!(a.k==='fac'&&a.on)&&a.arr>S.day&&alive(a.f)&&!atWar(a.f,me));if(!L.length)return'';
  const own=[];for(let i=0;i<NL&&own.length<2;i++)if(S.prov[i].c===me&&P[i].s&&P[i].s.length)own.push(i);
  let g=own.length===1?own[0]:-1;if(!own.length){const G=[...new Set(L.map(a=>a.f))].map(f=>aidGates(f,me)).filter(Boolean);if(G.length&&G.every(x=>x.length===1&&x[0]===G[0][0]))g=G[0][0]}
  if(g<0||g===to||!us.some(u=>u.tag===me&&u.p===g&&(u.path.length||u.sea)))return'';
  if((S.at[g]||[]).some(u=>!u.sea&&!u.path.length&&(u.tag===me||allied(me,u.tag))))return'';
  return`${pname(g)}${own.length?'是我國最後一個港口':'是援助唯一的入口'},部隊走了就沒有人守。路上還有${aidOnWay(L)},都要從那裡進來。`}
/* ---------- 手動指揮的師停在原地 30 天:提醒一次。刻意留守的不算;交還或再下令以後重新算 ---------- */
const MAN_IDLE=30,MAN_MIN=3;
function manIdleDay(){const me=S.player,N=me&&N_(me);if(!N||!N.alive||N.ai)return;const M=S.manI=S.manI||{},seen={},hit=[];
  for(const u of S.units){if(u.tag!==me||!u.man||u.cv||u.kp!=null||u.put||u.ck!=null||u.spA!=null||u.gar||u.sea||u.path.length||u.att!=null)continue;const k=u.id,x=M[k];seen[k]=1;
    if(!x||x.p!==u.p)M[k]={p:u.p,d:S.day};else if(!x.w&&S.day-x.d>=MAN_IDLE)hit.push(u)}
  for(const k in M)if(!seen[k])delete M[k];
  if(hit.length<MAN_MIN||!N.war.length||!N.autoDef)return;for(const u of hit)M[u.id].w=1;const w=[...new Set(hit.map(u=>u.p))];
  log(`有 ${hit.length} 個師還由你手動指揮,在${w.slice(0,3).map(pname).join('、')}${w.length>3?'等地':''}停了 ${MAN_IDLE} 天,自動防禦不會調動它們。要交還的話,選取後按「交還集團軍」。`,'warn','mil')}
/* ---------- 有了軍工廠,卻沒有生產線 ---------- */
function noLine(N){if(N._noL||N.autoFac||(N.lines||[]).some(l=>l.f>0))return;N._noL=1;log('軍工廠蓋好了,但是還沒有生產線。到生產頁新增一條,它才會開始做裝備。','warn','eco')}
{const o=window.step;window.step=function(){const r=o.apply(this,arguments);try{manIdleDay()}catch(e){if(!window._smErr){window._smErr=1;console.error(e)}}return r}}
