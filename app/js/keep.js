// 打下並守住(0.49):玩家的集團軍攻下城市後,留幾個師長期守著。師不離開集團軍(將領加成、台詞都在),
// 自動防禦、自動撤兵、換前線都不會調走,直到玩家解除。電腦不使用(電腦有自己的守備判斷)。
// 資料:A.objK={e:目標,n:師數}(還沒攻下);A.posts=[{p:省份,n:師數}];u.kp=守的省份;u.put=1 玩家按「停在原地」
'use strict';
const KP_N=3;
const kpEsc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const kpUnits=(N,A,p)=>S.units.filter(u=>u.tag===N.tag&&u.kp===p&&u.army===A.id);
/* 放回集團軍指揮(不改目前位置) */
function kpFree(u){if(u.ck!=null)ckFree(u);if(u.kp==null&&!u.put)return;delete u.kp;delete u.put;if(u.spA==null){u.man=false;u.manK=null;u.manAtk=null;u.mDst=null}}
/* 玩家另外下令:不再屬於守城或停在原地的師,由新命令決定 */
function kpDrop(u){delete u.kp;delete u.put;delete u.ck}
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
    else if(L.length<o.n){const F=armyUnits(N,A).filter(u=>!u.sea&&u.kp==null&&(!u.man||u.p===o.p&&!u.path.length/* 自動留守的(ck)也算 *//* 玩家親自帶進城、已經站在城裡的也算(原本顯示 0/8) */)&&!u.gar&&!u.eh&&u.hg==null&&u.og==null&&u.att==null&&u.str>.3).sort((a,b)=>far(a)-far(b)||b.str*b.org-a.str*a.org);
      for(const u of F){if(L.length>=o.n)break;let r=[];if(u.p!==o.p){r=findPath(tag,u.p,o.p,u.type,true);if(!r||!r.length)continue}
        u.kp=o.p;u.man=true;u.manK='kp';u.manAtk=null;u.mDst=null;u.rd=null;u.path=r;if(r.length)mvNote(u,'kp',A.n);L.push(u)}}
    /* 被擊退或走開的,城還在就走回去 */for(const u of L)if(!u.sea&&u.p!==o.p&&!u.path.length&&u.att==null){const r=findPath(tag,u.p,o.p,u.type,true);if(r&&r.length){u.path=r;mvNote(u,'kp',A.n)}}}}
/* ---------- 剛打下的城先留守軍(0.54.4) ----------
   只有開著「持續自動防禦」的玩家。我國打下的城市(勝利點 CK_PV 以上),旁邊還有交戰的敵軍時,留下擋得住的師(城裡最能守的先留),多的照舊交給自動防禦。
   擋得住:相鄰敵軍一起進攻(算戰場寬度和多方向夾擊)的戰力,不超過守軍的防禦(最多留到戰場寬度站滿);敵軍的組織度當作已經恢復。每天重算,敵軍走了就放人。
   u.ck=守的省份;N.ckP={省份:1}。正在執行進攻目標、固守、手動指定前線的集團軍不動 */
const CK_PV=3;
function ckFree(u){if(u.ck==null)return;delete u.ck;if(u.kp==null&&!u.put&&u.spA==null&&u.manK==='ck'){u.man=false;u.manK=null}}
function ckNeed(tag,p,have,L){const A=[],dirs=new Set();for(const x of NB[p]){if(x>=NL)continue;for(const u of S.at[x]||[])if(!u.sea&&atWar(tag,u.tag)&&u.str>.2){A.push(u);dirs.add(x)}}
  if(!A.length)return 0;const w=(WIDTH[PT[p]]||8),keep=A.map(u=>u.org);let ap;
  try{A.forEach(u=>u.org=Math.max(u.org,1));ap=widthPow(A,p,true,Math.round(w*flankMult(A[0].tag,dirs.size,p))*13)*zoneMod(A[0].tag,p,1)}finally{A.forEach((u,i)=>u.org=keep[i])}
  const D=have.slice(),z=zoneMod(tag,p,1),dp=()=>D.length?widthPow(D,p,false,w*13)*z:0;let n=0,v=dp();/* 戰場寬度站滿了,再多留也上不了場:停 */while(n<L.length&&v<ap){D.push(L[n]);const x=dp();if(x<=v*1.001)break;v=x;n++}return n}
function cityKeep(N){if(N.tag!==S.player||!S.exp)return;const tag=N.tag,on=N.autoDef&&N.war.length;
  if(!on){for(const u of S.units)if(u.tag===tag&&u.ck!=null)ckFree(u);N.ckP=null;return}
  const K=N.ckP=N.ckP||{},Ar={};for(const A of N.armies||[])Ar[A.id]=A;
  for(const u of S.units)if(u.tag===tag&&u.ck!=null&&(u.kp!=null||u.sea||u.p!==u.ck||u.path.length||u.att!=null||S.prov[u.ck].c!==tag))ckFree(u);
  for(let i=0;i<NL;i++)if(PV[i]>=CK_PV&&S.prov[i].c===tag&&justTook(tag,i)&&!K[i])K[i]=1;
  for(const k in K){const p=+k;if(S.prov[p].c!==tag){delete K[k];continue}
    const H=(S.at[p]||[]).filter(u=>!u.sea&&(u.tag===tag||allied(tag,u.tag)));
    const can=u=>{const A=Ar[u.army];return u.tag===tag&&A&&A.obj==null&&!A.hold&&!A.manFront&&!u.path.length&&u.att==null&&u.kp==null&&!u.put&&!u.gar&&!u.eh&&u.hg==null&&u.og==null&&u.spA==null&&(!u.man||u.ck===p)&&u.str>.3};
    const L=H.filter(can),dv=u=>unitPow(u,p,false);L.sort((a,b)=>(b.ck===p?1.15:1)*dv(b)-(a.ck===p?1.15:1)*dv(a)||a.id-b.id);
    for(const u of H)if(u.ck===p&&!L.includes(u))ckFree(u);const fixed=H.filter(u=>!L.includes(u)&&!u.path.length&&u.att==null),n=ckNeed(tag,p,fixed,L);
    if(!n&&!justTook(tag,p)&&!NB[p].some(x=>x<NL&&atWar(tag,S.prov[x].c))){for(const u of L)ckFree(u);delete K[k];continue}
    L.forEach((u,i)=>{if(i<n){if(u.ck!==p){u.ck=p;u.man=true;u.manK='ck';u.manAtk=null;u.mDst=null}}else ckFree(u)});
    if(n&&K[k]===1){K[k]=2;log(`${pname(p)}旁邊還有敵軍:自動防禦先留 ${n} 個師守城,敵軍離開後再調回前線。`,'','mil')}}}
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
