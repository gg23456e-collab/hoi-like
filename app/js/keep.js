// 打下並守住(0.49):玩家的集團軍攻下城市後,留幾個師長期守著。師不離開集團軍(將領加成、台詞都在),
// 自動防禦、自動撤兵、換前線都不會調走,直到玩家解除。電腦不使用(電腦有自己的守備判斷)。
// 資料:A.objK={e:目標,n:師數}(還沒攻下);A.posts=[{p:省份,n:師數}];u.kp=守的省份;u.put=1 玩家按「停在原地」
'use strict';
const KP_N=3;
const kpEsc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const kpUnits=(N,A,p)=>S.units.filter(u=>u.tag===N.tag&&u.kp===p&&u.army===A.id);
/* 放回集團軍指揮(不改目前位置) */
function kpFree(u){if(u.kp==null&&!u.put)return;delete u.kp;delete u.put;if(u.spA==null){u.man=false;u.manK=null;u.manAtk=null;u.mDst=null}}
/* 玩家另外下令:不再屬於守城或停在原地的師,由新命令決定 */
function kpDrop(u){delete u.kp;delete u.put}
function kpAdd(N,A,p,n){A.posts=A.posts||[];const o=A.posts.find(x=>x.p===p);n=Math.max(1,Math.min(ARMY_MAX,n||KP_N));if(o)o.n=n;else A.posts.push({p,n});kpTick(N)}
function kpDel(N,A,p){A.posts=(A.posts||[]).filter(x=>x.p!==p);for(const u of kpUnits(N,A,p)){kpFree(u);u.path=[]}}
/* 集團軍的師都不在這座城所在的陸地上 */
function kpSea(N,A,p){const L=friendComp(N.tag),us=armyUnits(N,A).filter(u=>!u.sea&&u.p!==p);return us.length>0&&!us.some(u=>L[u.p]===L[p])}
function kpTick(N){if(N.tag!==S.player||!S.exp)return;const tag=N.tag,Ar={};for(const A of N.armies||[])Ar[A.id]=A;
  for(const A of N.armies||[]){if(!A.posts)continue;A.posts=A.posts.filter(o=>{if(friendly(tag,o.p))return true;log(`${pname(o.p)}失守,${A.n}留守那裡的命令已結束。`,'warn','mil');return false})}
  for(const u of S.units){if(u.tag!==tag||u.kp==null)continue;const A=Ar[u.army];if(u.gar||u.eh||!A||!(A.posts||[]).some(o=>o.p===u.kp))kpFree(u)}
  for(const A of N.armies||[])for(const o of A.posts||[]){const L=kpUnits(N,A,o.p);
    const far=u=>u.p===o.p&&!u.sea?0:km(u.sea?u.sea.dst:u.p,o.p)+1;
    if(L.length>o.n){L.sort((a,b)=>far(b)-far(a)||a.str-b.str);for(const u of L.splice(0,L.length-o.n))kpFree(u)}
    else if(L.length<o.n){const F=armyUnits(N,A).filter(u=>!u.sea&&u.kp==null&&(!u.man||u.p===o.p&&!u.path.length/* 玩家親自帶進城、已經站在城裡的也算(原本顯示 0/8) */)&&!u.gar&&!u.eh&&u.hg==null&&u.og==null&&u.att==null&&u.str>.3).sort((a,b)=>far(a)-far(b)||b.str*b.org-a.str*a.org);
      for(const u of F){if(L.length>=o.n)break;let r=[];if(u.p!==o.p){r=findPath(tag,u.p,o.p,u.type,true);if(!r||!r.length)continue}
        u.kp=o.p;u.man=true;u.manK='kp';u.manAtk=null;u.mDst=null;u.rd=null;u.path=r;if(r.length)mvNote(u,'kp',A.n);L.push(u)}}
    /* 被擊退或走開的,城還在就走回去 */for(const u of L)if(!u.sea&&u.p!==o.p&&!u.path.length&&u.att==null){const r=findPath(tag,u.p,o.p,u.type,true);if(r&&r.length){u.path=r;mvNote(u,'kp',A.n)}}}}
/* 攻下目標:轉成留守 */
function kpWon(N,A){const K=A.objK;A.objK=null;if(!K||K.e!==A.obj||N.tag!==S.player)return false;kpAdd(N,A,K.e,K.n);return true}
// ---------- 畫面 ----------
function kpHTML(N,A){const id=A.id,r=(p,n,v,on)=>`<button class="sm ghost" data-act="kpn" data-k="${id}:${p}" data-v="${v}"${on?'':' disabled'} aria-label="${v>0?'多留一個師':'少留一個師'}">${v>0?'+':'−'}</button>`;let h='';
  if(A.objK&&(A.obj===A.objK.e||A.preObj===A.objK.e))h+=`<div class="btns small" style="margin-top:4px;align-items:center"><span>打下${kpEsc(pname(A.objK.e))}後留守 <b>${A.objK.n}</b> 師</span>${r('o',0,-1,A.objK.n>1)}${r('o',0,1,A.objK.n<ARMY_MAX)}</div>`;
  for(const o of A.posts||[]){const L=kpUnits(N,A,o.p),n=L.filter(u=>!u.sea&&u.p===o.p).length,c=provCap(o.p);
    h+=`<div class="btns small" style="margin-top:4px;align-items:center"><span title="這些師還在集團軍裡,有將領加成;自動防禦和自動撤兵不會調走。被擊退後城還在就會走回來,損失了由集團軍補上"><b>守住${kpEsc(pname(o.p))}</b> ${n}/${o.n} 師${L.length>n?`(${L.length-n} 師在路上)`:L.length<o.n?kpSea(N,A,o.p)?'(要渡海,集團軍不會自己過去:選取師團,右鍵點這座城)':'(集團軍沒有多的師可以派)':''}${o.n>c?`<span style="color:#e8c07a">,超過補給上限 ${c}</span>`:''}</span>${r(o.p,o.n,-1,o.n>1)}${r(o.p,o.n,1,o.n<ARMY_MAX)}<button class="sm ghost" data-act="kpx" data-k="${id}:${o.p}">解除</button></div>`}
  return h}
/* 「不要動」選單:四種做法放在一起,各寫一句後果。k = 'sel'(選取的師)或集團軍 id */
function stayHTML(N,k){const sel=k==='sel',A0=sel?null:(N.armies||[]).find(a=>a.id===+k),us=sel?UI.units.filter(u=>u.tag===N.tag):A0?armyUnits(N,A0):[];
  const ids=[...new Set(us.map(u=>u.army).filter(x=>x!=null))],A=A0||(ids.length===1&&(N.armies||[]).find(a=>a.id===ids[0]))||null;
  const all=f=>us.length>0&&us.every(f),who=sel?`這 ${us.length} 個師`:`全部 ${us.length} 個師`;
  const row=(on,act,key,n,t,dis)=>`<div style="display:flex;gap:8px;align-items:center;margin:3px 0"><button class="sm${on?' pri':''}" style="flex:0 0 9em" data-act="${act}" data-k="${key}"${dis?' disabled':''}>${on?'取消'+n:n}</button><span class="small">${t}</span></div>`;
  const an=A?kpEsc(A.n):'',one=A?'':'選取的師屬於不同的集團軍,請到集團軍卡片上按';
  return `<div class="staymenu" style="flex-basis:100%;margin-top:4px;padding:6px 8px;border:1px solid #4a5240;border-radius:6px">
    ${row(all(u=>u.put),'stayput',k,'停在原地',`${who}留在現在的位置。還在集團軍、保留將領加成,等你下令。`,!us.length)}
    ${row(!!(A&&A.hold),'ahold',A?A.id:'','固守',A?`${an}整個停住:不進攻、不換前線,也不收新兵。保留將領加成。`:one,!A)}
    ${row(all(u=>u.gar),'garr',k,'駐守',`${who}會<b>離開集團軍</b>,失去將領加成。之後不會被調走。`,!us.length)}
    ${row(!!(A&&A.gpool),'agpool',A?A.id:'','守備池',A?`${an}整個<b>會被拆散</b>,分批派去佔領區各省駐守。`:one,!A)}
    <div class="small mut">想守住一座城:用集團軍卡片上的「打下並守住」,師不會離開集團軍。</div></div>`}
